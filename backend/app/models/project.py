from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.workflow import RequirementDraft

class Project(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    description: Optional[str] = Field(default=None)
    owner_id: int = Field(foreign_key="user.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    owner: Optional["User"] = Relationship(back_populates="projects")
    drafts: List["RequirementDraft"] = Relationship(back_populates="project", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
