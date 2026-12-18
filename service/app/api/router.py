from fastapi import APIRouter

from app.api.endpoints import (
    demand_forecast,
    dependency,
    disruption,
    health,
    inventory,
    overview,
    route_optimization,
    supplier_risk,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(overview.router)
api_router.include_router(inventory.router)
api_router.include_router(supplier_risk.router)
api_router.include_router(disruption.router)
api_router.include_router(demand_forecast.router)
api_router.include_router(dependency.router)
api_router.include_router(route_optimization.router)
