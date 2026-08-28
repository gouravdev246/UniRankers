"use client";

import { useState, useEffect, useCallback  , useRef} from "react";
import axios from "axios";
import s from "./ProfileSection.module.css";
import ProfileCard from "./ProfileCard";

// Material UI Icons for Sidebar Navigation
import DashboardIcon from "@mui/icons-material/Dashboard";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SchoolIcon from "@mui/icons-material/School";
import PeopleIcon from "@mui/icons-material/People";
import RssFeedIcon from "@mui/icons-material/RssFeed";
import ChatIcon from "@mui/icons-material/Chat";
import PersonIcon from "@mui/icons-material/Person";
import HistoryIcon from "@mui/icons-material/History";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import SettingsIcon from "@mui/icons-material/Settings";

// Material UI Icons for Social Links & Achievements
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import GitHubIcon from "@mui/icons-material/GitHub";
import TwitterIcon from "@mui/icons-material/Twitter";
import InstagramIcon from "@mui/icons-material/Instagram";
import LanguageIcon from "@mui/icons-material/Language";
import MilitaryTechIcon from "@mui/icons-material/MilitaryTech";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import WorkIcon from "@mui/icons-material/Work";
import DescriptionIcon from "@mui/icons-material/Description";

// Additional UI Icons
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import BuildIcon from "@mui/icons-material/Build";
import StarIcon from "@mui/icons-material/Star";
import SaveIcon from "@mui/icons-material/Save";

/* ═══════════════════════════
   LEFT SIDEBAR (static nav)
   ═══════════════════════════ */
