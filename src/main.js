import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/manrope/index.css";
import "./style.css";
import {
  createIcons,
  PanelsTopLeft,
  CircleHelp,
  RotateCcw,
  Wallet,
  CalendarDays,
  Plus,
  X,
  ArrowUpRight,
  ListChecks,
  LockKeyhole,
} from "lucide";
import { cents, plan } from "./plan";
const $ = (selector) => document.querySelector(selector);
const icons = {
  PanelsTopLeft,
  CircleHelp,
  RotateCcw,
  Wallet,
  CalendarDays,
  Plus,
  X,
  ArrowUpRight,
  ListChecks,
  LockKeyhole,
};
const money = (n) =>
  (n / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: n % 100 ? 2 : 0,
  });
const day = (iso, year = false) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  });
const rows = () => Array.from(document.querySelectorAll(".bill"));
let message = "";
function addBill(name = "", amount = "", date = "") {
  const row = $("template").content.firstElementChild.cloneNode(true);
  const inputs = row.querySelectorAll("input");
  inputs.forEach((input, i) => (input.value = [name, amount, date][i]));
  row.querySelector("button").onclick = () => {
    row.remove();
    refresh();
    $("#add").focus();
  };
  $("#list").append(row);
  createIcons({ icons });
  return inputs[0];
}
function invalid(text) {
  $("#error").textContent = text;
  $("#result").innerHTML = "<h2>Check your numbers</h2><p>" + text + "</p>";
  $("#ledger").hidden = true;
  $("#request").hidden = true;
}
function refresh(edited = true) {
  $("#mode").textContent = edited ? "Custom · USD" : "Example · USD";
  const cash = cents($("#cash").value);
  const invoice = cents($("#invoice").value);
  const settlement = $("#settlement").value;
  const bills = rows().map((row, i) => {
    const [name, amount, date] = row.querySelectorAll("input");
    const label = "bill " + (i + 1);
    name.setAttribute("aria-label", "Name of " + label);
    amount.setAttribute("aria-label", "Amount of " + label);
    date.setAttribute("aria-label", "Due date of " + label);
    row.querySelector("button").setAttribute("aria-label", "Remove " + label);
    return {
      name: name.value.trim() || "Bill " + (i + 1),
      amount: cents(amount.value),
      date: date.value,
    };
  });
  if (cash === null || !invoice)
    return invalid(
      "Enter available cash and a positive invoice in USD, with up to nine digits and two decimal places.",
    );
  if (settlement.length !== 10)
    return invalid("Choose an expected payment date with a four-digit year.");
  if (!bills.length) return invalid("Add a bill to calculate the payment.");
  if (bills.some((b) => !b.amount || b.date.length !== 10))
    return invalid(
      "Give each bill a positive USD amount and a date with a four-digit year.",
    );
  if (bills.some((b) => b.date > settlement))
    return invalid(
      "Only include bills due on or before the expected payment date.",
    );
  $("#error").textContent = "";
  const {
    early,
    remainder,
    residual,
    deadline,
    rows: ledger,
    closing,
  } = plan(cash, invoice, settlement, bills);
  const feasible = early > 0 && !residual;
  $("#request").hidden = !feasible;
  $("#ledger").hidden = false;
  const result = $("#result");
  if (residual) {
    result.innerHTML =
      "<h2>Still uncovered</h2><strong>" +
      money(residual) +
      "</strong><p>Even the full invoice paid early leaves this gap. Check your bills and available cash.</p>";
  } else if (!early) {
    result.innerHTML =
      "<h2>Bills covered</h2><strong>$0 needed early</strong><p>Your cash and the payment on " +
      day(settlement, true) +
      " cover all listed bills.</p>";
  } else {
    result.innerHTML = `<h2>Minimum early payment</h2>
 <div class="total"><strong>${money(early)}</strong><span>by ${day(deadline, true)}</span></div>
 <p>Needs to clear before the first uncovered bill.</p>
 <div class="bar"><div style="width:${(early / invoice) * 100}%"></div></div>
 <div class="legend"><span>Early · ${money(early)}</span><span>${money(remainder)} on ${day(settlement)}</span></div>`;
    message =
      "Hi, could you arrange for " +
      money(early) +
      " to clear by the start of " +
      day(deadline, true) +
      (remainder
        ? " and the remaining " +
          money(remainder) +
          " by the start of " +
          day(settlement, true)
        : " for the full outstanding invoice") +
      "? Please let me know if that timing works. Thank you!";
  }
  $("tbody").replaceChildren();
  $("th:last-child").textContent = residual ? "All early" : "With split";
  for (const row of ledger) {
    const tr = $("tbody").insertRow();
    const cell = tr.insertCell();
    cell.textContent = row.name;
    const detail = document.createElement("span");
    detail.textContent = day(row.date) + " · " + money(row.amount);
    cell.append(detail);
    for (const amount of [row.late, row.split]) {
      const value = tr.insertCell();
      value.textContent = money(amount);
      if (amount < 0) value.className = "negative";
    }
  }
  $("#closing").textContent =
    "Balance after settlement and bills on " +
    day(settlement, true) +
    " · " +
    money(closing);
}
$("#inputs").oninput = () => refresh();
$("#add").onclick = () => {
  addBill().focus();
  refresh();
};
function reset() {
  $("#cash").value = "530";
  $("#invoice").value = "1200";
  $("#settlement").value = "2027-01-14";
  $("#list").replaceChildren();
  addBill("Rent", "720", "2027-01-08");
  addBill("Utilities", "120", "2027-01-10");
  refresh(false);
}
$("#reset").onclick = reset;
function openDialog(help) {
  $("#title").textContent = help ? "How it works" : "Payment request";
  $("#instructions").hidden = !help;
  $("#draft").hidden = help;
  $("textarea").value = message;
  $("#status").textContent = "";
  $("dialog").showModal();
}
$("#request").onclick = () => openDialog(false);
$("#help").onclick = () => openDialog(true);
$("#close").onclick = () => $("dialog").close();
$("#copy").onclick = async () => {
  const field = $("textarea");
  try {
    if (!field.value.trim()) {
      $("#status").textContent = "Write a request first.";
      return;
    }
    await navigator.clipboard.writeText(field.value);
    $("#status").textContent = "Request copied";
  } catch {
    field.select();
    $("#status").textContent =
      "Select Copy on your device to copy the highlighted text.";
  }
};
reset();
