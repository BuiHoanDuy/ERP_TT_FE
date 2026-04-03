"use client";

import { Provider } from "react-redux";
import { store } from "@/store/store";
import { AuthProvider } from "@/lib/auth-context";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import "./theme.css";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { ActiveThemeProvider } from "@/components/active-theme";
import dotenv from "dotenv";

dotenv.config();

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans" suppressHydrationWarning>
        <Provider store={store}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            themes={["light"]}
            enableSystem={false}
            disableTransitionOnChange
          >
            <AuthProvider>
              <ActiveThemeProvider initialTheme="default">
                <Suspense>
                  <NuqsAdapter>
                    {children}
                    <Toaster
                      position="top-center"
                      richColors
                      toastOptions={{
                        className: "custom-toast",
                      }}
                    />
                  </NuqsAdapter>
                </Suspense>
              </ActiveThemeProvider>
            </AuthProvider>
          </ThemeProvider>
        </Provider>
      </body>
    </html>
  );
}
