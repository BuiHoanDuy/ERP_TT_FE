import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { toast } from "sonner";

interface UseSessionCheckOptions {
  redirectTo?: string;
  requireAuth?: boolean;
  onUnauthenticated?: () => void;
  onAuthenticated?: () => void;
}

export const useSessionCheck = (options: UseSessionCheckOptions = {}) => {
  const {
    redirectTo,
    requireAuth = true,
    onUnauthenticated,
    onAuthenticated,
  } = options;

  const router = useRouter();
  const { user, isLoading } = useSelector((state: RootState) => state.auth);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || isLoading) return;

    if (user) {
      if (redirectTo) {
        router.replace(redirectTo);
      } else {
        router.replace("/dashboard");
      }
      onAuthenticated?.();
    } else if (requireAuth) {
      router.replace("/auth/sign-in");
      onUnauthenticated?.();
      toast.error("Vui lòng đăng nhập để tiếp tục");
    }
  }, [
    user,
    isLoading,
    isClient,
    router,
    redirectTo,
    requireAuth,
    onAuthenticated,
    onUnauthenticated,
  ]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    error: null,
    isClient,
  };
};
