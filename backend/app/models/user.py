from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List, TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.project import Project
    from app.models.revision import Comment, Approval

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    is_active: bool = Field(default=True)
    
    projects: List["Project"] = Relationship(back_populates="owner")
    comments: List["Comment"] = Relationship(back_populates="user")
    approvals: List["Approval"] = Relationship(back_populates="user")
