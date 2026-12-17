import { Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import DisruptionPredictions from "./pages/DisruptionPredictions.jsx";
import InventoryForecast from "./pages/InventoryForecast.jsx";
import Overview from "./pages/Overview.jsx";
import SupplierRisk from "./pages/SupplierRisk.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Overview />} />
        <Route path="supplier-risk" element={<SupplierRisk />} />
        <Route path="disruption-predictions" element={<DisruptionPredictions />} />
        <Route path="inventory-forecast" element={<InventoryForecast />} />
      </Route>
    </Routes>
  );
}
