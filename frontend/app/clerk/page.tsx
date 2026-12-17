
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Priority = "High" | "Medium" | "Low";
type Status =
  | "Pending Review"
  | "Approved"
  | "In Progress"
  | "Resolved"
  | "Rejected"
  | "More Information Required";

type Petition = {
  id: string;
  title: string;
  description: string;
  citizen: string;
  location: string;
  department: string;
  priority: Priority;
  status: Status;
  date: string;
  category: string;
  confidence: number;
  language: string;
  evidence: string[];
  duplicate?: string;
  notes: string[];
  history: string[];
};

const initialPetitions: Petition[] = [
  {
    id: "URB-2026-101",
    title: "Major water leakage near residential street",
    description:
      "A large water pipeline has been leaking continuously for two days. Water is flooding the road and affecting nearby houses.",
    citizen: "Citizen #1042",
    location: "Anna Nagar, Chennai",
    department: "Water Department",
    priority: "High",
    status: "Pending Review",
    date: "17 Dec 2026",
    category: "Water Supply",
    confidence: 96,
    language: "English",
    evidence: ["pipeline", "leaking continuously", "flooding the road"],
    duplicate: "URB-2026-098",
    notes: [],
    history: ["Petition submitted", "AI analysis completed"],
  },
  {
    id: "URB-2026-102",
    title: "Damaged road causing traffic problems",
    description:
      "Several potholes have appeared on the main road. Vehicles are swerving to avoid them, causing traffic congestion.",
    citizen: "Citizen #1088",
    location: "Adyar, Chennai",
    department: "Roads and Infrastructure",
    priority: "Medium",
    status: "Pending Review",
    date: "17 Dec 2026",
    category: "Road Maintenance",
    confidence: 92,
    language: "English",
    evidence: ["potholes", "main road", "traffic congestion"],
    notes: [],
    history: ["Petition submitted", "AI analysis completed"],
  },
  {
    id: "URB-2026-103",
    title: "Garbage accumulation in public area",
    description:
      "Garbage has not been collected for several days. Waste is accumulating near the public park and producing a bad smell.",
    citizen: "Citizen #1091",
    location: "Velachery, Chennai",
    department: "Sanitation Department",
    priority: "Medium",
    status: "Pending Review",
    date: "16 Dec 2026",
    category: "Waste Management",
    confidence: 94,
    language: "English",
    evidence: ["garbage", "not been collected", "bad smell"],
    notes: [],
    history: ["Petition submitted", "AI analysis completed"],
  },
  {
    id: "URB-2026-104",
    title: "Streetlight not functioning",
    description:
      "The streetlight near the residential lane has stopped working. The road becomes very dark at night.",
    citizen: "Citizen #1102",
    location: "Thoraipakkam, Chennai",
    department: "Electricity Department",
    priority: "Low",
    status: "Pending Review",
    date: "15 Dec 2026",
    category: "Street Lighting",
    confidence: 89,
    language: "English",
    evidence: ["streetlight", "stopped working", "dark at night"],
    notes: [],
    history: ["Petition submitted", "AI analysis completed"],
  },
  {
    id: "URB-2026-105",
    title: "Blocked drainage during rainfall",
    description:
      "The drainage system is blocked and rainwater is collecting outside nearby houses.",
    citizen: "Citizen #1110",
    location: "Tambaram, Chennai",
    department: "Sanitation Department",
    priority: "High",
    status: "Approved",
    date: "14 Dec 2026",
    category: "Drainage",
    confidence: 91,
    language: "English",
    evidence: ["blocked drainage", "rainwater", "outside nearby houses"],
    notes: ["Assigned to drainage response team."],
    history: ["Petition submitted", "Approved by clerk"],
  },
  {
    id: "URB-2026-106",
    title: "Frequent power interruptions",
    description:
      "Our area has been experiencing frequent power cuts during the evening hours.",
    citizen: "Citizen #1120",
    location: "Perungudi, Chennai",
    department: "Electricity Department",
    priority: "Medium",
    status: "In Progress",
    date: "13 Dec 2026",
    category: "Electricity",
    confidence: 90,
    language: "English",
    evidence: ["power cuts", "frequent", "evening hours"],
    notes: [],
    history: ["Petition submitted", "Approved by clerk", "Department started work"],
  },
];

