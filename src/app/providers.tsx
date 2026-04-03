"use client";

import { Provider } from "react-redux";
import { store } from "@/store/store";
import { useAuthStore } from "@/hooks/useAuth";

function AuthInitializer({ children }: { children: React.ReactNode }) {
  // Initialize auth state
  useAuthStore();

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthInitializer>{children}</AuthInitializer>
    </Provider>
  );
}
