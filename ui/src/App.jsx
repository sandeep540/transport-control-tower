import { Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import AiAssistant from "./pages/AiAssistant.jsx";
import BlankPage from "./pages/BlankPage.jsx";
import DemandForecast from "./pages/DemandForecast.jsx";
import DisruptionPredictions from "./pages/DisruptionPredictions.jsx";
import InventoryForecast from "./pages/InventoryForecast.jsx";
import Overview from "./pages/Overview.jsx";
import RouteOptimization from "./pages/RouteOptimization.jsx";
import SupplierRisk from "./pages/SupplierRisk.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Overview />} />
        <Route path="supplier-risk" element={<SupplierRisk />} />
        <Route path="disruption-predictions" element={<DisruptionPredictions />} />
        <Route path="inventory-forecast" element={<InventoryForecast />} />
        <Route path="demand-forecast" element={<DemandForecast />} />
        <Route
          path="dependency-mapping"
          element={<BlankPage title="Dependency Mapping" />}
        />
        <Route path="route-optimization" element={<RouteOptimization />} />
        <Route path="ai-assistant" element={<AiAssistant />} />
      </Route>
    </Routes>
  );
}
