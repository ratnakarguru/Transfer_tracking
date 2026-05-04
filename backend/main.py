from fastapi import FastAPI, HTTPException, BackgroundTasks, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import uuid
import random
import asyncio
from sqlalchemy.orm import Session

from database import engine, Base, get_db, SessionLocal
from models import Transaction

app = FastAPI(title="PayFlow API", version="1.0.0")

# Create tables
Base.metadata.create_all(bind=engine)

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

# ---------- Payment Processor ----------

def process_transaction_sync(tx_id: str, delay: float):
    import time
    time.sleep(delay)
    db = SessionLocal()
    try:
        tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
        if tx and tx.status == "pending":
            outcome = random.choices(["success", "failed"], weights=[80, 20])[0]
            tx.status = outcome
            tx.processed_at = datetime.now().isoformat()
            db.commit()
            print(f"[PayFlow] TX {tx_id[:8]}... → {outcome.upper()} after {delay:.1f}s")
    finally:
        db.close()

# ---------- Routes ----------

@app.get("/")
def root():
    return {"message": "PayFlow API running"}

@app.get("/transactions")
def get_transactions(
    status:   Optional[str] = None,
    category: Optional[str] = None,
    search:   Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Transaction)
    if status:
        query = query.filter(Transaction.status == status)
    if category:
        query = query.filter(Transaction.category == category)
    if search:
        q = search.lower()
        query = query.filter(
            (Transaction.sender.ilike(f"%{q}%")) | 
            (Transaction.receiver.ilike(f"%{q}%"))
        )
    return query.order_by(Transaction.timestamp.desc()).all()

@app.get("/transactions/{tx_id}")
def get_transaction(tx_id: str, db: Session = Depends(get_db)):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return tx

@app.post("/transactions", status_code=201)
async def create_transaction(body: TransactionCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    tx = Transaction(
        id=str(uuid.uuid4()),
        sender=body.sender,
        receiver=body.receiver,
        amount=body.amount,
        currency=body.currency,
        category=body.category,
        note=body.note or "",
        status="pending",
        timestamp=datetime.now().isoformat(),
        flagged=body.amount > 7000,
        reviewed=False
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)

    delay = random.uniform(4, 8)
    background_tasks.add_task(process_transaction_sync, tx.id, delay)

    return tx

@app.patch("/transactions/{tx_id}/review")
def review_transaction(tx_id: str, db: Session = Depends(get_db)):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if not tx.flagged:
        raise HTTPException(status_code=400, detail="Transaction is not flagged")
    tx.reviewed = True
    tx.reviewed_at = datetime.now().isoformat()
    db.commit()
    db.refresh(tx)
    return tx

@app.delete("/transactions/{tx_id}")
def delete_transaction(tx_id: str, db: Session = Depends(get_db)):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(tx)
    db.commit()
    return {"deleted": tx_id}

@app.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    transactions = db.query(Transaction).all()
    
    total = len(transactions)
    success = sum(1 for t in transactions if t.status == "success")
    failed = sum(1 for t in transactions if t.status == "failed")
    pending = sum(1 for t in transactions if t.status == "pending")
    volume = sum(t.amount for t in transactions if t.status == "success")
    flagged = sum(1 for t in transactions if t.flagged)

    by_category = {}
    for t in transactions:
        by_category[t.category] = by_category.get(t.category, 0) + 1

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
