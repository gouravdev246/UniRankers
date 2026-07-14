"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { PostCard } from "../../../../components/feed/MainFeed";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ErrorIcon from "@mui/icons-material/Error";

export default function SinglePostPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`/api/v1/posts/${id}`, { withCredentials: true });
        if (res.data.success) {
          setPost(res.data.data);
        } else {
          throw new Error(res.data.message || "Failed to load post");
        }
      } catch (err) {
        console.error("Fetch post error:", err);
        setError(err.response?.data?.message || "Post not found or invalid URL.");
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  const handlePostDeleted = () => {
    // Redirect to feed after deletion
    router.push("/feed");
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "14px" }}>
        <div style={{
          width: "36px",
          height: "36px",
          border: "3px solid #f1f5f9",
          borderTopColor: "#ef4444",
          borderRadius: "50%",
          animation: "spin 1s linear infinite"
        }} />
        <span style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}>Fetching post details...</span>
        <style jsx global>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div style={{ maxWidth: "600px", margin: "80px auto", padding: "32px", background: "#fff", borderRadius: "16px", border: "1px solid #f0ebe8", textAlign: "center", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.02)" }}>
        <ErrorIcon style={{ fontSize: 54, color: "#cbd5e1", marginBottom: "14px" }} />
        <h2 style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginBottom: "8px" }}>Post Unavailable</h2>
        <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.5", marginBottom: "20px" }}>{error || "The post you're looking for could not be found or has been deleted."}</p>
        <button
          onClick={() => router.push("/feed")}
          style={{
            padding: "10px 24px",
            background: "#ef4444",
            color: "#fff",
            border: "none",
            borderRadius: "10px",
            fontSize: "13.5px",
            fontWeight: "750",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(239, 68, 68, 0.15)",
            transition: "all 0.2s"
          }}
        >
          Return to Feed
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "680px", margin: "0 auto", padding: "20px 10px 80px" }}>
      {/* Back Header navigation */}
      <button
        onClick={() => router.push("/feed")}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "4px",
          background: "none",
          border: "none",
          color: "#64748b",
          fontSize: "13.5px",
          fontWeight: "700",
          cursor: "pointer",
          marginBottom: "16px",
          padding: "6px 12px",
          borderRadius: "8px",
          transition: "all 0.2s"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "#f1f5f9";
          e.currentTarget.style.color = "#1e293b";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "none";
          e.currentTarget.style.color = "#64748b";
        }}
      >
        <ChevronLeftIcon fontSize="small" />
        Back to Feed
      </button>

      {/* Render the full-featured reusable PostCard */}
      <PostCard post={post} onDelete={handlePostDeleted} />
    </div>
  );
}
