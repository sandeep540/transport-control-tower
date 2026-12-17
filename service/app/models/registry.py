from app.models.base import DisruptionModel

# Libraries a later register() call can use in place of a placeholder.
FUTURE_LIBRARIES = ("scikit-learn", "xgboost", "timeseries")


class ModelRegistry:
    """Active disruption models.

    register() replaces the model for an id. That is the slot for a future
    scikit-learn, XGBoost, or time-series implementation.
    """

    def __init__(self) -> None:
        self._models: dict[str, DisruptionModel] = {}

    def register(self, model: DisruptionModel) -> None:
        self._models[model.model_id] = model

    def get(self, model_id: str) -> DisruptionModel:
        return self._models[model_id]

    def catalog(self) -> list[dict]:
        return [
            {
                "model_id": model.model_id,
                "display_name": model.display_name,
                "version": model.version,
                "library": model.library,
                "status": "active",
            }
            for model in self._models.values()
        ]


registry = ModelRegistry()
