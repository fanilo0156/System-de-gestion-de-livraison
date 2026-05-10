import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Dashboard from "./pages/admin/Dashboard";
import Livraisons from "./pages/admin/Livraisons";
import CreateLivraison from "./pages/admin/CreateLivraison";
import Historique from "./pages/admin/Historique";
import GestionLivreur from "./pages/admin/GestionLivreur";

import DashboardLivreur from "./pages/livreur/DashboardLivreur";
import MesLivraisons from "./pages/livreur/MesLivraisons";

import RoleRoute from "./routes/RoleRoute";

import HistoriqueLivreur from "./pages/livreur/HistoriqueLivreur";

import "./styles/components.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        <Route
          path="/admin/dashboard"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <Dashboard />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/livraisons"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <Livraisons />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/create-livraison"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <CreateLivraison />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/historique"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <Historique />
            </RoleRoute>
          }
        />

        <Route
          path="/admin/gestion-livreur"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <GestionLivreur />
            </RoleRoute>
          }
        />

{/* LIVREUR ROUTES */}
<Route
  path="/livreur"
  element={<Navigate to="/livreur/dashboard" replace />}
/>

<Route
  path="/livreur/dashboard"
  element={
    <RoleRoute allowedRoles={["livreur"]}>
      <DashboardLivreur />
    </RoleRoute>
  }
/>

<Route
  path="/livreur/mes-livraisons"
  element={
    <RoleRoute allowedRoles={["livreur"]}>
      <MesLivraisons />
    </RoleRoute>
  }
/>

<Route
  path="/livreur/historique"
  element={
    <RoleRoute allowedRoles={["livreur"]}>
      <HistoriqueLivreur />
    </RoleRoute>
  }
/>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;