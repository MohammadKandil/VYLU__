import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./LandingPage";
import Dashboard from "./Dashboard";
import DashboardHome from "./pages/DashboardHome";
import StudyPlan from "./pages/StudyPlan";
import AllNotes from "./pages/AllNotes";
import MockArenas from "./pages/MockArenas";
import PanicMode from "./pages/PanicMode";
import Login from "./pages/Login";
import Billing from "./pages/Billing";
import { CourseProvider } from "./context/CourseContext";

export default function App() {
  return (
    <CourseProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/app" element={<Dashboard />}>
            <Route index element={<Navigate to="study-plan" replace />} />
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="study-plan" element={<StudyPlan />} />
            <Route path="notes" element={<AllNotes />} />
            <Route path="arenas" element={<MockArenas />} />
            <Route path="panic" element={<PanicMode />} />
            <Route path="billing" element={<Billing />} />
          </Route>
        </Routes>
      </Router>
    </CourseProvider>
  );
}
