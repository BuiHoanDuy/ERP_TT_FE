import { Controller, UseFormReturn } from "react-hook-form";
import { FormData } from "@/utils/validation";
import { PhoneInput } from "@/components/ui/phone-input";

interface ProfileFormProps {
  form: UseFormReturn<FormData>;
  onSubmit: (data: FormData) => void;
}

export function ProfileForm({ form, onSubmit }: ProfileFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-2">
      <div>
        <label className="text-sm font-medium text-gray-700">
          Tên hiển thị
        </label>
        <input
          {...register("displayName")}
          type="text"
          maxLength={200}
          placeholder="Ví dụ: Nguyễn Văn A"
          className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${errors.displayName ? "border-red-500" : ""}`}
        />
        {errors.displayName && (
          <p className="text-sm text-red-500 mt-1">
            {errors.displayName.message}
          </p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">
          Số điện thoại
        </label>
        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <PhoneInput
              {...field}
              international={true}
              className={`w-full ${errors.phone ? "border-red-500" : ""}`}
              maxLength={20}
            />
          )}
        />
        {errors.phone && (
          <p className="text-sm text-red-500 mt-1">{errors.phone.message}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">Email</label>
        <input
          {...register("email")}
          disabled
          className="w-full p-2 border rounded-md bg-gray-100 cursor-not-allowed"
        />
      </div>
    </form>
  );
}
