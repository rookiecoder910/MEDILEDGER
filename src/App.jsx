import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import SignupPage from "./pages/Signup";
import LoginPage from "./pages/Login";
import EnhancedPatientDashboard from "./pages/EnhancedPatientDashboard";
import EnhancedHospitalDashboard from "./pages/EnhancedHospitalDashboard";
import WorkflowDemo from "./pages/WorkflowDemo";
import LenisAdvancedDemo from "./pages/LenisAdvancedDemo";
import TestPage from "./pages/TestPage";
import { LenisProvider } from "./components/LenisProvider";

function App() {
  return (
    <LenisProvider>
      <Router>
        <Routes>
          {/* 👇 Landing page will come first at "/" */}
          <Route path="/" element={<LandingPage />} />

          {/* Auth */}
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Dashboards */}
          <Route path="/patient-dashboard" element={<EnhancedPatientDashboard />} />
          <Route path="/hospital-board" element={<EnhancedHospitalDashboard />} />
          
          {/* Demo */}
          <Route path="/demo" element={<WorkflowDemo />} />
          <Route path="/lenis-demo" element={<LenisAdvancedDemo />} />
        </Routes>
      </Router>
    </LenisProvider>
  );
}

export default App;
