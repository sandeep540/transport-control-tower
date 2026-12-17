from app.models.base import (
    ModelScore,
    as_date,
    format_date,
    format_number,
    score_probability,
)


class SupplierDelayModel:
    """Placeholder. Score uses current slip, lane severity, and origin weather."""

    model_id = "supplier-delay"
    display_name = "Supplier Delay"
    version = "placeholder"
    library = "placeholder"

    def predict(self, features: dict) -> ModelScore:
        delay_days = float(features.get("delay_days") or 0)
        logistics = float(features.get("logistics_severity") or 0)
        weather = float(features.get("weather_severity") or 0)
        estimate = float(features.get("delay_days_estimate") or 0)
        raw = (
            0.15
            + 0.10 * logistics
            + 0.10 * weather
            + (0.30 if delay_days > 0 else 0)
        )
        probability, severity = score_probability(raw)
        supplier_name = features["supplier_name"]
        rate = features.get("delay_rate_pct")
        rate_text = (
            f"{format_number(float(rate))}%" if rate is not None else "unknown"
        )
        transit = features.get("planned_transit_days")
        transit_text = (
            format_number(float(transit)) if transit is not None else "unknown"
        )
        condition = features.get("weather_condition") or "unknown"
        percent = format_number(probability * 100)
        days = max(delay_days, estimate)
        shipment_code = features["shipment_code"]
        predicted = as_date(features.get("revised_eta")) or as_date(
            features.get("planned_eta")
        )
        slip_text = format_number(delay_days)
        return ModelScore(
            probability=probability,
            severity=severity,
            impact=f"{format_number(days)} days delay",
            predicted_date=predicted,
            entity=f"{supplier_name} / {shipment_code}",
            explanation=(
                f"{supplier_name} shipment {shipment_code} is {severity.lower()} "
                f"for delay, at {percent}%. Expect {format_number(days)} days of delay, "
                f"with the revised arrival on {format_date(predicted)}."
            ),
            detail=(
                f"The placeholder starts at 15%, adds 10 points for each step of lane "
                f"severity ({format_number(logistics)}) and origin weather severity "
                f"({format_number(weather)}, {condition}), and adds 30 points when the "
                f"shipment has already slipped ({slip_text} days). The result is capped "
                f"at 95%. The logistics feed estimates {format_number(estimate)} extra "
                f"days, so the expected impact uses the larger of that estimate and the "
                f"current slip. This supplier's historical delay rate is {rate_text}, "
                f"and the lane is planned for {transit_text} transit days."
            ),
            factors=(
                ("Shipment", shipment_code),
                ("Current slip", f"{slip_text} days"),
                ("Logistics delay estimate", f"{format_number(estimate)} days"),
                ("Lane severity", format_number(logistics)),
                ("Origin weather", f"{condition}, severity {format_number(weather)}"),
                ("Historical delay rate", rate_text),
                ("Planned transit", f"{transit_text} days"),
                ("Predicted arrival", format_date(predicted)),
            ),
        )


