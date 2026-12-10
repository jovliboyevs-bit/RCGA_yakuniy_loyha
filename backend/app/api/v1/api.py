from fastapi import APIRouter
from backend.app.api.v1.endpoints import auth, news, events, publications, institutions, search, stats, ai_advisor, upload, admin, resources, indicators, catalog_admin

api_router = APIRouter()
api_router.include_router(resources.catalog_router, tags=["Catalog (themes, sections, form schemas)"])
api_router.include_router(resources.router, prefix="/resources", tags=["Regional Knowledge Repository"])
api_router.include_router(catalog_admin.router, prefix="/catalog", tags=["Catalog management (staff)"])
api_router.include_router(indicators.router, prefix="/indicators", tags=["Statistical Indicators"])

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication & RBAC"])
api_router.include_router(news.router, prefix="/news", tags=["News & Portal"])
api_router.include_router(events.router, prefix="/events", tags=["Events & Registration"])
api_router.include_router(publications.router, prefix="/publications", tags=["Publications & Knowledge Repository"])
api_router.include_router(institutions.router, prefix="/institutions", tags=["Institutions & Partners"])
api_router.include_router(search.router, prefix="/search", tags=["Global Search"])
api_router.include_router(stats.router, prefix="/stats", tags=["Statistics & Metrics"])
api_router.include_router(ai_advisor.router, prefix="/ai", tags=["AI Advisor"])
api_router.include_router(upload.router, prefix="/upload", tags=["File Uploads"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Panel & RBAC Management"])
