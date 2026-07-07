"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import s from "./Navbar.module.css";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setDropdownOpen(false);
    // Clear cookie (if it was set) by redirecting or calling logout route if available.
    // For now, redirecting to home is standard.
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
    { label: "Leaderboard", href: "/leaderboard" },
    { label: "Team Finder", href: "/teams" },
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
              <button className={s.notifBtn} aria-label="Notifications">
                🔔
                <span className={s.notifBadge} />
              </button>

              {/* Profile Dropdown */}
              <div
                className={`${s.profileMenuContainer} ${
                  dropdownOpen ? s.dropdownActive : ""
                }`}
                ref={dropdownRef}
              >
                <button
                  className={s.profileTrigger}
                  onClick={() => setDropdownOpen((prev) => !prev)}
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
                      👤 My Profile
                    </Link>
                    <Link
                      href="/settings"
                      className={s.dropdownItem}
                      onClick={() => setDropdownOpen(false)}
                    >
                      ⚙️ Settings
                    </Link>
                    <button
                      className={`${s.dropdownItem} ${s.logoutItem}`}
                      onClick={handleLogout}
                    >
                      🚪 Logout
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
    </nav>
  );
}
