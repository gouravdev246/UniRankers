"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import s from "./NotificationList.module.css";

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

const typeIcons = {
  like: "❤️",
  comment: "💬",
  team_request: "👥",
  mentorship_update: "🎓",
  badge_awarded: "🏆",
};

const typeLabels = {
  like: "Like",
  comment: "Comment",
  team_request: "Team Request",
  mentorship_update: "Mentorship",
  badge_awarded: "Badge",
};

export default function NotificationList() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);
  const limit = 15;

  const fetchNotifications = useCallback(async (pageNum) => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/v1/notifications?page=${pageNum}&limit=${limit}`,
        { credentials: "include" }
      );
      if (res.ok) {
        const data = await res.json();
        if (pageNum === 1) {
          setNotifications(data.notifications || []);
        } else {
          setNotifications((prev) => [...prev, ...(data.notifications || [])]);
        }
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/notifications/unread-count", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchNotifications(1);
    fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  const loadMore = () => {
    if (page < totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchNotifications(nextPage);
    }
  };

  const markOneAsRead = async (notificationId) => {
    try {
      await fetch("/api/v1/notifications/mark-as-read", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ notificationId }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch("/api/v1/notifications/mark-as-read", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  return (
    <div className={s.container}>
      {/* Header */}
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Notifications</h1>
          {unreadCount > 0 && (
            <span className={s.unreadLabel}>{unreadCount} unread</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button className={s.markAllBtn} onClick={markAllAsRead}>
            ✓ Mark all as read
          </button>
        )}
      </div>

      {/* List */}
      {loading && notifications.length === 0 ? (
        <div className={s.emptyState}>
          <div className={s.spinner} />
          <span>Loading notifications...</span>
        </div>
      ) : notifications.length === 0 ? (
        <div className={s.emptyState}>
          <span className={s.emptyIcon}>🔕</span>
          <span className={s.emptyTitle}>No notifications yet</span>
          <span className={s.emptyText}>
            When someone likes or comments on your posts, you&apos;ll see it here.
          </span>
        </div>
      ) : (
        <>
          <div className={s.list}>
            {notifications.map((notif) => (
              <div
                key={notif._id}
                className={`${s.item} ${!notif.read ? s.unread : ""}`}
                onClick={() => {
                  if (!notif.read) markOneAsRead(notif._id);
                }}
                role="button"
                tabIndex={0}
              >
                {/* Left — Avatar or icon */}
                <div className={s.iconArea}>
                  {notif.sender ? (
                    <Link
                      href={`/user/${notif.sender._id || notif.sender.id}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{ display: "inline-flex" }}
                    >
                      {notif.sender.profileimage ? (
                        <img
                          src={notif.sender.profileimage}
                          alt={notif.sender.name || "User"}
                          className={s.avatar}
                        />
                      ) : (
                        <div className={s.iconCircle}>
                          {typeIcons[notif.type] || "🔔"}
                        </div>
                      )}
                    </Link>
                  ) : (
                    <div className={s.iconCircle}>
                      {typeIcons[notif.type] || "🔔"}
                    </div>
                  )}
                  <span className={s.typeTag}>
                    {typeIcons[notif.type] || "🔔"}
                  </span>
                </div>

                {/* Center — Message */}
                <div className={s.content}>
                  <div className={s.message}>{notif.message}</div>
                  <div className={s.meta}>
                    <span className={s.typeLabel}>
                      {typeLabels[notif.type] || "Notification"}
                    </span>
                    <span className={s.dot}>·</span>
                    <span>{timeAgo(notif.createdAt)}</span>
                  </div>
                </div>

                {/* Right — Unread dot */}
                {!notif.read && <span className={s.unreadDot} />}
              </div>
            ))}
          </div>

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
    </div>
  );
}
