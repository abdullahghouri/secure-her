import { useState, useEffect, useCallback, createContext, useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_KEY = "@safeher_auth";
const USER_KEY = "@safeher_user";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  avatarIndex: number;
}

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, displayName: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<AuthUser>) => Promise<void>;
}

const defaultAuthState: AuthState = {
  isAuthenticated: false,
  isLoading: true,
  user: null,
  login: async () => false,
  register: async () => false,
  logout: async () => {},
  updateUser: async () => {},
};

export function useAuth(): AuthState {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const authToken = await AsyncStorage.getItem(AUTH_KEY);
      const userData = await AsyncStorage.getItem(USER_KEY);
      
      if (authToken && userData) {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error("Error checking auth status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const storedUsers = await AsyncStorage.getItem("@safeher_users");
      const users: Record<string, { password: string; user: AuthUser }> = storedUsers 
        ? JSON.parse(storedUsers) 
        : {};

      const userRecord = users[email.toLowerCase()];
      
      if (userRecord && userRecord.password === password) {
        await AsyncStorage.setItem(AUTH_KEY, "authenticated");
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(userRecord.user));
        setUser(userRecord.user);
        setIsAuthenticated(true);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  }, []);

  const register = useCallback(async (email: string, password: string, displayName: string): Promise<boolean> => {
    try {
      const storedUsers = await AsyncStorage.getItem("@safeher_users");
      const users: Record<string, { password: string; user: AuthUser }> = storedUsers 
        ? JSON.parse(storedUsers) 
        : {};

      const emailLower = email.toLowerCase();
      
      if (users[emailLower]) {
        return false;
      }

      const newUser: AuthUser = {
        id: Date.now().toString(),
        email: emailLower,
        displayName,
        avatarIndex: Math.floor(Math.random() * 3),
      };

      users[emailLower] = {
        password,
        user: newUser,
      };

      await AsyncStorage.setItem("@safeher_users", JSON.stringify(users));
      await AsyncStorage.setItem(AUTH_KEY, "authenticated");
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
      
      setUser(newUser);
      setIsAuthenticated(true);
      
      return true;
    } catch (error) {
      console.error("Register error:", error);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(AUTH_KEY);
      await AsyncStorage.removeItem(USER_KEY);
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Logout error:", error);
    }
  }, []);

  const updateUser = useCallback(async (updates: Partial<AuthUser>) => {
    if (!user) return;
    
    try {
      const updatedUser = { ...user, ...updates };
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      
      const storedUsers = await AsyncStorage.getItem("@safeher_users");
      if (storedUsers) {
        const users = JSON.parse(storedUsers);
        if (users[user.email]) {
          users[user.email].user = updatedUser;
          await AsyncStorage.setItem("@safeher_users", JSON.stringify(users));
        }
      }
      
      setUser(updatedUser);
    } catch (error) {
      console.error("Update user error:", error);
    }
  }, [user]);

  return {
    isAuthenticated,
    isLoading,
    user,
    login,
    register,
    logout,
    updateUser,
  };
}
