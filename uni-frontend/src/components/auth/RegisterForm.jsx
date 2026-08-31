"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import s from "./Auth.module.css";

// Professional Icons
import SchoolIcon from "@mui/icons-material/School";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import AssignmentIcon from "@mui/icons-material/Assignment";
import GroupsIcon from "@mui/icons-material/Groups";
import LightbulbIcon from "@mui/icons-material/Lightbulb";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [regID, setRegID] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState("student");

  // Redirect if already logged in
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        router.push("/feed");
      }
    }
  }, [router]);
  
  // Loading & Alerts
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  // OTP Countdown timer
  useEffect(() => {
    let interval = null;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((t) => t - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  const sendOtp = async () => {
    if (!email) {
      setError("Please enter your email to send OTP.");
      return;
    }

    setOtpLoading(true);
    setError("");

    try {
      await axios.post("/api/v1/auth/otp", { email });
      setOtpSent(true);
      setOtpTimer(60); // 60s countdown
    } catch (err) {
      console.error("OTP Send Error:", err);
      // Give the user a hint that they can use dummy OTPs if backend configuration is missing
      setError(
        "Failed to send verification email. " +
        "Note: You can still try registering with a dummy OTP like '123456' if the local mail server is offline."
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !regID || !email || !password || !otp) {
      setError("Please fill in all fields including the OTP.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.post("/api/v1/auth/register", {
        name,
        regID,
        email,
        password,
        otp,
        role,
      });

      if (response.data?.user) {
        // Save user state locally
        localStorage.setItem("user", JSON.stringify(response.data.user));
        // Notify Navbar of user update
        window.dispatchEvent(new Event("userUpdate"));

        // Redirect to feed
        router.push("/feed");
        router.refresh();
      }
    } catch (err) {
      console.error("Registration Error:", err);
      setError(
        err.response?.data?.message || "Registration failed. Check if username or email already exists."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.authPage}>
      <div className={s.authContainer}>
        {/* Left Side Info Panel */}
        <div className={s.banner}>
          <div className={s.bannerLogo}>
            <SchoolIcon style={{ fontSize: 24 }} /> UniRankers
          </div>
          <div className={s.bannerFeatures}>
            <div className={s.bannerTitle}>
              India's First Student<br />Ranking Platform.
            </div>

            <div className={s.featureItem}>
              <span className={s.featureIcon}>
                <EmojiEventsIcon style={{ fontSize: 18 }} />
              </span>
              <div>
                <h4 className={s.featureTitle}>Grow Your Reputation</h4>
                <p className={s.featureDesc}>
                  Earn academic and engagement score milestones to climb global university leaderboard rankings.
                </p>
              </div>
            </div>

            <div className={s.featureItem}>
              <span className={s.featureIcon}>
                <AssignmentIcon style={{ fontSize: 18 }} />
              </span>
              <div>
                <h4 className={s.featureTitle}>Post Your Achievements</h4>
                <p className={s.featureDesc}>
                  Share LeetCode statistics, hackathons, and certifications to auto-calculate your developer stats.
                </p>
              </div>
            </div>

            <div className={s.featureItem}>
              <span className={s.featureIcon}>
                <GroupsIcon style={{ fontSize: 18 }} />
              </span>
              <div>
                <h4 className={s.featureTitle}>Collaborate with Teammates</h4>
                <p className={s.featureDesc}>
                  Join forces with high-performance developers and UI designers using our matching dashboards.
                </p>
              </div>
            </div>
          </div>
          <div className={s.bannerFooter}>© 2026 UniRankers. Lovely Professional University.</div>
        </div>

        {/* Right Side Form Panel */}
        <div className={s.formSection} style={{ padding: "28px 36px" }}>
          <div className={s.formHeader}>
            <h2 className={s.formTitle}>Create Account</h2>
            <p className={s.formSubtitle}>Join the student ranking & networking platform.</p>
          </div>

          {error && <div className={s.errorAlert}>{error}</div>}

          {/* Prompt explaining local OTP fallback */}
          {/* <div className={s.infoAlert}>
            <LightbulbIcon style={{ fontSize: 16, marginRight: 6, color: "#d97706", verticalAlign: "middle" }} />
            <strong>Local Development Tip:</strong> If email credentials are not set up on your local server, you can use any dummy code (e.g. <code>123456</code>) to successfully register.
          </div> */}

          <form onSubmit={handleSubmit}>
            <div className={s.gridRow}>
              <div className={s.formGroup}>
                <label className={s.label} htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  className={s.input}
                  placeholder="e.g., Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              <div className={s.formGroup}>
                <label className={s.label} htmlFor="regID">
                  Registration ID
                </label>
                <input
                  id="regID"
                  type="text"
                  className={s.input}
                  placeholder="e.g., 12201991"
                  value={regID}
                  onChange={(e) => setRegID(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="role">
                Select Your Role
              </label>
              <div className={s.roleSelector}>
                <button
                  type="button"
                  className={`${s.roleBtn} ${role === "student" ? s.roleBtnActive : ""}`}
                  onClick={() => setRole("student")}
                  disabled={loading}
                >
                  Student
                </button>
                <button
                  type="button"
                  className={`${s.roleBtn} ${role === "mentor" ? s.roleBtnActive : ""}`}
                  onClick={() => setRole("mentor")}
                  disabled={loading}
                >
                  Mentor
                </button>
              </div>
            </div>

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                className={s.input}
                placeholder="e.g., student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className={s.input}
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="otp">
                OTP Verification Code
              </label>
              <div className={s.otpRow}>
                <input
                  id="otp"
                  type="text"
                  className={`${s.input} ${s.otpInput}`}
                  placeholder="6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className={s.otpBtn}
                  onClick={sendOtp}
                  disabled={otpLoading || otpTimer > 0 || loading}
                >
                  {otpLoading ? (
                    <div className={s.spinner} style={{ borderColor: "#64748b", borderTopColor: "transparent" }} />
                  ) : otpTimer > 0 ? (
                    `Resend (${otpTimer}s)`
                  ) : otpSent ? (
                    "Resend OTP"
                  ) : (
                    "Send OTP"
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className={s.submitBtn} disabled={loading}>
              {loading ? (
                <>
                  <div className={s.spinner} />
                  Creating Account...
                </>
              ) : (
                "Get Started"
              )}
            </button>
          </form>

          <p className={s.footerText}>
            Already have an account?{" "}
            <Link href="/login" className={s.link}>
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
