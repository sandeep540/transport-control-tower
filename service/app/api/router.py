from fastapi import APIRouter

from app.api.endpoints import health, inventory, supplier_risk

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(inventory.router)
api_router.include_router(supplier_risk.router)
