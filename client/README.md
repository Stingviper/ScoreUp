# ScoreUp – Improve Your Credit Health

ScoreUp is a full-stack web app that helps users understand their credit habits and take practical steps to improve them. It was built for the assignment: *“Create a solution that helps users improve their credit score.”*

## The problem

Many people know their credit score but not what to do about it. ScoreUp turns details they enter into a prioritised list of actions with amounts and steps.

## Features

- **My Action Plan:** prioritised problems, why each matters and what to do
- **Repayment simulator:** see how a repayment would change card usage
- **Next actions:** overdue bills, bills due soon and high card usage
- **Cards and loans:** track accounts, with usage shown for each card
- **Payment tracker:** add, edit, pay and delete bills; see on-time percentage
- **Score insights:** score history chart, target score and health checklist
- **Bill reminders:** optional browser notifications while the app is open
- **Accounts and security:** hashed passwords, JWT login and a limit on failed logins

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, Vite, Axios, Recharts, Lucide icons, CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Security | JWT, bcryptjs |

## Run it locally

You need Node.js and a MongoDB Atlas connection string.

Create `server/.env`:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
PORT=5000
```

Start the backend:

```
cd server
npm install
npm run dev
```

Start the frontend in a second terminal:

```
cd client
npm install
npm run dev
```

Open the address Vite prints, usually `http://localhost:5173`. To use a different API address, set `VITE_API_URL` in `client/.env`.

## Tests

```
cd server
node --test tests/api.test.js
```

These cover access without a token, invalid payment input and login blocking.

## API overview

| Route | Purpose |
|---|---|
| `/api/auth` | Register and log in |
| `/api/users` | Logged-in user’s profile |
| `/api/credit` | Credit details, score history, cards and loans |
| `/api/payments` | Payment records |

## Design decisions

- **Manual entry:** real bureau data needs authorised access, so users enter their own.
- **Rule-based advice:** every suggestion can be explained from the user’s data.
- **No score predictions:** bureau scoring models aren’t available to this app.
- **30% utilisation:** used as a common guideline, not a guarantee.

## Limitations

- Not connected to CIBIL, any credit bureau, bank or lender. Scores shown are not official.
- On-time status is based on when a bill is marked paid.
- Reminders work only while the app is open.
- Checklist answers are stored only in the browser.
- The failed-login limit is held in memory and resets when the server restarts.

## Future improvements

- Verified data through an authorised provider, with user consent
- Email or SMS reminders
- Wider automated test coverage