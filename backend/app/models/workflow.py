from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime

if TYPE_CHECKING:
    from app.models.project import Project
    from app.models.revision import RequirementVersion

class RequirementDraft(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    project_id: int = Field(foreign_key="project.id")
    original_idea: str
    status: str = Field(default="Draft") # Draft, In Review, Approved
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    project: Optional["Project"] = Relationship(back_populates="drafts")
    questions: List["ClarificationQuestion"] = Relationship(back_populates="draft", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    versions: List["RequirementVersion"] = Relationship(back_populates="draft", sa_relationship_kwargs={"cascade": "all, delete-orphan"})

class ClarificationQuestion(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    draft_id: int = Field(foreign_key="requirementdraft.id")
    question_text: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    draft: Optional["RequirementDraft"] = Relationship(back_populates="questions")
    answers: List["ClarificationAnswer"] = Relationship(back_populates="question", sa_relationship_kwargs={"cascade": "all, delete-orphan"})

class ClarificationAnswer(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    question_id: int = Field(foreign_key="clarificationquestion.id")
    answer_text: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    question: Optional["ClarificationQuestion"] = Relationship(back_populates="answers")
