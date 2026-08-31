"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";

/* ── MUI Icons ── */
import PeopleIcon from "@mui/icons-material/People";
import ArticleIcon from "@mui/icons-material/Article";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleIcon from "@mui/icons-material/ChatBubble";
import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import RefreshIcon from "@mui/icons-material/Refresh";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CloseIcon from "@mui/icons-material/Close";
import FeedbackIcon from "@mui/icons-material/Feedback";

/* ════════════════════════════════════════════════
   STAT CARD CONFIG
   ════════════════════════════════════════════════ */
const STAT_CARDS = [
  { key: "totalUsers",    label: "Total Users",    icon: PeopleIcon,     gradient: "from-red-500 to-orange-500",   iconBg: "bg-red-500/10 text-red-400" },
  { key: "totalPosts",    label: "Total Posts",     icon: ArticleIcon,    gradient: "from-blue-500 to-indigo-500",  iconBg: "bg-blue-500/10 text-blue-400" },
  { key: "totalLikes",    label: "Total Likes",     icon: FavoriteIcon,   gradient: "from-teal-500 to-emerald-500", iconBg: "bg-teal-500/10 text-teal-400" },
  { key: "totalComments", label: "Total Comments",  icon: ChatBubbleIcon, gradient: "from-amber-500 to-yellow-500", iconBg: "bg-amber-500/10 text-amber-400" },
  { key: "totalMentor",   label: "Mentors",         icon: SchoolIcon,     gradient: "from-purple-500 to-violet-500",iconBg: "bg-purple-500/10 text-purple-400" },
  { key: "totalMentee",   label: "Mentees",         icon: PersonIcon,     gradient: "from-pink-500 to-rose-500",    iconBg: "bg-pink-500/10 text-pink-400" },
  { key: "totolFeedBack", label: "Feedbacks",       icon: FeedbackIcon,   gradient: "from-cyan-500 to-sky-500",     iconBg: "bg-cyan-500/10 text-cyan-400" },
];

const TABS = [
  { id: "users",    label: "Users",    icon: PeopleIcon },
  { id: "posts",    label: "Posts",     icon: ArticleIcon },
  { id: "comments",  label: "Comments",  icon: ChatBubbleIcon },
  { id: "feedbacks", label: "Feedbacks", icon: FeedbackIcon },
];

/* Role badge color map */
const ROLE_STYLES = {
  admin:   "bg-red-500/15 text-red-400",
  mentor:  "bg-purple-500/15 text-purple-400",
  student: "bg-blue-500/15 text-blue-400",
  teacher: "bg-teal-500/15 text-teal-400",
};

/* ════════════════════════════════════════════════
   ANIMATED NUMBER
   ════════════════════════════════════════════════ */
function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    let start = 0;
    const duration = 800;
    const step = Math.ceil(value / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value]);

  return <>{display.toLocaleString()}</>;
}

/* ════════════════════════════════════════════════
   CONFIRM DIALOG
   ════════════════════════════════════════════════ */
