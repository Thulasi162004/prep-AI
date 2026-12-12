import asyncio
from contextlib import asynccontextmanager, suppress

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.database import AsyncSessionLocal, engine
from app.features.auth.router import router as auth_router
from app.features.candidates.router import router as candidate_router
from app.features.aptitude.router import router as aptitude_router
from app.features.aptitude.service import aptitude_service
from app.features.technical.router import router as technical_router
from app.features.technical.service import technical_service
from app.features.coding.router import router as coding_router
from app.features.coding.service import coding_service


# =========================================================
# AUTO-SUBMIT EXPIRED ASSESSMENTS
# =========================================================

async def submit_expired_assessments() -> None:
    while True:
        try:
            async with AsyncSessionLocal() as session:

                await aptitude_service.auto_submit_expired_assessments(session)
                await technical_service.auto_submit_expired_assessments(session)
                await coding_service.auto_submit_expired_assessments(session)

        except Exception as error:
            print(
                f"Failed to auto-submit expired assessments: {error}"
            )

        await asyncio.sleep(30)


# =========================================================
# APPLICATION LIFESPAN
# =========================================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    # -----------------------------------------------------
    # Test PostgreSQL connection
    # -----------------------------------------------------

    async with engine.begin() as conn:
        await conn.execute(text("SELECT 1"))

        print(
            "PostgreSQL Connected Successfully!"
        )

    # -----------------------------------------------------
    # Start background task
    # -----------------------------------------------------

    expiration_task = asyncio.create_task(
        submit_expired_assessments()
    )

    try:
        yield

    finally:

        # -------------------------------------------------
        # Stop background task
        # -------------------------------------------------

        expiration_task.cancel()

        with suppress(asyncio.CancelledError):
            await expiration_task


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="AI Assessment & Interview Platform",
    version="1.0.0",
    lifespan=lifespan,
)


# =========================================================
# CORS CONFIGURATION
# =========================================================

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# ROUTERS
# =========================================================

app.include_router(auth_router)
app.include_router(candidate_router)
app.include_router(aptitude_router)
app.include_router(technical_router)
app.include_router(coding_router)


# =========================================================
# ROOT ENDPOINT
# =========================================================

@app.get("/")
async def home():
    return {
        "message": "Backend is running!"
    }