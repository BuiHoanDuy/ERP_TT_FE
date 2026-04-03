import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import {
  useConfigureEmailSettingsMutation,
  useGetEmailSettingsQuery,
} from "@/store/features/notification/notificationApi";
import { emailConfigFormSchema, EmailConfigFormData } from "@/utils/validation";
import {
  RequiredLabel,
  FormAlert,
  FormCard,
  TextField,
  SaveButton,
} from "./shared-components";

const PasswordField = ({
  field,
  fieldState,
  showPassword,
  onTogglePassword,
  form,
}: {
  field: any;
  fieldState: any;
  showPassword: boolean;
  onTogglePassword: () => void;
  form: any;
}) => (
  <FormItem>
    <RequiredLabel>Mật khẩu</RequiredLabel>
    <FormControl>
      <div className="relative">
        <Input
          type={showPassword ? "text" : "password"}
          placeholder="Nhập mật khẩu email"
          className={`h-8 pr-10 ${fieldState.error ? "border-red-500 focus:border-red-500" : ""}`}
          {...field}
          autoComplete="off"
          onChange={(e) => {
            field.onChange(e);
            form.setValue("password", e.target.value, { shouldDirty: true });

            if (e.target.value.trim() !== "") {
              form.clearErrors("password");
            }
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute right-0 top-0 h-8 w-8 px-2 hover:bg-transparent"
          onClick={onTogglePassword}
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4 text-gray-500" />
          ) : (
            <Eye className="h-4 w-4 text-gray-500" />
          )}
        </Button>
      </div>
    </FormControl>
    <FormMessage className="text-red-500 text-xs" />
  </FormItem>
);

export const EmailConfigForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [configureEmail, { isLoading: isConfiguring }] =
    useConfigureEmailSettingsMutation();
  const { data: emailSettings, isLoading: isLoadingSettings } =
    useGetEmailSettingsQuery();

  const form = useForm<EmailConfigFormData>({
    resolver: zodResolver(emailConfigFormSchema),
    defaultValues: {
      host: "",
      port: undefined,
      email: "",
      password: "",
    },
  });

  const isDirty = form.formState.isDirty;

  useEffect(() => {
    if (emailSettings?.succeeded && emailSettings.data) {
      form.reset({
        host: emailSettings.data.host || "",
        port: emailSettings.data.port || undefined,
        email: emailSettings.data.email || "",
        password: emailSettings.data.password || "",
      });
    }
  }, [emailSettings, form]);

  const handleSubmit = async (data: EmailConfigFormData) => {
    try {
      await configureEmail(data).unwrap();
      form.clearErrors();
      form.reset(data, { keepValues: true });
      toast.success("Cấu hình email thành công!");
    } catch (error: any) {
      if (error?.status === 400 && error?.data?.data) {
        const backendErrors = error.data.data;
        Object.keys(backendErrors).forEach((field) => {
          const fieldErrors = backendErrors[field];
          if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
            form.setError(field as keyof EmailConfigFormData, {
              type: "server",
              message: fieldErrors[0],
            });
          }
        });
      } else {
        form.setError("root", {
          type: "server",
          message: error?.data?.message || "Có lỗi xảy ra khi cấu hình email",
        });
      }
    }
  };

  const handleSaveClick = async (e: React.FormEvent) => {
    e.preventDefault();
    form.clearErrors();

    const formData = form.getValues();

    let hasValidationError = false;

    if (!formData.host || formData.host.trim() === "") {
      form.setError("host", {
        type: "validation",
        message: "Chưa nhập host",
      });
      hasValidationError = true;
    }

    if (!formData.port) {
      form.setError("port", {
        type: "validation",
        message: "Chưa nhập port",
      });
      hasValidationError = true;
    }

    if (!formData.email || formData.email.trim() === "") {
      form.setError("email", {
        type: "validation",
        message: "Chưa nhập email",
      });
      hasValidationError = true;
    }

    if (!formData.password || formData.password.trim() === "") {
      form.setError("password", {
        type: "validation",
        message: "Chưa nhập mật khẩu",
      });
      hasValidationError = true;
    }

    if (hasValidationError) {
      return;
    }

    const isValid = await form.trigger();
    if (!isValid) return;

    await handleSubmit(formData);
  };

  return (
    <FormCard title="CẤU HÌNH EMAIL" description="Thông tin cấu hình email gửi">
      <Form {...form}>
        <form onSubmit={handleSaveClick} className="space-y-4" noValidate>
          {form.formState.errors.root && (
            <FormAlert
              type="error"
              message={form.formState.errors.root.message!}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              control={form.control}
              name="host"
              label="Host"
              placeholder="Nhập host (ví dụ: smtp.gmail.com)"
              required
              onChange={(e) => {
                form.setValue("host", e.target.value, { shouldDirty: true });

                if (e.target.value.trim() !== "") {
                  form.clearErrors("host");
                }
              }}
            />

            <FormField
              control={form.control}
              name="port"
              render={({ fieldState }) => (
                <FormItem>
                  <RequiredLabel>Port</RequiredLabel>
                  <FormControl>
                    <Input
                      type="text"
                      numericOnly
                      placeholder="Nhập cổng (ví dụ: 587)"
                      className={`h-8 ${fieldState.error ? "border-red-500 focus:border-red-500" : ""}`}
                      autoComplete="off"
                      value={form.watch("port") || ""}
                      onChange={(e) => {
                        const sanitized = e.target.value.replace(/\D+/g, "");
                        const numericValue =
                          sanitized === "" ? 0 : parseInt(sanitized) || 0;
                        form.setValue("port", numericValue, {
                          shouldDirty: true,
                        });
                        if (numericValue > 0) {
                          form.clearErrors("port");
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField
              control={form.control}
              name="email"
              label="Email"
              placeholder="Nhập email (ví dụ: user@gmail.com)"
              type="email"
              required
              onChange={(e) => {
                form.setValue("email", e.target.value, { shouldDirty: true });

                if (e.target.value.trim() !== "") {
                  form.clearErrors("email");
                }
              }}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <PasswordField
                  field={field}
                  fieldState={fieldState}
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword(!showPassword)}
                  form={form}
                />
              )}
            />
          </div>

          <SaveButton
            isLoading={isConfiguring || isLoadingSettings}
            disabled={!isDirty || isConfiguring || isLoadingSettings}
            onClick={handleSaveClick}
          />
        </form>
      </Form>
    </FormCard>
  );
};
