"use client";

import React, { useEffect, useRef, useState } from "react";
import { CKEditor } from "ckeditor4-react";
import { cn } from "@/lib/utils";

export interface CKEditorProps {
  value?: string;
  onChange?: (data: string) => void;
  className?: string;
  placeholder?: string;
  minHeight?: string;
  disabled?: boolean;
  config?: any;
}

export const CKEditorComponent: React.FC<CKEditorProps> = ({
  value = "",
  onChange,
  className,
  placeholder = "Start typing here...",
  minHeight = "200px",
  disabled = false,
  config = {},
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const editorRef = useRef<any>(null);
  const pendingValueRef = useRef<string | null>(null);

  const defaultConfig = {
    toolbar: [
      { name: "document", items: ["Source"] },
      {
        name: "clipboard",
        items: [
          "Cut",
          "Copy",
          "Paste",
          "PasteText",
          "PasteFromWord",
          "-",
          "Undo",
          "Redo",
        ],
      },
      { name: "editing", items: ["Find", "Replace"] },
      { name: "tools", items: ["Maximize"] },
      {
        name: "basicstyles",
        items: [
          "Bold",
          "Italic",
          "Underline",
          "Strike",
          "Subscript",
          "Superscript",
          "-",
          "RemoveFormat",
        ],
      },
      {
        name: "paragraph",
        items: [
          "NumberedList",
          "BulletedList",
          "-",
          "Outdent",
          "Indent",
          "-",
          "Blockquote",
        ],
      },
      {
        name: "align",
        items: ["JustifyLeft", "JustifyCenter", "JustifyRight", "JustifyBlock"],
      },
      { name: "links", items: ["Link", "Unlink"] },
      {
        name: "insert",
        items: ["Image", "Table", "HorizontalRule", "SpecialChar"],
      },
      { name: "styles", items: ["Styles", "Format"] },
      { name: "colors", items: ["TextColor", "BGColor"] },
    ],

    extraPlugins: [
      "clipboard",
      "pastefromword",
      "undo",
      "basicstyles",
      "removeformat",
      "link",
      "image",
      "table",
      "horizontalrule",
      "specialchar",
      "list",
      "indent",
      "blockquote",
      "justify",
      "stylescombo",
      "format",
      "colorbutton",
      "find",
      "maximize",
      "sourcearea",
    ].join(","),

    removePlugins:
      "elementspath,scayt,wsc,flash,smiley,pagebreak,iframe,div,save,newpage,preview,print,templates,copyformatting,showblocks,selectall,about,font,colordialog,anchor,devtools",

    height: parseInt(minHeight.replace("px", "")) || 200,

    placeholder: placeholder,

    allowedContent: true,

    enterMode: 1,
    shiftEnterMode: 2,

    language: "en",

    skin: "moono-lisa",

    versionCheck: false,

    colorButton_colors:
      "000,800000,8B4513,2F4F4F,008080,000080,4B0082,696969," +
      "B22222,A52A2A,DAA520,006400,40E0D0,0000CD,800080,808080," +
      "F00,FF8C00,FFD700,008000,0FF,00F,EE82EE,A9A9A9," +
      "FFA07A,FFA500,FFFF00,00FF00,AFEEEE,ADD8E6,DDA0DD,D3D3D3," +
      "FFF0F5,FAEBD7,FFFFE0,F0FFF0,F0FFFF,F0F8FF,E6E6FA,FFF",

    stylesSet: [
      { name: "Paragraph", element: "p" },
      { name: "Heading 1", element: "h1" },
      { name: "Heading 2", element: "h2" },
      { name: "Heading 3", element: "h3" },
      { name: "Heading 4", element: "h4" },
      { name: "Blue Title", element: "h3", styles: { color: "Blue" } },
      { name: "Red Title", element: "h3", styles: { color: "Red" } },
    ],

    format_tags: "p;h1;h2;h3;h4;h5;h6;pre;address;div",

    contentsCss: ["/ckeditor/contents.css"],

    resize_enabled: false,

    toolbarStartupExpanded: true,

    ...config,
  };

  const handleChange = (event: any) => {
    const data = event.editor.getData();
    if (onChange) {
      onChange(data);
    }
  };

  // When value changes, apply immediately if editor is ready; otherwise keep pending
  useEffect(() => {
    if (typeof value !== "string") return;
    if (editorRef.current) {
      const current = editorRef.current.getData();
      if (value !== current) {
        editorRef.current.setData(value);
      }
    } else {
      pendingValueRef.current = value;
    }
  }, [value]);

  useEffect(() => {
    const loadCKEditor = () => {
      if (typeof window !== "undefined" && !(window as any).CKEDITOR) {
        const script = document.createElement("script");
        script.src = "/ckeditor/ckeditor.js";
        script.async = false;
        script.onload = () => {
          setIsLoaded(true);
        };
        script.onerror = () => {
          console.error("Failed to load CKEditor from local files");
        };
        document.head.appendChild(script);
      } else if ((window as any).CKEDITOR) {
        setIsLoaded(true);
      }
    };

    loadCKEditor();
  }, []);

  if (!isLoaded && typeof window !== "undefined") {
    return (
      <div className={cn("ckeditor-wrapper loading", className)}>
        <div className="ckeditor-loading">
          <div className="loading-spinner"></div>
          <p>Đang tải trình soạn thảo...</p>
        </div>
        <style jsx>{`
          .ckeditor-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: ${minHeight};
            border: 1px solid #e5e7eb;
            border-radius: 0.375rem;
            background: #f9fafb;
          }
          .loading-spinner {
            width: 24px;
            height: 24px;
            border: 2px solid #e5e7eb;
            border-top: 2px solid #3b82f6;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 8px;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className={cn("ckeditor-wrapper", className, disabled && "disabled")}>
      <CKEditor
        data={value}
        onChange={handleChange}
        config={defaultConfig}
        readOnly={disabled}
        onBeforeLoad={(CKEDITOR: any) => {
          // Set basic configuration only
          CKEDITOR.basePath = "/ckeditor/";
          CKEDITOR.config.versionCheck = false;

          const originalWarn = console.warn;
          console.warn = function (message: any, ...args: any[]) {
            if (
              typeof message === "string" &&
              (message.includes("CKEditor") ||
                message.includes("security") ||
                message.includes("version") ||
                message.includes("outdated"))
            ) {
              return;
            }
            originalWarn.call(console, message, ...args);
          };
        }}
        onInstanceReady={(evt: any) => {
          const editor = evt.editor;
          editorRef.current = editor;
          // Apply the latest pending/external value when instance is ready
          const initial = pendingValueRef.current ?? value;
          if (typeof initial === "string") {
            const current = editor.getData();
            if (initial !== current) {
              editor.setData(initial);
            }
          }
        }}
      />

      <style jsx global>{`
        .ckeditor-wrapper .cke {
          border: 1px solid #e5e7eb;
          border-radius: 0.375rem;
          font-family: inherit;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }

        .ckeditor-wrapper .cke_top {
          background: linear-gradient(to bottom, #ffffff 0%, #f9fafb 100%);
          border-bottom: 1px solid #e5e7eb;
          border-radius: 0.375rem 0.375rem 0 0;
          padding: 6px;
        }

        /* Force horizontal toolbar layout (wrap to next line when too long) */
        .cke_top .cke_toolbox { display: flex !important; flex-wrap: wrap !important; gap: 6px 8px; overflow: visible; align-items: center; }
        .cke_toolbar { display: flex !important; flex-wrap: nowrap !important; align-items: center; background: transparent; border: none; padding: 2px; margin-right: 4px; }
        .cke_toolgroup { display: flex !important; flex-wrap: nowrap !important; align-items: center; }
        .cke_button, .cke_combo { display: inline-flex !important; align-items: center; }
        .cke_toolbar_break { display: none !important; }

        .ckeditor-wrapper .cke_button { background: transparent; border: none; padding: 4px; margin: 1px; border-radius: 0.125rem; transition: background-color 0.15s ease-in-out; }
        .ckeditor-wrapper .cke_button:hover { background: #f3f4f6; }
        .ckeditor-wrapper .cke_button, .ckeditor-wrapper .cke_combo_button { height: 28px; }
        .ckeditor-wrapper .cke_button_on { background: #dbeafe; color: #1d4ed8; box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1); }

        .ckeditor-wrapper .cke_combo { background: #ffffff; border: 1px solid #d1d5db; border-radius: 0.25rem; margin: 2px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); }
        .ckeditor-wrapper .cke_combo_button { padding: 4px 8px; background: transparent; border: none; font-size: 12px; min-width: 100px; }
        .ckeditor-wrapper .cke_combo:hover { border-color: #9ca3af; }
        .ckeditor-wrapper .cke_combo_open { border-color: #3b82f6; box-shadow: 0 0 0 1px #3b82f6; }

        .ckeditor-wrapper .cke_bottom { display: none; }
        .ckeditor-wrapper .cke_contents { border-radius: 0 0 0.375rem 0.375rem; background: #ffffff; min-height: ${minHeight}; }
        .ckeditor-wrapper .cke:focus-within { outline: 2px solid #3b82f6; outline-offset: 2px; border-color: #3b82f6; }
        .ckeditor-wrapper.disabled .cke { opacity: 0.5; pointer-events: none; background-color: #f9fafb; }
        .ckeditor-wrapper .cke_wysiwyg_frame { min-height: ${minHeight}; }

        .cke_panel { border: 1px solid #d1d5db; border-radius: 0.375rem; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0,0,0,0.05); background: white; }
        .cke_panel_listItem a { padding: 6px 12px; border-radius: 0.125rem; margin: 1px; transition: background-color 0.15s ease-in-out; }
        .cke_panel_listItem a:hover { background: #f3f4f6; }
        .cke_colorblock { border: 1px solid #d1d5db; border-radius: 0.125rem; margin: 1px; }
        .cke_colorblock:hover { border-color: #6b7280; }
        .cke_dialog { border-radius: 0.375rem; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); }
        .cke_dialog_title { background: linear-gradient(to right, #3b82f6, #1d4ed8); color: white; border-radius: 0.375rem 0.375rem 0 0; }
        .cke_maximized .cke_contents { min-height: calc(100vh - 200px); }
        .cke_source { font-family: "Monaco", "Consolas", "Courier New", monospace; font-size: 13px; line-height: 1.4; background: #f8fafc; border: 1px solid #e2e8f0; color: #334155; }
        .cke_scayt_word { background: #fef2f2; border-bottom: 2px wavy #ef4444; }
        .ckeditor-wrapper .cke_editable { font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; padding: 12px; }
        .ckeditor-wrapper .cke_editable p { margin: 0.5em 0; }
        .ckeditor-wrapper .cke_editable table { border-collapse: collapse; border: 1px solid #d1d5db; margin: 1em 0; }
        .ckeditor-wrapper .cke_editable table td, .ckeditor-wrapper .cke_editable table th { border: 1px solid #d1d5db; padding: 8px; min-width: 20px; }
        .ckeditor-wrapper .cke_editable table th { background: #f9fafb; font-weight: 600; }
        .ckeditor-wrapper .cke_editable img { max-width: 100%; height: auto; border-radius: 0.25rem; }
        .ckeditor-wrapper .cke_editable blockquote { border-left: 4px solid #3b82f6; padding-left: 1rem; margin: 1rem 0; font-style: italic; color: #6b7280; background: #f8fafc; border-radius: 0 0.25rem 0.25rem 0; }
      `}</style>
    </div>
  );
};

export default CKEditorComponent;
