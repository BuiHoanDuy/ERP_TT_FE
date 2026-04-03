import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import {
  useUpdateNotificationSettingMutation,
  useGetNotificationSettingQuery,
} from "@/store/features/notification/notificationApi";
import {
  notificationTypeFormSchema,
  NotificationTypeFormData,
  NOTIFICATION_VALIDATION_LIMITS,
} from "@/utils/validation";
import {
  FormAlert,
  FormCard,
  TextField,
  SaveButton,
} from "./shared-components";

export interface NotificationType {
  value: string;
  label: string;
  title: string;
  description: string;
}

interface NotificationTypeFormProps {
  notificationType: string;
  typeInfo: NotificationType;
}

const NumberField = ({
  name,
  label,
  placeholder,
  min,
  max,
  isEnabled,
  form,
}: {
  name: "maxRetry" | "maxRetentionDays";
  label: string;
  placeholder: string;
  min: number;
  max: number;
  isEnabled: boolean;
  form: any;
}) => (
  <TextField
    control={form.control}
    name={name}
    label={label}
    placeholder={isEnabled ? placeholder : "Không áp dụng"}
    type="number"
    min={min}
    max={max}
    required={isEnabled}
    disabled={!isEnabled}
    value={isEnabled ? form.watch(name) || "" : ""}
    onChange={(e) => {
      const value = e.target.value;
      const numericValue = value === "" ? 0 : parseInt(value) || 0;
      form.setValue(name, numericValue, { shouldDirty: true });

      if (isEnabled && numericValue > 0) {
        form.clearErrors(name);
      }
    }}
  />
);

export const NotificationTypeForm = ({
  notificationType,
  typeInfo,
}: NotificationTypeFormProps) => {
  const [updateNotificationSetting, { isLoading: isUpdating }] =
    useUpdateNotificationSettingMutation();
  const {
    data: notificationData,
    isLoading,
    refetch,
  } = useGetNotificationSettingQuery({
    notificationType,
  });

  const form = useForm<NotificationTypeFormData>({
    resolver: zodResolver(notificationTypeFormSchema),
    defaultValues: {
      maxRetry: 0,
      maxRetentionDays: 0,
      isEnabled: false,
    },
  });

  const isEnabled = form.watch("isEnabled");
  const isDirty = form.formState.isDirty;

  useEffect(() => {
    if (!isEnabled) {
      form.setValue("maxRetry", 0, { shouldDirty: true });
      form.setValue("maxRetentionDays", 0, { shouldDirty: true });
    }
  }, [isEnabled, form]);

  useEffect(() => {
    if (notificationData?.succeeded && notificationData.data) {
      form.reset({
        maxRetry: notificationData.data.maxRetry || 0,
        maxRetentionDays: notificationData.data.maxRetentionDays || 0,
        isEnabled: notificationData.data.isEnabled,
      });
    }
  }, [notificationData, form]);

  const handleSubmit = async (data: NotificationTypeFormData) => {
    try {
      const submitData = {
        notificationType,
        maxRetry: data.isEnabled ? data.maxRetry : 0,
        maxRetentionDays: data.isEnabled ? data.maxRetentionDays : 0,
        isEnabled: data.isEnabled,
      };

      await updateNotificationSetting(submitData).unwrap();
      form.clearErrors();
      refetch();

      form.reset(data, { keepValues: true });

      const successMessage = data.isEnabled
        ? "Cấu hình thành công!"
        : "Tắt thông báo thành công!";
      toast.success(successMessage);
    } catch (error: any) {
      if (error?.status === 400 && error?.data?.data) {
        const backendErrors = error.data.data;
        Object.keys(backendErrors).forEach((field) => {
          const fieldErrors = backendErrors[field];
          if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
            form.setError(field as keyof NotificationTypeFormData, {
              type: "server",
              message: fieldErrors[0],
            });
          }
        });
      } else {
        form.setError("root", {
          type: "server",
          message: error?.data?.message || "Có lỗi xảy ra khi cấu hình",
        });
      }
    }
  };

  const handleSaveClick = async (e: React.FormEvent) => {
    e.preventDefault();
    form.clearErrors();

    const data = form.getValues();

    if (data.isEnabled) {
      let hasValidationError = false;

      if (!data.maxRetry || data.maxRetry === 0) {
        form.setError("maxRetry", {
          type: "validation",
          message: "Chưa nhập số lần gửi tối đa",
        });
        hasValidationError = true;
      } else if (data.maxRetry <= 0) {
        form.setError("maxRetry", {
          type: "validation",
          message: "Số lần gửi tối đa phải lớn hơn 0",
        });
        hasValidationError = true;
      }

      if (!data.maxRetentionDays || data.maxRetentionDays === 0) {
        form.setError("maxRetentionDays", {
          type: "validation",
          message: "Chưa nhập số ngày lưu tối đa",
        });
        hasValidationError = true;
      } else if (data.maxRetentionDays <= 0) {
        form.setError("maxRetentionDays", {
          type: "validation",
          message: "Số ngày lưu tối đa phải lớn hơn 0",
        });
        hasValidationError = true;
      }

      if (hasValidationError) {
        return;
      }
    }

    const isValid = await form.trigger();
    if (!isValid) return;

    await handleSubmit(data);
  };

  return (
    <FormCard title={typeInfo.title} description={typeInfo.description}>
      <Form {...form}>
        <form onSubmit={handleSaveClick} className="space-y-4" noValidate>
          {form.formState.errors.root && (
            <FormAlert
              type="error"
              message={form.formState.errors.root.message!}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <NumberField
              name="maxRetry"
              label="Số lần gửi tối đa"
              placeholder="Nhập số lần"
              min={NOTIFICATION_VALIDATION_LIMITS.MAX_RETRY.min}
              max={NOTIFICATION_VALIDATION_LIMITS.MAX_RETRY.max}
              isEnabled={isEnabled}
              form={form}
            />

            <NumberField
              name="maxRetentionDays"
              label="Số ngày lưu tối đa"
              placeholder="Nhập số ngày"
              min={NOTIFICATION_VALIDATION_LIMITS.RETENTION_DAYS.min}
              max={NOTIFICATION_VALIDATION_LIMITS.RETENTION_DAYS.max}
              isEnabled={isEnabled}
              form={form}
            />
          </div>

          <FormField
            control={form.control}
            name="isEnabled"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between">
                <div className="space-y-0.5">
                  <FormLabel className="text-sm">
                    Cho phép người dùng bật tắt thông báo
                  </FormLabel>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={(checked) => {
                      field.onChange(checked);
                      form.setValue("isEnabled", checked, {
                        shouldDirty: true,
                      });
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <SaveButton
            isLoading={isLoading || isUpdating}
            onClick={handleSaveClick}
            disabled={!isDirty || isLoading || isUpdating}
          />
        </form>
      </Form>
    </FormCard>
  );
};
