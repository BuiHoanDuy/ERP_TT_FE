"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { otpSchema, type OtpSchema } from "@/features/auth/validations/schema";
import OTPInput from "./OTPInput";
import { Button } from "@/components/ui/button";
import { ErrorIcon } from "@/components/icons/ErrorIcon";
import { CardFooter } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

export interface OtpFormProps {
  onSubmit: (values: OtpSchema) => void;
  onResend: () => void;
  isSubmitting: boolean;
  canResend: boolean;
  timeLeft: number;
}

export default function OtpForm({
  onSubmit,
  onResend,
  isSubmitting,
  canResend,
  timeLeft,
}: OtpFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpSchema>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex justify-center">
        <Controller
          control={control}
          name="otp"
          render={({ field }) => (
            <OTPInput
              {...field}
              hasError={!!errors.otp}
              maxLength={6}
              autoFocus
              disabled={isSubmitting}
            />
          )}
        />
      </div>

      {errors.otp && (
        <p className="text-sm text-red-500 text-center mt-2 flex items-center justify-center">
          <ErrorIcon className="w-4 h-4 mr-1" />
          {errors.otp.message}
        </p>
      )}

      <div className="text-center text-sm mt-2 text-gray-600">
        {timeLeft > 0 ? (
          <>
            Mã OTP sẽ hết hạn sau{" "}
            <span className="text-green-700 font-semibold">
              {formatTime(timeLeft)}
            </span>
          </>
        ) : (
          <>
            Bạn chưa nhận được mã?{" "}
            {canResend && (
              <Button
                type="button"
                onClick={onResend}
                className="ml-2 text-green-700 font-semibold bg-transparent hover:underline cursor-pointer"
                variant="ghost"
              >
                Gửi lại
              </Button>
            )}
          </>
        )}
      </div>

      <CardFooter className="p-0 pt-6 flex flex-col gap-4">
        <Button
          type="submit"
          className="w-full bg-[#336310] text-white hover:bg-[#4e7c26] transition-colors duration-200 cursor-pointer flex items-center justify-center"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Spinner />
              Đang gửi...
            </div>
          ) : (
            "Xác nhận"
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          className="w-full text-green-700 hover:underline cursor-pointer"
          onClick={() => (location.href = "/auth/sign-in")}
        >
          ← Quay lại trang đăng nhập
        </Button>
      </CardFooter>
    </form>
  );
}