function ConfirmDialog({ open, title, message, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-[fadeIn_0.15s_ease]">
      <div className="bg-slate-800 border border-slate-700/50 rounded-2xl p-7 max-w-[400px] w-[90%] shadow-2xl animate-[slideUp_0.2s_ease]">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2 text-red-400">
            <WarningAmberIcon style={{ fontSize: 22 }} />
            <h3 className="text-lg font-bold text-slate-100">{title}</h3>
          </div>
          <button onClick={onCancel} className="text-slate-500 hover:text-slate-300 transition-colors cursor-pointer">
            <CloseIcon style={{ fontSize: 20 }} />
          </button>
        </div>
        <p className="text-sm text-slate-400 leading-relaxed mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-400 bg-slate-700/50 border border-slate-600/30 hover:bg-slate-700 hover:text-slate-200 transition-all cursor-pointer disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-red-500 hover:bg-red-600 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════
   MAIN DASHBOARD
   ════════════════════════════════════════════════ */
export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("users");
  const [page, setPage] = useState(1);
  const limit = 10;

  /* Delete confirm state */
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { type, id, label }
  const [deleting, setDeleting] = useState(false);

  /* ── Fetch data ── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`/api/v1/admin/all-info?page=${page}&limit=${limit}`, {
        withCredentials: true,
      });
      setData(res.data);
    } catch (err) {
      console.error("Admin fetch error:", err);
      setError(err.response?.data?.message || "Failed to load admin data. Make sure you have admin privileges.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* ── Delete handler ── */
  const handleDeleteClick = (type, id, label) => {
    setDeleteTarget({ type, id, label });
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const body = {};
      if (deleteTarget.type === "user")     body.userId = deleteTarget.id;
      if (deleteTarget.type === "post")     body.postId = deleteTarget.id;
      if (deleteTarget.type === "comment")  body.commentId = deleteTarget.id;
      if (deleteTarget.type === "feedback") body.feedbackId = deleteTarget.id;

      await axios.delete("/api/v1/admin/admin-delete-content", {
        data: body,
        withCredentials: true,
      });

      // Refresh data after delete
      await fetchData();
      setConfirmOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      console.error("Delete error:", err);
      alert(err.response?.data?.message || "Failed to delete. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  /* ── Format date ── */
  const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  };

  /* ═══════════ LOADING STATE ═══════════ */
  if (loading && !data) {
    return (
      <div className="min-h-[calc(100vh-72px)] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center gap-4">
        <span className="w-9 h-9 border-[3px] border-slate-700 border-t-red-500 rounded-full animate-spin" />
        <span className="text-sm text-slate-500">Loading admin dashboard…</span>
      </div>
    );
  }

  /* ═══════════ ERROR STATE ═══════════ */
  if (error && !data) {
    return (
      <div className="min-h-[calc(100vh-72px)] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center gap-3 text-center px-6">
        <WarningAmberIcon style={{ fontSize: 40, color: "#F87171", opacity: 0.7 }} />
        <h2 className="text-lg font-bold text-red-400">Access Error</h2>
        <p className="text-sm text-slate-400 max-w-[400px]">{error}</p>
        <button
          onClick={fetchData}
          className="mt-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-red-500 hover:bg-red-600 transition-all cursor-pointer flex items-center gap-2"
        >
          <RefreshIcon style={{ fontSize: 16 }} /> Retry
        </button>
      </div>
    );
  }

  /* ═══════════ MAIN RENDER ═══════════ */
  return (
    <div className="min-h-[calc(100vh-72px)] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100 px-4 sm:px-6 py-8 pb-16">
      <div className="max-w-[1280px] mx-auto">

        {/* ── Header ── */}
        <div className="mb-9">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-red-500 to-amber-500 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wide bg-red-500/15 text-red-400 border border-red-500/25">
                <AdminPanelSettingsIcon style={{ fontSize: 14 }} /> Admin
              </span>
              <button
                onClick={fetchData}
                disabled={loading}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-all cursor-pointer disabled:opacity-40"
                title="Refresh data"
              >
                <RefreshIcon style={{ fontSize: 20 }} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Platform overview and content management
          </p>
        </div>

        {/* ── Stats Grid ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
          {STAT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.key}
                className="relative group p-5 rounded-2xl bg-slate-800/60 border border-slate-700/30 backdrop-blur-md overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/20 hover:border-slate-600/40"
              >
                {/* Top gradient bar */}
                <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${card.gradient} opacity-80 group-hover:opacity-100 transition-opacity`} />

                <div className={`flex items-center justify-center w-10 h-10 rounded-xl mb-3 ${card.iconBg}`}>
                  <Icon style={{ fontSize: 20 }} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold tracking-tighter text-slate-100 mb-1">
                  <AnimatedNumber value={data?.[card.key] || 0} />
                </div>
                <div className="text-xs text-slate-500 font-medium">{card.label}</div>
              </div>
            );
          })}
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-1 mb-6 bg-slate-800/50 p-1 rounded-xl border border-slate-700/20 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setPage(1); }}
                className={`flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-red-500/12 text-red-400"
                    : "text-slate-500 hover:text-slate-200 hover:bg-slate-700/30"
                }`}
              >
                <Icon style={{ fontSize: 16 }} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── Table Panel ── */}
        <div className="bg-slate-800/50 border border-slate-700/20 rounded-2xl overflow-hidden backdrop-blur-md">

          {/* Table header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-700/20">
            <h2 className="text-base font-bold text-slate-100 capitalize">{activeTab}</h2>
            <span className="text-xs font-medium text-slate-500 bg-slate-700/40 px-3 py-1 rounded-full">
              Page {page}
            </span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {activeTab === "users" && <UsersTable users={data?.users || []} onDelete={handleDeleteClick} formatDate={formatDate} />}
            {activeTab === "posts" && <PostsTable posts={data?.posts || []} onDelete={handleDeleteClick} formatDate={formatDate} />}
            {activeTab === "comments" && <CommentsTable comments={data?.comments || []} onDelete={handleDeleteClick} formatDate={formatDate} />}
            {activeTab === "feedbacks" && <FeedbacksTable feedbacks={data?.feedbacks || []} onDelete={handleDeleteClick} formatDate={formatDate} />}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-2 px-6 py-5 border-t border-slate-700/20">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-400 bg-slate-700/30 border border-slate-600/20 hover:text-slate-200 hover:bg-slate-700/60 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            <span className="text-sm text-slate-500 font-medium px-3">Page {page}</span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={
                (activeTab === "users" && (data?.users?.length || 0) < limit) ||
                (activeTab === "posts" && (data?.posts?.length || 0) < limit) ||
                (activeTab === "comments" && (data?.comments?.length || 0) < limit) ||
                (activeTab === "feedbacks" && (data?.feedbacks?.length || 0) < limit)
              }
              className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-400 bg-slate-700/30 border border-slate-600/20 hover:text-slate-200 hover:bg-slate-700/60 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* ── Delete Confirmation Dialog ── */}
      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Deletion"
        message={`Are you sure you want to delete this ${deleteTarget?.type}${deleteTarget?.label ? ` "${deleteTarget.label}"` : ""}? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => { setConfirmOpen(false); setDeleteTarget(null); }}
        loading={deleting}
      />

      {/* Keyframe styles for dialog animations */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

/* ════════════════════════════════════════════════
   TABLE: USERS
   ════════════════════════════════════════════════ */
function UsersTable({ users, onDelete, formatDate }) {
  if (!users.length) {
    return (
      <div className="py-12 text-center text-slate-500 text-sm">
        <PeopleIcon style={{ fontSize: 36, opacity: 0.3 }} className="mb-2" />
        <p>No users found on this page</p>
      </div>
    );
  }

  return (
    <table className="w-full text-sm border-collapse">
      <thead>
        <tr>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">User</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Email</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Role</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Reg ID</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Joined</th>
          <th className="text-right px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Action</th>
        </tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u._id} className="hover:bg-slate-700/15 transition-colors">
            <td className="px-5 py-3.5 border-b border-slate-700/10">
              <div className="flex items-center gap-2.5">
                {u.avatar || u.profileimage ? (
                  <img src={u.avatar || u.profileimage} alt="" className="w-8 h-8 rounded-full object-cover border-2 border-slate-700/40" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                    {(u.name || u.email)?.[0]?.toUpperCase() || "?"}
                  </div>
                )}
                <span className="text-slate-300 font-medium truncate max-w-[140px]">{u.name || "—"}</span>
              </div>
            </td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-400 truncate max-w-[200px]">{u.email || "—"}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10">
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${ROLE_STYLES[u.role] || "bg-slate-600/20 text-slate-400"}`}>
                {u.role || "student"}
              </span>
            </td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-500 font-mono text-xs">{u.regID || "—"}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-500 text-xs">{formatDate(u.createdAt)}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-right">
              <button
                onClick={() => onDelete("user", u._id, u.name || u.email)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 bg-red-500/8 border border-red-500/15 hover:bg-red-500/18 hover:border-red-500/30 transition-all cursor-pointer"
              >
                <DeleteOutlineIcon style={{ fontSize: 14 }} /> Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ════════════════════════════════════════════════
   TABLE: POSTS
   ════════════════════════════════════════════════ */
function PostsTable({ posts, onDelete, formatDate }) {
  if (!posts.length) {
    return (
      <div className="py-12 text-center text-slate-500 text-sm">
        <ArticleIcon style={{ fontSize: 36, opacity: 0.3 }} className="mb-2" />
        <p>No posts found on this page</p>
      </div>
    );
  }

  return (
    <table className="w-full text-sm border-collapse">
      <thead>
        <tr>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Post ID</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Content</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Author</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Created</th>
          <th className="text-right px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Action</th>
        </tr>
      </thead>
      <tbody>
        {posts.map((p) => (
          <tr key={p._id} className="hover:bg-slate-700/15 transition-colors">
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-500 font-mono text-xs">{p._id?.slice(-8) || "—"}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-300 truncate max-w-[280px]">{p.content || p.text || p.title || "—"}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-400 text-xs">
              {typeof p.author === "object" && p.author !== null ? (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-slate-200">
                    {(p.author.name || p.author.email)?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span>{p.author.name || p.author.email}</span>
                </div>
              ) : (
                p.author || "—"
              )}
            </td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-500 text-xs">{formatDate(p.createdAt)}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-right">
              <button
                onClick={() => onDelete("post", p._id, (p.content || p.title)?.slice(0, 30))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 bg-red-500/8 border border-red-500/15 hover:bg-red-500/18 hover:border-red-500/30 transition-all cursor-pointer"
              >
                <DeleteOutlineIcon style={{ fontSize: 14 }} /> Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ════════════════════════════════════════════════
   TABLE: COMMENTS
   ════════════════════════════════════════════════ */
function CommentsTable({ comments, onDelete, formatDate }) {
  if (!comments.length) {
    return (
      <div className="py-12 text-center text-slate-500 text-sm">
        <ChatBubbleIcon style={{ fontSize: 36, opacity: 0.3 }} className="mb-2" />
        <p>No comments found on this page</p>
      </div>
    );
  }

  return (
    <table className="w-full text-sm border-collapse">
      <thead>
        <tr>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Comment ID</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Content</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Author</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Created</th>
          <th className="text-right px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Action</th>
        </tr>
      </thead>
      <tbody>
        {comments.map((c) => (
          <tr key={c._id} className="hover:bg-slate-700/15 transition-colors">
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-500 font-mono text-xs">{c._id?.slice(-8) || "—"}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-300 truncate max-w-[280px]">{c.content || c.text || "—"}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-400 text-xs">
              {typeof c.author === "object" && c.author !== null ? (
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-slate-200">
                    {(c.author.name || c.author.email)?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span>{c.author.name || c.author.email}</span>
                </div>
              ) : (
                c.author || "—"
              )}
            </td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-slate-500 text-xs">{formatDate(c.createdAt)}</td>
            <td className="px-5 py-3.5 border-b border-slate-700/10 text-right">
              <button
                onClick={() => onDelete("comment", c._id, (c.content || c.text)?.slice(0, 30))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 bg-red-500/8 border border-red-500/15 hover:bg-red-500/18 hover:border-red-500/30 transition-all cursor-pointer"
              >
                <DeleteOutlineIcon style={{ fontSize: 14 }} /> Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ════════════════════════════════════════════════
   TABLE: FEEDBACKS
   ════════════════════════════════════════════════ */
function FeedbacksTable({ feedbacks, onDelete, formatDate }) {
  if (!feedbacks.length) {
    return (
      <div className="py-12 text-center text-slate-500 text-sm">
        <FeedbackIcon style={{ fontSize: 36, opacity: 0.3 }} className="mb-2" />
        <p>No feedbacks found on this page</p>
      </div>
    );
  }

  return (
    <table className="w-full text-sm border-collapse">
      <thead>
        <tr>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Feedback User</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Feedback Message</th>
          <th className="text-left px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Submitted</th>
          <th className="text-right px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-700/20">Action</th>
        </tr>
      </thead>
      <tbody>
        {feedbacks.map((f) => {
          const author = typeof f.author === "object" && f.author !== null ? f.author : null;
          const authorName = author?.name || (typeof f.author === "string" ? f.author : "Anonymous User");
          const authorEmail = author?.email || "";
          const avatarUrl = author?.avatar || author?.profileimage;

          return (
            <tr key={f._id} className="hover:bg-slate-700/15 transition-colors">
              <td className="px-5 py-4 border-b border-slate-700/10 align-top">
                <div className="flex items-center gap-3">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover border border-slate-600/40 shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                      {authorName?.[0]?.toUpperCase() || "F"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-slate-200 font-semibold text-xs sm:text-sm truncate">{authorName}</div>
                    {authorEmail && <div className="text-slate-400 text-xs truncate max-w-[150px]">{authorEmail}</div>}
                    {author?.regID && <div className="text-slate-500 text-[11px] font-mono">{author.regID}</div>}
                  </div>
                </div>
              </td>
              <td className="px-5 py-4 border-b border-slate-700/10 align-top">
                <div className="bg-slate-800/80 border border-slate-700/40 rounded-xl p-3 text-slate-200 text-xs sm:text-sm leading-relaxed max-w-xl shadow-inner">
                  <p className="whitespace-pre-wrap break-words">{f.feedback || "—"}</p>
                </div>
              </td>
              <td className="px-5 py-4 border-b border-slate-700/10 text-slate-400 text-xs whitespace-nowrap align-top">
                {formatDate(f.createdAt)}
              </td>
              <td className="px-5 py-4 border-b border-slate-700/10 text-right align-top">
                <button
                  onClick={() => onDelete("feedback", f._id, (f.feedback || "Feedback")?.slice(0, 30))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 bg-red-500/8 border border-red-500/15 hover:bg-red-500/18 hover:border-red-500/30 transition-all cursor-pointer"
                >
                  <DeleteOutlineIcon style={{ fontSize: 14 }} /> Delete
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