const departments = [
  "Water Department",
  "Roads and Infrastructure",
  "Electricity Department",
  "Sanitation Department",
  "Public Health Department",
  "Police Department",
];

const priorityStyles: Record<Priority, string> = {
  High: "bg-rose-50 text-rose-700 border-rose-200",
  Medium: "bg-amber-50 text-amber-800 border-amber-200",
  Low: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

const statusStyles: Record<Status, string> = {
  "Pending Review": "bg-amber-50 text-amber-800",
  Approved: "bg-emerald-50 text-emerald-800",
  "In Progress": "bg-[#168653]/15 text-[#168653]",
  Resolved: "bg-green-50 text-green-800",
  Rejected: "bg-rose-50 text-rose-700",
  "More Information Required": "bg-purple-50 text-purple-700",
};

export default function ClerkDashboard() {
  const [petitions, setPetitions] = useState(initialPetitions);
  const [storageReady, setStorageReady] = useState(false);
  const [showQueueTools, setShowQueueTools] = useState(false);
  const [selectedId, setSelectedId] = useState("URB-2026-101");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("Water Department");
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [sortBy, setSortBy] = useState("Newest");
  const [showNotifications, setShowNotifications] = useState(false);

  // Load and save the clerk demo workspace in this browser.
  // This is local demo persistence, not shared multi-user storage.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("urbai_clerk_petitions");
      if (saved) {
        const parsed = JSON.parse(saved) as Petition[];
        if (Array.isArray(parsed)) setPetitions(parsed);
      }
    } catch {
      notify("Saved demo data could not be loaded.");
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(
        "urbai_clerk_petitions",
        JSON.stringify(petitions)
      );
    } catch {
      notify("Could not save changes in this browser.");
    }
  }, [petitions, storageReady]);

  const selected = petitions.find((p) => p.id === selectedId);

  const filteredPetitions = useMemo(() => {
    let result = petitions.filter((p) => {
      const matchesSearch =
        p.id.toLowerCase().includes(search.toLowerCase()) ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.location.toLowerCase().includes(search.toLowerCase()) ||
        p.department.toLowerCase().includes(search.toLowerCase()) ||
        p.citizen.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase()) ||
        p.language.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Pending" && p.status === "Pending Review") ||
        (filter === "Approved" && p.status === "Approved") ||
        (filter === "High Priority" && p.priority === "High") ||
        (filter === "In Progress" && p.status === "In Progress") ||
        (filter === "Rejected" && p.status === "Rejected") ||
        (filter === "More Info" && p.status === "More Information Required");

      return matchesSearch && matchesFilter;
    });

    if (sortBy === "High Priority") {
      const order = { High: 0, Medium: 1, Low: 2 };
      result = [...result].sort(
        (a, b) => order[a.priority] - order[b.priority]
      );
    } else if (sortBy === "Oldest") {
      result = [...result].reverse();
    }

    return result;
  }, [petitions, search, filter, sortBy]);

  const pendingCount = petitions.filter(
    (p) => p.status === "Pending Review"
  ).length;

  const highCount = petitions.filter(
    (p) => p.priority === "High" && p.status === "Pending Review"
  ).length;

  const approvedCount = petitions.filter(
    (p) => p.status === "Approved"
  ).length;

  const inProgressCount = petitions.filter(
    (p) => p.status === "In Progress"
  ).length;

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  }

  function exportPetitions() {
    const headers = [
      "Petition ID", "Title", "Citizen", "Location", "Department",
      "Priority", "Status", "Date", "Category", "Language"
    ];
    const rows = petitions.map((p) => [
      p.id, p.title, p.citizen, p.location, p.department,
      p.priority, p.status, p.date, p.category, p.language
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(","))
      .join("\\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "urbai-clerk-petitions.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify("Petition report exported.");
  }

  function resetDemoData() {
    const confirmed = window.confirm(
      "Reset the clerk workspace to its original sample petitions?"
    );
    if (!confirmed) return;
    setPetitions(initialPetitions);
    setSelectedId(initialPetitions[0]?.id ?? "");
    setFilter("All");
    setSearch("");
    setSortBy("Newest");
    notify("Demo petitions have been reset.");
  }

  function updatePetition(
    id: string,
    changes: Partial<Petition>,
    activity: string
  ) {
    setPetitions((current) =>
      current.map((p) =>
        p.id === id
          ? {
              ...p,
              ...changes,
              history: [activity, ...p.history],
            }
          : p
      )
    );
  }

  function approvePetition() {
    if (!selected) return;

    updatePetition(
      selected.id,
      {
        status: "Approved",
        department,
      },
      `Approved and routed to ${department}`
    );

    notify(`${selected.id} approved and routed successfully.`);
  }

  function rejectPetition() {
    if (!selected) return;

    const confirmed = window.confirm(
      `Are you sure you want to reject ${selected.id}?`
    );

    if (!confirmed) return;

    updatePetition(
      selected.id,
      { status: "Rejected" },
      "Petition rejected by clerk"
    );

    notify(`${selected.id} has been rejected.`);
  }

  function requestInformation() {
    if (!selected) return;

    updatePetition(
      selected.id,
      { status: "More Information Required" },
      "Additional information requested from citizen"
    );

    notify("Information request recorded.");
  }

  function addNote() {
    if (!selected || !note.trim()) return;

    setPetitions((current) =>
      current.map((p) =>
        p.id === selected.id
          ? {
              ...p,
              notes: [note.trim(), ...p.notes],
              history: ["Internal clerk note added", ...p.history],
            }
          : p
      )
    );

    setNote("");
    notify("Internal note added.");
  }

  return (
   <main className="min-h-screen bg-[#f8fafc] text-[#183B35]">
      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-[#DCEBE2] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 md:px-8">
          <Link href="/" className="text-3xl font-bold tracking-tight">
            URB<span className="text-[#168653]">AI</span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative rounded-xl border border-[#DCEBE2] p-3 hover:bg-[#E8F2EC]"
                aria-label="Notifications"
              >
                🔔
                {pendingCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-xs font-bold">
                    {pendingCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-14 w-72 rounded-2xl border border-[#DCEBE2] bg-white p-4 shadow-2xl">
                  <h3 className="mb-3 font-bold">Notifications</h3>
                  <p className="text-sm text-[#647B70]">
                    You have {pendingCount} petitions awaiting review.
                  </p>
                  <button
                    onClick={() => {
                      setFilter("Pending");
                      setShowNotifications(false);
                    }}
                    className="mt-3 text-sm font-semibold text-[#168653]"
                  >
                    Review pending petitions →
                  </button>
                </div>
              )}
            </div>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">Clerk Portal</p>
              <p className="text-xs text-[#647B70]">Demo Clerk Account</p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#168653]/20 font-bold text-[#168653]">
              CL
            </div>

            <Link
              href="/login"
              className="rounded-xl border border-[#DCEBE2] px-4 py-2 text-sm hover:border-[#168653] hover:text-[#168653]"
            >
              Sign out
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-5 py-8 md:px-8">
        {/* PAGE HEADING */}
        <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-[#168653]">
              Civic Administration
            </p>
            <h1 className="text-3xl font-bold md:text-4xl">
              Clerk Dashboard
            </h1>
            <p className="mt-2 text-[#647B70]">
              Review, verify and route incoming citizen petitions.
            </p>
          </div>

          <div className="rounded-2xl border border-[#BBDCC8] bg-[#168653]/10 px-5 py-3">
            <p className="text-xs text-[#647B70]">Current workspace</p>
            <p className="font-semibold text-[#168653]">
              Chennai Municipal Administration
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={exportPetitions}
              className="rounded-xl border border-[#BBDCC8] bg-white px-4 py-3 text-sm font-semibold text-[#168653] shadow-sm transition hover:bg-[#F0F7F3]"
            >
              ↓ Export CSV
            </button>
            <button
              onClick={() => setShowQueueTools(!showQueueTools)}
              className="rounded-xl border border-[#DCEBE2] bg-white px-4 py-3 text-sm font-semibold text-[#405B4E] shadow-sm transition hover:bg-[#F0F7F3]"
            >
              Queue tools
            </button>
          </div>
        </section>

        {showQueueTools && (
          <section className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#DCEBE2] bg-white p-5 shadow-sm sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-[#183B35]">Clerk workspace tools</h2>
              <p className="mt-1 text-sm text-[#647B70]">
                Export the current sample queue or restore the original demo records.
              </p>
            </div>
            <button
              onClick={resetDemoData}
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              Reset demo data
            </button>
          </section>
        )}

        {/* STATISTICS */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Petitions",
              value: petitions.length,
              icon: "📋",
              color: "cyan",
              detail: "All recorded demo cases",
            },
            {
              label: "Pending Review",
              value: pendingCount,
              icon: "⏳",
              color: "amber",
              detail: "Awaiting clerk decision",
            },
            {
              label: "High Priority",
              value: highCount,
              icon: "🚨",
              color: "rose",
              detail: "Requires careful review",
            },
            {
              label: "Approved",
              value: approvedCount,
              icon: "✅",
              color: "emerald",
              detail: "Successfully routed",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#DCEBE2] bg-white p-6 transition hover:-translate-y-1 hover:border-[#168653]/40"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#647B70]">{stat.label}</p>
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <p className="mt-5 text-4xl font-bold">{stat.value}</p>
              <p className="mt-2 text-xs text-[#718579]">{stat.detail}</p>
            </div>
          ))}
        </section>

        {/* SECONDARY OVERVIEW */}
        <section className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#DCEBE2] bg-white p-5">
            <p className="text-sm text-[#647B70]">In Progress</p>
            <p className="mt-2 text-3xl font-bold text-[#168653]">
              {inProgressCount}
            </p>
            <p className="mt-1 text-xs text-[#718579]">
              Cases being handled by departments
            </p>
          </div>

          <div className="rounded-2xl border border-[#DCEBE2] bg-white p-5">
            <p className="text-sm text-[#647B70]">Review Completion</p>
            <p className="mt-2 text-3xl font-bold text-emerald-800">
              {petitions.length
                ? Math.round(
                    ((petitions.length - pendingCount) / petitions.length) *
                      100
                  )
                : 0}
              %
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E8F2EC]">
              <div
                className="h-full rounded-full bg-[#168653]"
                style={{
                  width: `${
                    petitions.length
                      ? ((petitions.length - pendingCount) / petitions.length) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCEBE2] bg-white p-5">
            <p className="text-sm text-[#647B70]">AI Analysis</p>
            <p className="mt-2 text-3xl font-bold text-purple-800">
              {petitions.length}
            </p>
            <p className="mt-1 text-xs text-[#718579]">
              Sample records with demonstration analysis
            </p>
          </div>
        </section>

        {/* MAIN WORKSPACE */}
        <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[390px_minmax(0,1fr)]">
          {/* PETITION QUEUE */}
          <aside className="rounded-2xl border border-[#DCEBE2] bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Petition Queue</h2>
                <p className="mt-1 text-sm text-[#647B70]">
                  Select a petition to review
                </p>
              </div>
              <span className="rounded-full bg-[#168653]/10 px-3 py-1 text-sm text-[#168653]">
                {filteredPetitions.length} records
              </span>
            </div>

            {/* SEARCH */}
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, title or location..."
              className="mb-4 w-full rounded-xl border border-[#DCEBE2] bg-[#F0F7F3] px-4 py-3 text-sm outline-none placeholder:text-[#718579] focus:border-[#168653]"
            />

            {/* FILTERS */}
            <div className="mb-4 flex flex-wrap gap-2">
              {[
                "All",
                "Pending",
                "Approved",
                "High Priority",
                "In Progress",
              ].map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    filter === item
                      ? "bg-[#168653] text-white"
                      : "bg-[#E8F2EC] text-[#405B4E] hover:bg-[#DCEBE2]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {/* SORT */}
            <div className="mb-4 flex items-center justify-between">
              <label className="text-xs text-[#647B70]">Sort petitions</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-[#DCEBE2] bg-[#F0F7F3] px-3 py-2 text-xs outline-none"
              >
                <option>Newest</option>
                <option>Oldest</option>
                <option>High Priority</option>
              </select>
            </div>

            {/* QUEUE ITEMS */}
            <div className="space-y-3">
              {filteredPetitions.map((petition) => (
                <button
                  key={petition.id}
                  onClick={() => {
                    setSelectedId(petition.id);
                    setDepartment(petition.department);
                  }}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    selectedId === petition.id
                      ? "border-[#168653] bg-[#168653]/10"
                      : "border-[#DCEBE2] bg-[#F8FBF9] hover:border-[#C7DDD0]"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#168653]">
                      {petition.id}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-1 text-xs font-bold ${priorityStyles[petition.priority]}`}
                    >
                      {petition.priority}
                    </span>
                  </div>

                  <h3 className="font-semibold leading-6">
                    {petition.title}
                  </h3>

                  <p className="mt-2 text-xs text-[#647B70]">
                    📍 {petition.location}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#647B70]">
                      {petition.status}
                    </span>
                    <span className="text-xs text-[#718579]">
                      {petition.date}
                    </span>
                  </div>
                </button>
              ))}

              {filteredPetitions.length === 0 && (
                <div className="rounded-xl border border-dashed border-[#DCEBE2] p-8 text-center">
                  <p className="text-3xl">🔎</p>
                  <p className="mt-3 font-semibold">No petitions found</p>
                  <p className="mt-1 text-sm text-[#718579]">
                    Try changing your search or filters.
                  </p>
                </div>
              )}
            </div>
          </aside>

          {/* PETITION DETAILS */}
          <section className="min-w-0 space-y-6">
            {!selected ? (
              <div className="rounded-2xl border border-[#DCEBE2] bg-white p-12 text-center">
                <p className="text-4xl">📄</p>
                <h2 className="mt-4 text-xl font-bold">
                  Select a petition
                </h2>
                <p className="mt-2 text-[#647B70]">
                  Choose a record from the petition queue to see its details.
                </p>
              </div>
            ) : (
              <>
                {/* PETITION HEADER */}
                <div className="rounded-2xl border border-[#DCEBE2] bg-white p-6 md:p-8">
                  <div className="flex flex-col justify-between gap-4 md:flex-row">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#168653]">
                        Petition Details
                      </p>
                      <h2 className="mt-3 text-2xl font-bold">
                        {selected.title}
                      </h2>
                      <p className="mt-2 text-sm text-[#647B70]">
                        {selected.id} · {selected.date}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`h-fit rounded-full border px-3 py-2 text-xs font-bold ${priorityStyles[selected.priority]}`}
                      >
                        {selected.priority} Priority
                      </span>
                      <span
                        className={`h-fit rounded-full px-3 py-2 text-xs font-bold ${statusStyles[selected.status]}`}
                      >
                        {selected.status}
                      </span>
                    </div>
                  </div>

                  {/* INFORMATION GRID */}
                  <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      ["Submitted by", selected.citizen],
                      ["Location", selected.location],
                      ["Suggested Department", selected.department],
                      ["Category", selected.category],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-[#DCEBE2] bg-[#F0F7F3] p-4"
                      >
                        <p className="text-xs text-[#718579]">{label}</p>
                        <p className="mt-2 font-semibold">{value}</p>
                      </div>
                    ))}
                  </div>

                  {/* DESCRIPTION */}
                  <div className="mt-7">
                    <h3 className="mb-3 text-lg font-bold">
                      Citizen Description
                    </h3>
                    <div className="rounded-xl border border-[#DCEBE2] bg-[#F0F7F3] p-5 leading-7 text-[#405B4E]">
                      {selected.description}
                    </div>
                  </div>
                </div>

                {/* AI ANALYSIS */}
                <div className="rounded-2xl border border-[#BBDCC8] bg-gradient-to-br from-[#EAF5EE] to-white p-6 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-xl font-bold text-[#168653]">
                      ✦ TRIAGE · AI Analysis
                    </h3>
                    <span className="rounded-full bg-[#E8F2EC] px-3 py-1 text-xs text-[#647B70]">
                      Demo result
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-[#647B70]">
                        Department classification
                      </p>
                      <p className="mt-2 font-bold">
                        {selected.department}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-[#647B70]">
                        Suggested urgency
                      </p>
                      <span
                        className={`mt-2 inline-block rounded-full border px-3 py-1 text-xs font-bold ${priorityStyles[selected.priority]}`}
                      >
                        {selected.priority} Priority
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-[#647B70]">
                        Classification confidence
                      </p>
                      <p className="mt-2 text-2xl font-bold">
                        {selected.confidence}%
                      </p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E8F2EC]">
                        <div
                          className="h-full rounded-full bg-[#168653]"
                          style={{ width: `${selected.confidence}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-[#647B70]">Detected language</p>
                      <p className="mt-2 font-bold">{selected.language}</p>
                    </div>
                  </div>

                  {/* EVIDENCE */}
                  <div className="mt-7 border-t border-[#DCEBE2] pt-6">
                    <h4 className="font-semibold text-[#405B4E]">
                      EVIDENCE · Supporting phrases
                    </h4>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selected.evidence.map((phrase) => (
                        <span
                          key={phrase}
                          className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-sm text-amber-800"
                        >
                          "{phrase}"
                        </span>
                      ))}
                    </div>
                    <p className="mt-4 text-xs leading-5 text-[#718579]">
                      These phrases illustrate the sample AI recommendation.
                      They are not a verified real-world risk assessment.
                    </p>
                  </div>
                </div>

                {/* DUPLICATE DETECTION */}
                <div className="rounded-2xl border border-[#DCEBE2] bg-white p-6">
                  <h3 className="text-xl font-bold">
                    ◉ CONNECT · Duplicate Detection
                  </h3>

                  {selected.duplicate ? (
                    <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                      <p className="font-semibold text-amber-800">
                        Potentially related petition detected.
                      </p>
                      <div className="mt-3 rounded-lg bg-[#F0F7F3] p-4">
                        <p className="font-bold">{selected.duplicate}</p>
                        <p className="mt-1 text-sm text-[#647B70]">
                          Similarity requires human verification.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                      <p className="font-semibold text-emerald-800">
                        No related petition in this demo record.
                      </p>
                      <p className="mt-1 text-sm text-[#647B70]">
                        This is sample data, not a live duplicate search.
                      </p>
                    </div>
                  )}
                </div>

                {/* CLERK DECISION */}
                <div className="rounded-2xl border border-[#DCEBE2] bg-white p-6 md:p-8">
                  <h3 className="text-xl font-bold">Clerk Decision</h3>
                  <p className="mt-2 leading-6 text-[#647B70]">
                    Review the AI suggestion and confirm the destination
                    department. The AI does not approve or route cases.
                  </p>

                  <label className="mb-2 mt-6 block text-sm font-semibold text-[#405B4E]">
                    Assign Department
                  </label>

                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-[#DCEBE2] bg-[#F0F7F3] px-4 py-4 outline-none focus:border-[#168653]"
                  >
                    {departments.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  {selected.status === "Pending Review" ? (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <button
                        onClick={approvePetition}
                        className="rounded-xl bg-[#168653] px-4 py-4 font-bold text-white transition hover:bg-[#168653]"
                      >
                        ✓ Approve & Route
                      </button>

                      <button
                        onClick={requestInformation}
                        className="rounded-xl border border-purple-500/40 bg-purple-500/10 px-4 py-4 font-semibold text-purple-800 transition hover:bg-purple-500/20"
                      >
                        Request Info
                      </button>

                      <button
                        onClick={rejectPetition}
                        className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-4 font-semibold text-rose-700 transition hover:bg-rose-500/20"
                      >
                        Reject Petition
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-xl border border-[#DCEBE2] bg-[#F0F7F3] p-4">
                      <p className="font-semibold text-[#405B4E]">
                        This petition has already been reviewed.
                      </p>
                      <p className="mt-1 text-sm text-[#718579]">
                        Current status: {selected.status}
                      </p>
                    </div>
                  )}
                </div>

                {/* INTERNAL NOTES */}
                <div className="rounded-2xl border border-[#DCEBE2] bg-white p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-bold">Internal Clerk Notes</h3>
                    <button
                      onClick={() => setShowNotes(!showNotes)}
                      className="text-sm text-[#168653]"
                    >
                      {showNotes ? "Hide" : "Show"}
                    </button>
                  </div>

                  {showNotes && (
                    <div className="mt-5">
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={3}
                        placeholder="Write an internal note for this petition..."
                        className="w-full resize-y rounded-xl border border-[#DCEBE2] bg-[#F0F7F3] p-4 outline-none focus:border-[#168653]"
                      />

                      <button
                        onClick={addNote}
                        className="mt-3 rounded-xl bg-[#E8F2EC] px-5 py-3 text-sm font-semibold hover:bg-[#DCEBE2]"
                      >
                        + Add Note
                      </button>

                      <div className="mt-5 space-y-3">
                        {selected.notes.map((item, index) => (
                          <div
                            key={`${index}-${item}`}
                            className="rounded-xl border border-[#DCEBE2] bg-[#F0F7F3] p-4 text-sm text-[#405B4E]"
                          >
                            {item}
                          </div>
                        ))}

                        {selected.notes.length === 0 && (
                          <p className="text-sm text-[#718579]">
                            No internal notes have been added.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* ACTIVITY HISTORY */}
                <div className="rounded-2xl border border-[#DCEBE2] bg-white p-6">
                  <h3 className="text-xl font-bold">Petition Activity</h3>
                  <div className="mt-5 space-y-4">
                    {selected.history.map((activity, index) => (
                      <div key={`${index}-${activity}`} className="flex gap-3">
                        <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#168653]/15 text-xs text-[#168653]">
                          ✓
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{activity}</p>
                          <p className="mt-1 text-xs text-[#718579]">
                            Demo activity record
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 border-t border-[#DCEBE2] py-6 text-center">
          <p className="text-sm text-[#718579]">
            URBAI · Making cities smarter, one petition at a time.
          </p>
          <p className="mt-2 text-xs text-[#718579]">
            Clerk Portal · Demonstration Environment · 2026 · Changes save in this browser only
          </p>
        </footer>
      </div>

      {/* TOAST MESSAGE */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm rounded-xl border border-emerald-500/30 bg-[#183B35] px-5 py-4 text-sm font-semibold text-emerald-300 shadow-2xl">
          ✓ {toast}
        </div>
      )}
    </main>
  );
}
