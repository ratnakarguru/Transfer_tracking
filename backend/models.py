from sqlalchemy import Column, String, Float, Boolean, DateTime
from database import Base
import uuid
from datetime import datetime

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    sender = Column(String, index=True)
    receiver = Column(String, index=True)
    amount = Column(Float)
    currency = Column(String, default="USD")
    category = Column(String, index=True)
    status = Column(String, default="pending", index=True)
    timestamp = Column(String, default=lambda: datetime.now().isoformat())
    note = Column(String, default="")
    flagged = Column(Boolean, default=False)
    reviewed = Column(Boolean, default=False)
    reviewed_at = Column(String, nullable=True)
    processed_at = Column(String, nullable=True)
