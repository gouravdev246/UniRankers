"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MentorDashboard from "../../../components/mentorship/MentorDashboard";
import MentorDirectory from "../../../components/mentorship/MentorDirectory";
import s from "./Mentorship.module.css";

export default function MentorshipPage() {
  const router = useRouter();
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        // Redirect to feed if not logged in
        router.push("/feed");
      } else {
        try {
          const parsed = JSON.parse(storedUser);
          setRole(parsed.role || "student");
        } catch (e) {
          console.error("Error parsing user from localStorage", e);
          router.push("/feed");
        }
      }
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <div className={s.loadingState}>
        <div className={s.spinner} />
        <span>Loading Mentorship workspace...</span>
      </div>
    );
  }

  // Dispatch based on user role
  if (role === "mentor") {
    return <MentorDashboard />;
  }

  return <MentorDirectory />;
}
