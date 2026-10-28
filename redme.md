# Vaultic Budget Calculator

A full-stack budget planning application built using **React + TypeScript** for the frontend and **FastAPI** for the backend.

The application implements the **50-30-20 budgeting rule**, allowing users to enter their monthly income and instantly view recommended allocations for:

- Essentials (50%)
- Wants (30%)
- Savings (20%)

---

## Features

- Interactive income slider
- Real-time budget calculations
- FastAPI REST API integration
- Responsive user interface
- Dark theme with Vaultic-inspired design
- Indian currency formatting (₹)
- Input validation using Pydantic
- Swagger API documentation

---

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS v4
- Lucide React Icons

### Backend

- FastAPI
- Pydantic
- Uvicorn

---

## Project Structure

```text
vaultic-budget-app/
│
├── README.md
│
├── backend/
│   ├── main.py
│   └── venv/
│
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── BudgetCalculator.tsx
    │   ├── index.css
    │   └── main.tsx
    │
    ├── package.json
    ├── vite.config.ts
    └── ...
```

---

## Budget Calculation Formula

The application follows the 50-30-20 budgeting framework:

```text
Essentials = Monthly Income × 50%
Wants      = Monthly Income × 30%
Savings    = Monthly Income × 20%
```

### Example

```text
Monthly Income: ₹50,000

Essentials: ₹25,000
Wants:      ₹15,000
Savings:    ₹10,000
```

---

## Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

### Create Virtual Environment

Windows:

```bash
python -m venv venv
venv\Scripts\activate
```

Git Bash:

```bash
source venv/Scripts/activate
```

### Install Dependencies

```bash
pip install fastapi uvicorn
```

### Run Backend Server

```bash
python -m uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger Documentation:

```text
http://127.0.0.1:8000/docs
```

---

## Frontend Setup

Navigate to frontend:

```bash
cd frontend
```

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

(Vite may automatically choose another available port if 5173 is occupied.)

---

## API Endpoint

### POST `/api/calculate-budget`

#### Request

```json
{
  "monthly_income": 50000
}
```

#### Response

```json
{
  "status": "success",
  "data": {
    "income": 50000,
    "essentials": 25000,
    "wants": 15000,
    "savings": 10000
  }
}
```

---

## Screenshots

You may add screenshots here before submission:

```text
screenshots/
├── dashboard.png
├── slider-example.png
└── api-docs.png
```

---

## Assumptions

- Budget allocation follows the standard 50-30-20 budgeting rule.
- All calculations are performed on the backend.
- Monthly income values are provided in Indian Rupees (₹).

---

## Future Improvements

- Loading indicators during API calls
- Error handling and notifications
- Budget history tracking
- User authentication
- Data persistence using a database

---

## Free public deployment

The app can be deployed as a static Vite frontend on Vercel and a FastAPI
backend on Render. Supabase can provide the PostgreSQL database. Free-tier
limits and availability are set by each provider and may change.

### 1. Create a Supabase database

Create a Supabase project and copy its PostgreSQL connection string. Use the
direct connection URI if available. If the URI uses a `postgres://` scheme,
change it to `postgresql://` before setting `DATABASE_URL`.

### 2. Deploy the backend to Render

Create a Render Web Service from this GitHub repository and use the included
`render.yaml` Blueprint, or configure these values manually:

- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/health`

Set these Render environment variables:

- `ENVIRONMENT`: `production`
- `DATABASE_URL`: the Supabase PostgreSQL connection string
- `SECRET_KEY`: generate a long, unique secret (Render can generate it)
- `CORS_ORIGINS`: the exact Vercel origin, for example
  `https://vaultic-budget-calculator.vercel.app`
- `ALGORITHM`: `HS256`
- `ACCESS_TOKEN_EXPIRE_MINUTES`: `1440`

### 3. Deploy the frontend to Vercel

Import this repository into Vercel and set the project root to `frontend`.
Vercel will use `frontend/vercel.json`. Set:

- `VITE_API_BASE_URL`: the Render backend origin, without a trailing slash,
  for example `https://vaultic-backend.onrender.com`

After Vercel assigns the actual frontend URL, update Render's `CORS_ORIGINS`
to that exact origin and redeploy the backend.

### 4. Verify

- Open `https://<your-render-service>.onrender.com/health` and confirm it
  returns `{"status":"ok"}`.
- Open the Vercel URL and test registration, login, and the budget calculator.
- Render's free service may sleep when idle, so the first request can be slow.

### Security before real users

This deployment configuration does not by itself make the app production-safe.
The current API's expense and user endpoints do not enforce the login token,
and several operations accept a client-supplied user ID. Do not enter real
financial or personal information until authorization is enforced on those
endpoints and the app has had a security review. Do not commit `.env` files,
database files, or production secrets.

## Author

**Ronak**

Submitted as part of the **Vaultic Full Stack Developer Assignment**.
