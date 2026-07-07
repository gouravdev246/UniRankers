"use client";

import { useState } from "react";
import axios from "axios";
import s from "./PostForm.module.css";

export default function PostForm({ onSuccess, onClose }) {
  const [files, setFiles] = useState([]);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("post");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    if (event.target.files) {
      const selectedFiles = Array.from(event.target.files);
      setFiles((prev) => [...prev, ...selectedFiles]);
      setError(""); // Clear error
    }
  };

  const removeFile = (indexToRemove) => {
    setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    if (files.length === 0) {
      setError("Please upload at least one image.");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("description", description);
    formData.append("category", category);
    files.forEach((file) => {
      formData.append("image", file); // Must match backend upload.array('image', 5)
    });

    try {
      await axios.post("/api/v1/posts/create", formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      onSuccess();
    } catch (err) {
      console.error("Create Post Error:", err);
      setError(err.response?.data?.message || "Failed to create post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.modalOverlay}>
      <div className={s.modalContent}>
        <div className={s.modalHeader}>
          <h2 className={s.modalTitle}>Create New Post</h2>
          <button className={s.closeBtn} onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </div>

        <form onSubmit={handleUpload}>
          <div className={s.modalBody}>
            {error && <div className={s.errorMsg}>{error}</div>}

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="description">
                What's on your mind?
              </label>
              <textarea
                id="description"
                className={s.textarea}
                placeholder="Share your thoughts, DSA solutions, hackathon announcements, or project updates..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (error && e.target.value.trim()) setError("");
                }}
                disabled={loading}
              />
            </div>

            <div className={s.formGroup}>
              <label className={s.label} htmlFor="category">
                Select Category
              </label>
              <select
                id="category"
                className={s.select}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={loading}
              >
                <option value="post">Post</option>
                <option value="hackathon">Hackathon</option>
                <option value="project">Project</option>
              </select>
            </div>

            <div className={s.formGroup}>
              <label className={s.label}>Upload Images</label>
              <div className={s.fileUploadArea}>
                <div className={s.uploadIcon}>🖼️</div>
                <div className={s.uploadText}>Click or drag images to upload</div>
                <div className={s.uploadSubtext}>Upload up to 5 images</div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className={s.fileInput}
                  disabled={loading}
                />
              </div>

              {files.length > 0 && (
                <div className={s.fileList}>
                  {files.map((file, index) => (
                    <div key={index} className={s.fileItem}>
                      <span>
                        📄 {file.name} ({Math.round(file.size / 1024)} KB)
                      </span>
                      <button
                        type="button"
                        className={s.removeFileBtn}
                        onClick={() => removeFile(index)}
                        disabled={loading}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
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
                  Uploading...
                </>
              ) : (
                "Post Now"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}