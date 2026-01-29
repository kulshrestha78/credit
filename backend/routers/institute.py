from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.database import get_db
from backend.models.user import User, UserRole
from backend.models.credit import CreditRequest, CreditStatus
from backend.schemas.credit import CreditRequestResponse
from backend.core.security import get_current_user
from backend.services.audit import create_audit_log
from backend.services.analytics_service import institute_dashboard

router = APIRouter(prefix="/institute", tags=["Institute"])

@router.get("/dashboard")
def institute_dashboard_api(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.INSTITUTE:
        raise HTTPException(status_code=403, detail="Not authorized")
    return institute_dashboard(db)

@router.get("/pending-credits", response_model=List[CreditRequestResponse])
def get_pending_credits(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.INSTITUTE:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Institute sees ASSIGNED (direct)
    return db.query(CreditRequest).filter(
        CreditRequest.status == CreditStatus.ASSIGNED
    ).all()

@router.post("/credit/{req_id}/approve")
def approve_credit(req_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.INSTITUTE:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    req = db.query(CreditRequest).filter(CreditRequest.id == req_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    req.status = CreditStatus.APPROVED
    create_audit_log(db, "APPROVE_CREDIT", current_user.id, f"Approved {req.credits_calculated} credits for student {req.student_id}")
    
    db.commit()
    return {"message": "Approved"}

@router.post("/credit/{req_id}/reject")
def reject_credit(req_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.INSTITUTE:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    req = db.query(CreditRequest).filter(CreditRequest.id == req_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    
    req.status = CreditStatus.REJECTED
    create_audit_log(db, "REJECT_CREDIT", current_user.id, f"Rejected credits for student {req.student_id}")
    
    db.commit()
    return {"message": "Rejected"}
