"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import s from "./Auth.module.css";

// Professional Icons
import SchoolIcon from "@mui/icons-material/School";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PeopleIcon from "@mui/icons-material/People";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        router.push("/feed");
      }
    }
  }, [router]);

  const handleGoogleResponse = async (googleResponse) => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.post("/api/v1/auth/google", {
        token: googleResponse.credential,
      });

      if (response.data?.user) {
        // Save user state locally
        localStorage.setItem("user", JSON.stringify(response.data.user));
        // Notify Navbar of user update
        window.dispatchEvent(new Event("userUpdate"));

        // If the user is new or has a temporary Google registration ID (starts with G-)
        if (response.data.isNewUser || response.data.user.regID?.startsWith("G-")) {
          localStorage.setItem("promptProfileUpdate", "true");
          router.push("/profile");
        } else {
          router.push("/feed");
        }
        router.refresh();
      }
    } catch (err) {
      console.error("Google Login Error:", err);
      setError(
        err.response?.data?.message || "Google authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initGoogle = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          callback: handleGoogleResponse,
        });
        window.google.accounts.id.renderButton(
          document.getElementById("google-signin-btn"),
          { theme: "outline", size: "large", width: "100%" }
        );
      }
    };

    if (window.google) {
      initGoogle();
    } else {
      const checkInterval = setInterval(() => {
        if (window.google) {
          initGoogle();
          clearInterval(checkInterval);
        }
      }, 100);
      return () => clearInterval(checkInterval);
    }
  }, [loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.post("/api/v1/auth/login", {
        email,
        password,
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
      console.error("Login Error:", err);
      setError(
        err.response?.data?.message || "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.authPage}>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      <div className={s.authContainer}>
        {/* Left Side Info Panel */}
        <div className={s.banner}>
          <div className={s.bannerLogo}>
            <SchoolIcon style={{ fontSize: 24 }} /> UniRankers
          </div>
          <div className={s.bannerFeatures}>
            <div className={s.bannerTitle}>
              Track Your Rank.<br />Connect with Toppers.
            </div>
            
            <div className={s.featureItem}>
              <span className={s.featureIcon}>
                <TrendingUpIcon style={{ fontSize: 18 }} />
              </span>
              <div>
                <h4 className={s.featureTitle}>Real-time Leaderboard</h4>
                <p className={s.featureDesc}>
                  Compete with campus peers and trace your academic position overall or by year.
                </p>
              </div>
            </div>

            <div className={s.featureItem}>
              <span className={s.featureIcon}>
                <PeopleIcon style={{ fontSize: 18 }} />
              </span>
              <div>
                <h4 className={s.featureTitle}>Teammate Matching</h4>
                <p className={s.featureDesc}>
                  Easily find partners for hackathons, group work, and coding projects.
                </p>
              </div>
            </div>

            <div className={s.featureItem}>
              <span className={s.featureIcon}>
                <WorkspacePremiumIcon style={{ fontSize: 18 }} />
              </span>
              <div>
                <h4 className={s.featureTitle}>Mentorship Access</h4>
                <p className={s.featureDesc}>
                  Get structural guidance and industry insights from top ranking seniors.
                </p>
              </div>
            </div>
          </div>
          <div className={s.bannerFooter}>© 2026 UniRankers. Lovely Professional University.</div>
        </div>

        {/* Right Side Form Panel */}
        <div className={s.formSection}>
          <div className={s.formHeader}>
            <h2 className={s.formTitle}>Welcome Back!</h2>
            <p className={s.formSubtitle}>Login to track your rank and check achievements.</p>
          </div>

          {error && <div className={s.errorAlert}>{error}</div>}

          <form onSubmit={handleSubmit}>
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <button type="submit" className={s.submitBtn} disabled={loading}>
              {loading ? (
                <>
                  <div className={s.spinner} />
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className={s.divider}>or</div>

          <div className={s.googleBtnWrapper}>
            <div id="google-signin-btn"></div>
          </div>

          <p className={s.footerText}>
            Don't have an account?{" "}
            <Link href="/register" className={s.link}>
              Get Started
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
