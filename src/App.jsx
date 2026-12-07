import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import InstallAppButton from "./components/InstallAppButton";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddWork from "./pages/AddWork";
import Clients from "./pages/Clients";
import ClientDetail from "./pages/ClientDetail";
import Expenses from "./pages/Expenses";
import Setup from "./pages/Setup";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("mauli_token");
  if (!token) return <Navigate to="/login" replace />;
  return (
    <div className="min-h-screen bg-[#f4f7f4] text-gray-900">
      <InstallAppButton />
      <Navbar />
      {children}
      <BottomNav />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <>
              <InstallAppButton />
              <Login />
            </>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-work"
          element={
            <ProtectedRoute>
              <AddWork />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clients"
          element={
            <ProtectedRoute>
              <Clients />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clients/:id"
          element={
            <ProtectedRoute>
              <ClientDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses"
          element={
            <ProtectedRoute>
              <Expenses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/setup"
          element={
            <ProtectedRoute>
              <Setup />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
