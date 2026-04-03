"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import {
  useVerifyOtpMutation,
  useRequestOtpMutation,
} from "@/store/features/auth/authApi";
import AuthLayout from "./components/auth-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import OtpForm from "./components/OTPForm";
import type { OtpSchema } from "@/features/auth/validations/schema";

export default function OTPVerificationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [activationToken, setActivationToken] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [verifyOtp] = useVerifyOtpMutation();
  const [requestOtp] = useRequestOtpMutation();

  useEffect(() => {
    const emailParam = searchParams.get("email") || "";
    const tokenParam = searchParams.get("token") || "";

    if (!emailParam || !tokenParam) {
      router.replace("/auth/forgot-password");
      return;
    }

    setEmail(emailParam);
    setActivationToken(tokenParam);

    const defaultCooldown = 300; // 5 minutes
    sessionStorage.removeItem(`otp_exp_${emailParam}`);
    setTimeLeft(defaultCooldown);
  }, [searchParams, router]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const onSubmit = async ({ otp }: OtpSchema) => {
    setIsSubmitting(true);
    try {
      const res = await verifyOtp({
        token: activationToken,
        code: otp,
      }).unwrap();

      const resetToken = res.data?.resetToken;
      if (!resetToken) {
        toast.error("Không lấy được mã resetToken.");
        return;
      }
      toast.error(res.message);

      router.push(`/auth/reset-password?email=${email}&token=${resetToken}`);
    } catch (err: any) {
      toast.error(err?.data?.message || "Mã OTP không đúng.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onResend = async () => {
    setIsSubmitting(true);
    try {
      const res = await requestOtp({ email }).unwrap();
      toast.success(res.message || "Đã gửi lại OTP!");
      const exp = res.data?.expiresIn ?? 300;
      sessionStorage.setItem(
        `otp_exp_${email}`,
        (Date.now() + exp * 1000).toString()
      );
      setTimeLeft(exp);
      setCanResend(false);
      if (res.data?.activationToken) {
        setActivationToken(res.data.activationToken);
        router.replace(
          `/auth/otp-verification?email=${email}&token=${res.data.activationToken}`
        );
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Không thể gửi lại OTP.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="w-full max-w-md p-8 border rounded-2xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Nhập mã OTP
          </CardTitle>
          <p className="text-sm text-gray-600 text-center mt-2">
            Mã xác thực OTP đã được gửi đến Email của bạn
          </p>
        </CardHeader>

        <CardContent>
          <OtpForm
            onSubmit={onSubmit}
            onResend={onResend}
            isSubmitting={isSubmitting}
            canResend={canResend}
            timeLeft={timeLeft}
          />
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
