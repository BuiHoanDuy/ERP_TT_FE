"use client";

import { redirect } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import dotenv from "dotenv";

dotenv.config();
export default function Page() {
  const { user, isLoading } = useSelector((state: RootState) => state.auth);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || isLoading) return;

    if (!user) {
      redirect("/auth/sign-in");
    } else {
      redirect("/dashboard");
    }
  }, [user, isLoading, isClient]);

  // Return null during server-side rendering and initial client load
  if (!isClient) {
    return null;
  }

  return null;
}
