import { getContacts, createContact } from "../services/contacts.repo";

export async function exportContactsCsv() {
  const contacts = await getContacts();
  const headers = ["name", "email", "phone", "department", "starred"];
  const rows = contacts.map(c => [
    c.name || "",
    c.email || "",
    c.phone || "",
    c.department || "",
    c.starred ? "true" : "false",
  ]);

  const csv = [headers.join(","), ...rows.map(r => r.map(v =>
    `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "contacts.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export async function importContactsCsvFile(file) {
  const text = await file.text();
  const [headerLine, ...lines] = text.split(/\r?\n/).filter(Boolean);
  const headers = headerLine.split(",").map(h => h.replace(/"/g, "").trim().toLowerCase());

  for (const line of lines) {
    const cols = line.match(/("([^"]|"")*"|[^,]+)/g) || [];
    const values = cols.map(c => c.replace(/^"|"$/g, "").replace(/""/g, '"'));
    const data = {};
    headers.forEach((h, i) => (data[h] = values[i] || ""));

    if (data.name || data.email || data.phone) {
      await createContact({
        name: data.name,
        email: data.email,
        phone: data.phone,
        department: data.department,
        starred: String(data.starred).toLowerCase() === "true",
      });
    }
  }
}
