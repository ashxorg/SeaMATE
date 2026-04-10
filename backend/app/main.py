from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from sqlmodel import SQLModel
from app.db.session import engine

# Import all models to ensure SQLModel registers them before create_all
import app.models # noqa

from app.api.auth import router as auth_router
from app.api.projects import router as projects_router
from app.api.workflow import router as workflow_router
from app.api.requirements import router as requirements_router
from app.api.reviews import router as reviews_router
from app.api.uml import router as uml_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    SQLModel.metadata.create_all(engine)

app.include_router(auth_router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(projects_router, prefix=f"{settings.API_V1_STR}/projects", tags=["projects"])
app.include_router(workflow_router, prefix=f"{settings.API_V1_STR}/workflow", tags=["workflow"])
app.include_router(requirements_router, prefix=f"{settings.API_V1_STR}/requirements", tags=["requirements"])
app.include_router(reviews_router, prefix=f"{settings.API_V1_STR}/reviews", tags=["reviews"])
app.include_router(uml_router, prefix=f"{settings.API_V1_STR}/uml", tags=["uml"])

@app.get("/")
def root():
    return {"message": "Welcome to SEA-Mate API"}


