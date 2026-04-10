import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "SEA-Mate"
    API_V1_STR: str = "/api/v1"
    
    # SQLite Database connection
    DATABASE_URL: str = "sqlite:///./seamate.db"
    
    # ADD YOUR OPENAI API KEY HERE OR IN .ENV
    OPENAI_API_KEY: str | None = None
    
    # Security
    SECRET_KEY: str = "d1f929c785b146ba55dabf0ef8b22c8e409d9ccbd76b68170423d4bfcadb06f0"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8 # 8 days

    model_config = SettingsConfigDict(env_file="../.env", extra="ignore")

settings = Settings()
