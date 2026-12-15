import { Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import BlankPage from "./pages/BlankPage.jsx";
import InventoryForecast from "./pages/InventoryForecast.jsx";
import Overview from "./pages/Overview.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Overview />} />
        <Route
          path="supplier-risk"
          element={<BlankPage title="Supplier Risk Intelligence" />}
        />
        <Route
          path="shipment-delay"
          element={<BlankPage title="Shipment Delay Prediction" />}
        />
        <Route path="inventory-forecast" element={<InventoryForecast />} />
      </Route>
    </Routes>
  );
}
