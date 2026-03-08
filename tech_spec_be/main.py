import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.api import main as api_routes

load_dotenv()

# Rate Limiting Configuration
WRITE_RATE_LIMIT = os.getenv('WRITE_RATE_LIMIT', '20/minute')
READ_RATE_LIMIT = os.getenv('READ_RATE_LIMIT', '100/minute')
AUTH_RATE_LIMIT = os.getenv('AUTH_RATE_LIMIT', '5/minute')

# Initialize rate limiter
limiter = Limiter(key_func=get_remote_address)

# Create FastAPI application
app = FastAPI(
    title="Technical Specification API",
    description="API for tracking technical specifications with full change history",
    version="1.0.0"
)
app.state.limiter = limiter

# Register rate limit exceeded handler
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS middleware - allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_routes.router)


@app.get("/", response_model=dict)
async def root():
    """Root endpoint."""
    return {
        "message": "Technical Specification API",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": {
            "spec_lists": "/api/spec-lists",
            "specifications": "/api/specifications",
            "comments": "/api/specifications/{uid}/comments",
            "history": "/api/history/{entity_type}/{entity_uid}",
            "health": "/api/health"
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
