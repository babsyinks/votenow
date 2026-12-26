import { BrowserRouter } from "react-router-dom";
import AppRoutes from "routes/AppRoutes";
import { Toaster } from "features/election-manager-dashboard/components/ui/Sonner";

function App() {
  return (
    <div className="app">
      {/* Navigate at once, as React Router 6 did; version 7 defers it by default */}
      <BrowserRouter useTransitions={false}>
        <AppRoutes />
      </BrowserRouter>
      <Toaster theme="light" />
    </div>
  );
}
export default App;
