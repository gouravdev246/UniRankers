"use client";

import { useState, useEffect, useCallback  , useRef} from "react";
import axios from "axios";
import s from "./ProfileSection.module.css";
import ProfileCard from "./ProfileCard";

/* ═══════════════════════════
   LEFT SIDEBAR (static nav)
   ═══════════════════════════ */
function Sidebar() {
  const links = [
    { icon: "🏠", label: "Dashboard" },
    { icon: "🏆", label: "Rankings" },
    { icon: "🎓", label: "Mentors" },
    { icon: "👥", label: "Teams" },
    { icon: "📰", label: "Feed" },
    { icon: "💬", label: "Messages" },
    { icon: "👤", label: "Profile", active: true },
    { icon: "⏱️", label: "My Activity" },
    { icon: "🔖", label: "Saved" },
    { icon: "⚙️", label: "Settings" },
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
        <div className={s.upgradeIcon}>👑</div>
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
function AcademicsTab({ form, setField }) {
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
          <label className={s.fieldLabel}>LeetCode Username</label>
          <input
            className={s.fieldInput}
            value={form.leetcodeUser || ""}
            onChange={(e) => setField("leetcodeUser", e.target.value)}
            placeholder="your_leetcode"
          />
        </div>
        <div className={s.field}>
          <label className={s.fieldLabel}>GitHub Username</label>
          <input
            className={s.fieldInput}
            value={form.githubUser || ""}
            onChange={(e) => setField("githubUser", e.target.value)}
            placeholder="your_github"
          />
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
          <div className={s.sectionTitle}>🛠️ Skills</div>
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
          <div className={s.sectionTitle}>⭐ Interests</div>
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
function LinksTab({ form, setField }) {
  const socialLinks = [
    { icon: "🔗", label: "LinkedIn", key: 0 },
    { icon: "🐙", label: "GitHub", key: 1 },
    { icon: "🐦", label: "Twitter / X", key: 2 },
    { icon: "📷", label: "Instagram", key: 3 },
    { icon: "🌐", label: "Portfolio", key: 4 },
  ];

  const profiles = form.socialprofiles || [];

  const updateLink = (idx, value) => {
    const updated = [...profiles];
    updated[idx] = value;
    setField("socialprofiles", updated);
  };

  return (
    <div className={s.formCard}>
      {socialLinks.map((link) => (
        <div key={link.key} className={s.linkRow}>
          <div className={s.linkIcon}>{link.icon}</div>
          <input
            className={s.linkInput}
            value={profiles[link.key] || ""}
            onChange={(e) => updateLink(link.key, e.target.value)}
            placeholder={`${link.label} URL`}
          />
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════
   ACHIEVEMENTS TAB
   ═══════════════════════════ */
function AchievementsTab({ user }) {
  const stats = [
    {
      icon: "🏆",
      count: user?.hackathonCount || 0,
      label: "Hackathons",
    },
    {
      icon: "🚀",
      count: user?.projectCount || 0,
      label: "Projects",
    },
    {
      icon: "💼",
      count: user?.internshipCount || 0,
      label: "Internships",
    },
    {
      icon: "📜",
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

  /* Raw user object for read-only fields */
  const [rawUser, setRawUser] = useState(null);

  /* Helper to update single form field */
  const setField = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  /* ── Fetch current user profile ── */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // The login flow stores user in the JWT cookie.
        // We attempt to get user data via a GET to /api/v1/auth/me
        // If that endpoint doesn't exist, we fallback to localStorage.
        let userData = null;

        // Try localStorage first (set during login)
        const stored = localStorage.getItem("user");
        if (stored) {
          userData = JSON.parse(stored);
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
          github: { username: form.githubUser },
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

      // Sync coding stats in the background asynchronously ONLY if the username was updated
      const oldLeetCode = rawUser?.codingProfiles?.leetcode?.username || "";
      const oldGitHub = rawUser?.codingProfiles?.github?.username || "";

      if (form.leetcodeUser && form.leetcodeUser !== oldLeetCode) {
        axios.post("/api/v1/social/leetcode/sync", { username: form.leetcodeUser }).catch(() => {});
      }
      if (form.githubUser && form.githubUser !== oldGitHub) {
        axios.post("/api/v1/social/github/sync", { username: form.githubUser }).catch(() => {});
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
        return <AcademicsTab form={form} setField={setField} />;
      case "Skills & Interests":
        return <SkillsTab form={form} setField={setField} />;
      case "Links & Socials":
        return <LinksTab form={form} setField={setField} />;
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
                {saving ? "Saving..." : "💾 Save Changes"}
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
