from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from app.db.session import get_session
from app.models.revision import RequirementVersion, Comment, Approval
from app.models.user import User
from app.api.deps import get_current_user
from pydantic import BaseModel

class CommentCreate(BaseModel):
    version_id: int
    requirement_element_id: str
    comment_text: str

class ApprovalCreate(BaseModel):
    version_id: int
    status: str # "Approved" or "Rejected"

router = APIRouter()

@router.post("/comments", response_model=Comment)
def add_comment(
    comment_in: CommentCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    version = db.get(RequirementVersion, comment_in.version_id)
    if not version:
        raise HTTPException(status_code=404, detail="Version not found")
        
    comment = Comment(
        version_id=version.id,
        user_id=current_user.id,
        requirement_element_id=comment_in.requirement_element_id,
        comment_text=comment_in.comment_text
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment

@router.post("/approvals", response_model=Approval)
def review_version(
    approval_in: ApprovalCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    version = db.get(RequirementVersion, approval_in.version_id)
    if not version:
        raise HTTPException(status_code=404, detail="Version not found")
        
    # Strictly bind approval to this specific requirement version
    approval = Approval(
        version_id=version.id,
        user_id=current_user.id,
        status=approval_in.status
    )
    db.add(approval)
    
    # Update global draft status based on approval action
    draft = version.draft
    if approval_in.status == "Approved":
        draft.status = "Approved"
    elif approval_in.status == "Rejected":
        draft.status = "Rejected"
    
    db.add(draft)
        
    db.commit()
    db.refresh(approval)
    return approval
