from sqlalchemy.orm import Session
from sqlalchemy import func, extract, and_
from backend.models.credit import CreditRequest, CreditStatus
from backend.models.internship import Application, ApplicationStatus
from datetime import datetime

def institute_dashboard(db: Session, start_date: str = None, end_date: str = None, policy: str = None):
    query = db.query(CreditRequest).filter(CreditRequest.status == CreditStatus.APPROVED)
    
    if start_date:
        query = query.filter(CreditRequest.updated_at >= datetime.strptime(start_date, '%Y-%m-%d'))
    if end_date:
        query = query.filter(CreditRequest.updated_at <= datetime.strptime(end_date, '%Y-%m-%d'))
    if policy and policy != 'ALL':
        query = query.filter(CreditRequest.policy_type == policy)
        
    approved_requests = query.all()
    
    # Calculate stats in memory or subqueries (simplified for now)
    total = sum(req.credits_calculated or 0 for req in approved_requests)
    
    # Re-query for specific aggregations if needed, or filter list
    
    # Policy stats
    policy_query = db.query(
        CreditRequest.policy_type, 
        func.count(CreditRequest.id)
    ).filter(CreditRequest.status == CreditStatus.APPROVED)
    
    if start_date:
        policy_query = policy_query.filter(CreditRequest.updated_at >= datetime.strptime(start_date, '%Y-%m-%d'))
    if end_date:
        policy_query = policy_query.filter(CreditRequest.updated_at <= datetime.strptime(end_date, '%Y-%m-%d'))
    # Note: If policy filter is applied, policy_stats will only show that policy
    if policy and policy != 'ALL':
        policy_query = policy_query.filter(CreditRequest.policy_type == policy)
        
    policy_stats = policy_query.group_by(CreditRequest.policy_type).all()
    
    # Monthly stats
    monthly_query = db.query(
        extract('month', CreditRequest.updated_at).label('month'),
        func.sum(CreditRequest.credits_calculated).label('total')
    ).filter(CreditRequest.status == CreditStatus.APPROVED)
    
    if start_date:
        monthly_query = monthly_query.filter(CreditRequest.updated_at >= datetime.strptime(start_date, '%Y-%m-%d'))
    if end_date:
        monthly_query = monthly_query.filter(CreditRequest.updated_at <= datetime.strptime(end_date, '%Y-%m-%d'))
    if policy and policy != 'ALL':
        monthly_query = monthly_query.filter(CreditRequest.policy_type == policy)
        
    monthly_stats = monthly_query.group_by('month').all()

    # Calculate UGC/AICTE counts
    ugc_count = 0
    aicte_count = 0
    formatted_policy_stats = []
    
    for p in policy_stats:
        policy_name = p[0] or 'UGC'
        count = p[1]
        formatted_policy_stats.append({"name": policy_name, "value": count})
        if policy_name == 'UGC':
            ugc_count += count
        elif policy_name == 'AICTE':
            aicte_count += count

    return {
        "total_credits": total,
        "approved": len(approved_requests),
        "rejected": db.query(CreditRequest).filter(CreditRequest.status == CreditStatus.REJECTED).count(), # Should this be filtered too? Probably.
        "ugc_count": ugc_count,
        "aicte_count": aicte_count,
        "policy_stats": formatted_policy_stats,
        "monthly_stats": [{"month": int(m[0]), "credits": m[1]} for m in monthly_stats if m[0] is not None]
    }
