
# ScoreUp – Credit Score Improvement Platform

**A personal finance web application that helps users understand their credit health, track repayments, and build better credit habits.**

🌐 **Live Demo:** [ScoreUp](https://score-up-dun.vercel.app/)

## About the Project

ScoreUp is a full-stack web application designed to help users monitor their credit profile and make informed financial decisions.

Users can enter their credit scores, credit cards, loans, outstanding balances, and upcoming payments. Based on this information, ScoreUp provides personalised action plans, repayment suggestions, and financial planning tools.

The goal is to make credit management easier through a simple and interactive dashboard.

## Key Features

- **Credit Score Dashboard:** Track your current credit score and set a target score.
- **Credit Card & Loan Management:** Add and manage credit cards, limits, outstanding balances, and loans.
- **Payment Tracker:** Record upcoming bills, EMIs, and payment due dates.
- **Action Plan:** Get recommendations based on credit utilisation and payment information.
- **Money Plan:** Allocate a monthly budget towards bills, EMIs, and additional repayments.
- **Repayment Simulator:** Calculate how additional repayments could affect credit utilisation.
- **Credit Checklist:** Track healthy financial habits.
- **User Authentication:** Secure registration and login using JWT authentication.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

## Application Architecture

```text
             User
              |
              v
      React + Vite Frontend
           (Vercel)
              |
          Axios API
              |
              v
       Node.js + Express
           (Render)
              |
        Mongoose ODM
              |
              v
         MongoDB Atlas
```

## 📸 Application Screenshots

### 1. Dashboard

Overview of the user's credit score, financial health and progress.

![Dashboard](./screenshots/Screenshot/Dashboard.png)

### 2. Action Plan

Personalized recommendations to help users improve their credit score.

![Action Plan](./screenshots/Screenshot/Action-plan.png)

### 3. Payment Tracker

Track payment history and monitor financial payment commitments.

![Payment Tracker](./screenshots/Screenshot/Payment-tracker.png)

### 4. Score Insights

Understand the factors affecting the user's credit score.

![Score Insights](./screenshots/Screenshot/Score-insights.png)

## Getting Started

Follow these steps to run ScoreUp locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Stingviper/ScoreUp.git
cd ScoreUp
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will be available at the local URL provided by Vite, usually:

`http://localhost:5173`

## Deployment

ScoreUp is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

Visit the live application:

[https://score-up-dun.vercel.app/](https://score-up-dun.vercel.app/)

## Important Notes & Limitations

- Credit information is manually entered by users.
- The application does not directly fetch credit reports from credit bureaus or banks.
- Repayment simulations calculate changes in credit utilisation; they do not predict an actual credit score increase.
- Credit score improvement is not guaranteed.
- Browser-based reminders and checklist progress have limitations regarding persistence and availability.

## Future Improvements

- Integration with authorised credit bureau APIs.
- Automated payment reminders and notifications.
- More detailed credit health analytics.
- Improved financial insights and recommendations.
- Enhanced mobile experience.

## Author

**Om Deorukhakar**

B.Tech – Information Technology

GitHub: [Stingviper](https://github.com/Stingviper)

---

*ScoreUp is an educational and financial planning tool. It does not provide guaranteed credit score improvement or replace professional financial advice.*
