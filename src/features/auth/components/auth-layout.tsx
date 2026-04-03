"use client";

import { ReactNode } from "react";
import Image from "next/image";
import AuthRightImage from "./auth-background-section";

interface AuthLayoutProps {
  children: ReactNode;
  showRightImage?: boolean;
  backgroundClass?: string;
  loading?: boolean;
}

export default function AuthLayout({
  children,
  showRightImage = true,
  backgroundClass = "bg-white",
  loading = false,
}: AuthLayoutProps) {
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-32 w-32 border-t-4 border-b-4 border-green-700"></div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col md:flex-row ${backgroundClass} relative`}
    >
      {/* Logo */}
      <div className="absolute top-4 left-4 w-[180px] z-10">
        <Image
          src="/images/logo.png"
          alt="Hoàn Duy Webiste Logo"
          width={180}
          height={60}
          priority
          className="object-contain h-auto w-full"
        />
      </div>

      {/* Left: Form Content */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 py-8 md:py-0">
        {children}
      </div>

      {/* Right: Image */}
      {showRightImage && <AuthRightImage />}
    </div>
  );
}
