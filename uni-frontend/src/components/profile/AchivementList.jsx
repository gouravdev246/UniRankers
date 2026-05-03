"use client";

/**
 * AchievementList — Standalone achievement display component.
 * For use outside the ProfileForm (e.g., public profile pages).
 */
export default function AchievementList({ user }) {
  const stats = [
    { icon: "🏆", count: user?.hackathonCount || 0, label: "Hackathons" },
    { icon: "🚀", count: user?.projectCount || 0, label: "Projects" },
    { icon: "💼", count: user?.internshipCount || 0, label: "Internships" },
    { icon: "📜", count: user?.certificateCount || 0, label: "Certificates" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
      {stats.map((st) => (
        <div
          key={st.label}
          style={{
            background: "#F8FAFC",
            border: "1.5px solid #E2E8F0",
            borderRadius: 14,
            padding: "20px 16px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 28, marginBottom: 8 }}>{st.icon}</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#1E293B" }}>
            {st.count}
          </div>
          <div style={{ fontSize: 13, color: "#64748B", marginTop: 2 }}>
            {st.label}
          </div>
        </div>
      ))}
    </div>
  );
}
