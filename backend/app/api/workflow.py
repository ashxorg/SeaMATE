from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List
from app.db.session import get_session
from app.models.workflow import RequirementDraft, ClarificationQuestion, ClarificationAnswer
from app.models.project import Project
from app.models.user import User
from app.api.deps import get_current_user
from pydantic import BaseModel

class DraftCreate(BaseModel):
    project_id: int
    idea: str

class AnswerCreate(BaseModel):
    question_id: int
    answer_text: str

router = APIRouter()

@router.post("/drafts", response_model=RequirementDraft)
def create_draft(
    draft_in: DraftCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    project = db.get(Project, draft_in.project_id)
    if not project or project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Project not found or forbidden")
    
    draft = RequirementDraft(
        project_id=draft_in.project_id, 
        original_idea=draft_in.idea,
        status="Idea Phase"
    )
    db.add(draft)
    db.commit()
    db.refresh(draft)
    return draft

from app.services.ai_service import generate_clarifying_questions

@router.post("/drafts/{draft_id}/clarify", response_model=List[ClarificationQuestion])
def generate_questions(
    draft_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    draft = db.get(RequirementDraft, draft_id)
    if not draft or draft.project.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Draft not found")
        
    ai_questions = generate_clarifying_questions(draft.original_idea)
    db_questions = []
    
    for q_text in ai_questions:
        q = ClarificationQuestion(draft_id=draft.id, question_text=q_text)
        db.add(q)
        db_questions.append(q)
        
    db.commit()
    for q in db_questions:
        db.refresh(q)
        
    return db_questions

@router.post("/questions/{question_id}/answer", response_model=ClarificationAnswer)
def answer_question(
    answer_in: AnswerCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    question = db.get(ClarificationQuestion, answer_in.question_id)
    if not question or question.draft.project.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Question not found")
        
    answer = ClarificationAnswer(
        question_id=question.id,
        answer_text=answer_in.answer_text
    )
    db.add(answer)
    db.commit()
    db.refresh(answer)
    return answer

@router.get("/drafts/{draft_id}", response_model=RequirementDraft)
def read_draft(
    draft_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    draft = db.get(RequirementDraft, draft_id)
    if not draft or draft.project.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Draft not found")
    return draft
