"use client";

import { Toaster } from "react-hot-toast";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          border: "1px solid #e4e4e7",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
          color: "#18181b",
        },
        success: {
          iconTheme: {
            primary: "#0f766e",
            secondary: "#ffffff",
          },
        },
        error: {
          iconTheme: {
            primary: "#dc2626",
            secondary: "#ffffff",
          },
        },
      }}
    />
  );
}
