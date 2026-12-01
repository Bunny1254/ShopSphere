
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import API from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("shopsphere_token")
  );
  const [loading, setLoading] = useState(true);

  // Save authentication information
  const saveAuth = (authToken, userData) => {
    localStorage.setItem("shopsphere_token", authToken);
    localStorage.setItem(
      "shopsphere_user",
      JSON.stringify(userData)
    );

    setToken(authToken);
    setUser(userData);
  };

  // REGISTER
  const register = async (userData) => {
    try {
      const response = await API.post(
        "/auth/register",
        userData
      );

      const { token: authToken, user: userDataResponse } =
        response.data;

      saveAuth(authToken, userDataResponse);

      return {
        success: true,
        user: userDataResponse,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Registration failed. Please try again.",
      };
    }
  };

  // LOGIN
  const login = async (credentials) => {
    try {
      const response = await API.post(
        "/auth/login",
        credentials
      );

      const { token: authToken, user: userData } =
        response.data;

      saveAuth(authToken, userData);

      return {
        success: true,
        user: userData,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Login failed. Please check your credentials.",
      };
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("shopsphere_token");
    localStorage.removeItem("shopsphere_user");

    setToken(null);
    setUser(null);
  };
  // Update user data in React state and local storage
const updateUser = (userData) => {
  setUser(userData);
  localStorage.setItem("shopsphere_user", JSON.stringify(userData));
};

  // VALIDATE EXISTING LOGIN ON PAGE REFRESH
  const checkAuth = useCallback(async () => {
    const storedToken = localStorage.getItem("shopsphere_token");

    if (!storedToken) {
      setToken(null);
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await API.get("/auth/me");

      setToken(storedToken);
      setUser(response.data.user);

      localStorage.setItem(
        "shopsphere_user",
        JSON.stringify(response.data.user)
      );
    } catch (error) {
      localStorage.removeItem("shopsphere_token");
      localStorage.removeItem("shopsphere_user");

      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const value = {
  user,
  token,
  loading,
  isAuthenticated: Boolean(user && token),
  isAdmin: user?.role === "admin",
  register,
  login,
  logout,
  updateUser,
};

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// CUSTOM AUTHENTICATION HOOK
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider"
    );
  }

  return context;
}
