"use client";

import { useEffect, useMemo, useState } from "react";

type Status = "Assigned" | "In Progress" | "Resolved";
type Priority = "High" | "Medium" | "Low";

type Complaint = {
  id: string;
  title: string;
  description: string;
  location: string;
  department: string;
  priority: Priority;
  status: Status;
  citizen: string;
  date: string;
  category: string;
};

const initialComplaints: Complaint[] = [
  {
    id: "URB-2026-101",
    title: "Major water leakage near residential street",
    description:
      "A large water pipeline has been leaking continuously for two days. Water is flooding the road and affecting nearby houses.",
    location: "Anna Nagar, Chennai",
    department: "Water Department",
    priority: "High",
    status: "Assigned",
    citizen: "Citizen #1042",
    date: "17 Dec 2026",
    category: "Water Supply",
  },
  {
    id: "URB-2026-105",
    title: "Streetlight not functioning",
    description:
      "Several streetlights have stopped working near the main road. Residents are concerned about safety at night.",
    location: "Thoraipakkam, Chennai",
    department: "Electricity Department",
    priority: "Medium",
    status: "In Progress",
    citizen: "Citizen #1088",
    date: "16 Dec 2026",
    category: "Electricity",
  },
  {
    id: "URB-2026-106",
    title: "Garbage accumulation near public park",
    description:
      "Garbage has not been collected for several days. The area is becoming unhygienic and attracting stray animals.",
    location: "Velachery, Chennai",
    department: "Sanitation Department",
    priority: "High",
    status: "Assigned",
    citizen: "Citizen #1091",
    date: "16 Dec 2026",
    category: "Sanitation",
  },
  {
    id: "URB-2026-107",
    title: "Damaged road causing traffic problems",
    description:
      "A large pothole has developed on the main road, causing traffic congestion and inconvenience to commuters.",
    location: "Adyar, Chennai",
    department: "Roads Department",
    priority: "Medium",
    status: "In Progress",
    citizen: "Citizen #1102",
    date: "15 Dec 2026",
    category: "Roads",
  },
  {
    id: "URB-2026-108",
    title: "Overflowing drainage system",
    description:
      "Drainage water is overflowing onto the street. The problem is affecting nearby shops and houses.",
    location: "Perungudi, Chennai",
    department: "Sanitation Department",
    priority: "High",
    status: "Assigned",
    citizen: "Citizen #1114",
    date: "15 Dec 2026",
    category: "Drainage",
  },
  {
    id: "URB-2026-109",
    title: "Water supply interruption",
    description:
      "Residents report that there has been no regular water supply since yesterday morning.",
    location: "Sholinganallur, Chennai",
    department: "Water Department",
    priority: "Low",
    status: "Resolved",
    citizen: "Citizen #1130",
    date: "14 Dec 2026",
    category: "Water Supply",
  },
];

