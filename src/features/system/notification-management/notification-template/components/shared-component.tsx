import React, { useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CKEditorComponent } from "@/components/ui/ckeditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { AlertModal } from "@/components/modal/alert-modal";

// Hàm tiện ích để loại bỏ thẻ HTML và đếm số ký tự
const stripHtmlAndCount = (html: string): number => {
  return html.replace(/<[^>]*>/g, "").length;
};

// Schema xác thực chung
export const templateSchema = z.object({
  note: z
    .string()
    .max(1000, "Ghi chú không được vượt quá 1,000 ký tự")
    .optional(),
  subject: z
    .string()
    .min(1, "Tiêu đề không được để trống")
    .refine((val) => stripHtmlAndCount(val) <= 500, {
      message: "Tiêu đề không được vượt quá 500 ký tự",
    }),
  body: z
    .string()
    .min(1, "Nội dung không được để trống")
    .refine((val) => stripHtmlAndCount(val) <= 10000, {
      message: "Nội dung không được vượt quá 10,000 ký tự",
    }),
});

// Cấu hình chung cho CKEditor
export const ckEditorConfig = {
  toolbar: "Full",
  extraPlugins:
    "uploadimage,exportpdf,copyformatting,div,forms,language,pagebreak,preview,templates,showblocks,showborders,specialchar,tableselection,tabletools,font,colordialog,smiley,newpage,scayt,selectall,pastefromgdocs,pastefromlibreoffice,maximize,resize",
  removePlugins: "",
  removeButtons: "Save,Print,Iframe,Anchor,About",
  allowedContent: true,
  extraAllowedContent: "*(*);*{*}",
  language: "vi",
  filebrowserUploadUrl: "/api/upload",
  uploadUrl: "/api/upload",
  font_names:
    "Arial/Arial, Helvetica, sans-serif;Times New Roman/Times New Roman, Times, serif;Courier New/Courier New, Courier, monospace;Georgia/Georgia, serif;Verdana/Verdana, Geneva, sans-serif;Trebuchet MS/Trebuchet MS, Helvetica, sans-serif;Tahoma/Tahoma, Geneva, sans-serif;Comic Sans MS/Comic Sans MS, cursive;Impact/Impact, Charcoal, sans-serif;Lucida Sans Unicode/Lucida Sans Unicode, Lucida Grande, sans-serif",
  fontSize_sizes:
    "8/8px;9/9px;10/10px;11/11px;12/12px;14/14px;16/16px;18/18px;20/20px;22/22px;24/24px;26/26px;28/28px;36/36px;48/48px;72/72px",
  fontSize_defaultLabel: "14px",
  font_defaultLabel: "Arial",
  scayt_autoStartup: false,
  colorButton_enableMore: true,
  colorButton_colors:
    "000,800000,8B4513,2F4F4F,008080,000080,4B0082,696969,B22222,A52A2A,DAA520,006400,40E0D0,0000CD,800080,808080,F00,FF8C00,FFD700,008000,0FF,00F,EE82EE,A9A9A9,FFA07A,FFA500,FFFF00,00FF00,AFEEEE,ADD8E6,DDA0DD,D3D3D3,FFF0F5,FAEBD7,FFFFE0,F0FFF0,F0FFFF,F0F8FF,E6E6FA,FFF",
  resize_enabled: true,
};

