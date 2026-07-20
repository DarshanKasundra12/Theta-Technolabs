import React, { useState, useEffect } from "react";
import { useToast } from "./ToastContext";

const API_BASE_URL = import.meta.env.VITE_API_URL;

function TicketDetailModal({ ticketId, onClose, onStatusUpdated }) {
  const { showToast } = useToast();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchTicketDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/${ticketId}`);
      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || "Failed to fetch ticket details");
      }

      setTicket(resData.data);
    } catch (err) {
      console.error("Fetch ticket detail error:", err);
      setError(err.message || "Unable to load ticket details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) {
      fetchTicketDetail();
    }
  }, [ticketId]);

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdating(true);
      const response = await fetch(`${API_BASE_URL}/${ticketId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Failed to update ticket status");
      }

      setTicket(resData.data);
      showToast(
        `Status updated to "${newStatus.replace("_", " ")}"`,
        "success",
      );
      if (onStatusUpdated) onStatusUpdated();
    } catch (err) {
      showToast(`Error updating status: ${err.message}`, "error");
    } finally {
      setUpdating(false);
    }
  };

  const handleCopyId = () => {
    if (ticket?._id) {
      navigator.clipboard.writeText(ticket._id);
      setCopied(true);
      showToast("Ticket ID copied to clipboard!", "info", 2000);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  const getPriorityStyle = (prio) => {
    switch (prio) {
      case "urgent":
        return {
          backgroundColor: "rgba(236, 72, 153, 0.15)",
          color: "#f472b6",
          border: "1px solid rgba(236, 72, 153, 0.3)",
        };
      case "high":
        return {
          backgroundColor: "rgba(239, 68, 68, 0.1)",
          color: "#f87171",
          border: "1px solid rgba(239, 68, 68, 0.2)",
        };
      case "medium":
        return {
          backgroundColor: "rgba(245, 158, 11, 0.1)",
          color: "#fbbf24",
          border: "1px solid rgba(245, 158, 11, 0.2)",
        };
      case "low":
      default:
        return {
          backgroundColor: "rgba(99, 102, 241, 0.1)",
          color: "#a5b4fc",
          border: "1px solid rgba(99, 102, 241, 0.2)",
        };
    }
  };

  const formatCategory = (cat) => {
    if (!cat) return "General";
    return cat.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-title">
            <span className="modal-badge-icon">🎟️</span>
            <h2>Ticket Details</h2>
          </div>
          <button
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          {loading && (
            <div className="modal-skeleton">
              <div
                className="skeleton-line title-line"
                style={{ width: "80%", height: "24px" }}
              ></div>
              <div className="skeleton-tags" style={{ margin: "1rem 0" }}>
                <div className="skeleton-tag" style={{ width: "80px" }}></div>
                <div className="skeleton-tag" style={{ width: "80px" }}></div>
                <div className="skeleton-tag" style={{ width: "80px" }}></div>
              </div>
              <div
                className="skeleton-line desc-line"
                style={{ height: "18px" }}
              ></div>
              <div
                className="skeleton-line desc-line"
                style={{ height: "18px" }}
              ></div>
              <div
                className="skeleton-line desc-line short"
                style={{ height: "18px" }}
              ></div>
            </div>
          )}

          {error && (
            <div className="error-display-card" style={{ margin: "1rem 0" }}>
              <div className="error-icon-wrapper">⚠️</div>
              <div className="error-content">
                <h4 className="error-title">Error Loading Ticket</h4>
                <p className="error-message">{error}</p>
              </div>
              <button className="btn-retry" onClick={fetchTicketDetail}>
                🔄 Retry
              </button>
            </div>
          )}

          {!loading && !error && ticket && (
            <>
              {/* Ticket Main Heading & Meta Badges */}
              <div className="detail-hero">
                <h3 className="detail-title">{ticket.title}</h3>

                <div className="detail-tags-row">
                  <span className={`badge badge-${ticket.status}`}>
                    {ticket.status === "in_progress"
                      ? "In Progress"
                      : ticket.status}
                  </span>

                  <span
                    style={{
                      fontSize: "0.75rem",
                      padding: "0.2rem 0.6rem",
                      borderRadius: "6px",
                      background: "rgba(255, 255, 255, 0.06)",
                      color: "#cbd5e1",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      fontWeight: "500",
                    }}
                  >
                    📂 {formatCategory(ticket.category)}
                  </span>

                  <span
                    style={{
                      fontSize: "0.75rem",
                      padding: "0.2rem 0.6rem",
                      borderRadius: "6px",
                      fontWeight: "600",
                      textTransform: "uppercase",
                      ...getPriorityStyle(ticket.priority),
                    }}
                  >
                    ⚡ {ticket.priority || "medium"}
                  </span>
                </div>
              </div>

              {/* Description Section */}
              <div className="detail-section">
                <h4 className="detail-section-title">Detailed Description</h4>
                <div className="detail-desc-box">{ticket.description}</div>
              </div>

              {/* Status Update Control */}
              <div className="detail-section status-change-section">
                <h4 className="detail-section-title">Update Status</h4>
                <div className="status-button-group">
                  <button
                    className={`status-option-btn open ${ticket.status === "open" ? "active" : ""}`}
                    disabled={updating || ticket.status === "open"}
                    onClick={() => handleStatusChange("open")}
                  >
                    🔵 Open
                  </button>
                  <button
                    className={`status-option-btn in_progress ${ticket.status === "in_progress" ? "active" : ""}`}
                    disabled={updating || ticket.status === "in_progress"}
                    onClick={() => handleStatusChange("in_progress")}
                  >
                    🟡 In Progress
                  </button>
                  <button
                    className={`status-option-btn resolved ${ticket.status === "resolved" ? "active" : ""}`}
                    disabled={updating || ticket.status === "resolved"}
                    onClick={() => handleStatusChange("resolved")}
                  >
                    🟢 Resolved
                  </button>
                </div>
              </div>

              {/* Timestamps */}
              <div className="detail-timestamps">
                <div>
                  <span className="timestamp-label">Created:</span>{" "}
                  {formatDate(ticket.createdAt)}
                </div>
                <div>
                  <span className="timestamp-label">Last Updated:</span>{" "}
                  {formatDate(ticket.updatedAt)}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default TicketDetailModal;
