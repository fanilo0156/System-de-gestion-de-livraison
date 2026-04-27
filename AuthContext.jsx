import { createContext, useEffect, useState } from "react";
import { loginApi, registerApi } from "../api/auth.api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  // 🔹 Charger user rehefa refresh
  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    setLoading(false);
  }, []);

  // 🔹 LOGIN
  async function login(data) {
    const response = await loginApi(data);

    const token = response.data.token;
    const user = response.data.user;

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    setToken(token);
    setUser(user);

    // ✅ ZAVA-DEHIBE
    return response.data;
  }

  // 🔹 REGISTER
  async function register(data) {
    const response = await registerApi(data);
    return response.data;
  }

  // 🔹 LOGOUT
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!token,
        role: user?.role,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}