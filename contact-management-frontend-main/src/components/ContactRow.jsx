// src/components/ContactRow.jsx
import React, { useState } from "react";
import placeholderImg from "../assets/placeholder.png";

export default function ContactRow({
  contact,
  selected,
  onSelect,
  onEdit,
  onDelete,
  onToggleStar,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleRowClick = () => {
    onSelect(contact);
  };

  const handleStarClick = (e) => {
    e.stopPropagation();
    onToggleStar(contact);
  };

  const handleDotsClick = (e) => {
    e.stopPropagation();
    setMenuOpen((open) => !open);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    onEdit(contact);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    onDelete(contact);
  };

  const cardClasses = [
    "contact-row-card",
    selected ? "contact-row-selected" : "",
    menuOpen ? "contact-row-card--menu-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cardClasses} onClick={handleRowClick}>
      <div className="contact-row-left">
        <div className="contact-avatar">
          <img
            src={placeholderImg}
            alt={contact.name}
            className="contact-avatar-img"
          />
        </div>

        <div className="contact-main">
          <div className="contact-name-row">
            <span className="contact-name">{contact.name}</span>
            {contact.department && (
              <span className="contact-tag">{contact.department}</span>
            )}
          </div>

          <div className="contact-meta">
            {contact.phone && (
              <span>
                <i className="bi bi-telephone" /> {contact.phone}
              </span>
            )}
            {contact.email && (
              <span>
                <i className="bi bi-envelope" /> {contact.email}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="contact-actions">
        {/* star */}
        <button
          type="button"
          className={
            "star-btn" + (contact.starred ? " star-btn-active" : "")
          }
          onClick={handleStarClick}
        >
          <i className={contact.starred ? "bi bi-star-fill" : "bi bi-star"} />
        </button>

        {/* three dots */}
        <button
          type="button"
          className="dots-btn"
          onClick={handleDotsClick}
        >
          <i className="bi bi-three-dots-vertical" />
        </button>

        {menuOpen && (
          <div className="contact-menu" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="contact-menu-item"
              onClick={handleEdit}
            >
              Edit
            </button>
            <button
              type="button"
              className="contact-menu-item contact-menu-danger"
              onClick={handleDelete}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