// Thành phần nhập liệu nội dung thông báo (subject và body)
export const NotificationContentForm: React.FC = () => {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<{
    subject: string;
    body: string;
    note?: string;
  }>();
  const subjectRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const watchedSubject = watch("subject");
  const watchedBody = watch("body");

  // Cuộn đến trường lỗi khi có lỗi
  React.useEffect(() => {
    if (errors.subject && subjectRef.current) {
      subjectRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      toast.error(errors.subject.message);
    } else if (errors.body && bodyRef.current) {
      bodyRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error(errors.body.message);
    }
  }, [errors.subject, errors.body]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Nội dung thông báo</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2" ref={subjectRef}>
          <Label className="text-sm font-semibold text-gray-700 uppercase">
            TIÊU ĐỀ *
          </Label>
          <Controller
            name="subject"
            control={control}
            render={({ field }) => (
              <CKEditorComponent
                value={field.value}
                onChange={(value: string) => {
                  const plainTextLength = stripHtmlAndCount(value);
                  if (plainTextLength <= 500) {
                    field.onChange(value);
                  } else {
                    toast.warning("Tiêu đề đã đạt giới hạn 500 ký tự.");
                  }
                }}
                placeholder="Nhập tiêu đề thông báo..."
                className={errors.subject ? "border-red-500" : ""}
                minHeight="120px"
                config={{
                  ...ckEditorConfig,
                  height: 120,
                  resize_minWidth: 450,
                  resize_maxWidth: 1000,
                  resize_minHeight: 120,
                  resize_maxHeight: 800,
                }}
              />
            )}
          />
          {errors.subject?.message && (
            <p className="text-red-500 text-sm">{errors.subject.message}</p>
          )}
          <p className="text-xs text-gray-500">
            Tối đa 500 ký tự. Hiện tại:{" "}
            {stripHtmlAndCount(watchedSubject || "")}/500
          </p>
        </div>

        <div className="space-y-2" ref={bodyRef}>
          <Label className="text-sm font-semibold text-gray-700 uppercase">
            NỘI DUNG *
          </Label>
          <Controller
            name="body"
            control={control}
            render={({ field }) => (
              <CKEditorComponent
                value={field.value}
                onChange={(value: string) => {
                  const plainTextLength = stripHtmlAndCount(value);
                  if (plainTextLength <= 10000) {
                    field.onChange(value);
                  } else {
                    toast.warning("Nội dung đã đạt giới hạn 10,000 ký tự.");
                  }
                }}
                placeholder="Nhập nội dung thông báo..."
                className={errors.body ? "border-red-500" : ""}
                minHeight="500px"
                config={{
                  ...ckEditorConfig,
                  height: 500,
                  resize_minWidth: 450,
                  resize_maxWidth: 1000,
                  resize_minHeight: 500,
                  resize_maxHeight: 1200,
                }}
              />
            )}
          />
          {errors.body?.message && (
            <p className="text-red-500 text-sm">{errors.body.message}</p>
          )}
          <p className="text-xs text-gray-500">
            Tối đa 10,000 ký tự. Hiện tại:{" "}
            {stripHtmlAndCount(watchedBody || "")}/10,000
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

// Thành phần nhập ghi chú
export const NoteForm: React.FC = () => {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<{
    subject: string;
    body: string;
    note?: string;
  }>();
  const noteRef = useRef<HTMLDivElement>(null);

  const watchedNote = watch("note");

  // Cuộn đến trường lỗi khi có lỗi
  React.useEffect(() => {
    if (errors.note && noteRef.current) {
      noteRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error(errors.note.message);
    }
  }, [errors.note]);

  return (
    <div className="space-y-2" ref={noteRef}>
      <Label className="text-sm font-semibold text-gray-700 uppercase">
        GHI CHÚ
      </Label>
      <Controller
        name="note"
        control={control}
        render={({ field }) => (
          <Textarea
            {...field}
            onChange={(e) => {
              const value = e.target.value;
              if (value.length <= 1000) {
                field.onChange(value);
              } else {
                toast.warning("Ghi chú đã đạt giới hạn 1,000 ký tự.");
              }
            }}
            placeholder="Nhập ghi chú cho mẫu thông báo..."
            className={`min-h-[120px] resize-none ${errors.note ? "border-red-500" : ""}`}
          />
        )}
      />
      {errors.note?.message && (
        <p className="text-red-500 text-sm">{errors.note.message}</p>
      )}
      <p className="text-xs text-gray-500">
        Tối đa 1,000 ký tự. Hiện tại: {watchedNote?.length || 0}/1,000
      </p>
    </div>
  );
};

// Thành phần nút điều hướng và submit
export const FormActions: React.FC<{
  isSubmitting: boolean;
  submitLabel: string;
}> = ({ isSubmitting, submitLabel }) => {
  const router = useRouter();
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const handleBack = () => {
    setIsAlertOpen(true); // mở modal
  };

  const handleConfirmLeave = () => {
    setIsAlertOpen(false);
    router.push(
      "/system/notification-management/notification-template-management"
    );
  };

  return (
    <>
      <div className="flex justify-end space-x-4 pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={handleBack}
          className="px-6 py-2 border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400"
          disabled={isSubmitting}
        >
          Hủy
        </Button>
        <Button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white hover:bg-blue-700"
          disabled={isSubmitting}
        >
          {isSubmitting ? `Đang ${submitLabel.toLowerCase()}...` : submitLabel}
        </Button>
      </div>

      {/* Thêm AlertModal ở đây */}
      <AlertModal
        isOpen={isAlertOpen}
        onClose={() => setIsAlertOpen(false)}
        onConfirm={handleConfirmLeave}
        loading={false}
        title="Bạn có chắc chắn muốn rời đi?"
        description="Các thay đổi chưa được lưu sẽ bị mất."
      />
    </>
  );
};
