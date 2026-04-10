from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime

if TYPE_CHECKING:
    from app.models.revision import RequirementVersion

class UMLDiagram(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    version_id: int = Field(foreign_key="requirementversion.id")
    type: str # UseCase, Class, Sequence
    plantuml_code: str
    image_url: Optional[str] = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    version: Optional["RequirementVersion"] = Relationship(back_populates="diagrams")
    traceability_links: List["TraceabilityLink"] = Relationship(back_populates="diagram", sa_relationship_kwargs={"cascade": "all, delete-orphan"})

class TraceabilityLink(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    diagram_id: int = Field(foreign_key="umldiagram.id")
    requirement_element_id: str # Maps to "FR-X"
    
    diagram: Optional["UMLDiagram"] = Relationship(back_populates="traceability_links")
