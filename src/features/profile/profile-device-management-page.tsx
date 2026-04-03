"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetUserProfileQuery } from "@/store/features/userProfile/userProfileApi";
import { userProfileSchema, FormData } from "@/utils/validation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import TrustedDevices from "./components/TrustedDevices";

export default function ProfileDevicePage() {
  const { data: user } = useGetUserProfileQuery();

  const form = useForm<FormData>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: { displayName: "", phone: "", email: "" },
    mode: "onChange",
  });

  useEffect(() => {
    if (user) {
      form.reset({
        displayName: user.displayName || user.userName || "",
        phone: user.phone || "",
        email: user.email || "",
      });
    }
  }, [user, form]);

  return (
    <div className="flex w-full flex-col space-y-4 p-4">
      <Card>
        <CardHeader>
          <CardTitle>Thiết bị đang sử dụng</CardTitle>
        </CardHeader>
        <CardContent>
          <TrustedDevices />
        </CardContent>
      </Card>
    </div>
  );
}
