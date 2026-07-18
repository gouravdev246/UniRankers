"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import s from "../../app/(main)/mentorship/Mentorship.module.css";

// Icons
import CheckIcon from "@mui/icons-material/Check";
import ClearIcon from "@mui/icons-material/Clear";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import GroupIcon from "@mui/icons-material/Group";
import EditCalendarIcon from "@mui/icons-material/EditCalendar";
import StarIcon from "@mui/icons-material/Star";
import LanguageIcon from "@mui/icons-material/Language";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ChatIcon from "@mui/icons-material/Chat";

export default function MentorDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("bookings");
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Profile Form States
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileMsg, setProfileMsg] = useState(null);
  const [expertise, setExpertise] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState(0);
  const [languagesSpoken, setLanguagesSpoken] = useState("");
  const [availability, setAvailability] = useState("");
  const [reasonForMentoring, setReasonForMentoring] = useState("");
  const [bio, setBio] = useState("");
  const [price, setPrice] = useState(0);
  
  // Mentor overall stats
  const [stats, setStats] = useState({
    pending: 0,
    accepted: 0,
    completed: 0,
    totalMentees: 0,
    avgRating: "—"
  });

  const getLoggedInUserId = () => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          return JSON.parse(stored)._id || JSON.parse(stored).id;
        } catch (e) {
          return null;
        }
      }
    }
    return null;
  };

  const fetchBookings = async () => {
    try {
      setLoadingBookings(true);
      const res = await axios.get("/api/v1/mentorship/mentor-dashboard", { withCredentials: true });
      if (res.data.success) {
        const bookingsList = res.data.data || [];
        setBookings(bookingsList);
        
        // Calculate counts
        let pend = 0, acc = 0, comp = 0;
        const menteesSet = new Set();
        
        bookingsList.forEach((b) => {
          if (b.status === "pending") pend++;
          if (b.status === "accepted") acc++;
          if (b.status === "completed") comp++;
          if (b.mentee?._id || b.mentee) {
            menteesSet.add(b.mentee?._id || b.mentee);
          }
        });
        
        setStats((prev) => ({
          ...prev,
          pending: pend,
          accepted: acc,
          completed: comp,
          totalMentees: menteesSet.size
        }));
      }
    } catch (err) {
      console.error("Failed to fetch mentor dashboard bookings:", err);
    } finally {
      setLoadingBookings(false);
    }
  };

  const fetchMentorProfile = async () => {
    const uid = getLoggedInUserId();
    if (!uid) return;
    try {
      setProfileLoading(true);
      const res = await axios.get(`/api/v1/mentorship/mentor/${uid}`, { withCredentials: true });
      if (res.data.success && res.data.data) {
        const profile = res.data.data;
        setExpertise(profile.expertise?.join(", ") || "");
        setYearsOfExperience(profile.yearsOfExperience || 0);
        setLanguagesSpoken(profile.languagesSpoken?.join(", ") || "");
        setAvailability(profile.availability?.join(", ") || "");
        setReasonForMentoring(profile.reasonForMentoring || "");
        setBio(profile.bio || "");
        setPrice(profile.price || 0);
        
        // Populate rating stat
        if (profile.ratings && profile.ratings.length > 0) {
          const sum = profile.ratings.reduce((a, b) => a + b, 0);
          setStats((prev) => ({ ...prev, avgRating: (sum / profile.ratings.length).toFixed(1) }));
        }
      }
    } catch (err) {
      console.warn("Failed to load mentor profile details (it might not be created yet):", err);
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchMentorProfile();
  }, []);

  const handleUpdateStatus = async (bookingId, statusVal) => {
    try {
      const res = await axios.put(
        `/api/v1/mentorship/mentor-ship-done/${bookingId}`,
        { status: statusVal },
        { withCredentials: true }
      );
      if (res.data.success) {
        // Refresh bookings
        fetchBookings();
      }
    } catch (err) {
      console.error("Failed to update booking status:", err);
      alert(err.response?.data?.message || "Failed to update session status");
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setProfileMsg(null);
      // Clean comma-separated inputs
      const expertiseArr = expertise.split(",").map((s) => s.trim()).filter(Boolean);
      const languagesArr = languagesSpoken.split(",").map((s) => s.trim()).filter(Boolean);
      const availabilityArr = availability.split(",").map((s) => s.trim()).filter(Boolean);

      const res = await axios.put(
        "/api/v1/mentorship/mentor-profile",
        {
          expertise: expertiseArr,
          yearsOfExperience: Number(yearsOfExperience),
          languagesSpoken: languagesArr,
          modeOfMentorship: ["Online"],
          availability: availabilityArr,
          reasonForMentoring,
          bio,
          price: Number(price)
        },
        { withCredentials: true }
      );

      if (res.data.success) {
        setProfileMsg({ type: "success", text: "Mentor profile successfully updated!" });
        // Refresh profile stats
        fetchMentorProfile();
      } else {
        throw new Error(res.data.message || "Failed to update profile");
      }
    } catch (err) {
      console.error("Profile Save Error:", err);
      setProfileMsg({ type: "error", text: err.response?.data?.message || "Failed to save profile. Please check all fields." });
    }
  };

  const formatSessionTime = (isoString) => {
    if (!isoString) return "—";
    const dateObj = new Date(isoString);
    return dateObj.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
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
    <div className={s.container}>
      <header className={s.header}>
        <div className={s.headerText}>
          <h1 className={s.title}>Mentor Panel</h1>
          <p className={s.subtitle}>Configure your mentoring profile, set availability slots, and accept student sessions.</p>
        </div>
        <span className={s.roleBadge}>Mentor Mode</span>
      </header>

      <div className={s.dashboardContainer}>
        {/* Main Section */}
        <div className={s.mainSection}>
          <div className={s.tabs}>
            <button
              className={`${s.tab} ${activeTab === "bookings" ? s.active : ""}`}
              onClick={() => setActiveTab("bookings")}
            >
              Session Bookings
            </button>
            <button
              className={`${s.tab} ${activeTab === "profile" ? s.active : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              Configure Profile
            </button>
          </div>

          {/* Bookings View */}
          {activeTab === "bookings" && (
            <div>
              {loadingBookings ? (
                <div className={s.loadingState}>
                  <div className={s.spinner} />
                  <span>Loading bookings list...</span>
                </div>
              ) : bookings.length === 0 ? (
                <div className={s.formCard} style={{ textAlign: "center", padding: "40px" }}>
                  <LibraryBooksIcon style={{ fontSize: 40, color: "#cbd5e1", marginBottom: "8px" }} />
                  <p style={{ color: "#94a3b8", fontSize: "14px" }}>You have no mentorship requests booked yet.</p>
                </div>
              ) : (
                <div className={s.bookingList}>
                  {bookings.map((booking) => {
                    const mentee = booking.mentee || {};
                    const menteeName = mentee.name || "Student";
                    const menteeAvatar = mentee.profileimage;
                    const menteeDept = mentee.department || "LPU Student";
                    
                    return (
                      <div key={booking._id} className={s.bookingCard}>
                        <div className={s.menteeInfo}>
                          <div 
                            style={{ cursor: "pointer" }}
                            onClick={() => router.push(`/user/${mentee._id || mentee.id}`)}
                            title={`View ${menteeName}'s profile`}
                          >
                            {menteeAvatar ? (
                              <img src={menteeAvatar} alt={menteeName} className={s.menteeAvatar} />
                            ) : (
                              <div className={s.menteeAvatar} style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "16px",
                                color: "#475569",
                                background: "linear-gradient(135deg, #e2e8f0, #cbd5e1)",
                                fontWeight: "700"
                              }}>
                                {getInitials(menteeName)}
                              </div>
                            )}
                          </div>
                          <div className={s.menteeMeta}>
                            <h4 className={s.menteeName}>
                              {menteeName} <span style={{ fontWeight: "400", fontSize: "12px", color: "#64748b" }}>({menteeDept})</span>
                              {(mentee._id || mentee.id) && (
                                <button
                                  className={s.chatBtn}
                                  title={`Chat with ${menteeName}`}
                                  onClick={() => router.push(`/chat?user_id=${mentee._id || mentee.id}&name=${encodeURIComponent(menteeName)}`)}
                                >
                                  <ChatIcon style={{ fontSize: 16 }} />
                                </button>
                              )}
                            </h4>
                            <span className={s.topicText}>Topic: &ldquo;{booking.topic}&rdquo;</span>
                            <span className={s.dateText}>{formatSessionTime(booking.dateTime)}</span>
                          </div>
                        </div>

                        <div className={s.statusActions}>
                          {booking.status === "pending" && (
                            <>
                              <button
                                className={`${s.actionBtnIcon} ${s.approveBtn}`}
                                title="Approve Request"
                                onClick={() => handleUpdateStatus(booking._id, "accepted")}
                              >
                                <CheckIcon style={{ fontSize: 18 }} />
                              </button>
                              <button
                                className={`${s.actionBtnIcon} ${s.declineBtn}`}
                                title="Decline Request"
                                onClick={() => handleUpdateStatus(booking._id, "rejected")}
                              >
                                <ClearIcon style={{ fontSize: 18 }} />
                              </button>
                            </>
                          )}
                          
                          {booking.status === "accepted" && (
                            <>
                              <span className={`${s.statusBadge} ${s.accepted}`}>Accepted</span>
                              <button
                                className={s.completeBtn}
                                onClick={() => handleUpdateStatus(booking._id, "completed")}
                              >
                                Mark Done
                              </button>
                            </>
                          )}

                          {booking.status === "completed" && (
                            <span className={`${s.statusBadge} ${s.completed}`}>Completed</span>
                          )}

                          {booking.status === "rejected" && (
                            <span className={`${s.statusBadge} ${s.rejected}`}>Rejected</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Profile Editor View */}
          {activeTab === "profile" && (
            <div className={s.formCard}>
              <h2 className={s.formCardTitle}>Set Up Your Mentor Details</h2>
              {profileLoading ? (
                <div className={s.loadingState} style={{ padding: "40px" }}>
                  <div className={s.spinner} />
                  <span>Loading profile data...</span>
                </div>
              ) : (
                <form onSubmit={handleSaveProfile} className={s.form}>
                  <div className={s.formGroup}>
                    <label className={s.label}>Mentoring Bio / Description</label>
                    <textarea
                      className={s.textarea}
                      required
                      placeholder="E.g., I'm a CSE student with 2 placement offers in Google & Microsoft. Willing to help juniors with DSA and System Design."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                    />
                  </div>

                  <div className={s.formRow}>
                    <div className={s.formGroup}>
                      <label className={s.label}>Core Expertise (Comma-separated)</label>
                      <input
                        type="text"
                        className={s.input}
                        required
                        placeholder="React.js, Algorithms, System Design"
                        value={expertise}
                        onChange={(e) => setExpertise(e.target.value)}
                      />
                    </div>
                    <div className={s.formGroup}>
                      <label className={s.label}>Years of Experience</label>
                      <input
                        type="number"
                        className={s.input}
                        required
                        min="0"
                        value={yearsOfExperience}
                        onChange={(e) => setYearsOfExperience(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className={s.formRow}>
                    <div className={s.formGroup}>
                      <label className={s.label}>Languages Spoken (Comma-separated)</label>
                      <input
                        type="text"
                        className={s.input}
                        required
                        placeholder="English, Hindi"
                        value={languagesSpoken}
                        onChange={(e) => setLanguagesSpoken(e.target.value)}
                      />
                    </div>
                    <div className={s.formGroup}>
                      <label className={s.label}>Pricing (₹ per session, 0 for free)</label>
                      <input
                        type="number"
                        className={s.input}
                        required
                        min="0"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className={s.formGroup}>
                    <label className={s.label}>Availability Slots (Comma-separated)</label>
                    <input
                      type="text"
                      className={s.input}
                      required
                      placeholder="Mon/Wed 4-6 PM, Sat 10 AM-2 PM"
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                    />
                  </div>

                  <div className={s.formGroup}>
                    <label className={s.label}>Why do you want to mentor?</label>
                    <textarea
                      className={s.textarea}
                      placeholder="E.g., I want to give back to the LPU developer community and help juniors guide through tech stacks."
                      value={reasonForMentoring}
                      onChange={(e) => setReasonForMentoring(e.target.value)}
                    />
                  </div>

                  {profileMsg && (
                    <div style={{
                      padding: "10px 14px",
                      borderRadius: "10px",
                      fontSize: "13px",
                      fontWeight: "600",
                      background: profileMsg.type === "success" ? "#d1fae5" : "#fee2e2",
                      color: profileMsg.type === "success" ? "#065f46" : "#991b1b",
                    }}>
                      {profileMsg.text}
                    </div>
                  )}

                  <button type="submit" className={s.submitBtn}>
                    Save Changes
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Column */}
        <aside className={s.sidebar}>
          <div className={s.sidebarCard}>
            <h3 className={s.sidebarCardTitle}>Mentor Summary</h3>
            <div className={s.statRow}>
              <div className={s.statItem}>
                <div className={s.statIconContainer} style={{ background: "#fef3c7" }}>
                  <EditCalendarIcon style={{ color: "#d97706", fontSize: 20 }} />
                </div>
                <div className={s.statInfo}>
                  <span className={s.statVal}>{stats.pending}</span>
                  <span className={s.statLbl}>Pending Requests</span>
                </div>
              </div>

              <div className={s.statItem}>
                <div className={s.statIconContainer} style={{ background: "#d1fae5" }}>
                  <GroupIcon style={{ color: "#059669", fontSize: 20 }} />
                </div>
                <div className={s.statInfo}>
                  <span className={s.statVal}>{stats.totalMentees}</span>
                  <span className={s.statLbl}>Total Mentees</span>
                </div>
              </div>

              <div className={s.statItem}>
                <div className={s.statIconContainer} style={{ background: "#eff6ff" }}>
                  <CheckIcon style={{ color: "#2563eb", fontSize: 20 }} />
                </div>
                <div className={s.statInfo}>
                  <span className={s.statVal}>{stats.completed}</span>
                  <span className={s.statLbl}>Sessions Completed</span>
                </div>
              </div>

              <div className={s.statItem}>
                <div className={s.statIconContainer} style={{ background: "#fdf4ff" }}>
                  <StarIcon style={{ color: "#d97706", fontSize: 20 }} />
                </div>
                <div className={s.statInfo}>
                  <span className={s.statVal}>{stats.avgRating}</span>
                  <span className={s.statLbl}>Average Rating</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
