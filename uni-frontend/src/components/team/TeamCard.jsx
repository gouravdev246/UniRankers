"use client";

import s from "./TeamFinder.module.css";

export default function TeamCard({ proposal, currentUser, onApplyClick, onManageClick }) {
  const isAuthor = currentUser && proposal.author?._id === currentUser._id;
  const isMember =
    currentUser &&
    proposal.currentMembers?.some((m) => m._id === currentUser._id);
  const isFull = proposal.currentMembers?.length >= proposal.teamSize;
  const isClosed = proposal.status === "closed" || isFull;

  const formatDate = (dateStr) => {
    if (!dateStr) return "No deadline";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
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

  return (
    <div className={`${s.card} ${isClosed ? s.cardClosed : ""}`}>
      {/* Event Tag */}
      {proposal.eventName && (
        <span className={s.eventBadge}>🏆 {proposal.eventName}</span>
      )}

      {/* Header */}
      <div className={s.cardHeader}>
        <div>
          <h3 className={s.cardTitle}>{proposal.title}</h3>
          <p className={s.cardAuthor}>
            Proposed by <strong>{proposal.author?.name || "Anonymous"}</strong>
          </p>
        </div>
        {proposal.author?.profileimage ? (
          <img
            src={proposal.author.profileimage}
            alt={proposal.author.name}
            className={s.authorAvatar}
          />
        ) : (
          <div className={s.authorAvatarDefault}>
            {getInitials(proposal.author?.name)}
          </div>
        )}
      </div>

      {/* Description */}
      <p className={s.cardDesc}>{proposal.description}</p>

      {/* Skills Needed */}
      {proposal.skillsNeeded && proposal.skillsNeeded.length > 0 && (
        <div className={s.skillsSection}>
          <h4 className={s.sectionLabel}>Skills Needed:</h4>
          <div className={s.tagList}>
            {proposal.skillsNeeded.map((skill, i) => (
              <span key={i} className={s.skillTag}>
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Members Section */}
      <div className={s.membersSection}>
        <div className={s.membersHeader}>
          <span className={s.sectionLabel}>Team Members:</span>
          <span className={s.membersCount}>
            {proposal.currentMembers?.length || 1} / {proposal.teamSize || 4}
          </span>
        </div>
        <div className={s.membersAvatars}>
          {proposal.currentMembers?.map((member) => (
            <div key={member._id} className={s.memberAvatarWrapper} title={member.name}>
              {member.profileimage ? (
                <img
                  src={member.profileimage}
                  alt={member.name}
                  className={s.memberAvatar}
                />
              ) : (
                <div className={s.memberAvatarDefault}>
                  {getInitials(member.name)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer / Actions */}
      <div className={s.cardFooter}>
        <div className={s.deadlineInfo}>
          <span className={s.deadlineLabel}>Apply Before:</span>
          <span className={s.deadlineDate}>{formatDate(proposal.deadline)}</span>
        </div>

        {isAuthor ? (
          <button
            className={s.manageBtn}
            onClick={() => onManageClick(proposal)}
          >
            Manage Requests
          </button>
        ) : isMember ? (
          <span className={s.joinedBadge}>✓ Joined</span>
        ) : isClosed ? (
          <span className={s.closedBadge}>Closed</span>
        ) : (
          <button
            className={s.applyBtn}
            onClick={() => onApplyClick(proposal)}
          >
            Apply to Join
          </button>
        )}
      </div>
    </div>
  );
}
