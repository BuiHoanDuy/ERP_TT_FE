"use client";

import { createContext, useContext, ReactNode } from "react";
import { User } from "@/types/user";
import { BaseResponse } from "@/types/response";
import {
  useSignInMutation,
  useSignOutMutation,
} from "@/store/features/auth/authApi";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@/store/slices/authSlice";
import { RootState } from "@/store/store";

interface AuthContextType {
  user: User | null;
  signIn: (email: string, password: string) => Promise<User | null>;
  signOut: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  signIn: async () => null,
  signOut: async () => {},
  isLoading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isLoading } = useSelector((state: RootState) => state.auth);
  const [signInMutation] = useSignInMutation();
  const [signOutMutation] = useSignOutMutation();
  const dispatch = useDispatch();

  const signIn = async (email: string, password: string) => {
    try {
      const response: BaseResponse<User> = await signInMutation({
        email,
        password,
      }).unwrap();
      if (!response.succeeded) {
        throw new Error(response.message || "Sign in failed");
      }
      return response.data;
    } catch (error: any) {
      console.error("Sign in failed:", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await signOutMutation().unwrap();
      dispatch(logout());
      // The cache reset is handled in the mutation's onQueryStarted
    } catch (error) {
      console.error("Sign out failed:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user: user || null, signIn, signOut, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
