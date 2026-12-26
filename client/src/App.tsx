import { BrowserRouter } from "react-router-dom";
import AppRoutes from "routes/AppRoutes";
import { Toaster } from "features/election-manager-dashboard/components/ui/Sonner";

function App() {
  return (
    <div className="app">
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      <Toaster theme="light" />
    </div>
  );
}
export default App;
