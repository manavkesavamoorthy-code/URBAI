
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";

// ============================================================
// URBAI CITIZEN PORTAL
// Urban Intelligence, Powered by AI
// ============================================================

type Status =
  | "Pending"
  | "Under Review"
  | "In Progress"
  | "Resolved"
  | "Rejected";

type Priority = "Low" | "Medium" | "High" | "Critical";

type Complaint = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  status: Status;
  priority: Priority;
  date: string;
  department: string;
  updates: string[];
};

const STORAGE_KEY = "urbai_petitions";

const categories = [
  "Roads and Infrastructure",
  "Water Department",
  "Electricity",
  "Sanitation",
  "Public Health",
  "Public Safety",
  "Drainage",
  "Other",
];

const initialComplaints: Complaint[] = [
  {
    id: "URB-2026-001",
    title: "Water leakage near residential street",
    description:
      "Water has been leaking from a pipeline near our residential street.",
    category: "Water Department",
    location: "Anna Nagar, Chennai",
    status: "In Progress",
    priority: "High",
    date: "2026-12-17",
    department: "Water Department",
    updates: [
      "Complaint submitted successfully.",
      "Complaint reviewed by the clerk.",
      "Assigned to Water Department.",
      "Department has started working on the issue.",
    ],
  },
  {
    id: "URB-2026-002",
    title: "Garbage not collected",
    description:
      "Garbage has accumulated near the public park for several days.",
    category: "Sanitation",
    location: "Velachery, Chennai",
    status: "Resolved",
    priority: "Medium",
    date: "2026-12-15",
    department: "Sanitation Department",
    updates: [
      "Complaint submitted.",
      "Assigned to Sanitation Department.",
      "Garbage collection completed.",
      "Complaint marked as resolved.",
    ],
  },
  {
    id: "URB-2026-003",
    title: "Damaged streetlight",
    description:
      "The streetlight near our apartment is not functioning.",
    category: "Electricity",
    location: "Thoraipakkam, Chennai",
    status: "Pending",
    priority: "Low",
    date: "2026-12-12",
    department: "Electricity Department",
    updates: ["Complaint submitted successfully."],
  },
];

const departments: Record<string, string> = {
  "Roads and Infrastructure": "Roads Department",
  "Water Department": "Water Department",
  Electricity: "Electricity Department",
  Sanitation: "Sanitation Department",
  "Public Health": "Public Health Department",
  "Public Safety": "Public Safety Department",
  Drainage: "Drainage Department",
  Other: "General Administration",
};

