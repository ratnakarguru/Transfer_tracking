# PayFlow — Payment Transaction Tracker

A full-stack payment transaction tracker built with **React** (frontend) and **FastAPI/Python** (backend).  
Built as a portfolio project for the TNS Pay Team Internship.

---

## Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | React 18, Recharts, Vite |
| Backend   | Python, FastAPI, Pydantic |
| Styling   | Custom CSS with CSS variables |
| API       | REST (JSON) |

---

## Features

- **Dashboard** — Live stats: total volume, success rate, flagged count, category breakdown charts
- **Transactions** — Add, view, filter (by status/category/search), and delete transactions
- **Fraud Alerts** — Auto-flags transactions above $7,000 for review
- **REST API** — Full CRUD with filtering, documented via FastAPI Swagger UI

---

## Project Structure

```
payflow/
├── backend/
│   ├── main.py          # FastAPI app — routes, models, in-memory DB
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx              # Layout + navigation
        ├── index.css            # Global design tokens
        ├── main.jsx
        ├── utils/
        │   └── api.js           # Fetch helpers for all API calls
        ├── components/
        │   ├── StatCard.jsx
        │   ├── TransactionTable.jsx
        │   └── AddTransactionModal.jsx
        └── pages/
            ├── Dashboard.jsx
            ├── Transactions.jsx
            └── FraudAlerts.jsx
```

---

## Getting Started

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
py -m uvicorn main:app --reload
```

Backend runs at: http://localhost:8000  
API docs (Swagger): http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## API Endpoints

| Method | Endpoint               | Description                    |
|--------|------------------------|--------------------------------|
| GET    | /transactions          | List all (with filters)        |
| POST   | /transactions          | Create a new transaction       |
| DELETE | /transactions/{id}     | Delete a transaction           |
| GET    | /stats                 | Dashboard stats & breakdowns   |
| GET    | /docs                  | Swagger UI (auto-generated)    |

### Filter Parameters (GET /transactions)
- `status` — success | failed | pending
- `category` — Transfer | Payment | Refund | Withdrawal | Deposit
- `search` — searches sender and receiver names

---

## Fraud Detection Logic

Transactions with amount > $7,000 are automatically flagged (`flagged: true`).  
These appear on the Fraud Alerts page for manual review.

---

## Skills Demonstrated (TNS JD alignment)

- OOPs concepts — Pydantic models, component-based React architecture
- REST API design — FastAPI with proper HTTP status codes
- SDLC — Structured project with clear separation of concerns
- Python — FastAPI, Pydantic v2, type hints throughout
- JavaScript / React — Hooks, state management, conditional rendering
- Databases — Ready to swap in-memory store with PostgreSQL/MySQL
- Cybersecurity basics — Input validation via Pydantic, CORS configuration

---

## Next Steps (to extend the project)

- [ ] Add PostgreSQL with SQLAlchemy ORM
- [ ] Add user authentication (JWT)
- [ ] Add Selenium test suite
- [ ] Deploy backend to AWS EC2, frontend to S3/Vercel
- [ ] Add CSV export functionality
- [ ] Add pagination for large datasets
