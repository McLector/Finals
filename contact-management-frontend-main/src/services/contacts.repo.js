// src/services/contacts.repo.js

const STORAGE_KEY = "grp9_contacts";

const SEED = [
  { id: "1", name: "Gary Powell",   phone: "0922-000-5553", email: "gary@example.com",   department: "Marketing",  starred: true, notes: "", createdAt: Date.now() },
  { id: "2", name: "John Kelly",    phone: "0912-444-1111", email: "john.k@example.com", department: "Sales",      starred: false, notes: "", createdAt: Date.now() },
  { id: "3", name: "Linda Cook",    phone: "0933-222-3333", email: "linda@example.com",  department: "Finance",    starred: false, notes: "", createdAt: Date.now() },
  { id: "4", name: "Nancy Jenkins", phone: "0955-666-7777", email: "nancy@example.com",  department: "HR",         starred: false, notes: "", createdAt: Date.now() },
  { id: "5", name: "Paul Bennett",  phone: "0967-888-9999", email: "paul@example.com",   department: "Dev",        starred: false, notes: "", createdAt: Date.now() },
];

// --- helpers (mock/localStorage) ---
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED));
      return [...SEED];
    }
    return JSON.parse(raw);
  } catch {
    return [...SEED];
  }
}

function save(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// --- public API (front-end uses only this) ---

export async function getContacts() {
  return load();
}

export async function createContact(form) {
  const all = await getContacts();
  const now = Date.now();
  const newItem = {
    id: crypto.randomUUID(),
    name: form.name?.trim() || "",
    phone: form.phone || "",
    email: form.email || "",
    department: form.department || "",
    notes: form.notes || "",
    starred: !!form.starred,
    createdAt: now, // <-- used for "Recently Added"
  };
  all.push(newItem);
  save(all);
  return newItem;
}

export async function updateContact(id, patch) {
  const list = load();
  const idx = list.findIndex(c => c.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  save(list);
  return list[idx];
}

export async function deleteContact(id) {
  const list = load();
  const next = list.filter(c => c.id !== id);
  save(next);
  return true;
}

export async function toggleStar(id) {
  const list = load();
  const idx = list.findIndex(c => c.id === id);
  if (idx === -1) return null;
  list[idx].starred = !list[idx].starred;
  save(list);
  return list[idx];
}

/*
 When backend is ready:
 - Replace load/save with fetch("/api/contacts") calls.
 - Keep the function names the same so the UI doesn't change.
*/