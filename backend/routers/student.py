from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.database import get_db
from backend.models.user import User, UserRole
from backend.models.internship import Internship, Application, ApplicationStatus
from backend.models.credit import CreditRequest
from backend.schemas.internship import InternshipResponse, ApplicationCreate, ApplicationResponse
from backend.schemas.credit import CreditRequestResponse
from backend.core.security import get_current_user
from backend.services.audit import create_audit_log

router = APIRouter(prefix="/student", tags=["Student"])

@router.get("/dashboard")
def student_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.STUDENT:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    applications = db.query(Application).filter(Application.student_id == current_user.id).all()
    credits = db.query(CreditRequest).filter(CreditRequest.student_id == current_user.id).all()
    total_credits = sum(c.credits_calculated for c in credits if c.status == "APPROVED")
    
    return {
        "applications": applications,
        "credits": credits,
        "total_credits": total_credits
    }

@router.get("/internships", response_model=List[InternshipResponse])
def get_internships(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Internship).filter(Internship.status == "open").all()

@router.post("/apply", response_model=ApplicationResponse)
def apply_internship(application: ApplicationCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.STUDENT:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Check if already applied
    existing = db.query(Application).filter(
        Application.student_id == current_user.id, 
        Application.internship_id == application.internship_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Already applied")

    new_app = Application(
        internship_id=application.internship_id,
        student_id=current_user.id,
        status=ApplicationStatus.APPLIED
    )
    db.add(new_app)
    db.commit()
    db.refresh(new_app)
    
    # Log action
    create_audit_log(db, "APPLY_INTERNSHIP", current_user.id, f"Applied to internship ID: {application.internship_id}")

    return new_app