function Sidebar() {
  const links = [
    { icon: <DashboardIcon style={{ fontSize: 18 }} />, label: "Dashboard" },
    { icon: <EmojiEventsIcon style={{ fontSize: 18 }} />, label: "Rankings" },
    { icon: <SchoolIcon style={{ fontSize: 18 }} />, label: "Mentors" },
    { icon: <PeopleIcon style={{ fontSize: 18 }} />, label: "Teams" },
    { icon: <RssFeedIcon style={{ fontSize: 18 }} />, label: "Feed" },
    { icon: <ChatIcon style={{ fontSize: 18 }} />, label: "Messages" },
    { icon: <PersonIcon style={{ fontSize: 18 }} />, label: "Profile", active: true },
    { icon: <HistoryIcon style={{ fontSize: 18 }} />, label: "My Activity" },
    { icon: <BookmarkIcon style={{ fontSize: 18 }} />, label: "Saved" },
    { icon: <SettingsIcon style={{ fontSize: 18 }} />, label: "Settings" },
  ];

  return (
    <aside className={s.sidebar}>
      <div className={s.sidebarCard}>
        <nav className={s.navList}>
          {links.map((l) => (
            <button
              key={l.label}
              className={`${s.navLink} ${l.active ? s.active : ""}`}
            >
              <span className={s.navIcon}>{l.icon}</span>
              {l.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Upgrade CTA */}
      <div className={s.upgradeCard}>
        <div className={s.upgradeIcon}>
          <WorkspacePremiumIcon style={{ fontSize: 32, color: "#0d9488" }} />
        </div>
        <div className={s.upgradeTitle}>Upgrade to Supporter</div>
        <div className={s.upgradeSub}>
          Get verified badge, priority visibility and exclusive perks.
        </div>
        <button className={s.upgradeBtn}>Upgrade Now →</button>
      </div>
    </aside>
  );
}

/* ═══════════════════════════
   TABS DATA
   ═══════════════════════════ */
const TAB_KEYS = [
  "Personal Info",
  "Academics",
  "Skills & Interests",
  "Links & Socials",
  "Achievements",
];

const BATCH_OPTIONS = [

  "2023 – 2027",
  "2024 – 2028",
  "2025 – 2029",
];

const BRANCH_OPTIONS = [
  "Computer Science",
  "Information Technology",
  "Electronics",
  "Mechanical",
  "Civil",
  "Electrical",
  "Other",
];

const YEAR_OPTIONS = [1, 2, 3, 4];

/* ═══════════════════════════
   PERSONAL INFO TAB
   ═══════════════════════════ */
function PersonalInfoTab({ form, setField }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File size exceeds 2MB limit.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setField("profileimage", reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <>
      <div className={s.formCard}>
        <div className={s.personalRow}>
          {/* Avatar */}
          <div className={s.avatarSection}>
            <div className={s.avatarWrap} onClick={handleUploadClick} style={{ cursor: "pointer" }}>
              <div className={s.avatar}>
                {form.profileimage ? (
                  <img src={form.profileimage} alt="Profile" />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "36px",
                      color: "#475569",
                      background: "linear-gradient(135deg, #e2e8f0, #cbd5e1)",
                      fontWeight: "750"
                    }}
                  >
                    {getInitials(form.name)}
                  </div>
                )}
              </div>
              <div className={s.avatarOverlay}>📷</div>
            </div>
            <div className={s.avatarHint}>
              JPG, PNG or GIF. Max size 2MB.
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: "none" }}
            />
            <button type="button" className={s.uploadBtn} onClick={handleUploadClick}>
              Upload Photo
            </button>
          </div>

          {/* Fields */}
          <div>
            <div className={s.fieldRow}>
              <div className={s.field}>
                <label className={s.fieldLabel}>Full Name</label>
                <input
                  className={s.fieldInput}
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  placeholder="Aman Verma"
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Registration ID</label>
                <input
                  className={s.fieldInput}
                  value={form.regID}
                  onChange={(e) => setField("regID", e.target.value)}
                  placeholder="aman_verma"
                />
              </div>
            </div>

            <div className={s.fieldRow} style={{ marginTop: 18 }}>
              <div className={s.field} style={{ position: "relative" }}>
                <label className={s.fieldLabel}>Email</label>
                <input
                  className={`${s.fieldInput} ${s.fieldInputDisabled}`}
                  value={form.email}
                  disabled
                  readOnly
                />
              </div>
              <div className={s.field}>
                <label className={s.fieldLabel}>Phone Number</label>
                <input
                  className={s.fieldInput}
                  value={form.phone || ""}
                  onChange={(e) => setField("phone", e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div className={s.field} style={{ marginTop: 18 }}>
              <label className={s.fieldLabel}>Bio</label>
              <textarea
                className={s.fieldTextarea}
                value={form.bio || ""}
                onChange={(e) => setField("bio", e.target.value)}
                maxLength={200}
                placeholder="Passionate about building products, solving real-world problems and learning new technologies."
              />
              <div className={s.charCount}>
                {(form.bio || "").length}/200
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Academic quick fields */}
      <div className={s.formCard}>
        <div className={s.fieldRow3}>
          <div className={s.field}>
            <label className={s.fieldLabel}>Batch</label>
            <select
              className={s.fieldSelect}
              value={form.batch || ""}
              onChange={(e) => setField("batch", e.target.value)}
            >
              <option value="">Select Batch</option>
              {BATCH_OPTIONS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Branch</label>
            <select
              className={s.fieldSelect}
              value={form.department}
              onChange={(e) => setField("department", e.target.value)}
            >
              <option value="">Select Branch</option>
              {BRANCH_OPTIONS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Year</label>
            <select
              className={s.fieldSelect}
              value={form.year}
              onChange={(e) => setField("year", Number(e.target.value))}
            >
              <option value="">Select Year</option>
              {YEAR_OPTIONS.map((y) => (
                <option key={y} value={y}>Year {y}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={s.fieldRow} style={{ marginTop: 18 }}>
          <div className={s.field}>
            <label className={s.fieldLabel}>College / University</label>
            <input
              className={s.fieldInput}
              value={form.hostel || ""}
              onChange={(e) => setField("hostel", e.target.value)}
              placeholder="Lovely Professional University"
            />
          </div>
          <div className={s.field}>
            <label className={s.fieldLabel}>Current CGPA</label>
            <input
              className={s.fieldInput}
              type="number"
              step="0.01"
              min="0"
              max="10"
              value={form.cgpa}
              onChange={(e) => setField("cgpa", parseFloat(e.target.value) || 0)}
              placeholder="9.20 / 10"
            />
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════
   ACADEMICS TAB
   ═══════════════════════════ */
function AcademicsTab({ 
  form, 
  setField, 
  onConnectOAuth, 
  onSyncGitHub, 
  onDisconnectGitHub, 
  syncingGithub, 
  onSyncLeetCode,
  syncingLeetcode,
  rawUser 
}) {
  const isGithubConnected = !!rawUser?.codingProfiles?.github?.username;
  const githubUsername = rawUser?.codingProfiles?.github?.username;
  const commitsCount = rawUser?.codingProfiles?.github?.totalCommits || 0;
  const reposCount = rawUser?.codingProfiles?.github?.totalRepos || 0;

  const leetcodeSolved = rawUser?.codingProfiles?.leetcode?.solvedCount ?? 0;
  const isLeetcodePresent = !!(form.leetcodeUser && form.leetcodeUser.trim().length > 0);

  const stored = localStorage.getItem("user");
  const [userDetails, setUserDetails] = useState(null);
  useEffect(() => {
    if (stored) {
      setUserDetails(JSON.parse(stored));
    }
  }, [stored]);
  
  const regId = rawUser?.regID || userDetails?.regID || form.regID;

  return (
    <div className={s.formCard}>
      <div className={s.fieldRow}>
        <div className={s.field}>
          <label className={s.fieldLabel}>Semester</label>
          <select
            className={s.fieldSelect}
            value={form.semester}
            onChange={(e) => setField("semester", e.target.value)}
          >
            <option value="">Select Semester</option>
            {[1,2,3,4,5,6,7,8].map((n) => (
              <option key={n} value={String(n)}>Semester {n}</option>
            ))}
          </select>
        </div>
        <div className={s.field}>
          <label className={s.fieldLabel}>Current CGPA</label>
          <input
            className={s.fieldInput}
            type="number"
            step="0.01"
            min="0"
            max="10"
            value={form.cgpa}
            onChange={(e) => setField("cgpa", parseFloat(e.target.value) || 0)}
          />
        </div>
      </div>

      <div className={s.fieldRow} style={{ marginTop: 18 }}>
        <div className={s.field}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label className={s.fieldLabel}>
              LeetCode Username {regId ? `[ ${regId} Add this in your leetcode about for verification]` : ""}
            </label>
            {leetcodeSolved > 0 && (
              <span style={{ fontSize: 11, color: "#059669", fontWeight: 700 }}>
                ✓ {leetcodeSolved} Solved
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              className={s.fieldInput}
              style={{ flex: 1 }}
              value={form.leetcodeUser || ""}
              onChange={(e) => setField("leetcodeUser", e.target.value)}
              placeholder="your_leetcode"
            />
            {isLeetcodePresent && (
              <button
                type="button"
                className={s.syncBtn}
                onClick={onSyncLeetCode}
                disabled={syncingLeetcode}
                style={{ padding: "8px 14px", fontSize: 12.5 }}
              >
                {syncingLeetcode ? "Fetching..." : "⚡ Fetch"}
              </button>
            )}
          </div>
        </div>
        <div className={s.field}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label className={s.fieldLabel}>GitHub (Verified via OAuth)</label>
            {isGithubConnected && (
              <span style={{ fontSize: 11, color: "#059669", fontWeight: 700 }}>
                ✓ {commitsCount} Commits • {reposCount} Repos
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {isGithubConnected ? (
              <>
                <div
                  className={s.fieldInput}
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#f8fafc",
                    color: "#0f172a",
                    fontWeight: 600
                  }}
                >
                  <span>🐙 @{githubUsername}</span>
                  <span style={{ fontSize: 11, color: "#059669", marginLeft: "auto" }}>Verified</span>
                </div>
                <button
                  type="button"
                  className={s.syncBtn}
                  onClick={onSyncGitHub}
                  disabled={syncingGithub}
                  style={{ padding: "8px 14px", fontSize: 12.5 }}
                >
                  {syncingGithub ? "Syncing..." : "🔄 Re-Sync"}
                </button>
              </>
            ) : (
              <button
                type="button"
                className={s.syncBtn}
                onClick={onConnectOAuth}
                disabled={syncingGithub}
                style={{ width: "100%", padding: "10px 16px", justifyContent: "center" }}
              >
                {syncingGithub ? "Redirecting..." : "⚡ Connect GitHub (OAuth)"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={s.field} style={{ marginTop: 18 }}>
        <label className={s.fieldLabel}>HackerRank Username</label>
        <input
          className={s.fieldInput}
          value={form.hackerrankUser || ""}
          onChange={(e) => setField("hackerrankUser", e.target.value)}
          placeholder="your_hackerrank"
        />
      </div>
    </div>
  );
}

/* ═══════════════════════════
   SKILLS & INTERESTS TAB
   ═══════════════════════════ */
function SkillsTab({ form, setField }) {
  const [skillInput, setSkillInput] = useState("");
  const [interestInput, setInterestInput] = useState("");

  const addSkill = (e) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      const updated = [...(form.skills || []), skillInput.trim()];
      setField("skills", updated);
      setSkillInput("");
    }
  };

  const removeSkill = (i) => {
    const updated = (form.skills || []).filter((_, idx) => idx !== i);
    setField("skills", updated);
  };

  const addInterest = (e) => {
    if (e.key === "Enter" && interestInput.trim()) {
      e.preventDefault();
      const updated = [...(form.interests || []), interestInput.trim()];
      setField("interests", updated);
      setInterestInput("");
    }
  };

  const removeInterest = (i) => {
    const updated = (form.interests || []).filter((_, idx) => idx !== i);
    setField("interests", updated);
  };

  return (
    <div className={s.formCard}>
      <div className={s.dualSection}>
        {/* Skills */}
        <div>
          <div className={s.sectionTitle}>
            <BuildIcon style={{ fontSize: 18, color: "#ef4444", marginRight: 6 }} /> Skills
          </div>
          <div className={s.tagList}>
            {(form.skills || []).map((sk, i) => (
              <span key={i} className={s.tag}>
                {sk}
                <button
                  className={s.tagRemove}
                  onClick={() => removeSkill(i)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            className={s.tagInput}
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={addSkill}
            placeholder="Add a skill and press Enter"
          />
        </div>

        {/* Interests */}
        <div>
          <div className={s.sectionTitle}>
            <StarIcon style={{ fontSize: 18, color: "#f59e0b", marginRight: 6 }} /> Interests
          </div>
          <div className={s.tagList}>
            {(form.interests || []).map((it, i) => (
              <span key={i} className={`${s.tag} ${s.interest}`}>
                {it}
                <button
                  className={s.tagRemove}
                  onClick={() => removeInterest(i)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            className={s.tagInput}
            value={interestInput}
            onChange={(e) => setInterestInput(e.target.value)}
            onKeyDown={addInterest}
            placeholder="Add an interest and press Enter"
          />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════
   LINKS & SOCIALS TAB
   ═══════════════════════════ */
function LinksTab({ form, setField, onConnectOAuth, onSyncGitHub, onDisconnectGitHub, syncingGithub, rawUser }) {
  const socialLinks = [
    { icon: <LinkedInIcon style={{ fontSize: 20, color: "#0a66c2" }} />, label: "LinkedIn", key: 0 },
    { icon: <GitHubIcon style={{ fontSize: 20, color: "#24292f" }} />, label: "GitHub (Profile URL)", key: 1 },
    { icon: <TwitterIcon style={{ fontSize: 20, color: "#1da1f2" }} />, label: "Twitter / X", key: 2 },
    { icon: <InstagramIcon style={{ fontSize: 20, color: "#e1306c" }} />, label: "Instagram", key: 3 },
    { icon: <LanguageIcon style={{ fontSize: 20, color: "#475569" }} />, label: "Portfolio", key: 4 },
  ];

  const profiles = form.socialprofiles || [];
  const githubProfile = rawUser?.codingProfiles?.github;
  const isConnected = !!githubProfile?.username;
  const totalCommits = githubProfile?.totalCommits || 0;
  const totalRepos = githubProfile?.totalRepos || 0;
  const repositories = githubProfile?.repositories || [];

  const updateLink = (idx, value) => {
    const updated = [...profiles];
    updated[idx] = value;
    setField("socialprofiles", updated);
  };

  return (
    <>
      {/* ── GitHub OAuth Connect & Showcase Card ── */}
      <div className={s.githubCard}>
        <div className={s.githubHeader}>
          <div className={s.githubTitleRow}>
            <div className={s.githubIconBadge}>🐙</div>
            <div>
              <h3 className={s.githubTitle}>GitHub OAuth Connect &amp; Repositories</h3>
              <p className={s.githubSubtitle}>
                Securely authenticate with GitHub to verify your account, sync public repositories and commits, and earn ranking points (+5 pts/commit, +20 pts/repo).
              </p>
            </div>
          </div>
          <span className={`${s.githubStatusBadge} ${isConnected ? s.githubConnected : s.githubDisconnected}`}>
            {isConnected ? `🟢 Verified: @${githubProfile.username}` : "⚪ Not Connected"}
          </span>
        </div>

        {!isConnected ? (
          <div style={{ marginTop: 16, background: "#f8fafc", padding: 20, borderRadius: 12, border: "1px dashed #cbd5e1" }}>
            <div style={{ fontSize: 13.5, color: "#475569", marginBottom: 14, lineHeight: 1.5 }}>
              Connecting your GitHub profile authenticates your identity directly with GitHub OAuth2. No manual username entry required.
            </div>
            <button
              type="button"
              className={s.syncBtn}
              onClick={onConnectOAuth}
              disabled={syncingGithub}
              style={{ fontSize: 14.5, padding: "12px 24px" }}
            >
              {syncingGithub ? "⏳ Redirecting to GitHub..." : "⚡ Connect with GitHub (OAuth)"}
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 14, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#0f172a", color: "#fff", padding: "8px 16px", borderRadius: 10, fontSize: 13.5, fontWeight: 700 }}>
                <span>🐙 @{githubProfile.username}</span>
                <a
                  href={`https://github.com/${githubProfile.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#38bdf8", textDecoration: "none", marginLeft: 4 }}
                >
                  ↗
                </a>
              </div>
              <button
                type="button"
                className={s.syncBtn}
                onClick={onSyncGitHub}
                disabled={syncingGithub}
              >
                {syncingGithub ? "⏳ Syncing..." : "🔄 Re-Sync GitHub Data"}
              </button>
              <button
                type="button"
                className={s.disconnectBtn}
                onClick={onDisconnectGitHub}
                disabled={syncingGithub}
              >
                Disconnect
              </button>
            </div>

            <div className={s.githubStatsRow}>
              <div className={s.githubStatBox}>
                <div className={s.githubStatNum}>{totalCommits}</div>
                <div className={s.githubStatLabel}>Total Commits</div>
                <div className={s.githubStatPoints}>+{totalCommits * 5} pts</div>
              </div>
              <div className={s.githubStatBox}>
                <div className={s.githubStatNum}>{totalRepos}</div>
                <div className={s.githubStatLabel}>Public Repositories</div>
                <div className={s.githubStatPoints}>+{totalRepos * 20} pts</div>
              </div>
              <div className={s.githubStatBox}>
                <div className={s.githubStatNum}>+{totalCommits * 5 + totalRepos * 20}</div>
                <div className={s.githubStatLabel}>GitHub Rank Bonus</div>
                <div className={s.githubStatPoints}>Applied to Rank</div>
              </div>
            </div>

            {repositories.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: "#1e293b" }}>
                    Verified Repositories ({repositories.length})
                  </div>
                  <a
                    href={`https://github.com/${githubProfile.username}?tab=repositories`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 12, color: "#2563eb", textDecoration: "none", fontWeight: 600 }}
                  >
                    View All on GitHub ↗
                  </a>
                </div>
                <div className={s.reposPreviewGrid}>
                  {repositories.slice(0, 6).map((repo, idx) => (
                    <a
                      key={idx}
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={s.repoCard}
                    >
                      <div>
                        <div className={s.repoName}>{repo.name}</div>
                        {repo.description && (
                          <div className={s.repoDesc}>{repo.description}</div>
                        )}
                      </div>
                      <div className={s.repoMeta}>
                        <span className={s.repoLang}>{repo.language || "Code"}</span>
                        <span>⭐ {repo.stars || 0}</span>
                        <span>🍴 {repo.forks || 0}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Social Profiles Card ── */}
      <div className={s.formCard}>
        <div className={s.sectionTitle} style={{ marginBottom: 16 }}>🌐 Other Social &amp; Portfolio Links</div>
        {socialLinks.map((link) => (
          <div key={link.key} className={s.linkRow}>
            <div className={s.linkIcon}>{link.icon}</div>
            <input
              className={s.linkInput}
              value={profiles[link.key] || ""}
              onChange={(e) => updateLink(link.key, e.target.value)}
              placeholder={`${link.label}`}
            />
          </div>
        ))}
      </div>
    </>
  );
}

/* ═══════════════════════════
   ACHIEVEMENTS TAB
   ═══════════════════════════ */
function AchievementsTab({ user }) {
  const stats = [
    {
      icon: <MilitaryTechIcon style={{ fontSize: 36, color: "#eab308" }} />,
      count: user?.hackathonCount || 0,
      label: "Hackathons",
    },
    {
      icon: <RocketLaunchIcon style={{ fontSize: 32, color: "#3b82f6" }} />,
      count: user?.projectCount || 0,
      label: "Projects",
    },
    {
      icon: <WorkIcon style={{ fontSize: 32, color: "#10b981" }} />,
      count: user?.internshipCount || 0,
      label: "Internships",
    },
    {
      icon: <DescriptionIcon style={{ fontSize: 32, color: "#6366f1" }} />,
      count: user?.certificateCount || 0,
      label: "Certificates",
    },
  ];

  return (
    <div className={s.formCard}>
      <div className={s.achievementGrid}>
        {stats.map((st) => (
          <div key={st.label} className={s.achievementCard}>
            <div className={s.achievementIcon}>{st.icon}</div>
            <div className={s.achievementCount}>{st.count}</div>
            <div className={s.achievementLabel}>{st.label}</div>
          </div>
        ))}
      </div>

      <div className={s.field}>
        <p style={{ fontSize: 14, color: "#64748B", lineHeight: 1.6 }}>
          Achievement counts are automatically calculated from your posts
          categorized as hackathon, project, or certificate. Keep posting your
          milestones to see these numbers grow!
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN PROFILE FORM (default export)
   ═══════════════════════════════════════════ */
export default function ProfileForm() {
  const [activeTab, setActiveTab] = useState("Personal Info");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [rankData, setRankData] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (localStorage.getItem("promptProfileUpdate") === "true") {
        setShowPrompt(true);
      }
    }
  }, []);

  const dismissPrompt = () => {
    localStorage.removeItem("promptProfileUpdate");
    setShowPrompt(false);
  };

  /* Form state — mirrors User model fields */
  const [form, setForm] = useState({
    name: "",
    regID: "",
    email: "",
    phone: "",
    bio: "",
    department: "",
    semester: "",
    year: "",
    cgpa: 0,
    hostel: "",
    profileimage: "",
    socialprofiles: [],
    batch: "",
    skills: [],
    interests: [],
    leetcodeUser: "",
    githubUser: "",
    hackerrankUser: "",
  });

  const [rawUser, setRawUser] = useState(null);
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [syncingLeetcode, setSyncingLeetcode] = useState(false);

  /* Helper to update single form field */
  const setField = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  /* ── Dedicated LeetCode Sync ── */
  const handleSyncLeetCode = async () => {
    const leetcodeUser = form.leetcodeUser?.trim() || rawUser?.codingProfiles?.leetcode?.username?.trim();
    if (!leetcodeUser) {
      showToast("Please enter a LeetCode username first.", true);
      return;
    }

    setSyncingLeetcode(true);
    try {
      const { data } = await axios.post("/api/v1/social/leetcode/sync", { username: leetcodeUser }, { withCredentials: true });

      showToast(data.message || `LeetCode synced! ${data.data?.solvedCount ?? 0} problems solved. ✨`);
      if (data.data?.username) {
        setField("leetcodeUser", data.data.username);
      }

      const updatedUser = {
        ...rawUser,
        codingProfiles: {
          ...(rawUser?.codingProfiles || {}),
          leetcode: {
            username: data.data?.username || leetcodeUser,
            solvedCount: data.data?.solvedCount ?? 0,
            details: data.data?.details
          }
        }
      };

      setRawUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      window.dispatchEvent(new Event("userUpdate"));

      // Refresh user ranking data
      if (updatedUser._id || updatedUser.id) {
        try {
          const rankRes = await axios.get(`/api/v1/rankings/user/${updatedUser._id || updatedUser.id}`);
          setRankData(rankRes.data.user);
        } catch {}
      }
    } catch (err) {
      console.error("LeetCode sync error:", err);
      showToast(err.response?.data?.message || err.message || "Failed to sync LeetCode data.", true);
    } finally {
      setSyncingLeetcode(false);
    }
  };

  /* ── Initiate GitHub OAuth Connect Flow ── */
  const handleConnectWithGitHubOAuth = async () => {
    setSyncingGithub(true);
    try {
      const { data } = await axios.get("/api/v1/social/github/oauth-url");
      if (data.success && data.authUrl) {
        window.location.href = data.authUrl;
      } else {
        throw new Error(data.message || "Failed to generate authorization URL");
      }
    } catch (err) {
      console.error("GitHub OAuth initiation error:", err);
      showToast(
        err.response?.data?.message || err.message || "Could not start GitHub OAuth. Please make sure GITHUB_CLIENT_ID is set in backend .env.",
        true
      );
      setSyncingGithub(false);
    }
  };

  /* ── Dedicated GitHub Re-Sync (for already linked account) ── */
  const handleSyncGitHub = async () => {
    setSyncingGithub(true);
    try {
      const { data } = await axios.post("/api/v1/social/github/sync");

      if (data.success) {
        showToast(`GitHub synced! ${data.data.totalCommits || 0} commits & ${data.data.totalRepos || 0} repos found. Points updated! ✨`);
        setField("githubUser", data.data.username);

        const updatedUser = {
          ...rawUser,
          codingProfiles: {
            ...(rawUser?.codingProfiles || {}),
            github: {
              username: data.data.username,
              totalCommits: data.data.totalCommits,
              totalRepos: data.data.totalRepos,
              repositories: data.data.repositories,
              connectedAt: new Date()
            }
          },
          rankingScore: data.data.rankingScore ?? rawUser?.rankingScore
        };

        setRawUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        window.dispatchEvent(new Event("userUpdate"));

        // Refresh user ranking data
        if (updatedUser._id || updatedUser.id) {
          try {
            const rankRes = await axios.get(`/api/v1/rankings/user/${updatedUser._id || updatedUser.id}`);
            setRankData(rankRes.data.user);
          } catch {}
        }
      }
    } catch (err) {
      console.error("GitHub sync error:", err);
      showToast(err.response?.data?.message || "Failed to sync GitHub data.", true);
    } finally {
      setSyncingGithub(false);
    }
  };

  /* ── Dedicated GitHub Disconnect ── */
  const handleDisconnectGitHub = async () => {
    if (!confirm("Are you sure you want to disconnect your GitHub profile?")) return;

    setSyncingGithub(true);
    try {
      const { data } = await axios.post("/api/v1/social/github/disconnect");
      if (data.success) {
        showToast("GitHub account disconnected.");
        setField("githubUser", "");

        const updatedUser = {
          ...rawUser,
          codingProfiles: {
            ...(rawUser?.codingProfiles || {}),
            github: {
              username: "",
              totalCommits: 0,
              totalRepos: 0,
              repositories: [],
              connectedAt: null
            }
          },
          rankingScore: data.rankingScore ?? rawUser?.rankingScore
        };

        setRawUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        window.dispatchEvent(new Event("userUpdate"));

        if (updatedUser._id || updatedUser.id) {
          try {
            const rankRes = await axios.get(`/api/v1/rankings/user/${updatedUser._id || updatedUser.id}`);
            setRankData(rankRes.data.user);
          } catch {}
        }
      }
    } catch (err) {
      console.error("GitHub disconnect error:", err);
      showToast("Failed to disconnect GitHub account.", true);
    } finally {
      setSyncingGithub(false);
    }
  };

  /* ── Fetch current user profile & check for OAuth redirect params ── */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        let userData = null;

        // Try localStorage first (set during login)
        const stored = localStorage.getItem("user");
        if (stored) {
          userData = JSON.parse(stored);
        }

        // Also check URL parameters if redirected from GitHub OAuth callback
        if (typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          const githubStatus = urlParams.get("github_status");
          const githubUsername = urlParams.get("username");
          const commits = urlParams.get("commits");
          const repos = urlParams.get("repos");
          const errorMsg = urlParams.get("message");

          if (githubStatus === "success") {
            showToast(`GitHub account @${githubUsername || "user"} successfully connected! (${commits || 0} commits, ${repos || 0} repos) 🎉`);
            window.history.replaceState({}, document.title, window.location.pathname);

            if (userData) {
              userData.codingProfiles = {
                ...(userData.codingProfiles || {}),
                github: {
                  username: githubUsername,
                  totalCommits: Number(commits) || 0,
                  totalRepos: Number(repos) || 0,
                  connectedAt: new Date()
                }
              };
              localStorage.setItem("user", JSON.stringify(userData));
            }
          } else if (githubStatus === "error") {
            showToast(`GitHub Connect Error: ${decodeURIComponent(errorMsg || "Failed to authenticate with GitHub")}`, true);
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        }

        if (userData) {
          setRawUser(userData);
          setForm({
            name: userData.name || "",
            regID: userData.regID || "",
            email: userData.email || "",
            phone: userData.phone || "",
            bio: userData.bio || "",
            department: userData.department || "",
            semester: userData.semester || "",
            year: userData.year || "",
            cgpa: userData.cgpa || 0,
            hostel: userData.hostel || "",
            profileimage: userData.profileimage || "",
            socialprofiles: userData.socialprofiles || [],
            batch: userData.batch || "",
            skills: userData.skills || [],
            interests: userData.interests || [],
            leetcodeUser: userData.codingProfiles?.leetcode?.username || "",
            githubUser: userData.codingProfiles?.github?.username || "",
            hackerrankUser: userData.codingProfiles?.hackerrank?.username || "",
          });

          // Fetch rank data
          if (userData._id || userData.id) {
            const userId = userData._id || userData.id;
            try {
              const { data } = await axios.get(
                `/api/v1/rankings/user/${userId}`
              );
              setRankData(data.user);
            } catch {
              // Ranking endpoint may fail if user has no rank yet
            }
          }
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  /* ── Save profile ── */
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        email: form.email, // Required by updateUser controller
        name: form.name,
        regID: form.regID,
        department: form.department,
        semester: form.semester,
        year: form.year,
        cgpa: form.cgpa,
        hostel: form.hostel,
        profileimage: form.profileimage,
        socialprofiles: form.socialprofiles,
        skills: form.skills,
        interests: form.interests,
        codingProfiles: {
          leetcode: { username: form.leetcodeUser },
          github: { 
            username: rawUser?.codingProfiles?.github?.username || form.githubUser,
            totalCommits: rawUser?.codingProfiles?.github?.totalCommits || 0,
            totalRepos: rawUser?.codingProfiles?.github?.totalRepos || 0,
            repositories: rawUser?.codingProfiles?.github?.repositories || [],
            connectedAt: rawUser?.codingProfiles?.github?.connectedAt || null
          },
          hackerrank: { username: form.hackerrankUser }
        }
      };

      const { data } = await axios.post("/api/v1/auth/update", payload);

      // Update local storage
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setRawUser(data.user);
        window.dispatchEvent(new Event("userUpdate")); // Sync Navbar avatar & details instantly
        localStorage.removeItem("promptProfileUpdate");
        setShowPrompt(false);
      }

      const oldLeetCode = rawUser?.codingProfiles?.leetcode?.username || "";
      if (form.leetcodeUser && form.leetcodeUser !== oldLeetCode) {
        axios.post("/api/v1/social/leetcode/sync", { username: form.leetcodeUser }).catch(() => {});
      }

      showToast("Profile updated successfully! ✨");
    } catch (err) {
      console.error("Save error:", err);
      showToast(
        err.response?.data?.message || "Failed to save. Please try again.",
        true
      );
    } finally {
      setSaving(false);
    }
  };

  /* ── Cancel — reset to raw ── */
  const handleCancel = () => {
    if (rawUser) {
      setForm({
        name: rawUser.name || "",
        regID: rawUser.regID || "",
        email: rawUser.email || "",
        phone: rawUser.phone || "",
        bio: rawUser.bio || "",
        department: rawUser.department || "",
        semester: rawUser.semester || "",
        year: rawUser.year || "",
        cgpa: rawUser.cgpa || 0,
        hostel: rawUser.hostel || "",
        profileimage: rawUser.profileimage || "",
        socialprofiles: rawUser.socialprofiles || [],
        batch: rawUser.batch || "",
        skills: rawUser.skills || [],
        interests: rawUser.interests || [],
        leetcodeUser: rawUser.codingProfiles?.leetcode?.username || "",
        githubUser: rawUser.codingProfiles?.github?.username || "",
        hackerrankUser: rawUser.codingProfiles?.hackerrank?.username || "",
      });
    }
    showToast("Changes discarded.");
  };

  /* Toast helper */
  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Render active tab ── */
  const renderTab = () => {
    switch (activeTab) {
      case "Personal Info":
        return <PersonalInfoTab form={form} setField={setField} />;
      case "Academics":
        return (
          <AcademicsTab 
            form={form} 
            setField={setField} 
            onConnectOAuth={handleConnectWithGitHubOAuth}
            onSyncGitHub={handleSyncGitHub}
            onDisconnectGitHub={handleDisconnectGitHub}
            syncingGithub={syncingGithub}
            onSyncLeetCode={handleSyncLeetCode}
            syncingLeetcode={syncingLeetcode}
            rawUser={rawUser}
          />
        );
      case "Skills & Interests":
        return <SkillsTab form={form} setField={setField} />;
      case "Links & Socials":
        return (
          <LinksTab 
            form={form} 
            setField={setField} 
            onConnectOAuth={handleConnectWithGitHubOAuth}
            onSyncGitHub={handleSyncGitHub}
            onDisconnectGitHub={handleDisconnectGitHub}
            syncingGithub={syncingGithub}
            rawUser={rawUser}
          />
        );
      case "Achievements":
        return <AchievementsTab user={rawUser} />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className={s.profilePage}>
        <div className={s.loadingState}>
          <div className={s.spinner} />
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <div className={s.profilePage}>
      <div className={s.profileGrid}>
        {/* Left sidebar */}
        {/* <Sidebar /> */}

        {/* Center — Form */}
        <main className={s.centerCol}>
          {showPrompt && (
            <div className={s.promptBanner}>
              <span className={s.promptText}>
                <strong>✨ Setup Checklist:</strong> Since you signed up using Google, please verify your details. Ensure your <strong>Full Name</strong>, <strong>Registration ID (Reg ID)</strong>, <strong>Branch (Department)</strong>, <strong>Year</strong>, and <strong>Semester</strong> are filled correctly to calculate your ranks!
              </span>
              <button type="button" className={s.dismissBtn} onClick={dismissPrompt}>✕</button>
            </div>
          )}

          {/* Page header */}
          <div className={s.pageHeader}>
            <div>
              <h1 className={s.pageTitle}>Edit Your Profile</h1>
              <p className={s.pageSub}>
                Update your information and showcase your best self to the
                UniRankers community.
              </p>
            </div>
            <div className={s.headerActions}>
              <button
                className={s.saveBtn}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  "Saving..."
                ) : (
                  <>
                    <SaveIcon style={{ fontSize: 18, marginRight: 6 }} /> Save Changes
                  </>
                )}
              </button>
              <button className={s.cancelBtn} onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className={s.tabs}>
            {TAB_KEYS.map((tab) => (
              <button
                key={tab}
                className={`${s.tab} ${activeTab === tab ? s.active : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {renderTab()}
        </main>

        {/* Right — Preview */}
        <ProfileCard user={{ ...rawUser, ...form }} rankData={rankData} />
        
      </div>

      {/* Toast notification */}
      {toast && (
        <div className={`${s.toast} ${toast.isError ? s.error : ""}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
