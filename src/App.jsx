import CustomerMenu from "./components/customer/CustomerMenu";
import OwnerDashboard from "./components/owner/OwnerDashboard";

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const view = params.get("view");
  const initialTable = params.get("table") || "";

  if (view === "owner" || view === "kitchen") {
    return <OwnerDashboard />;
  }

  return <CustomerMenu initialTable={initialTable} />;
}
