from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database import engine, Base
from backend.routers import auth, student, company, institute, analytics

# Create Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ABC Credits Internship Portal")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(student.router)
app.include_router(company.router)
app.include_router(institute.router)
app.include_router(analytics.router)

@app.get("/")
def root():
    return {"message": "Welcome to ABC Credits Portal API (FastAPI)"}
