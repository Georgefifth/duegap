export function cents(value) {
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

export function plan(cash, invoice, settlement, bills) {
  let balance = cash;
  let early = 0;
  let deadline;
  const rows = bills
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((bill) => {
      balance -= bill.amount;
      if (bill.date < settlement && balance < 0) {
        deadline ??= bill.date;
        early = -balance;
      }
      return {
        ...bill,
        late: balance + (bill.date === settlement ? invoice : 0),
      };
    });
  const residual = Math.max(0, -balance - invoice);
  for (const row of rows) {
    row.split =
      row.late + (row.date < settlement ? Math.min(invoice, early) : 0);
  }
  return {
    rows,
    early,
    deadline,
    remainder: invoice - early,
    residual,
    closing: balance + invoice,
  };
}
