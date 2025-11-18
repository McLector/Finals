// src/pages/ContactsPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import LeftProfile from "../components/LeftProfile.jsx";
import ContactsToolbar from "../components/ContactsToolbar.jsx";
import ContactFormModal from "../components/ContactFormModal.jsx";
import ContactDetailPanel from "../components/ContactDetailPanel.jsx";
import ContactRow from "../components/ContactRow.jsx";

import {
  getContacts,
  createContact,
  updateContact,
  deleteContact,
  toggleStar,
} from "../services/contacts.repo";

import { exportContactsCsv, importContactsCsvFile } from "../lib/csvIO";

const PAGE_SIZE = 7;

/* ---------- helpers ---------- */

// kept for compatibility; "last" is no longer exposed in the UI
function getLastName(name = "") {
  const trimmed = String(name).trim();
  if (!trimmed) return "";
  const parts = trimmed.split(/\s+/);
  return parts[parts.length - 1];
}

/**
 * Sort contacts by mode + direction
 * sortMode: "first" | "last" | "recent"
 * sortDirection: "asc" | "desc"
 */
function sortByMode(contacts, sortMode, sortDirection = "asc") {
  const items = [...contacts];

  if (sortMode === "recent") {
    // base sort by createdAt (oldest → newest)
    items.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  } else if (sortMode === "last") {
    items.sort((a, b) =>
      getLastName(a.name).localeCompare(getLastName(b.name))
    );
  } else {
    // first name / full name
    items.sort((a, b) =>
      (a.name || "").trim().localeCompare((b.name || "").trim())
    );
  }

  if (sortDirection === "desc") {
    items.reverse();
  }

  return items;
}

/**
 * Group contacts for display.
 * - For "first" (and "last" if ever used): group by first letter (A–Z or Z–A).
 * - For "recent": DO NOT change order; just one group labelled "Recent".
 */
function groupByLetter(contacts, sortMode, sortDirection = "asc") {
  if (sortMode === "recent") {
    return [
      {
        letter: "Recent",
        items: contacts, // preserve createdAt order from sortByMode
      },
    ];
  }

  const map = new Map();

  for (const c of contacts) {
    const letter =
      (c.name || "?")
        .trim()
        .charAt(0)
        .toUpperCase() || "#";
    if (!map.has(letter)) map.set(letter, []);
    map.get(letter).push(c);
  }

  let entries = Array.from(map.entries());

  entries.sort(([a], [b]) =>
    sortDirection === "desc" ? b.localeCompare(a) : a.localeCompare(b)
  );

  return entries.map(([letter, items]) => ({ letter, items }));
}

// normalize phone for duplicate detection
function normalizePhone(phone = "") {
  return String(phone).replace(/\D/g, "");
}

// merge data (incoming overwrites when present)
function mergeContactData(existing, incoming) {
  return {
    ...existing,
    id: existing.id,
    createdAt: existing.createdAt ?? incoming.createdAt,
    name: incoming.name?.trim() || existing.name,
    email: incoming.email?.trim() || existing.email,
    phone: incoming.phone?.trim() || existing.phone,
    department: incoming.department?.trim() || existing.department,
    notes:
      typeof incoming.notes === "string" && incoming.notes.trim() !== ""
        ? incoming.notes
        : existing.notes,
    starred: incoming.starred ?? existing.starred,
  };
}

/* ---------- page component ---------- */

