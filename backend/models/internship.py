from sqlalchemy import Column, Integer, String, ForeignKey, Enum, Float
from sqlalchemy.orm import relationship
from backend.database import Base
import enum

class InternshipStatus(str, enum.Enum):
    OPEN = "open"
    CLOSED = "closed"

class ApplicationStatus(str, enum.Enum):
    APPLIED = "applied"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    COMPLETED = "completed"

class Internship(Base):
    __tablename__ = "internships"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    company_id = Column(Integer, ForeignKey("users.id"))
    status = Column(String, default=InternshipStatus.OPEN)

    company = relationship("backend.models.user.User", backref="posted_internships")

class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    internship_id = Column(Integer, ForeignKey("internships.id"))
    student_id = Column(Integer, ForeignKey("users.id"))
    status = Column(String, default=ApplicationStatus.APPLIED)
    hours_worked = Column(Integer, nullable=True)
    policy_used = Column(String, nullable=True) # UGC or AICTE
    rejection_reason = Column(String, nullable=True)

    internship = relationship("Internship", backref="applications")
    student = relationship("backend.models.user.User", backref="applications")
