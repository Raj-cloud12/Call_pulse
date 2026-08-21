import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession

from .database import engine, Base, AsyncSessionLocal
from .seed_data import seed_database
from .routes import (
    auth_routes,
    lead_routes,
    call_routes,
    followup_routes,
    analytics_routes,
    activity_routes
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite database tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed demo data if database is fresh
    async with AsyncSessionLocal() as session:
        await seed_database(session)

    yield

app = FastAPI(
    title="CallPulse AI API",
    description="AI-Powered Sales Dialer & Conversation Intelligence Platform API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register route modules
app.include_router(auth_routes.router)
app.include_router(lead_routes.router)
app.include_router(call_routes.router)
app.include_router(followup_routes.router)
app.include_router(analytics_routes.router)
app.include_router(activity_routes.router)

@app.get("/")
async def root():
    return {
        "name": "CallPulse AI API",
        "tagline": "Turn Every Call Into Sales Intelligence",
        "version": "1.0.0",
        "status": "online"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/seed-reset")
async def reset_seed_data():
    """Utility endpoint to re-seed demo data if needed during demo"""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        await seed_database(session)

    return {"message": "Database successfully reset and reseeded with demo data"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
