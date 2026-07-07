"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import s from "./TeamFinder.module.css";

export default function JoinRequest({ proposal, onClose, onActionSuccess }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(
        `/api/v1/team-finder/proposals/${proposal._id}/applications`,
        { withCredentials: true }
      );
      if (response.status === 200) {
        setApplications(response.data.applications || []);
      }
    } catch (err) {
      console.error("Fetch Applications Error:", err);
      setError(
        err.response?.data?.message || "Failed to load join requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [proposal._id]);

  const handleAction = async (applicationId, status) => {
    setActionLoadingId(applicationId);
    try {
      await axios.post(
        "/api/v1/team-finder/manage-application",
        {
          applicationId,
          status, // 'accepted' or 'rejected'
        },
        { withCredentials: true }
      );

      // Update locally
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId ? { ...app, status } : app
        )
      );

      // Notify parent to refresh team list (since members array changes)
      if (status === "accepted") {
        onActionSuccess();
      }
    } catch (err) {
      console.error(`Manage Application ${status} Error:`, err);
      alert(err.response?.data?.message || `Failed to ${status} request.`);
    } finally {
      setActionLoadingId(null);
    }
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

  const getYearLabel = (y) => {
    if (!y) return "";
    const suffix = ["th", "st", "nd", "rd"];
    const v = y % 100;
    const ord = suffix[(v - 20) % 10] || suffix[v] || suffix[0];
    return `${y}${ord} Year`;
  };

  return (
    <div className={s.modalOverlay}>
      <div className={s.modalContent} style={{ maxWidth: "600px" }}>
        <div className={s.modalHeader}>
          <h2 className={s.modalTitle}>Join Requests</h2>
          <button className={s.closeBtn} onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </div>

        <div className={s.modalBody} style={{ maxHeight: "450px", overflowY: "auto" }}>
          <h4 className={s.proposalSubtitle}>For: {proposal.title}</h4>

          {loading ? (
            <div className={s.requestsLoading}>
              <div className={s.spinner} style={{ borderColor: "#ef4444", borderTopColor: "transparent" }} />
              <p>Loading requests...</p>
            </div>
          ) : error ? (
            <div className={s.errorMsg}>{error}</div>
          ) : applications.length === 0 ? (
            <div className={s.emptyRequests}>
              <span className={s.emptyRequestsIcon}>📨</span>
              <p className={s.emptyRequestsTitle}>No requests yet</p>
              <p className={s.emptyRequestsDesc}>
                Applications to join your team will show up here.
              </p>
            </div>
          ) : (
            <div className={s.requestsList}>
              {applications.map((app) => (
                <div key={app._id} className={s.requestCard}>
                  {/* Header info */}
                  <div className={s.requestHeader}>
                    <div className={s.requestSender}>
                      {app.applicant?.profileimage ? (
                        <img
                          src={app.applicant.profileimage}
                          alt={app.applicant.name}
                          className={s.requestAvatar}
                        />
                      ) : (
                        <div className={s.requestAvatarDefault}>
                          {getInitials(app.applicant?.name)}
                        </div>
                      )}
                      <div>
                        <h4 className={s.requestName}>{app.applicant?.name}</h4>
                        <p className={s.requestMeta}>
                          {getYearLabel(app.applicant?.year)} •{" "}
                          {app.applicant?.university || "LPU University"}
                        </p>
                      </div>
                    </div>

                    <div className={s.scoreBadge}>
                      🏆 {app.applicant?.rankingScore || 0} pts
                    </div>
                  </div>

                  {/* Message body */}
                  <div className={s.requestMessage}>
                    <p>"{app.message}"</p>
                  </div>

                  {/* Actions */}
                  <div className={s.requestActions}>
                    {app.status === "pending" ? (
                      <>
                        <button
                          className={s.rejectBtn}
                          onClick={() => handleAction(app._id, "rejected")}
                          disabled={actionLoadingId !== null}
                        >
                          Reject
                        </button>
                        <button
                          className={s.acceptBtn}
                          onClick={() => handleAction(app._id, "accepted")}
                          disabled={actionLoadingId !== null}
                        >
                          {actionLoadingId === app._id ? (
                            <div className={s.spinner} style={{ width: 14, height: 14 }} />
                          ) : (
                            "Accept"
                          )}
                        </button>
                      </>
                    ) : (
                      <span
                        className={`${s.statusBadge} ${
                          app.status === "accepted"
                            ? s.statusAccepted
                            : s.statusRejected
                        }`}
                      >
                        {app.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={s.modalFooter}>
          <button className={s.cancelBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