class InventoryShortageModel:
    """Placeholder. Probability rises as coverage days fall. Stock-out risk is Critical."""

    model_id = "inventory-shortage"
    display_name = "Inventory Shortage"
    version = "placeholder"
    library = "placeholder"

    def predict(self, features: dict) -> ModelScore:
        coverage = features.get("coverage_days")
        on_hand = float(features.get("on_hand_qty") or 0)
        inbound = float(features.get("inbound_qty") or 0)
        safety = float(features.get("safety_stock_qty") or 0)
        status = features.get("status")
        below_safety = (on_hand + inbound) < safety
        short_cover = coverage is not None and float(coverage) < 7
        stockout = status == "stockout_risk" or below_safety or short_cover
        if status == "stockout_risk" or stockout:
            if coverage is None:
                raw = 0.90
            else:
                raw = 0.80 + max(0.0, 7 - float(coverage)) * (0.15 / 7)
                raw = max(raw, 0.80)
        elif status == "watch" and coverage is not None:
            span = min(max(float(coverage), 7), 14) - 7
            raw = 0.79 - span * (0.29 / 7)
        else:
            raw = 0.20
        probability, severity = score_probability(raw)
        sku_name = features["sku_name"]
        facility_name = features["facility_name"]
        percent = format_number(probability * 100)
        if stockout:
            impact = "Stock-out risk"
        elif coverage is not None:
            impact = f"{format_number(float(coverage))} days of coverage"
        else:
            impact = "Coverage unavailable"
        coverage_text = (
            f"{format_number(float(coverage))} days"
            if coverage is not None
            else "unknown"
        )
        predicted = as_date(features.get("projected_stockout_date"))
        available = on_hand + inbound
        position = (
            "below safety stock"
            if below_safety
            else "at or above safety stock"
        )
        return ModelScore(
            probability=probability,
            severity=severity,
            impact=impact,
            predicted_date=predicted,
            entity=f"{sku_name} / {facility_name}",
            explanation=(
                f"{sku_name} at {facility_name} is {severity.lower()} for a shortage, "
                f"at {percent}%. Available stock covers {coverage_text}. "
                f"The projected date is {format_date(predicted)}."
            ),
            detail=(
                f"On-hand is {format_number(on_hand)} and inbound is {format_number(inbound)}, "
                f"so available stock is {format_number(available)} against safety stock of "
                f"{format_number(safety)} ({position}). The placeholder treats coverage under "
                f"7 days, or available stock below safety stock, as stock-out risk and scores "
                f"it at least 80% (Critical). Coverage from 7 to 14 days is a watch and scores "
                f"from 79% down to 50% (Medium). Longer coverage stays below 50% and is left "
                f"off Active Predictions."
            ),
            factors=(
                ("Product", sku_name),
                ("Warehouse", facility_name),
                ("Coverage", coverage_text),
                ("On hand", format_number(on_hand)),
                ("Inbound", format_number(inbound)),
                ("Available", format_number(available)),
                ("Safety stock", format_number(safety)),
                ("Projected date", format_date(predicted)),
            ),
        )


class DemandSurgeModel:
    """Placeholder. Probability rises with forecast variance when status is surge."""

    model_id = "demand-surge"
    display_name = "Demand Surge"
    version = "placeholder"
    library = "placeholder"

    def predict(self, features: dict) -> ModelScore:
        variance = features.get("variance_pct")
        if features.get("status") == "surge" and variance is not None:
            raw = 0.50 + (float(variance) - 15) / 100
        else:
            raw = 0.15
        probability, severity = score_probability(raw)
        sku_name = features["sku_name"]
        facility_name = features["facility_name"]
        percent = format_number(probability * 100)
        if variance is None:
            impact = "Demand change unavailable"
            variance_text = "an unknown variance"
        elif float(variance) >= 0:
            impact = f"{format_number(float(variance))}% demand increase"
            variance_text = f"a {format_number(float(variance))}% increase"
        else:
            impact = f"{format_number(abs(float(variance)))}% demand decrease"
            variance_text = f"a {format_number(abs(float(variance)))}% decrease"
        forecast = features.get("forecast_qty")
        recent = features.get("recent_actual_qty")
        forecast_text = (
            format_number(float(forecast)) if forecast is not None else "unknown"
        )
        recent_text = format_number(float(recent)) if recent is not None else "unknown"
        predicted = as_date(features.get("next_week_start"))
        variance_label = (
            "unknown" if variance is None else f"{format_number(float(variance))}%"
        )
        return ModelScore(
            probability=probability,
            severity=severity,
            impact=impact,
            predicted_date=predicted,
            entity=f"{sku_name} / {facility_name}",
            explanation=(
                f"{sku_name} at {facility_name} is {severity.lower()} for a demand surge, "
                f"at {percent}%. The next forecast is {variance_text} versus recent actuals, "
                f"for the week of {format_date(predicted)}."
            ),
            detail=(
                f"Recent actual demand averages {recent_text} and the next forecast is "
                f"{forecast_text}. The hub marks a surge when that forecast is more than 15% "
                f"above recent actuals. The placeholder then starts at 50% and adds one point "
                f"for each extra variance point above 15%, capped at 95%. Rows that are not "
                f"a surge stay below 50% and are left off Active Predictions."
            ),
            factors=(
                ("Product", sku_name),
                ("Warehouse", facility_name),
                ("Recent actual", recent_text),
                ("Next forecast", forecast_text),
                ("Variance", variance_label),
                ("Surge threshold", "15% above recent actuals"),
                ("Week of", format_date(predicted)),
            ),
        )
