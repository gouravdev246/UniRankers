"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import s from "../../app/(main)/mentorship/Mentorship.module.css";

// Icons
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import SchoolIcon from "@mui/icons-material/School";
import CloseIcon from "@mui/icons-material/Close";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LanguageIcon from "@mui/icons-material/Language";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";

export default function MentorDirectory() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("browse"); // "browse" or "sessions"
  
  // Mentor Directory State
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // My Sessions State
  const [mySessions, setMySessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);

  // Booking Modal State
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [bookingTopic, setBookingTopic] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState(null);

  useEffect(() => {
    const fetchMentors = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get("/api/v1/mentorship/all-mentors", { withCredentials: true });
        if (res.data.success) {
          setMentors(res.data.data || []);
        } else {
          throw new Error("Failed to load mentors list");
        }
      } catch (err) {
        console.error("Fetch Mentors Error:", err);
        setError(err.response?.data?.message || "Failed to load mentors directory");
      } finally {
        setLoading(false);
      }
    };
    fetchMentors();
  }, []);

  const fetchMySessions = async () => {
    try {
      setLoadingSessions(true);
      const res = await axios.get("/api/v1/mentorship/mentee-sessions", { withCredentials: true });
      if (res.data.success) {
        setMySessions(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch My Sessions Error:", err);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    if (activeTab === "sessions") {
      fetchMySessions();
    }
  }, [activeTab]);

  const handleRateMentor = async (bookingId, ratingScore) => {
    try {
      const res = await axios.put(
        `/api/v1/mentorship/rate-session/${bookingId}`,
        { rating: ratingScore },
        { withCredentials: true }
      );
      if (res.data.success) {
        // Refresh sessions
        fetchMySessions();
      }
    } catch (err) {
      console.error("Failed to rate mentor:", err);
      alert("Failed to save rating. Please try again.");
    }
  };

  const calculateAvgRating = (ratings) => {
    if (!ratings || ratings.length === 0) return "—";
    if (typeof ratings === "number") return ratings.toFixed(1);
    if (Array.isArray(ratings)) {
      const sum = ratings.reduce((acc, curr) => acc + curr, 0);
      return (sum / ratings.length).toFixed(1);
    }
    return "—";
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

  const handleOpenBooking = (mentor) => {
    setSelectedMentor(mentor);
    setBookingTopic("");
    setBookingDate("");
    setBookingTime("");
    setBookingMessage(null);
  };

  const handleCloseBooking = () => {
    setSelectedMentor(null);
  };

  const handleBookSession = async (e) => {
    e.preventDefault();
    if (!selectedMentor) return;

    try {
      setBookingLoading(true);
      setBookingMessage(null);

      const dateTimeStr = `${bookingDate}T${bookingTime}:00`;
      const mentorUserId = selectedMentor.userId?._id || selectedMentor.userId;

      const res = await axios.post(
        `/api/v1/mentorship/mentor-booking/${mentorUserId}`,
        {
          topic: bookingTopic,
          dateTime: dateTimeStr,
        },
        { withCredentials: true }
      );

      if (res.data.success) {
        setBookingMessage({ type: "success", text: "Successfully requested mentorship! The mentor will review your session." });
        setTimeout(() => {
          handleCloseBooking();
        }, 2500);
      } else {
        throw new Error(res.data.message || "Failed to book session");
      }
    } catch (err) {
      console.error("Booking Error:", err);
      setBookingMessage({ type: "error", text: err.response?.data?.message || "Failed to request session. Please try again." });
    } finally {
      setBookingLoading(false);
    }
  };

  // Interactive Star Selector for completed session ratings
  const RatingSelector = ({ bookingId }) => {
    const [hoverVal, setHoverVal] = useState(0);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "8px" }}>
        <span style={{ fontSize: "12px", fontWeight: "700", color: "#64748b" }}>Rate Mentor:</span>
        <div style={{ display: "flex", gap: "2px" }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              style={{ background: "none", border: "none", cursor: "pointer", padding: "2px", display: "inline-flex" }}
              onMouseEnter={() => setHoverVal(star)}
              onMouseLeave={() => setHoverVal(0)}
              onClick={() => handleRateMentor(bookingId, star)}
            >
              {star <= (hoverVal || 0) ? (
                <StarIcon style={{ color: "#d97706", fontSize: 20 }} />
              ) : (
                <StarBorderIcon style={{ color: "#cbd5e1", fontSize: 20 }} />
              )}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={s.container}>
      <header className={s.header}>
        <div className={s.headerText}>
          <h1 className={s.title}>Mentorship Hub</h1>
          <p className={s.subtitle}>Browse active mentors, request scheduled feedback sessions, and manage your bookings.</p>
        </div>
      </header>

      {/* Tabs */}
      <div className={s.tabs} style={{ marginBottom: "24px" }}>
        <button
          className={`${s.tab} ${activeTab === "browse" ? s.active : ""}`}
          onClick={() => setActiveTab("browse")}
        >
          Browse Mentors
        </button>
        <button
          className={`${s.tab} ${activeTab === "sessions" ? s.active : ""}`}
          onClick={() => setActiveTab("sessions")}
        >
          My Requested Sessions
        </button>
      </div>

      {/* Tab 1 — Browse Mentors */}
      {activeTab === "browse" && (
        <>
          {loading ? (
            <div className={s.loadingState}>
              <div className={s.spinner} />
              <span>Loading active mentors list...</span>
            </div>
          ) : error ? (
            <div className={s.loadingState} style={{ color: "#ef4444" }}>
              <CloseIcon style={{ fontSize: 40 }} />
              <span>{error}</span>
            </div>
          ) : mentors.length === 0 ? (
            <div className={s.loadingState} style={{ padding: "60px 0" }}>
              <SchoolIcon style={{ fontSize: 48, color: "#cbd5e1", marginBottom: "12px" }} />
              <span>No mentors are registered or active yet. Check back soon!</span>
            </div>
          ) : (
            <div className={s.directoryGrid}>
              {mentors.map((mentor) => {
                const userDetails = mentor.userId || {};
                const name = userDetails.name || "Active Mentor";
                const profileimage = userDetails.profileimage;
                const dept = userDetails.department || "LPU Department";
                const year = userDetails.year ? `${userDetails.year} Year` : "Mentor";
                const price = mentor.price || 0;
                const bio = mentor.bio || "No bio description provided.";
                const skills = mentor.expertise || [];
                
                return (
                  <div key={mentor._id} className={s.mentorCard}>
                    <div>
                      <div className={s.cardHeader}>
                        <div
                          style={{ cursor: "pointer" }}
                          onClick={() => router.push(`/user/${userDetails._id || userDetails.id}`)}
                          title={`View ${name}'s profile`}
                        >
                          {profileimage ? (
                            <img src={profileimage} alt={name} className={s.avatar} />
                          ) : (
                            <div className={s.avatar} style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "20px",
                              color: "#475569",
                              background: "linear-gradient(135deg, #e2e8f0, #cbd5e1)",
                              fontWeight: "700"
                            }}>
                              {getInitials(name)}
                            </div>
                          )}
                        </div>
                        <div className={s.mentorMeta}>
                          <h3 className={s.mentorName}>{name}</h3>
                          <span className={s.mentorTitle}>{dept} • {year}</span>
                          <div className={s.ratingRow}>
                            <StarIcon fontSize="inherit" />
                            <span>{calculateAvgRating(mentor.ratings)} Rating</span>
                          </div>
                        </div>
                      </div>

                      <div className={s.cardBody}>
                        <p className={s.mentorBio}>{bio}</p>
                        {skills.length > 0 && (
                          <div className={s.tagList}>
                            {skills.slice(0, 4).map((tag, idx) => (
                              <span key={idx} className={s.tag}>{tag}</span>
                            ))}
                            {skills.length > 4 && <span className={s.tag}>+{skills.length - 4} more</span>}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={s.cardFooter}>
                      <div className={s.priceLabel}>
                        <span className={s.priceTitle}>Mentoring Price</span>
                        <span className={s.priceVal}>
                          {price === 0 ? "Free" : `₹${price} / session`}
                        </span>
                      </div>
                      <button className={s.requestBtn} onClick={() => handleOpenBooking(mentor)}>
                        Request
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Tab 2 — My Requested Sessions */}
      {activeTab === "sessions" && (
        <div>
          {loadingSessions ? (
            <div className={s.loadingState}>
              <div className={s.spinner} />
              <span>Loading requested sessions...</span>
            </div>
          ) : mySessions.length === 0 ? (
            <div className={s.formCard} style={{ textAlign: "center", padding: "40px" }}>
              <LibraryBooksIcon style={{ fontSize: 40, color: "#cbd5e1", marginBottom: "8px" }} />
              <p style={{ color: "#94a3b8", fontSize: "14px" }}>You have not requested any mentorship sessions yet.</p>
            </div>
          ) : (
            <div className={s.bookingList}>
              {mySessions.map((booking) => {
                const mentorUser = booking.mentor || {};
                const mentorName = mentorUser.name || "Mentor";
                const mentorAvatar = mentorUser.profileimage;
                const mentorDept = mentorUser.department || "LPU Mentor";
                
                return (
                  <div key={booking._id} className={s.bookingCard}>
                    <div className={s.menteeInfo}>
                      <div
                        style={{ cursor: "pointer" }}
                        onClick={() => router.push(`/user/${mentorUser._id || mentorUser.id}`)}
                        title={`View ${mentorName}'s profile`}
                      >
                        {mentorAvatar ? (
                          <img src={mentorAvatar} alt={mentorName} className={s.menteeAvatar} />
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
                            {getInitials(mentorName)}
                          </div>
                        )}
                      </div>
                      <div className={s.menteeMeta}>
                        <h4 className={s.menteeName}>{mentorName} <span style={{ fontWeight: "400", fontSize: "12px", color: "#64748b" }}>({mentorDept})</span></h4>
                        <span className={s.topicText}>Topic: &ldquo;{booking.topic}&rdquo;</span>
                        <span className={s.dateText}>{formatSessionTime(booking.dateTime)}</span>
                        
                        {/* Rating Display / Rating Selector for completed sessions */}
                        {booking.status === "completed" && (
                          booking.rating ? (
                            <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "8px", fontSize: "12.5px", fontWeight: "750", color: "#d97706" }}>
                              <StarIcon style={{ fontSize: 16 }} />
                              <span>Rated {booking.rating}/5</span>
                            </div>
                          ) : (
                            <RatingSelector bookingId={booking._id} />
                          )
                        )}
                      </div>
                    </div>

                    <div className={s.statusActions}>
                      <span className={`${s.statusBadge} ${s[booking.status]}`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Request Modal */}
      {selectedMentor && (
        <div className={s.modalOverlay}>
          <div className={s.modalCard}>
            <div className={s.modalHeader}>
              <div>
                <h3 className={s.modalTitle}>Request Mentorship</h3>
                <p className={s.subtitle} style={{ fontSize: "13px", marginTop: "4px" }}>
                  with {selectedMentor.userId?.name || "Mentor"}
                </p>
              </div>
              <button className={s.closeBtn} onClick={handleCloseBooking}>
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={handleBookSession} className={s.form}>
              <div className={s.formGroup}>
                <label className={s.label}>Topic of Discussion</label>
                <textarea
                  className={s.textarea}
                  required
                  placeholder="E.g., Need help with Placement Preparation or React/Node project review..."
                  value={bookingTopic}
                  onChange={(e) => setBookingTopic(e.target.value)}
                />
              </div>

              <div className={s.formRow}>
                <div className={s.formGroup}>
                  <label className={s.label}>Preferred Date</label>
                  <input
                    type="date"
                    className={s.input}
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                  />
                </div>
                <div className={s.formGroup}>
                  <label className={s.label}>Preferred Time</label>
                  <input
                    type="time"
                    className={s.input}
                    required
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                  />
                </div>
              </div>

              {bookingMessage && (
                <div style={{
                  padding: "10px 14px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                  background: bookingMessage.type === "success" ? "#d1fae5" : "#fee2e2",
                  color: bookingMessage.type === "success" ? "#065f46" : "#991b1b",
                }}>
                  {bookingMessage.text}
                </div>
              )}

              <button type="submit" className={s.submitBtn} disabled={bookingLoading}>
                {bookingLoading ? "Submitting Request..." : "Submit Mentorship Request"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
