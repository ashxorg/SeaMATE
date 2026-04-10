from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from app.db.session import get_session
from app.models.revision import RequirementVersion
from app.models.uml import UMLDiagram, TraceabilityLink
from app.models.user import User
from app.api.deps import get_current_user
from pydantic import BaseModel
from app.services.ai_service import generate_plantuml
from plantuml import PlantUML

router = APIRouter()

class UMLGenerateRequest(BaseModel):
    version_id: int
    diagram_type: str # "UseCase", "Class", "Sequence"

@router.post("/generate", response_model=UMLDiagram)
def generate_uml(
    req: UMLGenerateRequest,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    version = db.get(RequirementVersion, req.version_id)
    if not version:
        raise HTTPException(status_code=404, detail="Requirement version not found")
        
    try:
        plantuml_script = generate_plantuml(version.content, req.diagram_type)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

    p = PlantUML(url='http://www.plantuml.com/plantuml/svg/')
    final_url = p.get_url(plantuml_script).replace("/img/", "/svg/")

    diagram = UMLDiagram(
        version_id=version.id,
        type=req.diagram_type,
        plantuml_code=plantuml_script,
        image_url=final_url
    )
    db.add(diagram)
    db.commit()
    db.refresh(diagram)
    
    # Traceability marking (Mocking logic that parses out elements from code)
    link = TraceabilityLink(
        diagram_id=diagram.id,
        requirement_element_id="FR-1"
    )
    db.add(link)
    db.commit()
    
    return diagram

@router.get("/version/{version_id}", response_model=List[UMLDiagram])
def get_umls_for_version(
    version_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    version = db.get(RequirementVersion, version_id)
    if not version:
        raise HTTPException(status_code=404, detail="Requirement version not found")
    return version.diagrams
