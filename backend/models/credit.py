from sqlalchemy import Column, Integer, String, ForeignKey, Float, DateTime
from sqlalchemy.orm import relationship
from backend.database import Base
from datetime import datetime
import enum

class CreditStatus(str, enum.Enum):
    ASSIGNED = "ASSIGNED"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"

class CreditRequest(Base):
    __tablename__ = "credit_requests"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    application_id = Column(Integer, ForeignKey("applications.id"))
    hours = Column(Integer)
    credits_calculated = Column(Float)
    policy_type = Column(String) # UGC or AICTE
    status = Column(String, default=CreditStatus.ASSIGNED)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    student = relationship("backend.models.user.User", backref="credit_requests")
    application = relationship("backend.models.internship.Application", backref="credit_request")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    action = Column(String)
    performed_by_id = Column(Integer, ForeignKey("users.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    details = Column(String)

    performed_by = relationship("backend.models.user.User")