// ============================================================
// SMALL UI COMPONENTS
// ============================================================

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    Pending: "bg-amber-400/10 text-amber-400 border-amber-400/20",
    "Under Review": "bg-purple-400/10 text-purple-400 border-purple-400/20",
    "In Progress": "bg-emerald-50 text-[#168653] border-emerald-200",
    Resolved: "bg-emerald-50 text-[#168653] border-emerald-200",
    Rejected: "bg-rose-400/10 text-rose-400 border-rose-400/20",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = {
    Low: "bg-emerald-50 text-[#168653]",
    Medium: "bg-amber-400/10 text-amber-400",
    High: "bg-orange-400/10 text-orange-400",
    Critical: "bg-rose-400/10 text-rose-400",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${styles[priority]}`}
    >
      {priority} Priority
    </span>
  );
}

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-7">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#168653]">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-bold text-[#183B35] md:text-3xl">
        {title}
      </h2>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </div>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function CitizenDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Roads and Infrastructure",
    location: "",
    priority: "Medium" as Priority,
  });

  // ----------------------------------------------------------
  // LOAD DEMO DATA AND LOCAL STORAGE
  // ----------------------------------------------------------

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setComplaints(parsed);
          return;
        }
      }

      setComplaints(initialComplaints);
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(initialComplaints)
      );
    } catch {
      setComplaints(initialComplaints);
    }
  }, []);

  useEffect(() => {
    if (complaints.length > 0) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(complaints)
      );
    }
  }, [complaints]);

  // ----------------------------------------------------------
  // DASHBOARD STATISTICS
  // ----------------------------------------------------------

  const total = complaints.length;

  const pending = complaints.filter(
    (c) => c.status === "Pending" ||
      c.status === "Under Review"
  ).length;

  const progress = complaints.filter(
    (c) => c.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (c) => c.status === "Resolved"
  ).length;

  const resolutionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  // ----------------------------------------------------------
  // FILTER AND SEARCH
  // ----------------------------------------------------------

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesSearch =
        complaint.title.toLowerCase().includes(search.toLowerCase()) ||
        complaint.id.toLowerCase().includes(search.toLowerCase()) ||
        complaint.location.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || complaint.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [complaints, search, filter]);

  // ----------------------------------------------------------
  // CREATE COMPLAINT
  // ----------------------------------------------------------

  function submitComplaint(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.location.trim()
    ) {
      setNotice("Please complete all required fields.");
      return;
    }

    const newComplaint: Complaint = {
      id: `URB-${new Date().getFullYear()}-${String(
        Date.now()
      ).slice(-5)}`,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      location: form.location.trim(),
      status: "Pending",
      priority: form.priority,
      date: new Date().toISOString().slice(0, 10),
      department: departments[form.category],
      updates: [
        "Complaint submitted successfully.",
        "Waiting for clerk review.",
      ],
    };

    setComplaints((previous) => [
      newComplaint,
      ...previous,
    ]);

    setForm({
      title: "",
      description: "",
      category: "Roads and Infrastructure",
      location: "",
      priority: "Medium",
    });

    setShowForm(false);
    setActiveTab("My Complaints");
    setSelected(newComplaint);
    setNotice(
      `Complaint submitted! Reference ID: ${newComplaint.id}`
    );

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ----------------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------------

  const navigation = [
    { name: "Overview", icon: "▦" },
    { name: "My Complaints", icon: "▤" },
    { name: "Submit Complaint", icon: "+" },
    { name: "Notifications", icon: "♧" },
    { name: "My Profile", icon: "◎" },
  ];

  function navigate(tab: string) {
    setActiveTab(tab);
    setShowForm(tab === "Submit Complaint");
    setShowNotifications(tab === "Notifications");
    setSelected(null);
  }

  // ----------------------------------------------------------
  // DELETE DEMO COMPLAINT
  // ----------------------------------------------------------

  function deleteComplaint(id: string) {
    const confirmed = window.confirm(
      "Remove this demo complaint from your browser?"
    );

    if (!confirmed) return;

    setComplaints((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setSelected(null);
    setNotice("Demo complaint removed.");
  }

  // ----------------------------------------------------------
  // EXPORT COMPLAINTS (DEMO)
  // ----------------------------------------------------------

  function exportComplaints() {
    const headers = ["ID", "Title", "Description", "Category", "Location", "Status", "Priority", "Date", "Department"];
    const rows = complaints.map((item) => [
      item.id, item.title, item.description, item.category, item.location,
      item.status, item.priority, item.date, item.department,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "urbai-my-complaints.csv";
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Your complaint list has been exported as CSV.");
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#183B35]">

      {/* ================================================== */}
      {/* TOP NAVIGATION */}
      {/* ================================================== */}

      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 md:px-8">

          <Link href="/" className="text-3xl font-black tracking-tight">
            URB<span className="text-[#168653]">AI</span>
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            <div className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-[#168653]">
              ● Citizen Portal
            </div>

            <button
              onClick={() => navigate("Notifications")}
              className="relative rounded-xl border border-emerald-200 p-3 hover:border-emerald-400"
              aria-label="Notifications"
            >
              ♧
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#168653]" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#168653]">
              C
            </div>
          </div>

          <Link
            href="/login"
            className="rounded-xl border border-emerald-200 px-4 py-2 text-sm font-semibold hover:border-emerald-400 hover:text-[#168653]"
          >
            Sign out
          </Link>

        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-5 py-8 md:px-8">

        {/* ================================================== */}
        {/* WELCOME SECTION */}
        {/* ================================================== */}

        <section className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-center">

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#168653]">
              CITIZEN SERVICES
            </p>

            <h1 className="text-3xl font-black md:text-4xl">
              Citizen Dashboard
            </h1>

            <p className="mt-3 text-slate-500">
              Welcome back! Together, let's make our city better.
            </p>
          </div>

          <button
            onClick={() => navigate("Submit Complaint")}
            className="rounded-xl bg-[#168653] px-6 py-4 font-bold text-white shadow-lg shadow-cyan-500/10 transition hover:-translate-y-1 hover:bg-[#116B42]"
          >
            + Submit a Complaint
          </button>

        </section>

        {/* ================================================== */}
        {/* SUCCESS / ALERT MESSAGE */}
        {/* ================================================== */}

        {notice && (
          <div className="mb-7 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#168653]">
            <span>✓ {notice}</span>
            <button
              onClick={() => setNotice("")}
              className="ml-4 text-xl"
            >
              ×
            </button>
          </div>
        )}

        {/* ================================================== */}
        {/* QUICK STATISTICS */}
        {/* ================================================== */}

        <section className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            {
              title: "Total Complaints",
              value: total,
              icon: "▤",
              color: "cyan",
              description: "All your submissions",
            },
            {
              title: "Awaiting Action",
              value: pending,
              icon: "◷",
              color: "amber",
              description: "Pending or under review",
            },
            {
              title: "In Progress",
              value: progress,
              icon: "↻",
              color: "blue",
              description: "Being handled",
            },
            {
              title: "Resolved",
              value: resolved,
              icon: "✓",
              color: "emerald",
              description: "Successfully completed",
            },
          ].map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-emerald-100 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-300"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {stat.title}
                </p>
                <span className="text-2xl text-[#168653]">
                  {stat.icon}
                </span>
              </div>

              <p className="mt-5 text-4xl font-black">
                {stat.value}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {stat.description}
              </p>
            </div>
          ))}

        </section>

        {/* ================================================== */}
        {/* RESOLUTION RATE */}
        {/* ================================================== */}

        <section className="mb-10 grid gap-5 lg:grid-cols-3">

          <div className="rounded-2xl border border-emerald-100 bg-white p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Your resolution rate
                </p>
                <h2 className="mt-2 text-3xl font-black">
                  {resolutionRate}%
                </h2>
              </div>

              <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-emerald-400 text-xl font-bold text-[#168653]">
                ✓
              </div>
            </div>

            <div className="mt-6 h-3 overflow-hidden rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#168653] to-[#168653] transition-all"
                style={{ width: `${resolutionRate}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Percentage of your complaints marked as resolved.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#E8F5ED] to-white p-6">
            <p className="text-sm font-semibold text-[#168653]">
              COMMUNITY IMPACT
            </p>

            <h3 className="mt-4 text-2xl font-bold">
              Your voice matters.
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Every petition helps officials understand civic
              issues and improve public services.
            </p>

            <button
              onClick={() => navigate("Submit Complaint")}
              className="mt-5 text-sm font-bold text-[#168653] hover:text-[#183B35]"
            >
              Report an issue →
            </button>
          </div>

        </section>

        {/* ================================================== */}
        {/* MAIN NAVIGATION TABS */}
        {/* ================================================== */}

        <section className="mb-8 flex flex-wrap gap-2">
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => navigate(item.name)}
              className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
                activeTab === item.name
                  ? "bg-[#168653] text-white"
                  : "border border-emerald-100 bg-white text-slate-500 hover:border-emerald-400"
              }`}
            >
              <span className="mr-2">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </section>

        {/* ================================================== */}
        {/* OVERVIEW */}
        {/* ================================================== */}

        {activeTab === "Overview" && (
          <div className="grid gap-7 xl:grid-cols-3">

            <section className="rounded-2xl border border-emerald-100 bg-white p-6 xl:col-span-2">

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    Recent Complaints
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    A quick look at your latest submissions.
                  </p>
                </div>

                <button
                  onClick={() => navigate("My Complaints")}
                  className="text-sm font-semibold text-[#168653]"
                >
                  View all →
                </button>
              </div>

              <div className="space-y-4">
                {complaints.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelected(item);
                      setActiveTab("My Complaints");
                    }}
                    className="w-full rounded-xl border border-emerald-100 bg-[#F0F7F3] p-5 text-left transition hover:border-emerald-300"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#168653]">
                          {item.id}
                        </p>
                        <h3 className="mt-2 font-bold">
                          {item.title}
                        </h3>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span>⌖ {item.location}</span>
                      <span>▤ {item.category}</span>
                      <span>{item.date}</span>
                    </div>
                  </button>
                ))}

                {complaints.length === 0 && (
                  <p className="py-10 text-center text-slate-500">
                    You haven't submitted any complaints yet.
                  </p>
                )}
              </div>

            </section>

            <section className="rounded-2xl border border-emerald-100 bg-white p-6">

              <h2 className="text-xl font-bold">
                Quick Actions
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Access frequently used services.
              </p>

              <div className="mt-6 space-y-3">

                {[
                  ["＋", "Report a civic issue", "Submit Complaint"],
                  ["▤", "View my complaints", "My Complaints"],
                  ["♧", "Check notifications", "Notifications"],
                  ["◎", "Manage my profile", "My Profile"],
                ].map(([icon, title, target]) => (
                  <button
                    key={target}
                    onClick={() => navigate(target)}
                    className="flex w-full items-center gap-4 rounded-xl border border-emerald-100 bg-[#F0F7F3] p-4 text-left hover:border-emerald-300"
                  >
                    <span className="text-2xl text-[#168653]">
                      {icon}
                    </span>
                    <span className="font-semibold">{title}</span>
                    <span className="ml-auto text-slate-500">→</span>
                  </button>
                ))}

              </div>

            </section>

          </div>
        )}

        {/* ================================================== */}
        {/* SUBMIT COMPLAINT */}
        {/* ================================================== */}

        {activeTab === "Submit Complaint" && (
          <section className="mx-auto max-w-4xl rounded-2xl border border-emerald-100 bg-white p-6 md:p-9">

            <SectionTitle
              eyebrow="CITIZEN SERVICES"
              title="Submit a New Complaint"
              description="Tell us about the issue. Your complaint will be stored for this demo and can be reviewed by officials."
            />

            <form onSubmit={submitComplaint} className="space-y-6">

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Complaint Title *
                </label>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  maxLength={100}
                  required
                  placeholder="Example: Damaged road near my house"
                  className="w-full rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-4 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Detailed Description *
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  required
                  rows={5}
                  maxLength={1500}
                  placeholder="Describe the issue, how long it has existed, and how it affects residents..."
                  className="w-full resize-y rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-4 outline-none focus:border-emerald-500"
                />
                <p className="mt-1 text-right text-xs text-slate-500">
                  {form.description.length}/1500
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Department / Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-4 outline-none focus:border-emerald-500"
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Location *
                  </label>
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        location: e.target.value,
                      })
                    }
                    required
                    placeholder="Area, street, city"
                    className="w-full rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-4 outline-none focus:border-emerald-500"
                  />
                </div>

              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Suggested Priority
                </label>
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      priority: e.target.value as Priority,
                    })
                  }
                  className="w-full rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-4 outline-none focus:border-emerald-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
                <p className="mt-2 text-xs text-slate-500">
                  This is your suggested priority, not an official
                  urgency assessment. Officials can review it.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-[#F0F7F3] p-4 text-sm leading-6 text-slate-500">
                <strong className="text-[#168653]">
                  What happens next?
                </strong>
                <p className="mt-2">
                  Your complaint is submitted, receives a reference
                  ID, and can be reviewed by a clerk before it is
                  routed to the appropriate department.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#168653] px-6 py-4 font-bold text-white hover:bg-[#116B42]"
                >
                  Submit Complaint →
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      title: "",
                      description: "",
                      category: "Roads and Infrastructure",
                      location: "",
                      priority: "Medium",
                    });
                  }}
                  className="rounded-xl border border-emerald-200 px-6 py-4 font-semibold hover:border-emerald-300"
                >
                  Clear Form
                </button>
              </div>

            </form>
          </section>
        )}

        {/* ================================================== */}
        {/* MY COMPLAINTS */}
        {/* ================================================== */}

        {activeTab === "My Complaints" && (
          <section className="rounded-2xl border border-emerald-100 bg-white p-6 md:p-8">

            <SectionTitle
              eyebrow="TRACKING CENTRE"
              title="My Complaints"
              description="Search, filter and track the progress of your civic complaints."
            />
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">{filteredComplaints.length} complaint(s) shown</p>
              <button
                type="button"
                onClick={exportComplaints}
                disabled={complaints.length === 0}
                className="rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-2 text-sm font-semibold text-[#168653] transition hover:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ↓ Export CSV
              </button>
            </div>

            <div className="mb-6 grid gap-4 md:grid-cols-2">

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, ID or location..."
                className="rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-3 outline-none focus:border-emerald-500"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option>All</option>
                <option>Pending</option>
                <option>Under Review</option>
                <option>In Progress</option>
                <option>Resolved</option>
                <option>Rejected</option>
              </select>

            </div>

            <div className="grid gap-5 lg:grid-cols-2">

              <div className="space-y-4">

                {filteredComplaints.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelected(item)}
                    className={`w-full rounded-xl border p-5 text-left transition ${
                      selected?.id === item.id
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-emerald-100 bg-[#F0F7F3] hover:border-emerald-300"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#168653]">
                        {item.id}
                      </span>
                      <PriorityBadge priority={item.priority} />
                    </div>

                    <h3 className="mt-4 font-bold">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {item.location}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-xs text-slate-500">
                        {item.date}
                      </span>
                    </div>
                  </button>
                ))}

                {filteredComplaints.length === 0 && (
                  <div className="rounded-xl border border-dashed border-emerald-200 p-8 text-center text-slate-500">
                    No complaints match your search.
                  </div>
                )}

              </div>

              {/* SELECTED COMPLAINT DETAILS */}

              <div className="rounded-xl border border-emerald-100 bg-[#F0F7F3] p-6">

                {selected ? (
                  <>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#168653]">
                      COMPLAINT DETAILS
                    </p>

                    <h3 className="mt-4 text-xl font-bold">
                      {selected.title}
                    </h3>

                    <p className="mt-2 text-sm text-[#168653]">
                      {selected.id}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <StatusBadge status={selected.status} />
                      <PriorityBadge priority={selected.priority} />
                    </div>

                    <div className="mt-6 space-y-4 text-sm">
                      <div>
                        <p className="text-slate-500">Description</p>
                        <p className="mt-1 leading-6 text-slate-700">
                          {selected.description}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Location</p>
                        <p className="mt-1">{selected.location}</p>
                      </div>

                      <div>
                        <p className="text-slate-500">Department</p>
                        <p className="mt-1">{selected.department}</p>
                      </div>

                      <div>
                        <p className="text-slate-500">Submitted</p>
                        <p className="mt-1">{selected.date}</p>
                      </div>
                    </div>

                    <div className="mt-8 border-t border-emerald-200 pt-6">
                      <h4 className="font-bold">Complaint Timeline</h4>

                      <div className="mt-5 space-y-5">
                        {selected.updates.map((update, index) => (
                          <div key={index} className="flex gap-3">
                            <div className="flex flex-col items-center">
                              <span className="h-3 w-3 rounded-full bg-[#168653]" />
                              {index !== selected.updates.length - 1 && (
                                <span className="mt-1 h-8 w-px bg-slate-700" />
                              )}
                            </div>

                            <p className="text-sm text-slate-500">
                              {update}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => deleteComplaint(selected.id)}
                      className="mt-8 rounded-lg border border-rose-400/20 px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-400/10"
                    >
                      Remove demo complaint
                    </button>
                  </>
                ) : (
                  <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                    <span className="text-5xl text-[#168653]">▤</span>
                    <h3 className="mt-5 text-lg font-bold">
                      Select a Complaint
                    </h3>
                    <p className="mt-2 max-w-xs text-sm text-slate-500">
                      Select any complaint from the list to view
                      its details and timeline.
                    </p>
                  </div>
                )}

              </div>

            </div>
          </section>
        )}

        {/* ================================================== */}
        {/* NOTIFICATIONS */}
        {/* ================================================== */}

        {activeTab === "Notifications" && (
          <section className="rounded-2xl border border-emerald-100 bg-white p-6 md:p-8">

            <SectionTitle
              eyebrow="UPDATES CENTRE"
              title="Notifications"
              description="Important information about your civic complaints."
            />

            <div className="space-y-4">

              {complaints.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 rounded-xl border border-emerald-100 bg-[#F0F7F3] p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl text-[#168653]">
                    ♧
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold">
                      {item.status === "Resolved"
                        ? "Complaint resolved"
                        : "Complaint status update"}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {item.id}: {item.title}
                    </p>

                    <div className="mt-3">
                      <StatusBadge status={item.status} />
                    </div>
                  </div>
                </div>
              ))}

              {complaints.length === 0 && (
                <p className="text-slate-500">
                  You have no notifications yet.
                </p>
              )}

            </div>
          </section>
        )}

        {/* ================================================== */}
        {/* PROFILE */}
        {/* ================================================== */}

        {activeTab === "My Profile" && (
          <section className="mx-auto max-w-3xl rounded-2xl border border-emerald-100 bg-white p-7">

            <SectionTitle
              eyebrow="ACCOUNT SETTINGS"
              title="My Profile"
              description="Your citizen account information."
            />

            <div className="mb-8 flex items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-3xl font-black text-[#168653]">
                C
              </div>

              <div>
                <h3 className="text-xl font-bold">
                  Demo Citizen
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Citizen account
                </p>
              </div>
            </div>

            <div className="space-y-5">

              {[
                ["Full Name", "Demo Citizen"],
                ["Email Address", "citizen@urbai.demo"],
                ["Account Type", "Citizen"],
                ["City", "Chennai"],
                ["Total Complaints", String(total)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-emerald-100 bg-[#F0F7F3] p-4"
                >
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-2 font-semibold">{value}</p>
                </div>
              ))}

            </div>

            <p className="mt-6 text-xs leading-5 text-slate-500">
              These are demonstration profile details. Real
              authentication and profile management will be
              connected through the backend later.
            </p>

          </section>
        )}

        {/* ================================================== */}
        {/* FOOTER */}
        {/* ================================================== */}

        <footer className="mt-14 border-t border-emerald-100 py-8 text-center">

          <h2 className="text-2xl font-black">
            URB<span className="text-[#168653]">AI</span>
          </h2>

          <p className="mt-3 text-sm text-slate-500">
            Making cities smarter, one petition at a time.
          </p>

          <p className="mt-5 text-xs text-slate-500">
            © 2026 URBAI · Citizen Services Portal
          </p>

        </footer>

      </div>
    </main>
  );
}
