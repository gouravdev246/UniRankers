"use client";

import { useState } from "react";
import axios from "axios";
import FeedbackIcon from "@mui/icons-material/Feedback";
import BugReportIcon from "@mui/icons-material/BugReport";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import ErrorIcon from "@mui/icons-material/Error";
import CategoryIcon from "@mui/icons-material/Category";
import TuneIcon from "@mui/icons-material/Tune";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import SpeedIcon from "@mui/icons-material/Speed";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GroupsIcon from "@mui/icons-material/Groups";
import ChatIcon from "@mui/icons-material/Chat";
import CodeIcon from "@mui/icons-material/Code";
import DesignServicesIcon from "@mui/icons-material/DesignServices";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";

/* ─── Severity chip colours ─── */
const severityConfig = {
  Low: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
  Medium: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500" },
  High: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", dot: "bg-orange-500" },
  Critical: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", dot: "bg-red-500" },
};

export default function Feedback() {
  const [formType, setFormType] = useState("feedback");

  /* Feedback fields */
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackCategory, setFeedbackCategory] = useState("Feature Request");
  const [feedbackTitle, setFeedbackTitle] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  /* Bug Report fields */
  const [bugCategory, setBugCategory] = useState("UI & Navigation");
  const [severity, setSeverity] = useState("Medium");
  const [bugTitle, setBugTitle] = useState("");
  const [bugSteps, setBugSteps] = useState("");
  const [bugExpected, setBugExpected] = useState("");

  /* Status */
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setFeedbackTitle("");
    setFeedbackMessage("");
    setRating(0);
    setFeedbackCategory("Feature Request");
    setBugTitle("");
    setBugSteps("");
    setBugExpected("");
    setBugCategory("UI & Navigation");
    setSeverity("Medium");
    setSubmitted(false);
    setError("");
  };

  const getRatingLabel = (val) => {
    const labels = { 5: "Excellent", 4: "Very Good", 3: "Average", 2: "Below Average", 1: "Poor" };
    return labels[val] || "Select a rating";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    let combinedText = "";

    if (formType === "feedback") {
      if (!feedbackTitle.trim() || !feedbackMessage.trim()) {
        setError("Please fill in both the subject and your feedback details.");
        return;
      }
      combinedText = `[Type: Feedback] [Category: ${feedbackCategory}] [Rating: ${rating}/5 — ${getRatingLabel(rating)}]\nSubject: ${feedbackTitle.trim()}\nDetails:\n${feedbackMessage.trim()}`;
    } else {
      if (!bugTitle.trim() || !bugSteps.trim()) {
        setError("Please provide an issue summary and steps to reproduce.");
        return;
      }
      combinedText = `[Type: Bug Report] [Area: ${bugCategory}] [Severity: ${severity}]\nSummary: ${bugTitle.trim()}\nSteps to Reproduce:\n${bugSteps.trim()}${bugExpected.trim() ? `\nExpected Behavior:\n${bugExpected.trim()}` : ""}`;
    }

    setLoading(true);
    try {
      await axios.post("/api/v1/miscellaneous/feedback", { feedback: combinedText }, { withCredentials: true });
      setSubmitted(true);
    } catch (err) {
      console.error("Feedback submit error:", err);
      setError(err.response?.data?.message || "Submission failed. Please make sure you are logged in.");
    } finally {
      setLoading(false);
    }
  };

  /* ─── Shared input classes ─── */
  const inputBase =
    "w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-[14px] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400/20 focus:border-red-400 transition-all duration-200";
  const selectBase =
    "w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-[14px] focus:outline-none focus:ring-2 focus:ring-red-400/20 focus:border-red-400 transition-all duration-200 cursor-pointer appearance-none";
  const labelBase = "flex items-center gap-2 text-[13px] font-semibold text-slate-700 mb-2";

  return (
    <div className="w-full max-w-[680px] mx-auto px-4 py-6 sm:py-10">
      {/* ━━━ Card Container ━━━ */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "24px",
          border: "1px solid #f0ebe8",
          boxShadow: "0 20px 40px -15px rgba(15,23,42,0.07), 0 8px 16px -8px rgba(15,23,42,0.04)",
          overflow: "hidden",
        }}
      >
        {/* ━━━ Header ━━━ */}
        <div
          style={{
            background: "linear-gradient(135deg, #ef4444 0%, #ca8a04 100%)",
            padding: "clamp(28px, 5vw, 40px) clamp(24px, 5vw, 40px)",
            color: "#fff",
            position: "relative",
          }}
        >
          {/* Pill badge */}
          <div className="flex items-center gap-2 mb-3">
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest"
              style={{
                background: "rgba(255,255,255,0.18)",
                backdropFilter: "blur(8px)",
                padding: "5px 14px",
                borderRadius: "100px",
              }}
            >
              {formType === "feedback" ? (
                <><FeedbackIcon style={{ fontSize: 13 }} /> Feedback</>
              ) : (
                <><BugReportIcon style={{ fontSize: 13 }} /> Bug Report</>
              )}
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(22px, 4vw, 30px)",
              fontWeight: 800,
              lineHeight: 1.2,
              letterSpacing: "-0.5px",
            }}
          >
            {formType === "feedback" ? "Share Your Feedback" : "Report an Issue"}
          </h1>
          <p
            style={{
              marginTop: "8px",
              fontSize: "clamp(13px, 2vw, 15px)",
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.5,
              maxWidth: "480px",
            }}
          >
            {formType === "feedback"
              ? "Your insights help us build a better platform. Share feature ideas, usability notes, or general impressions."
              : "Found something broken? Describe the issue and we'll investigate it right away."}
          </p>
        </div>

        {/* ━━━ Body ━━━ */}
        <div style={{ padding: "clamp(24px, 5vw, 40px)" }}>
          {submitted ? (
            /* ─── Success State ─── */
            <div className="text-center py-8 sm:py-14">
              <div
                className="mx-auto mb-5 flex items-center justify-center"
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  background: "#ecfdf5",
                  border: "2px solid #a7f3d0",
                }}
              >
                <CheckCircleIcon style={{ fontSize: 40, color: "#059669" }} />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">
                Submitted Successfully
              </h2>
              <p className="text-slate-500 text-[13px] sm:text-[14px] max-w-sm mx-auto leading-relaxed mb-8">
                Thank you for taking the time. Your feedback has been sent to our team and will be reviewed shortly.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-[14px] font-semibold text-white cursor-pointer transition-all duration-200 hover:shadow-lg active:scale-[0.97]"
                style={{ background: "#ef4444", boxShadow: "0 4px 12px rgba(239,68,68,0.2)" }}
              >
                <AutorenewIcon style={{ fontSize: 18 }} />
                Submit Another
              </button>
            </div>
          ) : (
            <>
              {/* ─── Tab Switcher ─── */}
              <div
                className="grid grid-cols-2 mb-8"
                style={{
                  background: "#f8f5f3",
                  borderRadius: "14px",
                  padding: "4px",
                  gap: "4px",
                }}
              >
                <button
                  type="button"
                  onClick={() => { setFormType("feedback"); setError(""); }}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl text-[13px] sm:text-[14px] font-bold transition-all duration-200 cursor-pointer"
                  style={
                    formType === "feedback"
                      ? { background: "#fff", color: "#ef4444", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }
                      : { background: "transparent", color: "#64748b" }
                  }
                >
                  <FeedbackIcon style={{ fontSize: 18 }} />
                  Feedback
                </button>
                <button
                  type="button"
                  onClick={() => { setFormType("bug"); setError(""); }}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl text-[13px] sm:text-[14px] font-bold transition-all duration-200 cursor-pointer"
                  style={
                    formType === "bug"
                      ? { background: "#fff", color: "#ef4444", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }
                      : { background: "transparent", color: "#64748b" }
                  }
                >
                  <BugReportIcon style={{ fontSize: 18 }} />
                  Bug Report
                </button>
              </div>

              {/* ─── Error Alert ─── */}
              {error && (
                <div
                  className="flex items-start gap-3 mb-6 text-[13px] sm:text-[14px]"
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fee2e2",
                    borderRadius: "12px",
                    padding: "14px 18px",
                    color: "#dc2626",
                    fontWeight: 500,
                    lineHeight: 1.5,
                  }}
                >
                  <ErrorIcon style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }} />
                  <span>{error}</span>
                </div>
              )}

              {/* ─── Form ─── */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                {formType === "feedback" ? (
                  <>
                    {/* Star Rating */}
                    <div>
                      <label className={labelBase}>
                        <StarIcon style={{ fontSize: 16, color: "#f59e0b" }} />
                        Experience Rating
                      </label>
                      <div
                        className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
                        style={{
                          background: "#fffbeb",
                          border: "1px solid #fde68a",
                          borderRadius: "14px",
                          padding: "14px 18px",
                        }}
                      >
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              className="p-0.5 cursor-pointer transition-transform duration-150 hover:scale-110 active:scale-95 focus:outline-none"
                              aria-label={`Rate ${star} out of 5`}
                            >
                              {(hoverRating || rating) >= star ? (
                                <StarIcon style={{ fontSize: 30, color: "#f59e0b" }} />
                              ) : (
                                <StarBorderIcon style={{ fontSize: 30, color: "#d1d5db" }} />
                              )}
                            </button>
                          ))}
                        </div>
                        <span
                          className="text-[12px] sm:text-[13px] font-bold"
                          style={{
                            color: "#92400e",
                            background: "#fef3c7",
                            border: "1px solid #fde68a",
                            borderRadius: "8px",
                            padding: "4px 12px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {rating > 0 ? `${rating}/5 — ${getRatingLabel(hoverRating || rating)}` : "Tap to rate"}
                        </span>
                      </div>
                    </div>

                    {/* Category */}
                    <div>
                      <label htmlFor="fb-category" className={labelBase}>
                        <CategoryIcon style={{ fontSize: 16, color: "#64748b" }} />
                        Category
                      </label>
                      <div className="relative">
                        <select
                          id="fb-category"
                          value={feedbackCategory}
                          onChange={(e) => setFeedbackCategory(e.target.value)}
                          className={selectBase}
                        >
                          <option value="Feature Request">Feature Request</option>
                          <option value="UI & User Experience">UI & User Experience</option>
                          <option value="Speed & Performance">Speed & Performance</option>
                          <option value="Rankings & Leaderboard">Rankings & Leaderboard</option>
                          <option value="Team Finder & Mentorship">Team Finder & Mentorship</option>
                          <option value="General Feedback">General Feedback</option>
                        </select>
                        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <TuneIcon style={{ fontSize: 18 }} />
                        </div>
                      </div>
                    </div>

                    {/* Subject */}
                    <div>
                      <label htmlFor="fb-subject" className={labelBase}>
                        <TipsAndUpdatesIcon style={{ fontSize: 16, color: "#64748b" }} />
                        Subject <span className="text-red-400 ml-0.5">*</span>
                      </label>
                      <input
                        id="fb-subject"
                        type="text"
                        placeholder="Brief title for your feedback"
                        value={feedbackTitle}
                        onChange={(e) => setFeedbackTitle(e.target.value)}
                        required
                        className={inputBase}
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label htmlFor="fb-details" className={labelBase}>
                        <DesignServicesIcon style={{ fontSize: 16, color: "#64748b" }} />
                        Details & Suggestions <span className="text-red-400 ml-0.5">*</span>
                      </label>
                      <textarea
                        id="fb-details"
                        rows={5}
                        placeholder="Describe your idea, what you'd like improved, or how we can help..."
                        value={feedbackMessage}
                        onChange={(e) => setFeedbackMessage(e.target.value)}
                        required
                        className={inputBase}
                        style={{ minHeight: "130px", resize: "vertical", lineHeight: 1.6 }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Bug — Area & Severity */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="bug-area" className={labelBase}>
                          <CategoryIcon style={{ fontSize: 16, color: "#64748b" }} />
                          Affected Area
                        </label>
                        <div className="relative">
                          <select
                            id="bug-area"
                            value={bugCategory}
                            onChange={(e) => setBugCategory(e.target.value)}
                            className={selectBase}
                          >
                            <option value="UI & Navigation">UI & Navigation</option>
                            <option value="Authentication">Authentication & Login</option>
                            <option value="Leaderboard & Rankings">Leaderboard & Rankings</option>
                            <option value="Chat & Messaging">Chat & Messaging</option>
                            <option value="Posts & Feed">Posts & Community Feed</option>
                            <option value="Team Finder">Team Finder</option>
                            <option value="Mentorship">Mentorship</option>
                            <option value="Other">Other</option>
                          </select>
                          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                            <TuneIcon style={{ fontSize: 18 }} />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className={labelBase}>
                          <SpeedIcon style={{ fontSize: 16, color: "#64748b" }} />
                          Severity
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {["Low", "Medium", "High", "Critical"].map((lvl) => {
                            const cfg = severityConfig[lvl];
                            const selected = severity === lvl;
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => setSeverity(lvl)}
                                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-[12px] sm:text-[13px] font-semibold border transition-all duration-150 cursor-pointer ${
                                  selected
                                    ? `${cfg.bg} ${cfg.text} ${cfg.border} ring-2 ring-offset-1 ring-${lvl === "Low" ? "emerald" : lvl === "Medium" ? "amber" : lvl === "High" ? "orange" : "red"}-300`
                                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                                }`}
                              >
                                <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                                {lvl}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Bug Summary */}
                    <div>
                      <label htmlFor="bug-summary" className={labelBase}>
                        <BugReportIcon style={{ fontSize: 16, color: "#64748b" }} />
                        Issue Summary <span className="text-red-400 ml-0.5">*</span>
                      </label>
                      <input
                        id="bug-summary"
                        type="text"
                        placeholder="Short description of the issue"
                        value={bugTitle}
                        onChange={(e) => setBugTitle(e.target.value)}
                        required
                        className={inputBase}
                      />
                    </div>

                    {/* Steps to Reproduce */}
                    <div>
                      <label htmlFor="bug-repro" className={labelBase}>
                        <CodeIcon style={{ fontSize: 16, color: "#64748b" }} />
                        Steps to Reproduce <span className="text-red-400 ml-0.5">*</span>
                      </label>
                      <textarea
                        id="bug-repro"
                        rows={4}
                        placeholder={"1. Go to the page...\n2. Click on...\n3. Observe the error..."}
                        value={bugSteps}
                        onChange={(e) => setBugSteps(e.target.value)}
                        required
                        className={inputBase}
                        style={{ minHeight: "120px", resize: "vertical", lineHeight: 1.6 }}
                      />
                    </div>

                    {/* Expected Behavior */}
                    <div>
                      <label htmlFor="bug-expected" className={labelBase}>
                        <LightbulbIcon style={{ fontSize: 16, color: "#64748b" }} />
                        Expected Behavior
                        <span className="text-slate-400 font-normal text-[12px]">(optional)</span>
                      </label>
                      <input
                        id="bug-expected"
                        type="text"
                        placeholder="What did you expect to happen instead?"
                        value={bugExpected}
                        onChange={(e) => setBugExpected(e.target.value)}
                        className={inputBase}
                      />
                    </div>
                  </>
                )}

                {/* ─── Divider + Submit ─── */}
                <div
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4"
                  style={{ borderTop: "1px solid #f1f5f9" }}
                >
                  <p className="text-[12px] text-slate-400 hidden sm:block">
                    All submissions are reviewed by our team.
                  </p>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-7 py-3.5 rounded-xl text-[14px] font-bold text-white cursor-pointer transition-all duration-200 disabled:opacity-55 disabled:cursor-not-allowed hover:shadow-lg active:scale-[0.97]"
                    style={{
                      background: "linear-gradient(135deg, #ef4444 0%, #ca8a04 100%)",
                      boxShadow: "0 4px 14px rgba(239,68,68,0.25)",
                    }}
                  >
                    {loading ? (
                      <>
                        <span
                          className="inline-block w-4 h-4 rounded-full animate-spin"
                          style={{
                            border: "2px solid rgba(255,255,255,0.3)",
                            borderTopColor: "#fff",
                          }}
                        />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <SendIcon style={{ fontSize: 18 }} />
                        {formType === "feedback" ? "Submit Feedback" : "Submit Report"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}