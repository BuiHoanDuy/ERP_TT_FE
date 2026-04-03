"use client";

import { Metadata } from "next";
import Image from "next/image";
import { useAuthStore } from "@/hooks/useAuth";
import UserAuthForm from "./user-auth-form";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Authentication",
  description: "Authentication forms built using the components.",
};

export default function SignInViewPage() {
  const { user, isLoading } = useAuthStore();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If user is authenticated but not showing trust dialog, show loading
  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Header */}
      <header className="relative z-20 flex items-center justify-between p-6">
        <div className="flex items-center">
          <Image src="/logo.png" alt="Logo" width={120} height={120} priority />
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex items-center justify-center min-h-[calc(100vh-120px)] px-4">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Chào mừng trở lại
              </h1>
              <p className="text-gray-600">
                Nhập thông tin của bạn để đăng nhập
                <br />
                vào tài khoản
              </p>
            </div>

            <UserAuthForm />

            <div className="text-center mt-6">
              <Link
                href="/auth/forgot-password"
                className="text-primary hover:opacity-70 text-sm font-medium transition-colors"
              >
                Quên mật khẩu?
              </Link>
            </div>
          </div>

          {/* Footer */}
          <footer className="text-center mt-8">
            <p className="text-sm text-gray-500">
              Bằng cách nhấp tiếp tục, bạn đồng ý với{" "}
              <a
                href="/terms"
                className="hover:text-primary underline underline-offset-4 transition-colors"
              >
                Điều khoản dịch vụ
              </a>{" "}
              và{" "}
              <a
                href="/privacy"
                className="hover:text-primary underline underline-offset-4 transition-colors"
              >
                Chính sách bảo mật
              </a>
              .
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
