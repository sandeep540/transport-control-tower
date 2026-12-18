from fastapi import APIRouter

from app.api.endpoints import demand_forecast, disruption, health, inventory, supplier_risk

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(inventory.router)
api_router.include_router(supplier_risk.router)
api_router.include_router(disruption.router)
api_router.include_router(demand_forecast.router)
