import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/admin/Dashboard";
import MesLivraisons from "./pages/livreur/MesLivraisons";
import RoleRoute from "./routes/RoleRoute";
import Livraisons from "./pages/admin/Livraisons";
import CreateLivraison from "./pages/admin/CreateLivraison";
import Historique from "./pages/admin/Historique";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/admin/dashboard"
          element={
            <RoleRoute allowedRoles={["admin"]}>
              <Dashboard />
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

               
        <Route path="/admin/historique" element={<Historique />} />
          
      </Routes>
    </BrowserRouter>
  );
}

export default App;