# MoneyWise — Pocket Money and Savings Tracker

MoneyWise is a browser-based personal finance learning app for tracking fictional/sample income, expenses, budgets, and savings goals.

## Live Demo

https://moneywise-6rwjyz.v2.appdeploy.ai/

## Features

- Dashboard overview of income, expenses, and balance
- Add, edit, delete, search, and filter transactions
- Category and date filtering
- Savings goals with progress tracking
- Monthly category budgets and spending insights
- No-spend streak and savings milestones
- Local, rule-based Money Coach insights
- Six-month analytics and calendar view
- CSV export
- JSON backup and restore
- Browser-based local storage; no account or sign-in required

## Technology

- React
- TypeScript
- Vite
- Browser LocalStorage

## Run Locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Data and Privacy

This submission version is designed to work without login or a backend. App data is stored in the browser on the device being used. Clearing browser storage can remove locally stored data, so use the JSON backup feature to keep a copy.

Use fictional or sample data only. Do not enter real bank credentials, card details, or sensitive financial information.

## AI and Third-Party Tools Disclosure

The project was developed with AI-assisted coding and app-building support. It uses React, TypeScript, Vite, and other dependencies listed in `package.json`.

The Money Coach is a local rule-based feature that generates insights from the app's stored transaction, budget, and savings-goal data. It is not a live generative-AI service and does not send financial data to an external AI API.
