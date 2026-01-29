import os

class Settings:
    PROJECT_NAME: str = "ABC Credits Internship Portal"
    PROJECT_VERSION: str = "1.0.0"
    
    SECRET_KEY: str = os.getenv("SECRET_KEY", "supersecretkeywhichisverysecure123")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    DATABASE_URL: str = "sqlite:///./sql_app.db"

settings = Settings()
