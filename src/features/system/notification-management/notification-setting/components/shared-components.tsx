import {
  FormLabel,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import { Save } from "lucide-react";

interface RequiredLabelProps {
  children: React.ReactNode;
}

export const RequiredLabel = ({ children }: RequiredLabelProps) => (
  <FormLabel className="text-sm">
    {children} <span className="text-red-500">*</span>
  </FormLabel>
);

interface FormAlertProps {
  type: "success" | "error";
  message: string;
}

export const FormAlert = ({ type, message }: FormAlertProps) => {
  if (type === "success") {
    return (
      <Alert className="bg-green-50 border-green-200 text-green-800">
        <Icons.check className="h-4 w-4" />
        {message}
      </Alert>
    );
  }

  return (
    <Alert variant="destructive">
      <Icons.warning className="h-4 w-4" />
      {message}
    </Alert>
  );
};

interface FormCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export const FormCard = ({ title, description, children }: FormCardProps) => (
  <Card className="border shadow-sm rounded-md">
    <CardContent>
      <div className="mb-4">
        <h3 className="text-2xl font-bold mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </CardContent>
  </Card>
);

interface TextFieldProps {
  control: any;
  name: string;
  label: string;
  placeholder: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  min?: number;
  max?: number;
  value?: any;
  onChange?: (e: any) => void;
}

export const TextField = ({
  control,
  name,
  label,
  placeholder,
  type = "text",
  required = false,
  disabled = false,
  min,
  max,
  value,
  onChange,
}: TextFieldProps) => (
  <FormField
    control={control}
    name={name}
    render={({ field, fieldState }) => (
      <FormItem>
        {required ? (
          <RequiredLabel>{label}</RequiredLabel>
        ) : (
          <FormLabel className="text-sm text-muted-foreground">
            {label}
          </FormLabel>
        )}
        <FormControl>
          <Input
            type={type}
            min={min}
            max={max}
            placeholder={placeholder}
            className={`h-8 ${fieldState.error ? "border-red-500 focus:border-red-500" : ""}`}
            autoComplete="off"
            disabled={disabled}
            {...field}
            value={value !== undefined ? value : field.value || ""}
            onChange={onChange || field.onChange}
          />
        </FormControl>
        <FormMessage className="text-red-500 text-xs" />
      </FormItem>
    )}
  />
);

interface SaveButtonProps {
  isLoading: boolean;
  disabled?: boolean;
  loadingText?: string;
  children?: React.ReactNode;
  onClick?: (e: React.FormEvent) => void;
}

export const SaveButton = ({
  isLoading,
  disabled = false,
  loadingText = "Đang lưu...",
  children = "Lưu",
  onClick,
}: SaveButtonProps) => (
  <div className="flex justify-start">
    <Button
      type="submit"
      disabled={isLoading || disabled}
      className={`${
        isLoading || disabled
          ? "bg-gray-400 cursor-not-allowed"
          : "bg-green-600 hover:bg-green-700 cursor-pointer"
      } text-white`}
      size="sm"
      onClick={onClick}
    >
      <Save className="w-3 h-3 mr-1" />
      {isLoading ? loadingText : children}
    </Button>
  </div>
);
