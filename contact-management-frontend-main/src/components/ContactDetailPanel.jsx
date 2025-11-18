// src/components/ContactDetailPanel.jsx
import React, { useState } from "react";
import placeholder from "../assets/placeholder.png";

export default function ContactDetailPanel({ contact, recentContacts }) {
  const [tab, setTab] = useState("contact"); // contact | work | about

  if (!contact) {
    return (
      <div className="detail-panel detail-empty">
        Select a contact to see details.
      </div>
    );
  }

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <div className="detail-avatar-wrap">
          <img src={placeholder} alt="" className="detail-avatar" />
        </div>
        <div>
          <div className="detail-name">{contact.name || "(no name)"}</div>
          <div className="detail-role">{contact.department || ""}</div>
        </div>
      </div>

      <div className="detail-tabs">
        <button
          className={`detail-tab ${tab === "contact" ? "active" : ""}`}
          onClick={() => setTab("contact")}
        >
          Contact
        </button>
        <button
          className={`detail-tab ${tab === "work" ? "active" : ""}`}
          onClick={() => setTab("work")}
        >
          Work
        </button>
        <button
          className={`detail-tab ${tab === "about" ? "active" : ""}`}
          onClick={() => setTab("about")}
        >
          About
        </button>
      </div>

      {tab === "contact" && (
        <div className="detail-body">
          <div className="detail-row">
            <div>
              <div className="detail-label">Phone number</div>
              <div className="detail-value">{contact.phone || "—"}</div>
            </div>
            <button className="detail-icon-chip chip-call">
              <i className="bi bi-telephone" />
            </button>
          </div>

          <div className="detail-row">
            <div>
              <div className="detail-label">Email address</div>
              <div className="detail-value">{contact.email || "—"}</div>
            </div>
            <button className="detail-icon-chip chip-mail">
              <i className="bi bi-envelope" />
            </button>
          </div>
        </div>
      )}

      {tab === "work" && (
        <div className="detail-body">
          <div>
            <div className="detail-label">Department</div>
            <div className="detail-value">{contact.department || "—"}</div>
          </div>
        </div>
      )}

      {tab === "about" && (
        <div className="detail-body">
          <div>
            <div className="detail-label">Notes</div>
            <div className="detail-value">
              {contact.notes?.trim() || "No additional information."}
            </div>
          </div>
        </div>
      )}

      <div className="detail-recent">
        <div className="detail-recent-title">Recently added</div>
        <ul className="detail-recent-list">
          {recentContacts && recentContacts.length > 0 ? (
            recentContacts.map((c) => (
              <li key={c.id} className="detail-recent-item">
                <div className="detail-recent-name">{c.name}</div>
                <div className="detail-recent-role">
                  {c.department || "—"}
                </div>
              </li>
            ))
          ) : (
            <li className="detail-recent-item">
              <div className="detail-recent-name">No recent contacts</div>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
