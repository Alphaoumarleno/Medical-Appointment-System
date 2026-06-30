from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["system"])
async def health_check():
    return {"status": "ok", "environment": settings.ENVIRONMENT}


from app.routers import centers, specialties, doctors, absences, appointments, auth
app.include_router(centers.router,      prefix=f"{settings.API_PREFIX}/centers",      tags=["centers"])
app.include_router(specialties.router,  prefix=f"{settings.API_PREFIX}/specialties",  tags=["specialties"])
app.include_router(doctors.router,      prefix=f"{settings.API_PREFIX}/doctors",      tags=["doctors"])
app.include_router(absences.router,     prefix=f"{settings.API_PREFIX}/absences",     tags=["absences"])
app.include_router(appointments.router, prefix=f"{settings.API_PREFIX}/appointments", tags=["appointments"])
app.include_router(auth.router,         prefix=f"{settings.API_PREFIX}/auth",         tags=["auth"])