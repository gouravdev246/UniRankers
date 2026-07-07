"use client";

import { useState } from "react";
import axios from "axios";
import s from "./TeamFinder.module.css";

export default function TeamForm({ onSuccess, onClose }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventName, setEventName] = useState("");
  const [skillsNeeded, setSkillsNeeded] = useState("");
  const [teamSize, setTeamSize] = useState(4);
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !eventName.trim()) {
      setError("Title, Event Name, and Description are required.");
      return;
    }

    setLoading(true);
    setError("");

    // Split skills by comma and trim
    const skillsArray = skillsNeeded
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    try {
      await axios.post(
        "/api/v1/team-finder/create-proposal",
        {
          title,
          description,
          eventname: eventName,
          skillsneeded: skillsArray,
          teamsize: Number(teamSize),
          deadline: deadline || undefined,
        },
        { withCredentials: true }
      );
      onSuccess();
    } catch (err) {
      console.error("Create Proposal Error:", err);
      setError(
        err.response?.data?.message || "Failed to create proposal. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.modalOverlay}>
      <div className={s.modalContent}>
        <div className={s.modalHeader}>
          <h2 className={s.modalTitle}>Create Team Proposal</h2>
          <button className={s.closeBtn} onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={s.modalBody}>
            {error && <div className={s.errorMsg}>{error}</div>}

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="title">
                Proposal Title
              </label>
              <input
                id="title"
                type="text"
                className={s.input}
                placeholder="e.g., Looking for Fullstack & UI/UX Designer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="eventName">
                Event / Project Name
              </label>
              <input
                id="eventName"
                type="text"
                className={s.input}
                placeholder="e.g., LPU Hackathon 2024, Capstone Project"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="description">
                Project Description
              </label>
              <textarea
                id="description"
                className={s.textarea}
                placeholder="Briefly describe what you're building, your goals, and team expectations..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="skillsNeeded">
                Skills Needed (comma separated)
              </label>
              <input
                id="skillsNeeded"
                type="text"
                className={s.input}
                placeholder="e.g., React, Node.js, UI/UX, Figma"
                value={skillsNeeded}
                onChange={(e) => setSkillsNeeded(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className={s.gridRow}>
              <div className={s.formGroup}>
                <label className={s.label} htmlFor="teamSize">
                  Total Team Size
                </label>
                <input
                  id="teamSize"
                  type="number"
                  min="2"
                  max="15"
                  className={s.input}
                  value={teamSize}
                  onChange={(e) => setTeamSize(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className={s.formGroup}>
                <label className={s.label} htmlFor="deadline">
                  Application Deadline
                </label>
                <input
                  id="deadline"
                  type="date"
                  className={s.input}
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          <div className={s.modalFooter}>
            <button
              type="button"
              className={s.cancelBtn}
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className={s.submitBtn} disabled={loading}>
              {loading ? (
                <>
                  <div className={s.spinner} />
                  Creating...
                </>
              ) : (
                "Publish Proposal"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
