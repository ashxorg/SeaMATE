from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from app.db.session import get_session
from app.models.workflow import RequirementDraft
from app.models.revision import RequirementVersion
from app.models.user import User
from app.api.deps import get_current_user
from pydantic import BaseModel
import json

router = APIRouter()

class RequirementsGenerateRequest(BaseModel):
    draft_id: int

from app.services.ai_service import generate_structured_requirements

@router.post("/generate", response_model=RequirementVersion)
def generate_requirements(
    req: RequirementsGenerateRequest,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    draft = db.get(RequirementDraft, req.draft_id)
    if not draft or draft.project.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Draft not found")
        
    qa_pairs = []
    for q in draft.questions:
        ans = q.answers[-1].answer_text if q.answers else "No answer provided."
        qa_pairs.append({"question": q.question_text, "answer": ans})

    feedback = None
    if draft.status == "Rejected" and draft.versions:
        latest_version = draft.versions[-1]
        if latest_version.comments:
            feedback = "\n".join([f"- [{c.requirement_element_id}] {c.comment_text}" for c in latest_version.comments])

    ai_content = generate_structured_requirements(draft.original_idea, qa_pairs, feedback)
    
    # Simple version incrementing logic
    existing_versions = len(draft.versions)
    next_version = existing_versions + 1
    
    version = RequirementVersion(
        draft_id=draft.id,
        version_number=next_version,
        content=ai_content
    )
    db.add(version)
    draft.status = "In Review"
    db.add(draft)
    
    db.commit()
    db.refresh(version)
    return version

@router.get("/{draft_id}/versions", response_model=List[RequirementVersion])
def list_versions(
    draft_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    draft = db.get(RequirementDraft, draft_id)
    if not draft or draft.project.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Draft not found")
        
    return draft.versions