const statusStyles: Record<Status, string> = {
  Assigned: "bg-amber-50 text-amber-800 border-amber-200",
  "In Progress": "bg-[#168653]/10 text-[#168653] border-[#168653]/30",
  Resolved: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

const priorityStyles: Record<Priority, string> = {
  High: "bg-rose-50 text-rose-800 border-rose-200",
  Medium: "bg-amber-50 text-amber-800 border-amber-200",
  Low: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

// UI refresh: white, emerald and forest-green palette. Demo data remains browser-local.
export default function DepartmentPage() {
  const [complaints, setComplaints] =
    useState<Complaint[]>(initialComplaints);

  const [selectedId, setSelectedId] = useState("URB-2026-101");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Overview");
  const [activities, setActivities] = useState<string[]>([
    "Department dashboard opened",
    "New complaint URB-2026-101 assigned",
    "Complaint URB-2026-105 moved to In Progress",
  ]);
  const [ready, setReady] = useState(false);

  // Restore demo changes after refreshing the page.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("urbai-department-complaints");
      if (saved) {
        setComplaints(JSON.parse(saved));
      }
    } catch {
      console.warn("Could not load saved demo complaints.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(
        "urbai-department-complaints",
        JSON.stringify(complaints)
      );
    }
  }, [complaints, ready]);

  const total = complaints.length;
  const assigned = complaints.filter(
    (c) => c.status === "Assigned"
  ).length;
  const inProgress = complaints.filter(
    (c) => c.status === "In Progress"
  ).length;
  const resolved = complaints.filter(
    (c) => c.status === "Resolved"
  ).length;
  const highPriority = complaints.filter(
    (c) => c.priority === "High" && c.status !== "Resolved"
  ).length;

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesFilter =
        filter === "All" || complaint.status === filter;

      const query = search.toLowerCase();

      const matchesSearch =
        complaint.id.toLowerCase().includes(query) ||
        complaint.title.toLowerCase().includes(query) ||
        complaint.location.toLowerCase().includes(query) ||
        complaint.category.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [complaints, filter, search]);

  const selectedComplaint =
    complaints.find((c) => c.id === selectedId) ||
    filteredComplaints[0];

  function updateStatus(id: string, newStatus: Status) {
    setComplaints((previous) =>
      previous.map((complaint) =>
        complaint.id === id
          ? { ...complaint, status: newStatus }
          : complaint
      )
    );

    setActivities((previous) => [
      `Complaint ${id} updated to ${newStatus}`,
      ...previous,
    ]);

  }

  function resetDemo() {
    setComplaints(initialComplaints);
    setSelectedId("URB-2026-101");
    setFilter("All");
    setSearch("");
    setActivities(["Demo data has been reset"]);
  }

  function signOut() {
    localStorage.removeItem("urbai-demo-user");
    window.location.href = "/login";
  }

  const completionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  return (
    <main className="min-h-screen bg-[#F8FBF9] text-[#183B35]">

      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-[#DCE9E1] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 md:px-10">

          <a href="/" className="text-3xl font-black tracking-tight">
            URB<span className="text-[#168653]">AI</span>
          </a>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">Department Official</p>
              <p className="text-xs text-slate-500">Demo Account</p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#168653]/30 bg-[#168653]/10 font-bold text-[#168653]">
              DO
            </div>

            <button
              onClick={signOut}
              className="rounded-xl border border-[#DCE9E1] px-4 py-2 text-sm text-slate-500 transition hover:border-rose-400 hover:text-rose-300"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] space-y-8 px-5 py-9 md:px-10">

        {/* PAGE HEADING */}
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-[#168653]">
              Department Portal
            </p>

            <h1 className="text-4xl font-black tracking-tight md:text-5xl">
              Department Dashboard
            </h1>

            <p className="mt-3 text-slate-500">
              Manage, monitor and resolve your assigned civic complaints.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={resetDemo}
              className="rounded-xl border border-[#DCE9E1] px-5 py-3 text-sm font-semibold text-slate-500 transition hover:bg-[#F0F7F3]"
            >
              ↻ Reset demo
            </button>

            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-5 py-3 text-sm font-semibold text-emerald-300">
              ● Demo mode active
            </div>
          </div>
        </section>

        {/* WELCOME BANNER */}
        <section className="relative overflow-hidden rounded-3xl border border-[#168653]/20 bg-gradient-to-r from-[#183B35] via-[#1D5945] to-[#168653] p-7 md:p-9">

          <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full bg-[#168653]/10 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#168653]">
                Welcome back, Department Official
              </p>

              <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                Let's make your city better today.
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                Your department currently has {total} sample complaints.
                Review priorities and keep residents informed.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE9E1] bg-black/20 p-5 text-center">
              <p className="text-sm text-slate-500">Resolution rate</p>
              <p className="mt-1 text-4xl font-black text-[#168653]">
                {completionRate}%
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {resolved} of {total} resolved
              </p>
            </div>
          </div>
        </section>

        {/* KPI CARDS */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

          {[
            {
              label: "Total Complaints",
              value: total,
              icon: "▤",
              color: "from-blue-500/20 to-indigo-500/5",
              accent: "text-blue-300",
            },
            {
              label: "Assigned",
              value: assigned,
              icon: "◷",
              color: "from-amber-500/20 to-orange-500/5",
              accent: "text-amber-300",
            },
            {
              label: "In Progress",
              value: inProgress,
              icon: "↗",
              color: "from-cyan-500/20 to-blue-500/5",
              accent: "text-[#168653]",
            },
            {
              label: "Resolved",
              value: resolved,
              icon: "✓",
              color: "from-emerald-500/20 to-green-500/5",
              accent: "text-emerald-300",
            },
            {
              label: "High Priority",
              value: highPriority,
              icon: "⚑",
              color: "from-rose-500/20 to-pink-500/5",
              accent: "text-rose-300",
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border border-[#DCE9E1] bg-gradient-to-br ${item.color} p-5 transition duration-300 hover:-translate-y-1 hover:border-[#C8DCCF]`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <span className={`text-2xl ${item.accent}`}>
                  {item.icon}
                </span>
              </div>

              <p className={`mt-5 text-4xl font-black ${item.accent}`}>
                {item.value}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Demo dashboard statistic
              </p>
            </div>
          ))}
        </section>

        {/* TABS */}
        <nav className="flex flex-wrap gap-2 border-b border-[#DCE9E1] pb-4">
          {["Overview", "Complaints", "Analytics"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
                activeTab === tab
                  ? "bg-[#168653] text-white shadow-lg shadow-[#168653]/10"
                  : "bg-[#F0F7F3] text-slate-500 hover:bg-[#E8F2EC] hover:text-[#183B35]"
              }`}
            >
              {tab === "Overview" && "⌂ "}
              {tab === "Complaints" && "▤ "}
              {tab === "Analytics" && "▥ "}
              {tab}
            </button>
          ))}
        </nav>

        {/* OVERVIEW */}
        {activeTab === "Overview" && (
          <section className="grid gap-6 xl:grid-cols-3">

            {/* COMPLAINT LIST */}
            <div className="space-y-5 xl:col-span-2">

              <div className="rounded-3xl border border-[#DCE9E1] bg-white p-5 md:p-7">

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold">
                      Assigned Complaints
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Review and manage incoming petitions.
                    </p>
                  </div>

                  <span className="rounded-full bg-[#168653]/10 px-4 py-2 text-sm font-semibold text-[#168653]">
                    {filteredComplaints.length} records
                  </span>
                </div>

                {/* SEARCH */}
                <div className="mt-6">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by ID, title, location or category..."
                    className="w-full rounded-xl border border-[#DCE9E1] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-500 focus:border-[#168653]"
                  />
                </div>

                {/* FILTERS */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {["All", "Assigned", "In Progress", "Resolved"].map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                          filter === status
                            ? "bg-[#168653] text-white"
                            : "bg-[#F0F7F3] text-slate-500 hover:bg-[#E8F2EC]"
                        }`}
                      >
                        {status}
                      </button>
                    )
                  )}
                </div>

                {/* LIST */}
                <div className="mt-5 space-y-3">
                  {filteredComplaints.map((complaint) => (
                    <button
                      key={complaint.id}
                      onClick={() => setSelectedId(complaint.id)}
                      className={`w-full rounded-2xl border p-5 text-left transition duration-200 hover:-translate-y-0.5 ${
                        selectedId === complaint.id
                          ? "border-[#168653]/60 bg-[#168653]/10"
                          : "border-[#DCE9E1] bg-[#F0F7F3] hover:border-[#C8DCCF]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-sm font-bold text-[#168653]">
                          {complaint.id}
                        </span>

                        <div className="flex flex-wrap gap-2">
                          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${priorityStyles[complaint.priority]}`}>
                            {complaint.priority} Priority
                          </span>

                          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusStyles[complaint.status]}`}>
                            {complaint.status}
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-[#183B35]">
                        {complaint.title}
                      </h3>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                        <span>⌖ {complaint.location}</span>
                        <span>▤ {complaint.category}</span>
                        <span>◷ {complaint.date}</span>
                      </div>

                      <p className="mt-3 text-xs font-semibold text-[#168653]">
                        View complaint details →
                      </p>
                    </button>
                  ))}

                  {filteredComplaints.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#C8DCCF] py-12 text-center">
                      <p className="text-3xl">🔍</p>
                      <p className="mt-3 font-semibold">
                        No complaints found
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Try another search or filter.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="space-y-6">

              {/* ACTIVITY */}
              <div className="rounded-3xl border border-[#DCE9E1] bg-white p-6">
                <h2 className="text-xl font-bold">Recent Activity</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Latest dashboard actions.
                </p>

                <div className="mt-5 space-y-4">
                  {activities.slice(0, 6).map((activity, index) => (
                    <div key={`${activity}-${index}`} className="flex gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#168653]/10 text-[#168653]">
                        ✓
                      </div>
                      <div>
                        <p className="text-sm text-slate-700">
                          {activity}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Demo activity
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* WORKLOAD */}
              <div className="rounded-3xl border border-[#DCE9E1] bg-white p-6">
                <h2 className="text-xl font-bold">Workload Overview</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Current complaint distribution.
                </p>

                {[
                  {
                    name: "Assigned",
                    count: assigned,
                    color: "bg-amber-400",
                  },
                  {
                    name: "In Progress",
                    count: inProgress,
                    color: "bg-[#168653]",
                  },
                  {
                    name: "Resolved",
                    count: resolved,
                    color: "bg-emerald-400",
                  },
                ].map((item) => (
                  <div key={item.name} className="mt-5">
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-slate-500">{item.name}</span>
                      <span className="font-bold">{item.count}</span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#E8F2EC]">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-500`}
                        style={{
                          width: `${total ? (item.count / total) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* QUICK TIPS */}
              <div className="rounded-3xl border border-[#168653]/20 bg-gradient-to-br from-[#E8F2EC] to-white p-6">
                <p className="text-sm font-bold uppercase tracking-widest text-[#168653]">
                  Department reminder
                </p>
                <h3 className="mt-3 text-xl font-bold">
                  Prioritise urgent complaints.
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Review high-priority cases regularly and update their
                  status so citizens can follow progress.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* COMPLAINT DETAILS TAB */}
        {activeTab === "Complaints" && (
          <section className="rounded-3xl border border-[#DCE9E1] bg-white p-6 md:p-8">
            <h2 className="text-2xl font-bold">Complaint Management</h2>
            <p className="mt-2 text-slate-500">
              Select a complaint from the list to manage its progress.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {filteredComplaints.map((complaint) => (
                <button
                  key={complaint.id}
                  onClick={() => setSelectedId(complaint.id)}
                  className={`rounded-2xl border p-5 text-left transition ${
                    selectedId === complaint.id
                      ? "border-[#168653] bg-[#168653]/10"
                      : "border-[#DCE9E1] bg-[#F0F7F3] hover:border-[#168653]/40"
                  }`}
                >
                  <p className="text-sm font-bold text-[#168653]">
                    {complaint.id}
                  </p>
                  <h3 className="mt-2 font-bold">{complaint.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {complaint.location}
                  </p>
                  <span className={`mt-4 inline-block rounded-full border px-3 py-1 text-xs font-bold ${statusStyles[complaint.status]}`}>
                    {complaint.status}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === "Analytics" && (
          <section className="grid gap-6 lg:grid-cols-2">

            <div className="rounded-3xl border border-[#DCE9E1] bg-white p-7">
              <h2 className="text-2xl font-bold">Resolution Performance</h2>
              <p className="mt-2 text-sm text-slate-500">
                Share of sample complaints by status.
              </p>

              <div className="mt-8 space-y-6">
                {[
                  { label: "Assigned", count: assigned, color: "bg-amber-400" },
                  { label: "In Progress", count: inProgress, color: "bg-[#168653]" },
                  { label: "Resolved", count: resolved, color: "bg-emerald-400" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-2 flex justify-between">
                      <span className="font-semibold">{item.label}</span>
                      <span className="text-slate-500">{item.count}</span>
                    </div>
                    <div className="h-4 overflow-hidden rounded-full bg-[#E8F2EC]">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all`}
                        style={{
                          width: `${total ? (item.count / total) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#DCE9E1] bg-white p-7">
              <h2 className="text-2xl font-bold">Department Summary</h2>
              <p className="mt-2 text-sm text-slate-500">
                Current demo performance indicators.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-blue-400/10 p-5">
                  <p className="text-sm text-slate-500">Total cases</p>
                  <p className="mt-2 text-3xl font-black text-blue-300">{total}</p>
                </div>

                <div className="rounded-2xl bg-emerald-400/10 p-5">
                  <p className="text-sm text-slate-500">Resolved</p>
                  <p className="mt-2 text-3xl font-black text-emerald-300">{resolved}</p>
                </div>

                <div className="rounded-2xl bg-rose-400/10 p-5">
                  <p className="text-sm text-slate-500">High priority</p>
                  <p className="mt-2 text-3xl font-black text-rose-300">{highPriority}</p>
                </div>

                <div className="rounded-2xl bg-[#168653]/10 p-5">
                  <p className="text-sm text-slate-500">Completion</p>
                  <p className="mt-2 text-3xl font-black text-[#168653]">{completionRate}%</p>
                </div>
              </div>
            </div>

          </section>
        )}

        {/* SELECTED COMPLAINT DETAILS */}
        {selectedComplaint && (
          <section className="overflow-hidden rounded-3xl border border-[#168653]/20 bg-white">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE9E1] p-6 md:p-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#168653]">
                  Selected Complaint
                </p>
                <h2 className="mt-2 text-2xl font-black">
                  {selectedComplaint.title}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {selectedComplaint.id} · {selectedComplaint.date}
                </p>
              </div>

              <span className={`rounded-full border px-4 py-2 text-sm font-bold ${priorityStyles[selectedComplaint.priority]}`}>
                {selectedComplaint.priority} Priority
              </span>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2 md:p-8">

              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#DCE9E1] bg-[#F0F7F3] p-4">
                    <p className="text-xs text-slate-500">Citizen</p>
                    <p className="mt-2 font-bold">{selectedComplaint.citizen}</p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE9E1] bg-[#F0F7F3] p-4">
                    <p className="text-xs text-slate-500">Location</p>
                    <p className="mt-2 font-bold">{selectedComplaint.location}</p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE9E1] bg-[#F0F7F3] p-4">
                    <p className="text-xs text-slate-500">Department</p>
                    <p className="mt-2 font-bold">{selectedComplaint.department}</p>
                  </div>

                  <div className="rounded-2xl border border-[#DCE9E1] bg-[#F0F7F3] p-4">
                    <p className="text-xs text-slate-500">Category</p>
                    <p className="mt-2 font-bold">{selectedComplaint.category}</p>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-lg font-bold">
                    Citizen Description
                  </h3>
                  <div className="rounded-2xl border border-[#DCE9E1] bg-[#F0F7F3] p-5 text-sm leading-7 text-slate-500">
                    {selectedComplaint.description}
                  </div>
                </div>
              </div>

              {/* STATUS MANAGEMENT */}
              <div className="rounded-2xl border border-[#168653]/20 bg-gradient-to-br from-[#F0F7F3] to-white p-6">

                <p className="text-xs font-bold uppercase tracking-widest text-[#168653]">
                  Case Management
                </p>

                <h3 className="mt-3 text-2xl font-bold">
                  Update Complaint Status
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Update the case progress to keep citizens and administrators
                  informed.
                </p>

                <div className="mt-6">
                  <p className="mb-3 text-sm text-slate-500">
                    Current status
                  </p>

                  <span className={`inline-block rounded-full border px-4 py-2 text-sm font-bold ${statusStyles[selectedComplaint.status]}`}>
                    {selectedComplaint.status}
                  </span>
                </div>

                <div className="mt-7 space-y-3">
                  <button
                    disabled={selectedComplaint.status === "Assigned"}
                    onClick={() =>
                      updateStatus(selectedComplaint.id, "Assigned")
                    }
                    className="w-full rounded-xl border border-amber-400/30 bg-amber-400/10 px-5 py-3 font-semibold text-amber-300 transition hover:bg-amber-400/20 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Mark as Assigned
                  </button>

                  <button
                    disabled={selectedComplaint.status === "In Progress"}
                    onClick={() =>
                      updateStatus(selectedComplaint.id, "In Progress")
                    }
                    className="w-full rounded-xl border border-[#168653]/30 bg-[#168653]/10 px-5 py-3 font-semibold text-[#168653] transition hover:bg-[#168653]/20 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ↗ Mark as In Progress
                  </button>

                  <button
                    disabled={selectedComplaint.status === "Resolved"}
                    onClick={() =>
                      updateStatus(selectedComplaint.id, "Resolved")
                    }
                    className="w-full rounded-xl bg-[#168653] px-5 py-3 font-bold text-white transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ✓ Mark as Resolved
                  </button>
                </div>

                <p className="mt-5 text-xs leading-5 text-slate-500">
                  Demo mode: updates are saved in this browser only.
                  Real department-wide updates require backend integration.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="border-t border-[#DCE9E1] py-7 text-center">
          <p className="text-sm font-semibold text-slate-500">
            URB<span className="text-[#168653]">AI</span> · Department Intelligence Portal
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Making cities smarter, one petition at a time.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Prototype dashboard · Sample data only
          </p>
        </footer>

      </div>
    </main>
  );
}

