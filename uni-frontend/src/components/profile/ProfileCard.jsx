"use client";

import s from "./ProfileSection.module.css";
import axios from "axios";
/**
 * ProfileCard — Right sidebar "Profile Preview" + "Profile Completion" cards.
 * Consumes user data and rank stats passed from the parent.
 */
export default function ProfileCard({ user, rankData }) {
  const name = user?.name || "Your Name";
  const dept = user?.department || "Department";
  const year = user?.year ? `Year ${user.year}` : "";
  const uni = "Lovely Professional University";
  const profileimage = user?.profileimage;

  const rankOverall = rankData?.rankOverall ?? "—";
  const cgpa = user?.cgpa ?? 0;
  const leetcode = user?.codingProfiles?.leetcode?.solvedCount ?? 0;
  const githubUser = user?.codingProfiles?.github?.username;
  const githubCommits = user?.codingProfiles?.github?.totalCommits ?? 0;
  const githubRepos = user?.codingProfiles?.github?.totalRepos ?? 0;

  /* Compute completion percentage */
  const checks = [
    { label: "Add profile picture", done: !!user?.profileimage },
    { label: "Add bio", done: !!user?.bio || !!user?.department },
    { label: "Add academic info", done: !!user?.semester && !!user?.year },
    { label: "Connect GitHub account", done: !!githubUser },
    { label: "Add social links", done: (user?.socialprofiles?.length || 0) > 0 },
  ];
  const doneCount = checks.filter((c) => c.done).length;
  const pct = Math.round((doneCount / checks.length) * 100);



  return (
    <aside className={s.rightCol}>
      {/* Preview card */}
      <div className={s.previewCard}>
        <div className={s.previewHeader}>
          {/* <span className={s.previewTitle}>👁️ Profile Preview</span> */}
          <span className={s.previewHint}>This is how others see your profile.</span>
        </div>

        <div className={s.previewBanner}>
          <div className={s.previewAvatarWrap}>
            {profileimage && <img src={profileimage} alt={name} />}
          </div>
        </div>

        <div className={s.previewBody}>
          <div className={s.previewName}>
            {name}
            <span className={s.verifiedBadge}>✓</span>
          </div>
          <div className={s.previewDept}>
            {dept}
            {year && ` • ${year}`}
          </div>
          <div className={s.previewUni}>{uni}</div>

          <div className={s.statsPills}>
            <div className={`${s.statPill} ${s.rank}`}>
              <div className={s.statValue}>#{rankOverall}</div>
              <div className={s.statLabel}>Global Rank</div>
            </div>
            <div className={`${s.statPill} ${s.cgpa}`}>
              <div className={s.statValue}>{Number(cgpa).toFixed(2)}</div>
              <div className={s.statLabel}>CGPA</div>
            </div>
            <div className={`${s.statPill} ${s.lc}`}>
              <div className={s.statValue}>{leetcode}</div>
              <div className={s.statLabel}>LeetCode</div>
            </div>
            {githubUser && (
              <div className={`${s.statPill}`} style={{ background: "#0f172a", color: "#fff" }}>
                <div className={s.statValue} style={{ color: "#38bdf8" }}>{githubCommits}</div>
                <div className={s.statLabel} style={{ color: "#94a3b8" }}>Commits</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Completion card */}
      <div className={s.completionCard}>
        <div className={s.completionTitle}>Profile Completion</div>
        <div className={s.completionSub}>
          Complete your profile to get better visibility.
        </div>

        <div className={s.progressRow}>
          <div className={s.progressBar}>
            <div className={s.progressFill} style={{ width: `${pct}%` }} />
          </div>
          <span className={s.progressPct}>{pct}%</span>
        </div>

        <div className={s.checklist}>
          {checks.map((c) => (
            <div key={c.label} className={s.checkItem}>
              {c.done ? (
                <span className={s.checkDone}>✓</span>
              ) : (
                <span className={s.checkPending} />
              )}
              {c.label}
            </div>
          ))}
        </div>

        <div className={s.tipBox}>
          <span className={s.tipIcon}>💡</span>
          <span>
            <strong>Tip:</strong> A complete profile gets <strong>5×</strong> more views
            and better ranking visibility.
          </span>
        </div>
      </div>
    </aside>
  );
}
