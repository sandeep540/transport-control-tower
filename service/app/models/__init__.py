from app.models.dummy import (
    DemandSurgeModel,
    InventoryShortageModel,
    SupplierDelayModel,
)
from app.models.registry import registry

registry.register(SupplierDelayModel())
registry.register(InventoryShortageModel())
registry.register(DemandSurgeModel())
