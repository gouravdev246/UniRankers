"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import TeamCard from "./TeamCard";
import TeamForm from "./TeamForm";
import JoinRequest from "./JoinRequest";
import s from "./TeamFinder.module.css";

export default function TeamFinder() {
  const [proposals, setProposals] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modals state
  const [showForm, setShowForm] = useState(false);
  const [selectedProposalForRequests, setSelectedProposalForRequests] = useState(null);
  const [selectedProposalForApply, setSelectedProposalForApply] = useState(null);
  
  // Application form fields
  const [applyMessage, setApplyMessage] = useState("");
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyError, setApplyError] = useState("");

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");

  // Fetch logged in user on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setCurrentUser(JSON.parse(storedUser));
        } catch (e) {
          console.error("Failed to parse user from localStorage", e);
        }
      }
    }
  }, []);

  const fetchProposals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get("/api/v1/team-finder/proposals");
      if (response.data?.success) {
        setProposals(response.data.allproposals || []);
      }
    } catch (err) {
      console.error("Failed to fetch proposals:", err);
      setError("Failed to load team proposals. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  const handleApplyClick = (proposal) => {
    setSelectedProposalForApply(proposal);
    setApplyMessage("");
    setApplyError("");
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyMessage.trim()) {
      setApplyError("Please write a short message introducing yourself.");
      return;
    }

    setApplyLoading(true);
    setApplyError("");

    try {
      const response = await axios.post(
        "/api/v1/team-finder/apply",
        {
          proposalId: selectedProposalForApply._id,
          message: applyMessage,
        },
        { withCredentials: true }
      );

      if (response.data?.success) {
        alert("Application sent successfully! The team leader will review it.");
        setSelectedProposalForApply(null);
        fetchProposals(); // Refresh to reflect updated states if needed
      }
    } catch (err) {
      console.error("Apply to Team Error:", err);
      setApplyError(
        err.response?.data?.message || "Failed to apply to this team."
      );
    } finally {
      setApplyLoading(false);
    }
  };

  // Search and skill filtering
  const filteredProposals = proposals.filter((p) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      p.title?.toLowerCase().includes(query) ||
      p.eventName?.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query);

    const matchesSkill =
      !selectedSkill ||
      p.skillsNeeded?.some(
        (s) => s.toLowerCase() === selectedSkill.toLowerCase()
      );

    return matchesSearch && matchesSkill;
  });

  // Extract all unique skills across proposals for filtering
  const allSkills = Array.from(
    new Set(
      proposals.flatMap((p) => p.skillsNeeded || []).map((s) => s.trim())
    )
  ).filter(Boolean);

  return (
    <div className={s.container}>
      {/* Header Banner */}
      <header className={s.headerSection}>
        <div>
          <h1 className={s.title}>Team Finder</h1>
          <p className={s.subtitle}>
            Find project partners, hackathon teammates, or form study groups with students in your campus.
          </p>
        </div>
        {currentUser && (
          <button className={s.createBtn} onClick={() => setShowForm(true)}>
            + Create Team Request
          </button>
        )}
      </header>

      {/* Search & Skill Filter Row */}
      <section className={s.filterRow}>
        <div className={s.tabs}>
          <button
            className={`${s.tab} ${selectedSkill === "" ? s.tabActive : ""}`}
            onClick={() => setSelectedSkill("")}
          >
            All Skills
          </button>
          {allSkills.slice(0, 5).map((skill) => (
            <button
              key={skill}
              className={`${s.tab} ${
                selectedSkill === skill ? s.tabActive : ""
              }`}
              onClick={() => setSelectedSkill(skill)}
            >
              {skill}
            </button>
          ))}
        </div>

        <div className={s.searchBox}>
          <span className={s.searchIcon}>🔍</span>
          <input
            type="text"
            className={s.searchInput}
            placeholder="Search teams, events, topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </section>

      {/* Grid List */}
      {loading ? (
        <div className={s.grid}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className={s.skeletonCard} />
          ))}
        </div>
      ) : error ? (
        <div className={s.errorMsg}>{error}</div>
      ) : filteredProposals.length === 0 ? (
        <div className={s.emptyState}>
          <div className={s.emptyIcon}>👥</div>
          <h3 className={s.emptyTitle}>No Team Requests Found</h3>
          <p className={s.emptyDesc}>
            Be the first to create a team request or try adjusting your filter!
          </p>
        </div>
      ) : (
        <div className={s.grid}>
          {filteredProposals.map((proposal) => (
            <TeamCard
              key={proposal._id}
              proposal={proposal}
              currentUser={currentUser}
              onApplyClick={handleApplyClick}
              onManageClick={(p) => setSelectedProposalForRequests(p)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {showForm && (
        <TeamForm
          onSuccess={() => {
            setShowForm(false);
            fetchProposals();
          }}
          onClose={() => setShowForm(false)}
        />
      )}

      {selectedProposalForRequests && (
        <JoinRequest
          proposal={selectedProposalForRequests}
          onClose={() => setSelectedProposalForRequests(null)}
          onActionSuccess={() => {
            fetchProposals(); // Refresh member lists on main dashboard
          }}
        />
      )}

      {/* Apply pitch message dialog */}
      {selectedProposalForApply && (
        <div className={s.modalOverlay}>
          <div className={s.modalContent}>
            <div className={s.modalHeader}>
              <h2 className={s.modalTitle}>Apply to Join Team</h2>
              <button
                className={s.closeBtn}
                onClick={() => setSelectedProposalForApply(null)}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleApplySubmit}>
              <div className={s.modalBody}>
                {applyError && <div className={s.errorMsg}>{applyError}</div>}

                <div className={s.formGroup}>
                  <label className={s.label}>
                    Introduce yourself to the team leader:
                  </label>
                  <textarea
                    className={s.textarea}
                    placeholder="Tell them about your skills, experience, and why you want to join this project..."
                    value={applyMessage}
                    onChange={(e) => setApplyMessage(e.target.value)}
                    disabled={applyLoading}
                    required
                  />
                </div>
              </div>

              <div className={s.modalFooter}>
                <button
                  type="button"
                  className={s.cancelBtn}
                  onClick={() => setSelectedProposalForApply(null)}
                  disabled={applyLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={s.submitBtn}
                  disabled={applyLoading}
                >
                  {applyLoading ? (
                    <>
                      <div className={s.spinner} />
                      Sending...
                    </>
                  ) : (
                    "Send Request"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
