


import React, { createContext, useState, useEffect, ReactNode } from 'react';
import apiClient, { ServerStartupError } from '@/api/client';
import { User } from '@/types/types';
import storage from '@/lib/storage';
import { Alert } from 'react-native';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticating: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  updateUser: (updatedUserData: Partial<User>) => Promise<void>;
  updateUsername: (newUsername: string) => Promise<void>;
  redirectPath: string | null;
  setRedirectPath: (path: string | null) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [redirectPath, setRedirectPath] = useState<string | null>(null);

  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const storedToken = await storage.getItem('token');
        const storedUser = await storage.getItem('user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {
        console.error("Failed to load auth data from storage", e);
      } finally {
        setIsLoading(false);
      }
    };

    loadAuthData();
  }, []);

  const handleAuthSuccess = async (data: { token: string; user: User }) => {
    setToken(data.token);
    setUser(data.user);
    await storage.setItem('token', data.token);
    await storage.setItem('user', JSON.stringify(data.user));
    apiClient.defaults.headers.common.Authorization = `Bearer ${data.token}`;
  };

  const signIn = async (username: string, password: string) => {
    setIsAuthenticating(true);
    try {
        const response = await apiClient.post('/login', { username, password });
        await handleAuthSuccess(response.data);
    } finally {
        setIsAuthenticating(false);
    }
  };

  const signUp = async (username: string, password: string) => {
    setIsAuthenticating(true);
    try {
        const response = await apiClient.post('/register', { username, password });
        await handleAuthSuccess(response.data);
    } finally {
        setIsAuthenticating(false);
    }
  };

  const signOut = async () => {
    setUser(null);
    setToken(null);
    await storage.removeItem('token');
    await storage.removeItem('user');
    delete apiClient.defaults.headers.common.Authorization;
  };

  const updateUser = async (updatedUserData: Partial<User>) => {
    if (!user) return;
    const newUser = { ...user, ...updatedUserData };
    setUser(newUser);
    await storage.setItem('user', JSON.stringify(newUser));
  };

  const updateUsername = async (newUsername: string) => {
    if (!user) throw new Error("Not authenticated");
    try {
        const response = await apiClient.post('/user/username', { username: newUsername });
        const { user: updatedUser, token: updatedToken } = response.data;
        await handleAuthSuccess({ user: updatedUser, token: updatedToken });
        Alert.alert("Success", "Username updated! The app will now use your new identity.");
    } catch (error: any) {
        if (error instanceof ServerStartupError) {
            Alert.alert("Connecting to Server", error.message);
        } else {
            const message = error.response?.data?.message || "An unexpected error occurred.";
            Alert.alert("Update Failed", message);
        }
        throw error;
    }
  };


  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAuthenticating, signIn, signUp, signOut, updateUser, updateUsername, redirectPath, setRedirectPath }}>
      {children}
    </AuthContext.Provider>
  );
};