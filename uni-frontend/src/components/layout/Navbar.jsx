"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import s from "./Navbar.module.css";
import HomeIcon from "@mui/icons-material/Home";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import PeopleIcon from "@mui/icons-material/People";
import SchoolIcon from "@mui/icons-material/School";
import ForumIcon from "@mui/icons-material/Forum";
import NotificationsIcon from "@mui/icons-material/Notifications";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleIcon from "@mui/icons-material/ChatBubble";

import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import FeedbackIcon from "@mui/icons-material/Feedback";
import LogoutIcon from "@mui/icons-material/Logout";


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

/* Notification type → emoji icon */
const typeIcons = {
  like: <FavoriteIcon />,
  comment: <ChatBubbleIcon />,
  team_request: <PeopleIcon />,
  mentorship_update: <SchoolIcon />,
  badge_awarded: <EmojiEventsIcon />,
  person: <PersonIcon />,
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  /* ── Notification state ── */
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const notifRef = useRef(null);

  // Sync user details from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.error("Error parsing user from localStorage", e);
        }
      }
    }
  }, []);

  // Listen to profile updates (e.g. if profile image or name changes)
  useEffect(() => {
    const handleStorageChange = () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        setUser(null);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    // Custom event dispatch trigger support
    window.addEventListener("userUpdate", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userUpdate", handleStorageChange);
    };
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  /* ── Fetch unread count ── */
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
      // silent — don't spam console on poll failures
    }
  }, []);

  // Poll unread count every 30s while user is logged in
  useEffect(() => {
    if (!user) return;
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [user, fetchUnreadCount]);

  /* ── Fetch notifications for dropdown ── */
  const fetchNotifications = async () => {
    setNotifLoading(true);
    try {
      const res = await fetch("/api/v1/notifications?limit=10", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setNotifLoading(false);
    }
  };

  /* ── Toggle notification dropdown ── */
  const toggleNotifPanel = () => {
    const willOpen = !notifOpen;
    setNotifOpen(willOpen);
    setDropdownOpen(false); // close profile dropdown
    if (willOpen) {
      fetchNotifications();
    }
  };

  /* ── Mark single notification as read ── */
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
      console.error("Failed to mark notification as read:", err);
    }
  };

  /* ── Mark all as read ── */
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

  const handleLogout = async () => {
    try {
      await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout request failed:", err);
    }
    localStorage.removeItem("user");
    setUser(null);
    setDropdownOpen(false);
    setNotifOpen(false);
    router.push("/");
    router.refresh();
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

  const navLinks = [
    { label: "Feed", href: "/feed" },
    { label: "Community", href: "/community" },
    { label: "Chat", href: "/chat" },
    { label: "Leaderboard", href: "/leaderboard" },
    { label: "Team Finder", href: "/teams" },
    ...(user ? [{
      label: user.role === "mentor" ? "Mentor Panel" : "Mentorship",
      href: "/mentorship"
    }] : [])
  ];

  const mobileNavLinks = [
    { label: "Feed", href: "/feed", icon: <HomeIcon fontSize="medium" /> },
    // { label: "Community", href: "/community", icon: <ChatBubbleOutlineIcon fontSize="medium" /> },
    { label: "Chat", href: "/chat", icon: <ForumIcon fontSize="medium" /> },
    { label: "Rankings", href: "/leaderboard", icon: <EmojiEventsIcon fontSize="medium" /> },
    { label: "Teams", href: "/teams", icon: <PeopleIcon fontSize="medium" /> },
    {
      label: user?.role === "mentor" ? "Mentor" : "Mentoring",
      href: "/mentorship",
      icon: <SchoolIcon fontSize="medium" />,
    },
  ];

  return (
    <nav className={s.navbar}>
      <div className={s.navContainer}>
        {/* Logo / Branding */}
        <Link href="/" className={s.logoLink}>
          <span className={s.logoIcon}>🎓</span>
          <span className={s.logoText}>UniRankers</span>
        </Link>

        {/* Navigation Links */}
        <div className={s.navLinks}>
          {navLinks.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${s.navLink} ${isActive ? s.activeLink : ""}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Section — Auth states */}
        <div className={s.rightSection}>
          {user ? (
            <>
              {/* Notification Bell */}
              <div className={s.notifContainer} ref={notifRef}>
                <button
                  className={s.notifBtn}
                  aria-label="Notifications"
                  onClick={toggleNotifPanel}
                >
                  <NotificationsIcon style={{ fontSize: 20 }} />
                  {unreadCount > 0 && (
                    <span className={s.notifBadge}>
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown Panel */}
                {notifOpen && (
                  <div className={s.notifDropdown}>
                    <div className={s.notifDropdownHeader}>
                      <span className={s.notifDropdownTitle}>Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          className={s.markAllBtn}
                          onClick={markAllAsRead}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className={s.notifDropdownBody}>
                      {notifLoading ? (
                        <div className={s.notifEmpty}>
                          <div className={s.notifSpinner} />
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className={s.notifEmpty}>
                          <span className={s.notifEmptyIcon}>🔕</span>
                          <span className={s.notifEmptyText}>No notifications yet</span>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <button
                            key={notif._id}
                            className={`${s.notifItem} ${!notif.read ? s.notifUnread : ""}`}
                            onClick={() => {
                              if (!notif.read) markOneAsRead(notif._id);
                            }}
                          >
                            <div className={s.notifItemIcon}>
                              {notif.sender ? (
                                <Link
                                  href={`/user/${notif.sender._id || notif.sender.id}`}
                                  onClick={(e) => {
                                    e.stopPropagation(); // prevent triggering button onClick
                                    setNotifOpen(false);
                                  }}
                                  style={{ display: "inline-flex" }}
                                >
                                  {notif.sender.profileimage ? (
                                    <img
                                      src={notif.sender.profileimage}
                                      alt={notif.sender.name}
                                      className={s.notifAvatar}
                                    />
                                  ) : (
                                    <span className={s.notifTypeIcon}>
                                      {typeIcons[notif.type] || "🔔"}
                                    </span>
                                  )}
                                </Link>
                              ) : (
                                <span className={s.notifTypeIcon}>
                                  {typeIcons[notif.type] || "🔔"}
                                </span>
                              )}
                            </div>
                            <div className={s.notifItemContent}>
                              <div className={s.notifMessage}>{notif.message}</div>
                              <div className={s.notifTime}>{timeAgo(notif.createdAt)}</div>
                            </div>
                            {!notif.read && <span className={s.notifDot} />}
                          </button>
                        ))
                      )}
                    </div>

                    <Link
                      href="/notifications"
                      className={s.notifViewAll}
                      onClick={() => setNotifOpen(false)}
                    >
                      View All Notifications
                    </Link>
                  </div>
                )}
              </div>

              {/* Profile Dropdown */}
              <div
                className={`${s.profileMenuContainer} ${
                  dropdownOpen ? s.dropdownActive : ""
                }`}
                ref={dropdownRef}
              >
                <button
                  className={s.profileTrigger}
                  onClick={() => {
                    setDropdownOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                  aria-expanded={dropdownOpen}
                >
                  {user.profileimage ? (
                    <img
                      src={user.profileimage}
                      alt={user.name}
                      className={s.avatar}
                    />
                  ) : (
                    <div className={s.avatarDefault}>
                      {getInitials(user.name)}
                    </div>
                  )}
                  <span className={s.chevron}>▼</span>
                </button>

                {dropdownOpen && (
                  <div className={s.dropdown}>
                    <div className={s.dropdownHeader}>
                      <div className={s.dropdownName}>{user.name}</div>
                      <div className={s.dropdownEmail}>{user.email}</div>
                    </div>
                    <Link
                      href="/profile"
                      className={s.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                    >
                      <PersonIcon style={{ fontSize: 18 }} /> My Profile
                    </Link>
                    <Link
                      href="/settings"
                      className={s.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                    >
                      <SettingsIcon style={{ fontSize: 18 }} /> Settings
                    </Link>
                    <Link
                      href="/feedback"
                      className={s.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FeedbackIcon style={{ fontSize: 18 }} /> Feedback
                    </Link>
                    <button
                      className={`${s.dropdownItem} ${s.logoutItem}`}
                      onClick={handleLogout}
                    >
                      <LogoutIcon style={{ fontSize: 18 }} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className={s.guestBtns}>
              <Link href="/login">
                <button className={s.loginBtn}>Login</button>
              </Link>
              <Link href="/register">
                <button className={s.registerBtn}>Get Started</button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      {user && (
        <div className={s.mobileBottomNav}>
          {mobileNavLinks.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${s.mobileNavLink} ${isActive ? s.mobileActiveLink : ""}`}
              >
                <span className={s.mobileNavIcon}>{link.icon}</span>
                <span className={s.mobileNavLabel}>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}