export default function ContactsPage() {
  const navigate = useNavigate();

  const [contacts, setContacts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [q, setQ] = useState("");
  const [sortMode, setSortMode] = useState("first"); // first | last | recent
  const [sortDirection, setSortDirection] = useState("asc"); // asc | desc
  const [filterMode, setFilterMode] = useState("all"); // all | starred

  const [currentPage, setCurrentPage] = useState(1);

  const [modalState, setModalState] = useState({
    show: false,
    mode: "add", // add | edit
    initial: null,
  });

  /* ---- INITIAL LOAD ---- */
  useEffect(() => {
    async function load() {
      const data = await getContacts();
      setContacts(data);
      setSelectedId(data[0]?.id ?? null);
    }
    load();
  }, []);

  /* ---- FILTER & SORT ---- */
  const filtered = useMemo(() => {
    let items = [...contacts];

    if (filterMode === "starred") {
      items = items.filter((c) => c.starred);
    }

    const query = q.trim().toLowerCase();
    if (query) {
      items = items.filter((c) => {
        const haystack = [c.name, c.email, c.phone, c.department]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    return sortByMode(items, sortMode, sortDirection);
  }, [contacts, q, sortMode, sortDirection, filterMode]);

  /* ---- PAGINATION ---- */
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  useEffect(() => {
    setCurrentPage(1);
  }, [q, sortMode, sortDirection, filterMode]);

  const paged = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const grouped = useMemo(
    () => groupByLetter(paged, sortMode, sortDirection),
    [paged, sortMode, sortDirection]
  );

  const activeContact =
    contacts.find((c) => c.id === selectedId) || filtered[0] || null;

  /* ---- RECENTLY ADDED (respects sortDirection) ---- */
  const recentContacts = useMemo(
    () => sortByMode(contacts, "recent", sortDirection).slice(0, 3),
    [contacts, sortDirection]
  );

  /* ---- MODAL HELPERS ---- */
  function openAddModal() {
    setModalState({ show: true, mode: "add", initial: null });
  }

  function openEditModal(contact) {
    setModalState({ show: true, mode: "edit", initial: contact });
  }

  /* ---- SAVE (ADD / EDIT) WITH MERGE PROMPT ---- */
  async function handleSave(formValues) {
    const incomingPhoneNorm = normalizePhone(formValues.phone);

    // ===== EDIT =====
    if (modalState.mode === "edit" && modalState.initial) {
      const id = modalState.initial.id;

      let duplicate = null;
      if (incomingPhoneNorm) {
        duplicate = contacts.find(
          (c) =>
            c.id !== id &&
            c.phone &&
            normalizePhone(c.phone) === incomingPhoneNorm
        );
      }

      if (duplicate) {
        const message =
          `Found an incoming number that already exists in your contacts:\n\n` +
          `${duplicate.name || "(Unnamed)"} -> ${
            formValues.name || "(Unnamed)"
          }\n` +
          `(${formValues.phone})\n\n` +
          `Would you like to merge these contacts?`;

        if (window.confirm(message)) {
          const mergedData = mergeContactData(duplicate, {
            ...modalState.initial,
            ...formValues,
          });

          const updated = await updateContact(duplicate.id, mergedData);
          if (updated) {
            setContacts((prev) =>
              prev
                .map((c) => (c.id === duplicate.id ? updated : c))
                .filter((c) => c.id !== id)
            );
            setSelectedId(duplicate.id);
          }

          setModalState({ show: false, mode: "add", initial: null });
          return;
        }
      }

      const updated = await updateContact(id, formValues);
      if (updated) {
        setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)));
        setSelectedId(id);
      }

      setModalState({ show: false, mode: "add", initial: null });
      return;
    }

    // ===== ADD =====
    let duplicate = null;
    if (incomingPhoneNorm) {
      duplicate = contacts.find(
        (c) => c.phone && normalizePhone(c.phone) === incomingPhoneNorm
      );
    }

    if (duplicate) {
      const message =
        `Found an incoming number that already exists in your contacts:\n\n` +
        `${duplicate.name || "(Unnamed)"} -> ${
          formValues.name || "(Unnamed)"
        }\n` +
        `(${formValues.phone})\n\n` +
        `Would you like to merge these contacts?`;

      if (window.confirm(message)) {
        const mergedData = mergeContactData(duplicate, formValues);
        const updated = await updateContact(duplicate.id, mergedData);
        if (updated) {
          setContacts((prev) =>
            prev.map((c) => (c.id === duplicate.id ? updated : c))
          );
          setSelectedId(duplicate.id);
        }

        setModalState({ show: false, mode: "add", initial: null });
        return;
      }
    }

    const created = await createContact(formValues);
    setContacts((prev) => [...prev, created]);
    setSelectedId(created.id);
    setModalState({ show: false, mode: "add", initial: null });
  }

  /* ---- DELETE / STAR ---- */
  async function handleDelete(contact) {
    if (!window.confirm(`Delete contact "${contact.name}"?`)) return;
    await deleteContact(contact.id);
    setContacts((prev) => prev.filter((c) => c.id !== contact.id));
    if (selectedId === contact.id) setSelectedId(null);
  }

  async function handleToggleStar(contact) {
    const updated = await toggleStar(contact.id);
    if (updated) {
      setContacts((prev) =>
        prev.map((c) => (c.id === contact.id ? updated : c))
      );
    }
  }

  /* ---- CSV IMPORT/EXPORT WITH MERGE PROMPTS ---- */
  function handleExportCsv() {
    exportContactsCsv();
  }

  async function handleImportCsv(file) {
    if (!file) return;

    const before = [...contacts];
    const beforeIds = new Set(before.map((c) => c.id));

    await importContactsCsvFile(file);

    let all = await getContacts();
    const newlyAdded = all.filter((c) => !beforeIds.has(c.id));

    for (const importedContact of newlyAdded) {
      const phoneNorm = normalizePhone(importedContact.phone);
      if (!phoneNorm) continue;

      const existing = before.find(
        (c) => c.phone && normalizePhone(c.phone) === phoneNorm
      );
      if (!existing) continue;

      const message =
        `Found an incoming number that already exists in your contacts:\n\n` +
        `${existing.name || "(Unnamed)"} -> ${
          importedContact.name || "(Unnamed)"
        }\n` +
        `(${importedContact.phone})\n\n` +
        `Would you like to merge these contacts?`;

      if (window.confirm(message)) {
        const mergedData = mergeContactData(existing, importedContact);
        const updated = await updateContact(existing.id, mergedData);

        if (updated) {
          all = all
            .map((c) => (c.id === existing.id ? updated : c))
            .filter((c) => c.id !== importedContact.id);

          await deleteContact(importedContact.id);
        }
      }
    }

    setContacts(all);
    if (all.length > 0 && !all.find((c) => c.id === selectedId)) {
      setSelectedId(all[0].id);
    }
  }

  /* ---- LOGOUT ---- */
  function handleLogout() {
    localStorage.removeItem("peoplepad_logged_in");
    navigate("/");
  }

  /* ---------- render ---------- */

  return (
    <div className="contacts-page">
      <div className="contacts-profile">
        <LeftProfile />
      </div>

      <div className="contacts-main">
        <div className="contacts-topbar">
          <div className="topbar-title">Contact Book</div>

          <ContactsToolbar
            total={filtered.length}
            q={q}
            setQ={setQ}
            sortMode={sortMode}
            setSortMode={setSortMode}
            sortDirection={sortDirection}
            setSortDirection={setSortDirection}
            filterMode={filterMode}
            setFilterMode={setFilterMode}
            onAdd={openAddModal}
            onExportCsv={handleExportCsv}
            onImportCsv={handleImportCsv}
            onLogout={handleLogout}
          />
        </div>

        <div className="contacts-body">
          <div className="contacts-list-wrapper">
            <div className="contacts-list">
              {grouped.length === 0 ? (
                <div className="muted p-3">No contacts found.</div>
              ) : (
                grouped.map(({ letter, items }) => (
                  <React.Fragment key={letter}>
                    <div className="letter-row">— {letter} —</div>
                    {items.map((c) => (
                      <ContactRow
                        key={c.id}
                        contact={c}
                        selected={activeContact?.id === c.id}
                        onSelect={(contact) => setSelectedId(contact.id)}
                        onEdit={openEditModal}
                        onDelete={handleDelete}
                        onToggleStar={handleToggleStar}
                      />
                    ))}
                  </React.Fragment>
                ))
              )}
            </div>

            {filtered.length > 0 && (
              <div className="contacts-pagination">
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  ‹
                </button>
                <span className="page-info">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                >
                  ›
                </button>
              </div>
            )}
          </div>

          <div className="contacts-detail">
            <ContactDetailPanel
              contact={activeContact}
              recentContacts={recentContacts}
            />
          </div>
        </div>
      </div>

      <ContactFormModal
        show={modalState.show}
        mode={modalState.mode}
        initial={modalState.initial}
        onClose={() =>
          setModalState({ show: false, mode: "add", initial: null })
        }
        onSave={handleSave}
      />
    </div>
  );
}
