from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import uuid
import random
import asyncio

app = FastAPI(title="PayFlow API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Models ----------

class TransactionCreate(BaseModel):
    sender: str
    receiver: str
    amount: float
    currency: str = "USD"
    category: str
    note: Optional[str] = ""

# ---------- In-memory DB ----------

CATEGORIES = ["Transfer", "Payment", "Refund", "Withdrawal", "Deposit"]
NAMES      = [
    "Alice Johnson", "Bob Smith", "Carol White", "David Lee",
    "Eva Martinez", "Frank Chen", "Grace Kim", "Henry Patel",
    "Irene Nakamura", "James Wilson", "Karen Scott", "Leo Brown",
]

# Realistic notes per category
NOTES = {
    "Transfer":   ["Rent payment", "Family support", "Loan repayment", "Monthly transfer"],
    "Payment":    ["Invoice #1042", "Vendor bill", "Subscription renewal", "Service fee"],
    "Refund":     ["Order cancelled", "Duplicate charge", "Return processed", "Billing error"],
    "Withdrawal": ["ATM withdrawal", "Cash advance", "Personal use", "Emergency funds"],
    "Deposit":    ["Salary credit", "Freelance income", "Client payment", "Bonus credit"],
}

def make_tx(sender, receiver, amount, currency, category, note, status="pending"):
    return {
        "id":          str(uuid.uuid4()),
        "sender":      sender,
        "receiver":    receiver,
        "amount":      amount,
        "currency":    currency,
        "category":    category,
        "status":      status,           # always starts as pending for new ones
        "timestamp":   datetime.now().isoformat(),
        "note":        note,
        "flagged":     amount > 7000,
        "reviewed":    False,            # fraud review tracking
        "reviewed_at": None,
    }

def random_tx():
    """Generate a historical transaction (already resolved)."""
    amount   = round(random.uniform(10, 9000), 2)
    category = random.choice(CATEGORIES)
    note     = random.choice(NOTES[category])
    status   = random.choices(["success", "failed", "pending"], weights=[70, 15, 15])[0]
    return make_tx(
        sender   = random.choice(NAMES),
        receiver = random.choice(NAMES),
        amount   = amount,
        currency = "USD",
        category = category,
        note     = note,
        status   = status,
    )

transactions: List[dict] = [random_tx() for _ in range(30)]

# ---------- Payment Processor ----------

async def process_transaction(tx_id: str):
    """
    Simulates real payment processing:
    - Waits 4-8 seconds (bank processing time)
    - 80% chance of success, 20% chance of failure
    - Updates the transaction status in-place
    """
    delay = random.uniform(4, 8)
    await asyncio.sleep(delay)

    tx = next((t for t in transactions if t["id"] == tx_id), None)
    if tx and tx["status"] == "pending":
        outcome = random.choices(["success", "failed"], weights=[80, 20])[0]
        tx["status"] = outcome
        tx["processed_at"] = datetime.now().isoformat()
        print(f"[PayFlow] TX {tx_id[:8]}... → {outcome.upper()} after {delay:.1f}s")

# ---------- Routes ----------

@app.get("/")
def root():
    return {"message": "PayFlow API running"}

@app.get("/transactions")
def get_transactions(
    status:   Optional[str] = None,
    category: Optional[str] = None,
    search:   Optional[str] = None,
):
    result = list(transactions)
    if status:
        result = [t for t in result if t["status"] == status]
    if category:
        result = [t for t in result if t["category"] == category]
    if search:
        q = search.lower()
        result = [t for t in result if q in t["sender"].lower() or q in t["receiver"].lower()]
    return result[::-1]   # newest first

@app.get("/transactions/{tx_id}")
def get_transaction(tx_id: str):
    tx = next((t for t in transactions if t["id"] == tx_id), None)
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return tx

@app.post("/transactions", status_code=201)
async def create_transaction(body: TransactionCreate, background_tasks: BackgroundTasks):
    """
    Creates a transaction in PENDING state.
    Schedules a background task to process it (resolve to success/failed) after 4-8 seconds.
    """
    tx = make_tx(
        sender   = body.sender,
        receiver = body.receiver,
        amount   = body.amount,
        currency = body.currency,
        category = body.category,
        note     = body.note or "",
        status   = "pending",   # always starts pending — never trust user-submitted status
    )
    transactions.append(tx)

    # Schedule async processing
    background_tasks.add_task(process_transaction, tx["id"])

    return tx

@app.patch("/transactions/{tx_id}/review")
def review_transaction(tx_id: str):
    """Mark a flagged transaction as reviewed."""
    tx = next((t for t in transactions if t["id"] == tx_id), None)
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if not tx.get("flagged"):
        raise HTTPException(status_code=400, detail="Transaction is not flagged")
    tx["reviewed"]    = True
    tx["reviewed_at"] = datetime.now().isoformat()
    return tx

@app.delete("/transactions/{tx_id}")
def delete_transaction(tx_id: str):
    global transactions
    before = len(transactions)
    transactions = [t for t in transactions if t["id"] != tx_id]
    if len(transactions) == before:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return {"deleted": tx_id}

@app.get("/stats")
def get_stats():
    total   = len(transactions)
    success = sum(1 for t in transactions if t["status"] == "success")
    failed  = sum(1 for t in transactions if t["status"] == "failed")
    pending = sum(1 for t in transactions if t["status"] == "pending")
    volume  = sum(t["amount"] for t in transactions if t["status"] == "success")
    flagged = sum(1 for t in transactions if t.get("flagged"))

    by_category = {}
    for t in transactions:
        by_category[t["category"]] = by_category.get(t["category"], 0) + 1

    return {
        "total":        total,
        "success":      success,
        "failed":       failed,
        "pending":      pending,
        "volume":       round(volume, 2),
        "flagged":      flagged,
        "by_category":  by_category,
        "success_rate": round(success / total * 100, 1) if total else 0,
    }
