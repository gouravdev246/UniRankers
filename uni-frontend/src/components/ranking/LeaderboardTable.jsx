"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Link from "next/link";
import s from "./LeaderboardTable.module.css";

export default function Leaderboard() {
  const [year, setYear] = useState(""); // "" means All Years
  const [searchQuery, setSearchQuery] = useState("");
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 20;

  const fetchLeaderboardData = useCallback(async () => {
    try {
      setLoading(true);
      const url = `/api/v1/rankings/leaderboard?year=${year}&page=${page}&limit=${limit}`;
      const response = await axios.get(url, { withCredentials: true });
      if (response.status === 200) {
        setLeaders(response.data.data || []);
        setTotalPages(response.data.totalPages || 1);
      }
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
    } finally {
      setLoading(false);
    }
  }, [year, page, limit]);

  useEffect(() => {
    fetchLeaderboardData();
  }, [fetchLeaderboardData]);

  // Reset page when year filter changes
  const handleYearChange = (newYear) => {
    setYear(newYear);
    setPage(1);
  };

  // Filter leaders list locally by search query
  const filteredLeaders = leaders.filter((user) => {
    const query = searchQuery.toLowerCase();
    return (
      user.name?.toLowerCase().includes(query) ||
      user.university?.toLowerCase().includes(query)
    );
  });

  // Top 3 Podium Members (Only display on the first page, if available)
  const showPodium = page === 1 && searchQuery === "";
  const rank1 = showPodium ? leaders[0] : null;
  const rank2 = showPodium ? leaders[1] : null;
  const rank3 = showPodium ? leaders[2] : null;

  const getYearLabel = (y) => {
    if (!y) return "";
    const suffix = ["th", "st", "nd", "rd"];
    const v = y % 100;
    const ord = suffix[(v - 20) % 10] || suffix[v] || suffix[0];
    return `${y}${ord} Year`;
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
    <div className={s.container}>
      {/* Header */}
      <header className={s.headerSection}>
        <h1 className={s.title}>Student Leaderboard</h1>
        <p className={s.subtitle}>
          Celebrating the top academic minds, developers, and active contributors in the community.
        </p>
        <div style={{ marginTop: "16px", display: "flex", justifyContent: "center" }}>
          <div className={s.infoTooltipContainer}>
            <button className={s.infoTooltipBtn} type="button">
              ℹ️ Point Weightage System
            </button>
            <div className={s.tooltipContent}>
              <h4 className={s.tooltipTitle}>Ranking Weightage System</h4>
              <ul className={s.tooltipList}>
                <li><strong>CGPA Multiplier:</strong> <span>200x (Max 2000 pts)</span></li>
                <li><strong>Internship:</strong> <span>200 pts each</span></li>
                <li><strong>Hackathon:</strong> <span>150 pts each</span></li>
                <li><strong>Project:</strong> <span>100 pts each</span></li>
                <li><strong>Certificate:</strong> <span>100 pts each</span></li>
                <li><strong>LeetCode Solved:</strong> <span>10 pts each</span></li>
                <li><strong>HackerRank Solved:</strong> <span>10 pts each</span></li>
                <li><strong>GitHub Repositories:</strong> <span>20 pts each</span></li>
                <li><strong>GitHub Commits:</strong> <span>5 pts each</span></li>
                <li><strong>Platform Posts:</strong> <span>10 pts each</span></li>
              </ul>
            </div>
          </div>
        </div>
      </header>

      {/* Podium Section (Top 3) */}
      {showPodium && leaders.length > 0 && (
        <section className={s.podiumContainer}>
          {/* Rank 2 */}
          {rank2 && (
            <Link
              href={`/user/${rank2._id || rank2.id}`}
              className={`${s.podiumCard} ${s.rank2Card}`}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className={s.avatarWrapper}>
                {rank2.profileimage ? (
                  <img
                    src={rank2.profileimage}
                    alt={rank2.name}
                    className={s.avatar}
                  />
                ) : (
                  <div
                    className={s.avatar}
                    style={{
                      background: "linear-gradient(135deg, #94a3b8, #64748b)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: "700",
                    }}
                  >
                    {getInitials(rank2.name)}
                  </div>
                )}
                <span className={`${s.badge} ${s.badge2}`}>2</span>
              </div>
              <h3 className={s.podiumName}>{rank2.name}</h3>
              <span className={s.podiumYear}>{getYearLabel(rank2.year)}</span>
              <p className={s.podiumUni}>{rank2.university || "LPU University"}</p>
              <div className={s.podiumScore}>{rank2.rankingScore}</div>
              <div className={s.podiumScoreLabel}>Points</div>
            </Link>
          )}

          {/* Rank 1 */}
          {rank1 && (
            <Link
              href={`/user/${rank1._id || rank1.id}`}
              className={`${s.podiumCard} ${s.rank1Card}`}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className={s.avatarWrapper}>
                <span className={s.crown}>👑</span>
                {rank1.profileimage ? (
                  <img
                    src={rank1.profileimage}
                    alt={rank1.name}
                    className={`${s.avatar} ${s.avatarLarge}`}
                  />
                ) : (
                  <div
                    className={`${s.avatar} ${s.avatarLarge}`}
                    style={{
                      background: "linear-gradient(135deg, #eab308, #ca8a04)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: "700",
                    }}
                  >
                    {getInitials(rank1.name)}
                  </div>
                )}
                <span className={`${s.badge} ${s.badge1}`}>1</span>
              </div>
              <h3 className={s.podiumName}>{rank1.name}</h3>
              <span className={s.podiumYear}>{getYearLabel(rank1.year)}</span>
              <p className={s.podiumUni}>{rank1.university || "LPU University"}</p>
              <div className={s.podiumScore}>{rank1.rankingScore}</div>
              <div className={s.podiumScoreLabel}>Points</div>
            </Link>
          )}

          {/* Rank 3 */}
          {rank3 && (
            <Link
              href={`/user/${rank3._id || rank3.id}`}
              className={`${s.podiumCard} ${s.rank3Card}`}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className={s.avatarWrapper}>
                {rank3.profileimage ? (
                  <img
                    src={rank3.profileimage}
                    alt={rank3.name}
                    className={s.avatar}
                  />
                ) : (
                  <div
                    className={s.avatar}
                    style={{
                      background: "linear-gradient(135deg, #d97706, #b45309)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontWeight: "700",
                    }}
                  >
                    {getInitials(rank3.name)}
                  </div>
                )}
                <span className={`${s.badge} ${s.badge3}`}>3</span>
              </div>
              <h3 className={s.podiumName}>{rank3.name}</h3>
              <span className={s.podiumYear}>{getYearLabel(rank3.year)}</span>
              <p className={s.podiumUni}>{rank3.university || "LPU University"}</p>
              <div className={s.podiumScore}>{rank3.rankingScore}</div>
              <div className={s.podiumScoreLabel}>Points</div>
            </Link>
          )}
        </section>
      )}

      {/* Filters and Search */}
      <section className={s.filterRow}>
        <div className={s.tabs}>
          {[
            { label: "All Years", value: "" },
            { label: "1st Year", value: "1" },
            { label: "2nd Year", value: "2" },
            { label: "3rd Year", value: "3" },
            { label: "4th Year", value: "4" },
          ].map((item) => (
            <button
              key={item.label}
              className={`${s.tab} ${year === item.value ? s.tabActive : ""}`}
              onClick={() => handleYearChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={s.searchBox}>
          <span className={s.searchIcon}>🔍</span>
          <input
            type="text"
            className={s.searchInput}
            placeholder="Search by name or uni..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </section>

      {/* Loading Skeleton */}
      {loading ? (
        <div className={s.tableContainer}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className={s.skeletonRow} />
          ))}
        </div>
      ) : filteredLeaders.length === 0 ? (
        <div className={s.emptyState}>
          <div className={s.emptyIcon}>🏆</div>
          <h3 className={s.emptyTitle}>No Rankers Found</h3>
          <p className={s.emptyDesc}>Try adjusting your filters or search terms.</p>
        </div>
      ) : (
        <>
          {/* Main Leaderboard Table */}
          <div className={s.tableContainer}>
            <table className={s.table}>
              <thead className={s.tableHeadRow}>
                <tr>
                  <th className={s.th} style={{ width: "80px" }}>Rank</th>
                  <th className={s.th}>Student</th>
                  <th className={s.th}>University</th>
                  <th className={s.th} style={{ width: "120px" }}>Posts</th>
                  <th className={s.th} style={{ width: "140px", textAlign: "right" }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaders.map((user, index) => {
                  const globalRank = (page - 1) * limit + index + 1;
                  return (
                    <tr key={user._id} className={s.tr}>
                      <td className={s.td}>
                        <span className={s.rankNumber}>
                          {globalRank === 1 ? "🥇" : globalRank === 2 ? "🥈" : globalRank === 3 ? "🥉" : `#${globalRank}`}
                        </span>
                      </td>
                      <td className={s.td}>
                        <Link href={`/user/${user._id || user.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                          <div className={s.profileCell}>
                            {user.profileimage ? (
                              <img
                                src={user.profileimage}
                                alt={user.name}
                                className={s.tableAvatar}
                              />
                            ) : (
                              <div
                                className={s.tableAvatar}
                                style={{
                                  background: "linear-gradient(135deg, #e2e8f0, #cbd5e1)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "#475569",
                                  fontWeight: "700",
                                  fontSize: "12px",
                                }}
                              >
                                {getInitials(user.name)}
                              </div>
                            )}
                            <div className={s.nameInfo}>
                              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", rowGap: "4px" }}>
                                <span className={s.name}>{user.name}</span>
                                {user.codingProfiles?.leetcode?.username && (
                                  <a
                                    href={`https://leetcode.com/u/${user.codingProfiles.leetcode.username}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={s.leetcodeBadge}
                                    title={`LeetCode: ${user.codingProfiles.leetcode.username}`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    LeetCode ↗
                                  </a>
                                )}
                                {user.codingProfiles?.github?.username && (
                                  <a
                                    href={`https://github.com/${user.codingProfiles.github.username}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={s.githubBadge}
                                    title={`GitHub: @${user.codingProfiles.github.username} (${user.codingProfiles.github.totalCommits || 0} commits, ${user.codingProfiles.github.totalRepos || 0} repos)`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    GitHub ↗
                                  </a>
                                )}
                              </div>
                              <span className={s.yearTag}>{getYearLabel(user.year)}</span>
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className={s.td}>
                        <span className={s.uniName}>{user.university || "LPU University"}</span>
                      </td>
                      <td className={s.td}>
                        <span className={s.postCell}>{user.postCount || 0} posts</span>
                      </td>
                      <td className={s.td} style={{ textAlign: "right" }}>
                        <span className={s.scoreCell}>{user.rankingScore || 0} pts</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className={s.paginationRow}>
              <span className={s.pageInfo}>
                Page {page} of {totalPages}
              </span>
              <div className={s.pageBtns}>
                <button
                  className={s.pageBtn}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                >
                  Previous
                </button>
                <button
                  className={s.pageBtn}
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}