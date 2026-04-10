from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime

if TYPE_CHECKING:
    from app.models.workflow import RequirementDraft
    from app.models.uml import UMLDiagram
    from app.models.user import User

class RequirementVersion(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    draft_id: int = Field(foreign_key="requirementdraft.id")
    version_number: int
    content: str # JSON string containing explicit IDs like FR-1
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    draft: Optional["RequirementDraft"] = Relationship(back_populates="versions")
    comments: List["Comment"] = Relationship(back_populates="version", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    approvals: List["Approval"] = Relationship(back_populates="version", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    diagrams: List["UMLDiagram"] = Relationship(back_populates="version", sa_relationship_kwargs={"cascade": "all, delete-orphan"})

class Comment(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    version_id: int = Field(foreign_key="requirementversion.id")
    user_id: int = Field(foreign_key="user.id")
    requirement_element_id: str # mapped to "FR-X" or "NFR-Y"
    comment_text: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    version: Optional["RequirementVersion"] = Relationship(back_populates="comments")
    user: Optional["User"] = Relationship(back_populates="comments")

class Approval(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    version_id: int = Field(foreign_key="requirementversion.id")
    user_id: int = Field(foreign_key="user.id")
    status: str # Approved, Rejected
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    version: Optional["RequirementVersion"] = Relationship(back_populates="approvals")
    user: Optional["User"] = Relationship(back_populates="approvals")
