"use client";

import { useEffect, useState, use } from "react";
import axios from "axios";
import s from "./UserProfile.module.css";
import Link from "next/link";

// Icons
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SchoolIcon from "@mui/icons-material/School";
import LanguageIcon from "@mui/icons-material/Language";
import CodeIcon from "@mui/icons-material/Code";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import PersonIcon from "@mui/icons-material/Person";
import StarIcon from "@mui/icons-material/Star";
import MilitaryTechIcon from "@mui/icons-material/MilitaryTech";
import ArticleIcon from "@mui/icons-material/Article";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloseIcon from "@mui/icons-material/Close";
import ForumIcon from "@mui/icons-material/Forum";

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default function UserProfileView({ params }) {
  // Resolve params promise in Next.js 15+
  const resolvedParams = use(params);
  const userId = resolvedParams.id;

  const [profile, setProfile] = useState(null);
  const [rankData, setRankData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setCurrentUser(JSON.parse(storedUser));
        } catch (e) {
          console.error("Error loading user in profile page:", e);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (!userId) return;

    const fetchAllUserData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1. Fetch User Details & Posts
        const profileRes = await axios.get(`/api/v1/users/${userId}`);
        if (profileRes.status === 200 && profileRes.data.success) {
          const { user, post } = profileRes.data.data;
          setProfile(user);
          setPosts(post || []);
        } else {
          throw new Error("Failed to load user profile");
        }

        // 2. Fetch User Ranking Info
        try {
          const rankRes = await axios.get(`/api/v1/rankings/user/${userId}`);
          setRankData(rankRes.data.user);
        } catch (rErr) {
          console.warn("User has no rank data yet:", rErr);
        }

      } catch (err) {
        console.error("Error loading user profile:", err);
        setError(err.response?.data?.message || "User profile not found");
      } finally {
        setLoading(false);
      }
    };

    fetchAllUserData();
  }, [userId]);

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const getYearLabel = (y) => {
    if (!y) return "Student";
    const suffix = ["th", "st", "nd", "rd"];
    const v = y % 100;
    const ord = suffix[(v - 20) % 10] || suffix[v] || suffix[0];
    return `${y}${ord} Year`;
  };

  const getImgLayoutClass = (images) => {
    if (!images || images.length === 0) return "";
    if (images.length === 1) return s.single;
    if (images.length === 2) return s.double;
    return s.multi;
  };

  if (loading) {
    return (
      <div className={s.loadingState}>
        <div className={s.spinner} />
        <span>Loading Profile...</span>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className={s.loadingState} style={{ color: "#ef4444" }}>
        <CloseIcon style={{ fontSize: 48 }} />
        <span>{error || "User not found"}</span>
        <Link href="/feed" style={{ marginTop: "12px", color: "#3b82f6", fontWeight: "600", textDecoration: "none" }}>
          Back to Feed
        </Link>
      </div>
    );
  }

  const name = profile.name || "User Profile";
  const dept = profile.department || "LPU Student";
  const year = getYearLabel(profile.year);
  const uni = "Lovely Professional University";
  const profileimage = profile.profileimage;

  const rankOverall = rankData?.rankOverall ?? "—";
  const cgpa = profile.cgpa ?? 0;
  const leetcodeCount = profile.codingProfiles?.leetcode?.solvedCount ?? 0;

  // Social handles mapping helper
  const socials = [
    { label: "LinkedIn", url: profile.socialprofiles?.[0], icon: <LanguageIcon fontSize="small" /> },
    { label: "GitHub", url: profile.socialprofiles?.[1] || (profile.codingProfiles?.github?.username ? `https://github.com/${profile.codingProfiles.github.username}` : null), icon: <CodeIcon fontSize="small" /> },
    { label: "Twitter", url: profile.socialprofiles?.[2], icon: <LanguageIcon fontSize="small" /> },
    { label: "Instagram", url: profile.socialprofiles?.[3], icon: <LanguageIcon fontSize="small" /> },
    { label: "Portfolio", url: profile.socialprofiles?.[4], icon: <LanguageIcon fontSize="small" /> },
  ].filter(link => !!link.url);

  const isSelf = currentUser && (currentUser.id === userId || currentUser._id === userId);

  return (
    <div className={s.container}>
      {/* Upper Profile Banner Card */}
      <div className={s.headerCard}>
        <div className={s.banner} />
        <div className={s.avatarSection}>
          <div className={s.avatarFlex}>
            <div className={s.avatarWrap}>
              {profileimage ? (
                <img src={profileimage} alt={name} className={s.avatar} />
              ) : (
                <div className={s.avatarDefault}>
                  {getInitials(name)}
                </div>
              )}
            </div>
            <div className={s.headerInfo}>
              <div className={s.nameRow}>
                <h1 className={s.name}>{name}</h1>
                <CheckCircleIcon className={s.verifiedBadge} />
              </div>
              <div className={s.titleText}>
                {dept} {profile.year ? `• ${year}` : ""}
              </div>
              <div className={s.uniText}>{uni}</div>
            </div>
          </div>
          {!isSelf && currentUser && (
            <Link 
              href={`/chat?user_id=${userId}&name=${encodeURIComponent(name)}`} 
              className={s.msgBtn}
            >
              <span className={s.msgBtnIcon}><ForumIcon fontSize="small" /></span>
              Send Message
            </Link>
          )}
        </div>

        {profile.bio && (
          <div className={s.bioSection}>
            <p className={s.bioText}>{profile.bio}</p>
          </div>
        )}
      </div>

      {/* Main Dual Column Dashboard Layout */}
      <div className={s.profileContentGrid}>
        {/* Left Column — Content Tabs */}
        <div className={s.leftCol}>
          {/* Tabs Navigation */}
          <div className={s.tabsContainer}>
            {["Overview", "Achievements", "Recent Posts"].map((tab) => (
              <button
                key={tab}
                className={`${s.tab} ${activeTab === tab ? s.active : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content Panel */}
          <div className={s.tabContentCard}>
            {activeTab === "Overview" && (
              <div className={s.academicGrid}>
                <div className={s.infoSection}>
                  <h3 className={s.sectionTitle}>🎓 Academic Details</h3>
                  <div className={s.infoList}>
                    <div className={s.infoItem}>
                      <span className={s.infoLabel}>Branch / Department</span>
                      <span className={s.infoValue}>{profile.department || "—"}</span>
                    </div>
                    <div className={s.infoItem}>
                      <span className={s.infoLabel}>Current Year</span>
                      <span className={s.infoValue}>{profile.year ? `${profile.year} Year` : "—"}</span>
                    </div>
                    <div className={s.infoItem}>
                      <span className={s.infoLabel}>Semester</span>
                      <span className={s.infoValue}>{profile.semester ? `Semester ${profile.semester}` : "—"}</span>
                    </div>
                  </div>
                </div>

                <div className={s.infoSection}>
                  <h3 className={s.sectionTitle}>🛠️ Skills &amp; Interests</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div>
                      <div className={s.tagsTitle}>Core Skills</div>
                      <div className={s.tagList}>
                        {profile.skills && profile.skills.length > 0 ? (
                          profile.skills.map((skill, index) => (
                            <span key={index} className={s.tag}>{skill}</span>
                          ))
                        ) : (
                          <span className={s.emptyTagsText}>No skills listed yet</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className={s.tagsTitle}>Topics of Interest</div>
                      <div className={s.tagList}>
                        {profile.interests && profile.interests.length > 0 ? (
                          profile.interests.map((interest, index) => (
                            <span key={index} className={`${s.tag} ${s.interest}`}>{interest}</span>
                          ))
                        ) : (
                          <span className={s.emptyTagsText}>No interests listed yet</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "Achievements" && (
              <div className={s.achievementGrid}>
                <div className={s.achievementCard}>
                  <div className={s.achievementIcon}>🏆</div>
                  <div className={s.achievementCount}>{profile.hackathonCount || 0}</div>
                  <div className={s.achievementLabel}>Hackathons</div>
                </div>
                <div className={s.achievementCard}>
                  <div className={s.achievementIcon}>🚀</div>
                  <div className={s.achievementCount}>{profile.projectCount || 0}</div>
                  <div className={s.achievementLabel}>Projects</div>
                </div>
                <div className={s.achievementCard}>
                  <div className={s.achievementIcon}>💼</div>
                  <div className={s.achievementCount}>{profile.internshipCount || 0}</div>
                  <div className={s.achievementLabel}>Internships</div>
                </div>
                <div className={s.achievementCard}>
                  <div className={s.achievementIcon}>📜</div>
                  <div className={s.achievementCount}>{profile.certificateCount || 0}</div>
                  <div className={s.achievementLabel}>Certificates</div>
                </div>
              </div>
            )}

            {activeTab === "Recent Posts" && (
              <div className={s.postsList}>
                {posts.length > 0 ? (
                  posts.map((post) => (
                    <div key={post._id} className={s.postItemCard}>
                      <div className={s.postMetaRow}>
                        <span className={s.postCategory}>{post.category || "post"}</span>
                        <span>{timeAgo(post.createdAt)}</span>
                      </div>
                      <p className={s.postText}>{post.description}</p>
                      
                      {post.image && post.image.length > 0 && (
                        <div className={`${s.postImages} ${getImgLayoutClass(post.image)}`}>
                          {post.image.slice(0, 4).map((url, idx) => (
                            <img
                              key={idx}
                              src={url}
                              alt={`Post attachment ${idx + 1}`}
                              className={s.postImage}
                              loading="lazy"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className={s.emptyPostsState}>
                    <ArticleIcon style={{ fontSize: 32, marginBottom: "8px", color: "#94a3b8" }} />
                    <div>No recent posts shared by this user yet.</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column — Sidebar Widgets */}
        <div className={s.rightCol}>
          {/* Stat 1 — Global Rank */}
          <div className={s.sidebarWidget}>
            <div className={s.widgetIconContainer} style={{ background: "#FEF3C7" }}>
              <EmojiEventsIcon style={{ color: "#D97706", fontSize: 24 }} />
            </div>
            <div>
              <div className={s.widgetValue}>#{rankOverall}</div>
              <div className={s.widgetLabel}>Global Rank</div>
            </div>
          </div>

          {/* Stat 2 — Academic CGPA */}
          <div className={s.sidebarWidget}>
            <div className={s.widgetIconContainer} style={{ background: "#D1FAE5" }}>
              <SchoolIcon style={{ color: "#059669", fontSize: 24 }} />
            </div>
            <div>
              <div className={s.widgetValue}>{Number(cgpa).toFixed(2)}</div>
              <div className={s.widgetLabel}>Academic CGPA</div>
            </div>
          </div>

          {/* Stat 3 — LeetCode Solved */}
          <div className={s.sidebarWidget}>
            <div className={s.widgetIconContainer} style={{ background: "#EFF6FF" }}>
              <CodeIcon style={{ color: "#2563EB", fontSize: 24 }} />
            </div>
            <div>
              <div className={s.widgetValue}>{leetcodeCount}</div>
              <div className={s.widgetLabel}>LeetCode Solved</div>
            </div>
          </div>

          {/* Social Profiles Widget */}
          {socials.length > 0 && (
            <div className={s.socialsWidget}>
              <h3 className={s.socialsWidgetTitle}>Links &amp; Connections</h3>
              <div className={s.socialList}>
                {socials.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.socialLinkItem}
                  >
                    <span className={s.socialLinkIcon}>{link.icon}</span>
                    <span className={s.socialLinkLabel}>{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
