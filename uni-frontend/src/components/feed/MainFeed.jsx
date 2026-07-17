"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Link from "next/link";
import s from "./MainFeed.module.css";
import { border } from "@mui/system";
import PostForm from '../post/PostForm';

import HomeIcon from "@mui/icons-material/Home";
import PeopleIcon from "@mui/icons-material/People";
import ExploreIcon from "@mui/icons-material/Explore";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import BoltIcon from "@mui/icons-material/Bolt";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import CodeIcon from "@mui/icons-material/Code";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import BarChartIcon from "@mui/icons-material/BarChart";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import PublicIcon from "@mui/icons-material/Public";
import WhatshotIcon from "@mui/icons-material/Whatshot";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AddIcon from "@mui/icons-material/Add";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import DeleteIcon from "@mui/icons-material/Delete";
import ShareIcon from "@mui/icons-material/Share";
/* ═══════════════════════════════════════════
   HELPER — relative time
   ═══════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════
   LEFT SIDEBAR
   ═══════════════════════════════════════════ */
function LeftSidebar({ onCreatePost }) {
  const navItems = [
    // { icon: <HomeIcon fontSize="small" />, label: "Feed", active: true },
    // { icon: <PeopleIcon fontSize="small" />, label: "Following" },
    // { icon: <ExploreIcon fontSize="small" />, label: "Discover" },
    // { icon: <BookmarkBorderIcon fontSize="small" />, label: "Saved Posts" },
    // { icon: <BoltIcon fontSize="small" />, label: "My Activity" },
  ];

  const groups = [
    { icon: <SmartToyIcon fontSize="small" style={{ color: "#3b82f6" }} />, label: "AI/ML Enthusiasts", members: "1.2K", bg: "#EFF6FF" },
    { icon: <CodeIcon fontSize="small" style={{ color: "#10b981" }} />, label: "Web Developers", members: "892", bg: "#F0FDF4" },
    { icon: <EmojiEventsIcon fontSize="small" style={{ color: "#f59e0b" }} />, label: "LPU Hackathon Club", members: "634", bg: "#FFF7ED" },
    { icon: <BarChartIcon fontSize="small" style={{ color: "#8b5cf6" }} />, label: "DSA Learners", members: "1.1K", bg: "#FDF4FF" },
  ];

  return (
    <aside className={s.sidebar}>
      {/* Nav */}
      <div className={s.sidebarCard}>
        <nav className={s.sidebarNav}>
          {navItems.map((item) => (
            <button
              key={item.label}
              className={`${s.navLink} ${item.active ? s.active : ""}`}
            >
              <span className={s.navIcon} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Groups */}
      <div className={s.sidebarCard}>
        <div className={s.groupsHeader}>
          <span className={s.groupsTitle}>My Groups</span>
          <button className={s.groupsAddBtn}>
            <AddIcon fontSize="small" style={{ fontSize: 16 }} />
          </button>
        </div>
        {groups.map((g) => (
          <div key={g.label} className={s.groupItem}>
            <div className={g.icon ? s.groupAvatar : ""} style={{ background: g.bg, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              {g.icon}
            </div>
            <div>
              <div className={s.groupName}>{g.label}</div>
              <div className={s.groupMembers}>{g.members} members</div>
            </div>
          </div>
        ))}

        <button className={s.createPostBtn} onClick={onCreatePost}>
          <AddIcon fontSize="small" style={{ fontSize: 18 }} />
          Create Post
        </button>
      </div>

      {/* Profile completion */}
      <div className={s.profileCard}>
        <div className={s.profileTitle}>Complete Your Profile</div>
        <div className={s.profileSub}>
          Add your skills and achievements to get better connections.
        </div>
        <div className={s.progressBar}>
          <div className={s.progressFill} style={{ width: "75%" }} />
        </div>
        <div className={s.progressLabel}>75%</div>
        <button className={s.completeBtn}>Complete Now</button>
      </div>
    </aside>
  );
}

/* ═══════════════════════════════════════════
   RIGHT SIDEBAR
   ═══════════════════════════════════════════ */
function RightSidebar() {
  const trending = [
    { name: "AI Hackathon 2024", posts: "1,245 posts" },
    { name: "LeetCode Challenge", posts: "892 posts" },
    { name: "Project Showcase", posts: "745 posts" },
    { name: "Placement Prep", posts: "623 posts" },
    { name: "Open Source", posts: "512 posts" },
  ];

  const [suggested, setSuggested] = useState([]);

  const events = [
    {
      day: "25",
      month: "MAY",
      name: "LPU AI Hackathon 2024",
      meta: "25 May – 27 May • Online",
      going: 356,
    },
    {
      day: "05",
      month: "JUN",
      name: "Tech Talk: Future of AI",
      meta: "5 June • 4:00 PM • LPU Auditorium",
      going: 189,
    },
  ];

  const rankColors = ["rank1", "rank2", "rank3"];

  useEffect(() => {
    const getSuggested = async () => {
      const response = await axios.get("/api/v1/users/recommendations", {}, { withCredentials: true })
      setSuggested(response.data);
    };
    getSuggested();
  }, []);

  return (
    <aside className={s.rightSidebar}>
      {/* Trending */}
      <div className={s.rightCard}>
        <div className={s.rightHeader}>
          <span className={s.rightTitle} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            Trending This Week <WhatshotIcon fontSize="small" style={{ color: "#ef4444" }} />
          </span>
          <button className={s.viewAllBtn}>View All</button>
        </div>
        {trending.map((t, i) => (
          <div key={t.name} className={s.trendingItem}>
            <div
              className={`${s.trendRank} ${s[rankColors[i]] || s.rankDefault
                }`}
            >
              {i + 1}
            </div>
            <div>
              <div className={s.trendName}>{t.name}</div>
              <div className={s.trendPosts}>{t.posts}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Suggested */}
      <div className={s.rightCard}>
        <div className={s.rightHeader}>
          <span className={s.rightTitle}>Suggested for You</span>
          {/* <button className={s.viewAllBtn}>View All</button> */}
        </div>
        {suggested.map((u) => (
          <div key={u._id || u.name} className={s.suggestedItem}>
            <Link
              href={`/user/${u._id}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                textDecoration: "none",
                color: "inherit",
                flexGrow: 1,
                minWidth: 0,
              }}
            >
              <div className={s.suggestedAvatar}>
                <img src={u.profileImage} alt="Profile Image" />
              </div>
              <div className={s.suggestedInfo}>
                <div className={s.suggestedName}>{u.name}</div>
                <div className={s.suggestedMeta}>
                  {u.department} {u.year} Year
                </div>
              </div>
            </Link>
            <button className={s.followBtn} onClick={() => window.open(`/user/${u._id}`, '_blank')}>Profile</button>
          </div>
        ))}
      </div>

      {/* Events */}
      {/* <div className={s.rightCard}>
        <div className={s.rightHeader}>
          <span className={s.rightTitle}>Upcoming Events</span>
          <button className={s.viewAllBtn}>View All</button>
        </div>
        {events.map((e) => (
          <div key={e.name} className={s.eventItem}>
            <div className={s.eventDate}>
              <div className={s.eventDay}>{e.day}</div>
              <div className={s.eventMonth}>{e.month}</div>
            </div>
            <div>
              <div className={s.eventName}>{e.name}</div>
              <div className={s.eventMeta}>{e.meta}</div>
              <div className={s.eventGoing}>
                <span className={s.goingAvatars}>
                  {[...Array(4)].map((_, i) => (
                    <span
                      key={i}
                      className={s.goingAvatar}
                      style={{
                        background: ["#14B8A6", "#F59E0B", "#8B5CF6", "#EF4444"][i],
                      }}
                    />
                  ))}
                </span>
                +{e.going} going
              </div>
            </div>
          </div>
        ))}
      </div> */}
    </aside>
  );
}

/* ═══════════════════════════════════════════
   POST CARD
   ═══════════════════════════════════════════ */
export function PostCard({ post, onDelete }) {
  const author = post.author || {};
  const authorName = author.name || "Unknown User";
  const authorImg = author.profileimage;
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [commentCount, setCommentCount] = useState(post.comments?.length || 0);
  const [comments, setComments] = useState([]);
  const category = post.category || "post";

  const [currentUser, setCurrentUser] = useState(null);
  const [liked, setLiked] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("Spam");
  const [reportDetails, setReportDetails] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportMsg, setReportMsg] = useState(null);

  const submitReport = async (e) => {
    e.preventDefault();
    try {
      setReportLoading(true);
      setReportMsg(null);
      const res = await axios.post(
        "/api/v1/miscellaneous/report",
        {
          reportedUser: author._id || author.id,
          reportType: reportReason,
          content: `Post ID: ${post._id}. Details: ${reportDetails}`
        },
        { withCredentials: true }
      );
      if (res.data.success) {
        setReportMsg({ type: "success", text: "Post reported successfully. Thank you for making UniRankers safe!" });
        setTimeout(() => {
          setShowReportModal(false);
          setReportDetails("");
          setReportMsg(null);
        }, 2000);
      }
    } catch (err) {
      console.error("Report Error:", err);
      setReportMsg({ type: "error", text: err.response?.data?.message || "Failed to submit report" });
    } finally {
      setReportLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      const shareUrl = `${window.location.origin}/post/${post._id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const isAuthor = currentUser && (
    (typeof post.author === "string" && (post.author === currentUser.id || post.author === currentUser._id)) ||
    (typeof post.author === "object" && post.author !== null && (post.author._id === currentUser.id || post.author._id === currentUser._id))
  );
  const isAdmin = currentUser?.role === "admin";
  const canDelete = isAuthor || isAdmin;

  useEffect(() => {
    if (!showMenu) return;
    const closeMenu = () => setShowMenu(false);
    document.addEventListener("click", closeMenu);
    return () => document.removeEventListener("click", closeMenu);
  }, [showMenu]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await axios.delete(`/api/v1/posts/posts/${post._id}`, { withCredentials: true });
      if (res.data.success) {
        if (onDelete) {
          onDelete(post._id);
        }
      }
    } catch (err) {
      console.error("Failed to delete post:", err);
      alert(err.response?.data?.message || "Failed to delete post. Please try again.");
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          setCurrentUser(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (currentUser && post.likes) {
      const alreadyLiked = post.likes.some((like) => {
        const uid = like.user?._id || like.user || like;
        return uid === currentUser.id || uid === currentUser._id;
      });
      setLiked(alreadyLiked);
    }
  }, [currentUser, post.likes]);

  /* Extract hashtags from description */
  const hashtags = post.description?.match(/#\w+/g) || [];
  /* Clean description (remove hashtags for display if desired) */
  const cleanDesc = post.description || "";

  /* Image grid class */
  const imgCount = post.image?.length || 0;
  const imgClass =
    imgCount === 1 ? s.single : imgCount === 2 ? s.double : s.multi;
  const likeToggle = async (id) => {
    try {
      const response = await axios.post(`/api/v1/likes/${id}/toggle`, {}, { withCredentials: true });
      const likes = await axios.get(`/api/v1/likes/${id}`, { withCredentials: true });
      setLikeCount(likes.data.count);
      setLiked(response.data.isLiked);
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  }
  const writeComment = async (id, text) => {
    try {
      await axios.post(`/api/v1/comments/${id}`, {
        text: text
      }, { withCredentials: true });
      const commentsResponse = await axios.get(`/api/v1/comments/${id}`, { withCredentials: true });
      setCommentCount(commentsResponse.data.count);
      fetchComments(id);
    } catch (err) {
      console.error("Failed to post comment:", err);
    }
  }
  const fetchComments = async (id) => {
    try {
      const response = await axios.get(`/api/v1/comments/${id}`, { withCredentials: true });
      setComments(response.data.comments);
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      const res = await axios.delete(`/api/v1/comments/delete/${commentId}`, { withCredentials: true });
      if (res.data.success) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
        setCommentCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Failed to delete comment:", err);
      alert(err.response?.data?.message || "Failed to delete comment. Please try again.");
    }
  };

  return (
    <article className={s.postCard}>
      {/* Header */}
      <div className={s.postHeader}>
        <div className={s.postAuthorRow}>
          <Link href={`/user/${author._id || author.id}`} style={{ textDecoration: "none" }}>
            <div className={s.postAvatar}>
              {authorImg ? (
                <img src={authorImg} alt={authorName} loading="lazy" />
              ) : (
                <div style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "14px",
                  color: "#475569",
                  background: "linear-gradient(135deg, #e2e8f0, #cbd5e1)",
                  fontWeight: "700"
                }}>
                  {authorName.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
          </Link>
          <div>
            <Link href={`/user/${author._id || author.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <div className={s.postAuthorName} style={{ display: "inline-flex", alignItems: "center" }}>
                {authorName}
                <CheckCircleIcon style={{ color: "#EF4444", fontSize: 16, marginLeft: 4, verticalAlign: "middle" }} />
              </div>
            </Link>
            <div className={s.postMeta}>
              {category !== "post" && (
                <span style={{ textTransform: "capitalize" }}>
                  {category} •{" "}
                </span>
              )}
              {timeAgo(post.createdAt)} • <PublicIcon style={{ fontSize: 13, color: "#94a3b8", marginLeft: 4, marginRight: 2, verticalAlign: "middle" }} /> Public
            </div>
          </div>
        </div>
        <div className={s.postMenuWrapper}>
          <button
            className={s.postMenuBtn}
            aria-label="Post options"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
          >
            <MoreHorizIcon fontSize="small" />
          </button>
          {showMenu && (
            <div className={s.postDropdown}>
              {canDelete && (
                <button
                  className={s.dropdownItemDelete}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete();
                  }}
                >
                  Delete Post
                </button>
              )}
              {!isAuthor && (
                <button
                  className={s.dropdownItemDelete}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowReportModal(true);
                    setShowMenu(false);
                  }}
                >
                  Report Post
                </button>
              )}
              {!canDelete && isAuthor && (
                <div className={s.dropdownItemDisabled}>No options available</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className={s.postBody}>
        <p className={s.postText}>{cleanDesc}</p>
        {hashtags.length > 0 && (
          <div className={s.postTags}>
            {hashtags.map((tag) => (
              <span key={tag} className={s.postTag}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Images */}
      {imgCount > 0 && (
        <div className={`${s.postImages} ${imgClass}`}>
          {post.image.slice(0, 4).map((url, i) => (
            <img
              key={i}
              src={url}
              alt={`Post image ${i + 1}`}
              className={s.postImage}
              loading="lazy"
            />
          ))}
        </div>
      )}

      {/* Footer */}
      <div className={s.postFooter}>
        <div className={s.postActions}>
          <button className={`${s.actionBtn} ${liked ? s.liked : ""}`} onClick={() => likeToggle(post._id)}>
            <span className={s.actionIcon} style={{ display: "inline-flex", alignItems: "center" }}>
              {liked ? (
                <FavoriteIcon fontSize="small" style={{ color: "#EF4444" }} />
              ) : (
                <FavoriteBorderIcon fontSize="small" />
              )}
            </span>
            {likeCount}
          </button>
          <button className={s.actionBtn} onClick={() => fetchComments(post._id)}>
            <span className={s.actionIcon} style={{ display: "inline-flex", alignItems: "center" }}>
              <ChatBubbleOutlineIcon fontSize="small" />
            </span>
            {commentCount}
          </button>
          <button className={s.actionBtn} onClick={handleShare}>
            <span className={s.actionIcon} style={{ display: "inline-flex", alignItems: "center" }}>
              <ShareIcon fontSize="small" />
            </span>
            {copied ? "Copied!" : "Share"}
          </button>
        </div>

      </div>
      <div className={s.commentSection}>
        <form
          className={s.commentForm}
          onSubmit={(e) => {
            e.preventDefault();
            const text = e.target.elements.commentInput.value;
            if (!text.trim()) return;
            writeComment(post._id, text);
            e.target.reset();
          }}
        >
          <input
            name="commentInput"
            type="text"
            placeholder="Write a comment…"
            className={s.commentInput}
          />
          <button type="submit" className={s.commentSubmitBtn}>Post</button>
        </form>

        {comments.length > 0 && (
          <div className={s.commentList}>
            {comments.map((comment) => (
              <div key={comment._id} className={s.commentItem}>
                <Link href={`/user/${comment.author._id || comment.author.id}`}>
                  <img
                    src={comment.author.profileimage || "https://res.cloudinary.com/dvqu5a36s/image/upload/v1771092376/samples/people/boy-snow-hoodie.jpg"}
                    className={s.commentAvatar}
                    alt={comment.author.name}
                  />
                </Link>
                <div className={s.commentContent} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexGrow: 1 }}>
                  <div>
                    <Link href={`/user/${comment.author._id || comment.author.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                      <div className={s.commentAuthor}>{comment.author?.name || "User"}</div>
                    </Link>
                    <div className={s.commentText}>{comment.text}</div>
                  </div>
                  {currentUser && comment.author && (
                    comment.author._id === currentUser.id ||
                    comment.author._id === currentUser._id ||
                    comment.author === currentUser.id ||
                    comment.author === currentUser._id
                  ) && (
                      <button
                        className={s.commentDeleteBtn}
                        onClick={() => handleDeleteComment(comment._id)}
                        title="Delete Comment"
                        aria-label="Delete Comment"
                      >
                        <DeleteIcon style={{ fontSize: 16 }} />
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div
          className={s.reportModalOverlay}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={s.reportModalCard}>
            <div className={s.reportModalHeader}>
              <h3 className={s.reportModalTitle}>Report Post</h3>
              <button
                type="button"
                className={s.reportCloseBtn}
                onClick={() => setShowReportModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={submitReport} className={s.reportForm}>
              <div className={s.reportFormGroup}>
                <label className={s.reportLabel}>Reason for Reporting</label>
                <select
                  className={s.reportSelect}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                >
                  <option value="Spam">Spam / Advertising</option>
                  <option value="Harassment">Harassment or Hate Speech</option>
                  <option value="Inappropriate Content">Inappropriate Content</option>
                  <option value="Plagiarism">Plagiarism / Copied Work</option>
                  <option value="Other">Other Reason</option>
                </select>
              </div>

              <div className={s.reportFormGroup}>
                <label className={s.reportLabel}>Additional Details (Optional)</label>
                <textarea
                  className={s.reportTextarea}
                  placeholder="Explain why this post is inappropriate..."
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
    </article>
  );
}

/* ═══════════════════════════════════════════
   CREATE POST BOX
   ═══════════════════════════════════════════ */
// function CreatePostBox() {
//   return (
//     <div className={s.createBox}>
//       <div className={s.createTop}>
//         <div className={s.createAvatar} />
//         <div className={s.createInput}>What&apos;s on your mind, Aman?</div>
//       </div>
//       <div className={s.createActions}>
//         <div className={s.createTags}>
//           <button className={s.createTag}>
//             <span className={s.createTagIcon}>🖼️</span> Photo
//           </button>
//           <button className={s.createTag}>
//             <span className={s.createTagIcon}>🏆</span> Achievement
//           </button>
//           <button className={s.createTag}>
//             <span className={s.createTagIcon}>📊</span> Poll
//           </button>
//           <button className={s.createTag}>
//             <span className={s.createTagIcon}>📅</span> Event
//           </button>
//         </div>
//         <button className={s.postBtn}>Post</button>
//       </div>
//     </div>
//   );
// }

/* ═══════════════════════════════════════════
   MAIN FEED (default export)
   ═══════════════════════════════════════════ */
export default function MainFeed() {
  const [showPostForm, setShowPostForm] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState("For You");
  const limit = 10;

  const fetchPosts = useCallback(async (pageNum) => {
    try {
      setLoading(true);
      const { data } = await axios.get(
        `/api/v1/posts/all?page=${pageNum}&limit=${limit}`
      );
      if (pageNum === 1) {
        setPosts(data.post || []);
      } else {
        setPosts((prev) => [...prev, ...(data.post || [])]);
      }
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Failed to fetch posts:", err);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchPosts(page);
  }, [page, fetchPosts]);

  const loadMore = () => {
    if (page < totalPages) setPage((p) => p + 1);
  };

  const handlePostDeleted = (deletedPostId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedPostId));
  };

  const tabs = ["For You", "LPU Community",];

  return (
    <div className={s.feedPage}>
      <div className={s.feedGrid}>
        {/* Left */}
        <LeftSidebar onCreatePost={() => setShowPostForm(true)} />

        {/* Center */}
        <main>
          {/* <CreatePostBox /> */}

          {/* Tabs */}
          <div className={s.feedTabs}>
            <div className={s.tabList}>
              {tabs.map((t) => (
                <Link
                  key={t}
                  href={t === "LPU Community" ? "/community" : "/feed"}
                  className={`${s.tab} ${activeTab === t ? s.active : ""}`}
                  onClick={() => setActiveTab(t)}

                >
                  {t}
                </Link>
              ))}
            </div>
            {/* <button className={s.sortBtn} style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
              Sort by: Latest <KeyboardArrowDownIcon fontSize="small" />
            </button> */}
          </div>

          {/* Posts */}
          {loading && posts.length === 0 ? (
            <div className={s.loadingState}>
              <div className={s.spinner} />
              Loading posts...
            </div>
          ) : posts.length === 0 ? (
            <div className={s.emptyState}>
              <div className={s.emptyIcon} style={{ display: "inline-flex", justifyContent: "center" }}>
                <InboxOutlinedIcon style={{ fontSize: 48, color: "#94A3B8" }} />
              </div>
              <div className={s.emptyTitle}>No posts yet</div>
              <div className={s.emptyText}>
                Be the first to share something!
              </div>
            </div>
          ) : (
            <>
              {posts.map((post) => (
                <PostCard key={post._id} post={post} onDelete={handlePostDeleted} />
              ))}
              {page < totalPages && (
                <div className={s.loadMore}>
                  <button
                    className={s.loadMoreBtn}
                    onClick={loadMore}
                    disabled={loading}
                  >
                    {loading ? "Loading..." : "Load More"}
                  </button>
                </div>
              )}
            </>
          )}
        </main>

        {/* Right */}
        <RightSidebar />
      </div>

      {showPostForm && (
        <PostForm
          onSuccess={() => {
            setShowPostForm(false);
            fetchPosts(1); // Refresh the feed to show the new post
          }}
          onClose={() => setShowPostForm(false)}
        />
      )}

      {/* Floating Action Button for Mobile Posting */}
      <button
        className={s.mobileFab}
        onClick={() => setShowPostForm(true)}
        aria-label="Create Post"
      >
        <AddIcon style={{ fontSize: 24 }} />
      </button>
    </div>
  );
}
