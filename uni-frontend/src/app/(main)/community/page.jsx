"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import s from "./Community.module.css";

// Icons
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import PublicIcon from "@mui/icons-material/Public";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";

export default function CommunityPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // User Session state
  const [currentUser, setCurrentUser] = useState(null);

  // New post input
  const [newPostText, setNewPostText] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  // Dropdown states
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Report Modal states
  const [reportingPost, setReportingPost] = useState(null);
  const [reportReason, setReportReason] = useState("Spam");
  const [reportDetails, setReportDetails] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportMsg, setReportMsg] = useState(null);

  const fetchCommunityPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("/api/v1/community/getallcommunitypost", { withCredentials: true });
      if (res.data.success) {
        // Sort newest first
        const sorted = (res.data.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setPosts(sorted);
      } else {
        throw new Error(res.data.message || "Failed to load community feed");
      }
    } catch (err) {
      console.error("Fetch Community Error:", err);
      setError("Failed to load community forum posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunityPosts();

    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setCurrentUser(JSON.parse(storedUser));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  // Close menus when clicking outside
  useEffect(() => {
    if (!activeMenuId) return;
    const closeMenu = () => setActiveMenuId(null);
    document.addEventListener("click", closeMenu);
    return () => document.removeEventListener("click", closeMenu);
  }, [activeMenuId]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    try {
      setSubmitLoading(true);
      const res = await axios.post(
        "/api/v1/community/createcommunitypost",
        { content: newPostText },
        { withCredentials: true }
      );
      if (res.data.success) {
        setNewPostText("");
        fetchCommunityPosts();
      } else {
        throw new Error(res.data.message || "Failed to post");
      }
    } catch (err) {
      console.error("Create Post Error:", err);
      alert(err.response?.data?.message || "Failed to publish post. Please check auth session.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this community post?")) return;
    try {
      const res = await axios.delete(`/api/v1/community/deletecommunitypost/${postId}`, { withCredentials: true });
      if (res.data.success) {
        setPosts((prev) => prev.filter((p) => p._id !== postId));
      }
    } catch (err) {
      console.error("Delete Community Post Error:", err);
      alert(err.response?.data?.message || "Failed to delete post.");
    }
  };

  const handleOpenReport = (postObj) => {
    setReportingPost(postObj);
    setReportReason("Spam");
    setReportDetails("");
    setReportMsg(null);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportingPost) return;

    try {
      setReportLoading(true);
      setReportMsg(null);

      const authorDetails = reportingPost.author || {};
      const reportedUserId = authorDetails._id || authorDetails.id;

      const res = await axios.post(
        "/api/v1/miscellaneous/report",
        {
          reportedUser: reportedUserId,
          reportType: reportReason,
          content: `[Community Post Report] Post ID: ${reportingPost._id}. Details: ${reportDetails}`,
          count: 1,
        },
        { withCredentials: true }
      );

      if (res.data.success) {
        setReportMsg({ type: "success", text: "Post reported successfully. Thank you for keeping UniRankers clean!" });
        setTimeout(() => {
          setReportingPost(null);
          setReportDetails("");
          setReportMsg(null);
        }, 2000);
      }
    } catch (err) {
      console.error("Report Post Error:", err);
      setReportMsg({ type: "error", text: err.response?.data?.message || "Failed to submit report" });
    } finally {
      setReportLoading(false);
    }
  };

  const timeAgo = (dateString) => {
    const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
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
        <h1 className={s.title}>Community Forums</h1>
        <p className={s.subtitle}>Discuss topics, share blog ideas, and connect with rankers via short thoughts.</p>
      </header>

      {/* Create Thought Form */}
      {currentUser && (
        <div className={s.createBox}>
          <form onSubmit={handleCreatePost} className={s.createForm}>
            <textarea
              className={s.textarea}
              required
              placeholder="What's on your mind? Share a thought or short blog post with the community..."
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
            />
            <div className={s.createFooter}>
              <button type="submit" className={s.submitBtn} disabled={submitLoading}>
                {submitLoading ? "Publishing..." : "Publish Post"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Community Posts list */}
      {loading ? (
        <div className={s.loadingState}>
          <div className={s.spinner} />
          <span>Loading community posts...</span>
        </div>
      ) : error ? (
        <div className={s.loadingState} style={{ color: "#ef4444" }}>
          <ErrorIcon style={{ fontSize: 40 }} />
          <span>{error}</span>
        </div>
      ) : posts.length === 0 ? (
        <div className={s.loadingState} style={{ padding: "40px" }}>
          <ChatBubbleOutlineIcon style={{ fontSize: 48, color: "#cbd5e1", marginBottom: "8px" }} />
          <span>No thoughts shared yet. Be the first one to post!</span>
        </div>
      ) : (
        <div className={s.postList}>
          {posts.map((post) => {
            const author = post.author || {};
            const authorName = author.name || "Anonymous User";
            const profileimage = author.profileimage;
            
            const dept = author.department || "CSE";
            const year = author.year ? `${author.year} Year` : "Member";
            const role = author.role === "mentor" ? "Mentor" : "Student";
            
            // Check auth permissions
            const isPostAuthor = currentUser && (
              (typeof post.author === "string" && (post.author === currentUser.id || post.author === currentUser._id)) ||
              (typeof post.author === "object" && post.author !== null && (post.author._id === currentUser.id || post.author._id === currentUser._id))
            );
            const isUserAdmin = currentUser?.role === "admin";
            const canDelete = isPostAuthor || isUserAdmin;

            return (
              <div key={post._id} className={s.postCard}>
                <div className={s.cardHeader}>
                  <div className={s.authorInfo}>
                    <Link href={`/user/${author._id || author.id}`}>
                      {profileimage ? (
                        <img src={profileimage} alt={authorName} className={s.avatar} />
                      ) : (
                        <div className={s.avatar} style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "15px",
                          color: "#475569",
                          background: "linear-gradient(135deg, #e2e8f0, #cbd5e1)",
                          fontWeight: "700"
                        }}>
                          {getInitials(authorName)}
                        </div>
                      )}
                    </Link>
                    <div className={s.meta}>
                      <Link href={`/user/${author._id || author.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                        <div className={s.authorName} style={{ display: "inline-flex", alignItems: "center" }}>
                          {authorName}
                          <CheckCircleIcon style={{ color: "#EF4444", fontSize: 15, marginLeft: 4, verticalAlign: "middle" }} />
                        </div>
                      </Link>
                      <span className={s.authorDetails}>
                        {role} • {dept} • {timeAgo(post.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Menu Options */}
                  <div className={s.menuWrapper}>
                    <button
                      type="button"
                      className={s.menuBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(activeMenuId === post._id ? null : post._id);
                      }}
                    >
                      <MoreHorizIcon fontSize="small" />
                    </button>
                    {activeMenuId === post._id && (
                      <div className={s.dropdown}>
                        {canDelete && (
                          <button
                            type="button"
                            className={s.dropdownItem}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePost(post._id);
                              setActiveMenuId(null);
                            }}
                          >
                            Delete Post
                          </button>
                        )}
                        {!isPostAuthor && (
                          <button
                            type="button"
                            className={s.dropdownItem}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenReport(post);
                              setActiveMenuId(null);
                            }}
                          >
                            Report Post
                          </button>
                        )}
                        {!canDelete && isPostAuthor && (
                          <div className={s.dropdownItemDisabled}>No actions</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className={s.postBody}>
                  {post.content}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Global Report Modal */}
      {reportingPost && (
        <div className={s.reportModalOverlay} onClick={() => setReportingPost(null)}>
          <div className={s.reportModalCard} onClick={(e) => e.stopPropagation()}>
            <div className={s.reportModalHeader}>
              <h3 className={s.reportModalTitle}>Report Community Post</h3>
              <button
                type="button"
                className={s.reportCloseBtn}
                onClick={() => setReportingPost(null)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmitReport} className={s.reportForm}>
              <div className={s.reportFormGroup}>
                <label className={s.reportLabel}>Reason for Reporting</label>
                <select
                  className={s.reportSelect}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                >
                  <option value="Spam">Spam / Advertising</option>
                  <option value="Harassment">Harassment or Abuse</option>
                  <option value="Inappropriate Content">Inappropriate / Rude Content</option>
                  <option value="Plagiarism">Plagiarism / Copied content</option>
                  <option value="Other">Other Reason</option>
                </select>
              </div>

              <div className={s.reportFormGroup}>
                <label className={s.reportLabel}>Details (Optional)</label>
                <textarea
                  className={s.reportTextarea}
                  placeholder="Explain why this content should be reported..."
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                />
              </div>

              {reportMsg && (
                <div style={{
                  padding: "10px 12px",
                  borderRadius: "8px",
                  fontSize: "12.5px",
                  fontWeight: "600",
                  background: reportMsg.type === "success" ? "#d1fae5" : "#fee2e2",
                  color: reportMsg.type === "success" ? "#065f46" : "#991b1b"
                }}>
                  {reportMsg.text}
                </div>
              )}

              <button
                type="submit"
                className={s.reportSubmitBtn}
                disabled={reportLoading}
              >
                {reportLoading ? "Submitting Report..." : "Submit Report"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
