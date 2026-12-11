# PennyTrack — Student Income & Expense Tracker

A responsive personal finance tracker built with **HTML5, CSS3 and vanilla JavaScript (ES6+)**. No frameworks or build tools are required.

## Features

### Core requirements
- Add income and expense transactions with description, amount, type, category and date.
- Live summary for total income, total expenses and current balance.
- Transaction history with income/expense colours.
- Delete individual transactions; totals update immediately.
- Form validation: required fields and a positive amount.
- Friendly empty state when there are no transactions.
- Data is saved in the browser with `localStorage`.

### Bonus features
- Dark/light mode toggle (preference is saved).
- Expense totals grouped by category with CSS progress bars.
- Export transaction history to CSV.
- Approximate INR-to-USD balance conversion using the Frankfurter exchange-rate API and `fetch`/`async`/`await`.
- Responsive layout for desktop, tablet and mobile screens.
- Search and filter transaction history.

## Run the project

1. Download or clone this project.
2. Keep `index.html`, `style.css` and `script.js` in the same folder.
3. Open `index.html` in a browser. For the live currency conversion, an internet connection is required.
4. Add a few transactions to test the summary, category breakdown, search, filters, deletion and CSV export.

You can also open the folder in VS Code and use the **Live Server** extension.

## Project structure

```text
student-expense-tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Data and privacy

Transactions are stored only in the current browser's `localStorage`. They are not uploaded to a server. Clearing browser site data may remove saved transactions. The currency conversion request sends no transaction details; it only requests the latest INR-to-USD exchange rate.

## AI assistance disclosure

AI assistance was used to help plan the feature structure, draft and debug parts of the HTML, CSS and JavaScript, and prepare explanations/documentation. The submitted code should be reviewed, tested and understood by the student before submission.

## Viva preparation: understand these parts

- **HTML:** Semantic elements (`header`, `main`, `section`, `form`, `footer`) structure the page. Every form control has a matching `label`.
- **CSS:** CSS Grid and media queries create the responsive layout. CSS classes distinguish income, expense and dark mode.
- **JavaScript:** Event listeners respond to form submission, filtering, search, delete, theme and export actions.
- **Array methods:** `filter()` selects income/expense entries, `reduce()` calculates totals, and `sort()` orders the history.
- **DOM:** `createElement()`, `textContent` and `append()` build transaction rows.
- **Validation:** `validateForm()` checks required values and ensures the amount is a finite number greater than zero.
- **localStorage:** `loadTransactions()` reads saved data and `saveTransactions()` writes updates as JSON.
- **CSV:** `Blob` creates a downloadable file from transaction data.
- **API:** `fetch()` requests the exchange rate; `async`/`await` handles the asynchronous response, with `try`/`catch` for errors.

## Suggested manual tests

1. Submit the form empty — required-field errors should appear.
2. Enter amount `0` or a negative amount — an amount error should appear.
3. Add one income and one expense — all three summary cards should update.
4. Delete a transaction — the list, balance and category summary should update.
5. Refresh the browser — transactions should still be present.
6. Try search and the type filter.
7. Click Export CSV after adding transactions.
8. Toggle dark mode and resize the browser to mobile width.
