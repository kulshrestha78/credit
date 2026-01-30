from pydantic import BaseModel
from typing import Optional, List
from backend.schemas.user import UserResponse

class InternshipBase(BaseModel):
    title: str
    description: str

class InternshipCreate(InternshipBase):
    pass

class InternshipResponse(InternshipBase):
    id: int
    company_id: int
    status: str
    company: Optional[UserResponse] = None

    class Config:
        from_attributes = True

class CreditShortResponse(BaseModel):
    id: int
    credits_calculated: float
    status: str
    class Config:
        from_attributes = True

class ApplicationBase(BaseModel):
    internship_id: int

class ApplicationCreate(ApplicationBase):
    pass

class ApplicationResponse(BaseModel):
    id: int
    internship_id: int
    student_id: int
    status: str
    hours_worked: Optional[int] = None
    policy_used: Optional[str] = None
    rejection_reason: Optional[str] = None
    internship: Optional[InternshipResponse] = None
    student: Optional[UserResponse] = None
    credit_request: List[CreditShortResponse] = []

    class Config:
        from_attributes = True

class CompletionRequest(BaseModel):
    hours: int
    policy: str # UGC or AICTE

class RejectRequest(BaseModel):
    reason: str
