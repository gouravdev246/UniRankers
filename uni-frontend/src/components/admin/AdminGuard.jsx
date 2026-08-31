"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * AdminGuard — client-side route protector.
 * Reads the user object from localStorage (same pattern as Navbar).
 * - No user → redirect to /login
 * - Non-admin user → redirect to /feed
 * - Admin → render children
 */
export default function AdminGuard({ children }) {
  const router = useRouter();
  const [status, setStatus] = useState("loading"); // "loading" | "authorized" | "redirecting"

  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      setStatus("redirecting");
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);
      if (user.role !== "admin") {
        setStatus("redirecting");
        router.replace("/feed");
        return;
      }
      setStatus("authorized");
    } catch {
      setStatus("redirecting");
      router.replace("/login");
    }
  }, [router]);

  if (status === "loading" || status === "redirecting") {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          gap: "12px",
          color: "#64748B",
          fontSize: "15px",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          style={{ animation: "spin 0.8s linear infinite" }}
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="#E2E8F0"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M12 2a10 10 0 0 1 10 10"
            stroke="#EF4444"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        {status === "loading" ? "Verifying access…" : "Redirecting…"}
      </div>
    );
  }

  return <>{children}</>;
}
