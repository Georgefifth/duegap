# DueGap

A client asks to pay late. How much of the invoice would have to clear early to cover the bills in between?

Open the calculator and edit the example directly. The first uncovered bill sets the deadline. The deepest shortfall before settlement sets the amount. Check the two balance columns, then open the draft to copy a request that leaves out your cash and bills.

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Run `npm test` for the calculation tests and `npm run build` for the static site in `dist/`.

## Check the example

With $530 available, $720 rent leaves a $190 gap on January 8. Utilities add $120 on January 10. If the $1,200 invoice clears on January 14, a single early payment of $310 before rent covers both bills. The client would still owe $890 on January 14.

The calculator sorts bills by date and works in integer cents. In the late scenario, each pre-settlement balance is starting cash less cumulative bills. An early payment raises every one of those balances equally. Covering the largest deficit is sufficient, and any smaller payment leaves a negative balance somewhere. Once the remaining payment clears, both scenarios have received the same total. If even the entire invoice leaves an uncovered amount, DueGap reports the residual and suppresses the draft.

## Assumptions and privacy

This is an experimental USD planning tool. It assumes a single invoice, funds cleared before same-day bills, and only the obligations entered through settlement. Check actual transfer timing, fees and other expenses separately. All example amounts are fictional. Form edits live in browser memory. Copy puts the edited text on the device clipboard. You control sending.

## Credits

Created for the Global FinTech Innovation Challenge 2026. AI coding assistants contributed to research, implementation, testing, review and preparation of the demo. The existing hackathon workflow supported quality checks. The calculator and examples were created for this event.

[Float](https://intercom.help/floatapp/en/articles/3039802-splitting-invoices-bills) informed the split-payment model. [Holdfast](https://holdfast.money/features/cash-flow-forecast) informed the first-shortfall display. The [CFPB cash-flow worksheet](https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_cash_flow_budget_tool_2018-11_ADA.pdf) informed the manual comparison. Mobbin references included [Programa](https://mobbin.com/screens/a6b24872-eb1a-4bf6-a153-3539e8887b90) for pairing amounts with dates and [Bonsai](https://mobbin.com/screens/8069c179-66df-4a4e-929a-589049d899bf) for labelled totals.

Vite bundles JavaScript, Lucide icons, DM Sans and Manrope. Third-party notices are in [public/licenses](public/licenses/). Original code is available under the MIT license.

## Reproduce the browser check

With the development server running, install Chromium for Playwright and pass the URL printed by Vite.

```sh
npx playwright install chromium
node scripts/browser/duegap.mjs http://localhost:5173 evidence
```

The check opens isolated desktop and phone sessions with clipboard permission, changes all example values, reads back the request and saves screenshots and traces.
