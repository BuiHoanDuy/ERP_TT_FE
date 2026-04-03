"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuth";
import UserAuthForm from "./components/user-auth-form";
import { Card, CardContent } from "@/components/ui/card";
import AuthLayout from "./components/auth-layout";

export default function SignInViewPage() {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();
  const [hideWelcome, setHideWelcome] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/dashboard");
    }
  }, [user, isLoading, router]);

  if (isLoading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <AuthLayout>
      <div className="w-full max-w-lg space-y-8">
        <div className="bg-white rounded-2xl  p-8  transform transition-all duration-300 ">
          {/* Card */}
          <Card className="w-full shadow-none border-none bg-transparent">
            <CardContent className="p-0">
              {!hideWelcome && (
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    Chào mừng trở lại!
                  </h1>
                  <p className="text-gray-600 text-base">
                    Nhập thông tin của bạn để đăng nhập vào tài khoản
                  </p>
                </div>
              )}
              <UserAuthForm setHideWelcome={setHideWelcome} />
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthLayout>
  );
}
