
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// URBAI ADMINISTRATOR DASHBOARD
// Demo version - uses local mock data
// ============================================================

type PetitionStatus =
  | "Pending"
  | "In Progress"
  | "Resolved"
  | "Escalated";

type Priority = "High" | "Medium" | "Low";

type Petition = {
  id: string;
  title: string;
  department: string;
  location: string;
  status: PetitionStatus;
  priority: Priority;
  date: string;
};

const departments = [
  "Water Department",
  "Roads and Infrastructure",
  "Sanitation",
  "Electricity",
  "Public Health",
  "Police Department",
];

const initialPetitions: Petition[] = [
  {
    id: "URB-2026-101",
    title: "Major water leakage near residential street",
    department: "Water Department",
    location: "Anna Nagar, Chennai",
    status: "Pending",
    priority: "High",
    date: "17 Dec 2026",
  },
  {
    id: "URB-2026-102",
    title: "Damaged road causing traffic problems",
    department: "Roads and Infrastructure",
    location: "Adyar, Chennai",
    status: "In Progress",
    priority: "Medium",
    date: "16 Dec 2026",
  },
  {
    id: "URB-2026-103",
    title: "Garbage accumulation in public area",
    department: "Sanitation",
    location: "Velachery, Chennai",
    status: "Pending",
    priority: "Medium",
    date: "16 Dec 2026",
  },
  {
    id: "URB-2026-104",
    title: "Streetlight not functioning",
    department: "Electricity",
    location: "Thoraipakkam, Chennai",
    status: "Resolved",
    priority: "Low",
    date: "15 Dec 2026",
  },
  {
    id: "URB-2026-105",
    title: "Overflowing drainage system",
    department: "Sanitation",
    location: "Tambaram, Chennai",
    status: "Escalated",
    priority: "High",
    date: "15 Dec 2026",
  },
  {
    id: "URB-2026-106",
    title: "Unsafe open manhole",
    department: "Roads and Infrastructure",
    location: "T Nagar, Chennai",
    status: "In Progress",
    priority: "High",
    date: "14 Dec 2026",
  },
  {
    id: "URB-2026-107",
    title: "Irregular drinking water supply",
    department: "Water Department",
    location: "Perungudi, Chennai",
    status: "Resolved",
    priority: "Medium",
    date: "13 Dec 2026",
  },
  {
    id: "URB-2026-108",
    title: "Public health inspection requested",
    department: "Public Health",
    location: "Mylapore, Chennai",
    status: "Pending",
    priority: "Low",
    date: "12 Dec 2026",
  },
];

const activity = [
  {
    title: "New petition received",
    description: "Water leakage reported in Anna Nagar",
    time: "10 minutes ago",
    icon: "📨",
    color: "text-emerald-700",
  },
  {
    title: "Complaint resolved",
    description: "Streetlight issue marked as resolved",
    time: "35 minutes ago",
    icon: "✅",
    color: "text-emerald-400",
  },
  {
    title: "High-priority case escalated",
    description: "Drainage overflow requires attention",
    time: "1 hour ago",
    icon: "🚨",
    color: "text-rose-400",
  },
  {
    title: "Department updated case",
    description: "Road repair work marked in progress",
    time: "2 hours ago",
    icon: "🔧",
    color: "text-amber-400",
  },
];

const hotspotData = [
  {
    area: "Anna Nagar",
    complaints: 28,
    category: "Water leakage",
    level: "High",
  },
  {
    area: "Velachery",
    complaints: 21,
    category: "Sanitation",
    level: "High",
  },
  {
    area: "Adyar",
    complaints: 16,
    category: "Road damage",
    level: "Medium",
  },
  {
    area: "Tambaram",
    complaints: 12,
    category: "Drainage",
    level: "Medium",
  },
  {
    area: "T Nagar",
    complaints: 8,
    category: "Electricity",
    level: "Low",
  },
];

const departmentPerformance = [
  {
    name: "Water Department",
    resolved: 82,
    workload: 24,
    color: "bg-emerald-500",
  },
  {
    name: "Roads and Infrastructure",
    resolved: 74,
    workload: 31,
    color: "bg-violet-400",
  },
  {
    name: "Sanitation",
    resolved: 91,
    workload: 18,
    color: "bg-emerald-400",
  },
  {
    name: "Electricity",
    resolved: 88,
    workload: 14,
    color: "bg-amber-500",
  },
  {
    name: "Public Health",
    resolved: 69,
    workload: 11,
    color: "bg-pink-400",
  },
  {
    name: "Police Department",
    resolved: 79,
    workload: 9,
    color: "bg-blue-400",
  },
];

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-emerald-100 bg-white p-5 shadow-lg ${className}`}
    >
      {children}
    </div>
  );
}

function SectionTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold text-[#183B35]">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pending: "bg-amber-500/10 text-amber-400 border-amber-400/20",
    "In Progress":
      "bg-emerald-50 text-emerald-700 border-emerald-200",
    Resolved:
      "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
    Escalated:
      "bg-rose-500/10 text-rose-400 border-rose-400/20",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-slate-700 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const styles = {
    High: "bg-rose-500/10 text-rose-400",
    Medium: "bg-amber-500/10 text-amber-400",
    Low: "bg-emerald-500/10 text-emerald-400",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

function ProgressBar({
  value,
  color,
}: {
  value: number;
  color: string;
}) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-50">
      <div
        className={`h-full rounded-full ${color} transition-all duration-500`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

// ============================================================
// KPI CARD
// ============================================================

function MetricCard({
  title,
  value,
  change,
  icon,
  color,
  description,
}: {
  title: string;
  value: string;
  change: string;
  icon: string;
  color: string;
  description: string;
}) {
  return (
    <Card className="group transition duration-300 hover:-translate-y-1 hover:border-emerald-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-[#183B35]">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${color}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-emerald-400">
          {change}
        </span>
        <span className="text-xs text-slate-500">
          {description}
        </span>
      </div>
    </Card>
  );
}

// ============================================================
// MAIN ADMIN DASHBOARD
// ============================================================

export default function AdminPage() {
  const router = useRouter();

  const [petitions, setPetitions] =
    useState<Petition[]>(initialPetitions);

  // Restore this browser's demo changes after refresh.
  // This is local demo persistence, not production authentication or shared storage.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("urbai_admin_petitions_demo");
      if (saved) {
        const parsed = JSON.parse(saved) as Petition[];
        if (Array.isArray(parsed)) setPetitions(parsed);
      }
    } catch (error) {
      console.warn("Could not restore URBAI demo petitions", error);
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "urbai_admin_petitions_demo",
        JSON.stringify(petitions)
      );
    } catch (error) {
      console.warn("Could not save URBAI demo petitions", error);
    }
  }, [petitions]);

  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [selectedPetition, setSelectedPetition] =
    useState<Petition | null>(null);
  const [showNotifications, setShowNotifications] =
    useState(false);

  const [dateRange, setDateRange] = useState("Last 30 days");

  // ----------------------------------------------------------
  // DERIVED DASHBOARD STATISTICS
  // ----------------------------------------------------------

  const total = petitions.length;

  const pending = petitions.filter(
    (p) => p.status === "Pending"
  ).length;

  const inProgress = petitions.filter(
    (p) => p.status === "In Progress"
  ).length;

  const resolved = petitions.filter(
    (p) => p.status === "Resolved"
  ).length;

  const escalated = petitions.filter(
    (p) => p.status === "Escalated"
  ).length;

  const highPriority = petitions.filter(
    (p) => p.priority === "High"
  ).length;

  const resolutionRate =
    total > 0 ? Math.round((resolved / total) * 100) : 0;

  const filteredPetitions = useMemo(() => {
    return petitions.filter((p) => {
      const matchesSearch =
        p.id.toLowerCase().includes(search.toLowerCase()) ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.location.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || p.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        p.department === departmentFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDepartment
      );
    });
  }, [petitions, search, statusFilter, departmentFilter]);

  // ----------------------------------------------------------
  // PETITION ACTIONS
  // ----------------------------------------------------------

  function updateStatus(
    id: string,
    status: PetitionStatus
  ) {
    setPetitions((current) =>
      current.map((petition) =>
        petition.id === id
          ? { ...petition, status }
          : petition
      )
    );

    setSelectedPetition((current) =>
      current?.id === id
        ? { ...current, status }
        : current
    );
  }

  function signOut() {
    try {
      window.sessionStorage.removeItem("urbai_user");
      window.localStorage.removeItem("urbai_admin_petitions_demo");
      document.cookie = "urbai_role=; path=/; max-age=0; SameSite=Lax";
    } catch (error) {
      console.warn("Could not clear demo session data", error);
    }
    router.push("/login");
  }

  function resetPetitionFilters() {
    setSearch("");
    setStatusFilter("All");
    setDepartmentFilter("All");
  }

  function resetDemoPetitions() {
    const confirmed = window.confirm(
      "Reset the dashboard to its original sample petitions?"
    );
    if (!confirmed) return;
    setPetitions(initialPetitions);
    setSelectedPetition(null);
    resetPetitionFilters();
  }

  function exportCSV() {
    const header = [
      "Reference ID",
      "Title",
      "Department",
      "Location",
      "Priority",
      "Status",
      "Date",
    ];

    const rows = filteredPetitions.map((p) => [
      p.id,
      p.title,
      p.department,
      p.location,
      p.priority,
      p.status,
      p.date,
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "urbai-petitions-demo.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  // ----------------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------------

  const navigation = [
    { name: "Overview", icon: "▦" },
    { name: "Petitions", icon: "▤" },
    { name: "Departments", icon: "🏢" },
    { name: "Hotspots", icon: "📍" },
    { name: "AI Insights", icon: "✦" },
    { name: "Activity", icon: "◷" },
  ];

  // ----------------------------------------------------------
  // OVERVIEW
  // ----------------------------------------------------------

  function Overview() {
    return (
      <div className="space-y-7">
        {/* KPI CARDS */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Total Petitions"
            value={total.toString()}
            change="+12.5%"
            icon="📋"
            color="bg-emerald-50"
            description="Demo metric"
          />

          <MetricCard
            title="Pending Review"
            value={pending.toString()}
            change="Requires attention"
            icon="⏳"
            color="bg-amber-500/10"
            description="Open petitions"
          />

          <MetricCard
            title="Resolved Cases"
            value={resolved.toString()}
            change={`${resolutionRate}%`}
            icon="✅"
            color="bg-emerald-400/10"
            description="Resolution rate"
          />

          <MetricCard
            title="High Priority"
            value={highPriority.toString()}
            change="Priority cases"
            icon="🚨"
            color="bg-rose-500/10"
            description="Needs monitoring"
          />
        </div>

        {/* SECONDARY METRICS */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <p className="text-sm text-slate-500">
              In Progress
            </p>
            <h3 className="mt-2 text-2xl font-bold text-emerald-700">
              {inProgress}
            </h3>
          </Card>

          <Card>
            <p className="text-sm text-slate-500">
              Escalated Cases
            </p>
            <h3 className="mt-2 text-2xl font-bold text-rose-400">
              {escalated}
            </h3>
          </Card>

          <Card>
            <p className="text-sm text-slate-500">
              Departments
            </p>
            <h3 className="mt-2 text-2xl font-bold text-emerald-700">
              {departments.length}
            </h3>
          </Card>
        </div>

        {/* CHART AND STATUS */}
        <div className="grid gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <SectionTitle
              title="Petition Activity"
              subtitle="Illustrative weekly petition volume"
              action={
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="rounded-lg border border-emerald-200 bg-[#F0F7F3] px-3 py-2 text-xs text-slate-600 outline-none"
                >
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
              }
            />

            <div className="flex h-56 items-end justify-between gap-3 border-b border-emerald-100 px-2 pt-5">
              {[
                { day: "Mon", value: 45 },
                { day: "Tue", value: 70 },
                { day: "Wed", value: 55 },
                { day: "Thu", value: 90 },
                { day: "Fri", value: 65 },
                { day: "Sat", value: 35 },
                { day: "Sun", value: 50 },
              ].map((item) => (
                <div
                  key={item.day}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <div
                    className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-emerald-700 to-emerald-400 transition hover:brightness-125"
                    style={{ height: `${item.value}%` }}
                    title={`${item.value} illustrative units`}
                  />
                  <span className="text-xs text-slate-500">
                    {item.day}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Sample visualization — not connected to live records.
            </p>
          </Card>

          <Card>
            <SectionTitle
              title="Case Distribution"
              subtitle="Current demo records"
            />

            <div className="space-y-5">
              {[
                {
                  name: "Pending",
                  count: pending,
                  color: "bg-amber-500",
                },
                {
                  name: "In Progress",
                  count: inProgress,
                  color: "bg-emerald-500",
                },
                {
                  name: "Resolved",
                  count: resolved,
                  color: "bg-emerald-400",
                },
                {
                  name: "Escalated",
                  count: escalated,
                  color: "bg-rose-500",
                },
              ].map((item) => (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-600">
                      {item.name}
                    </span>
                    <span className="font-semibold text-[#183B35]">
                      {item.count}
                    </span>
                  </div>
                  <ProgressBar
                    value={total ? (item.count / total) * 100 : 0}
                    color={item.color}
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* DEPARTMENT PERFORMANCE */}
        <Card>
          <SectionTitle
            title="Department Performance"
            subtitle="Illustrative resolution performance by department"
            action={
              <button
                onClick={() => setActiveTab("Departments")}
                className="text-sm font-semibold text-emerald-700 hover:text-emerald-700"
              >
                View all →
              </button>
            }
          />

          <div className="space-y-6">
            {departmentPerformance.map((dept) => (
              <div key={dept.name}>
                <div className="mb-2 flex flex-wrap justify-between gap-2">
                  <span className="text-sm font-medium text-slate-700">
                    {dept.name}
                  </span>
                  <span className="text-sm text-slate-500">
                    {dept.resolved}% resolved · {dept.workload} sample
                    assignments
                  </span>
                </div>

                <ProgressBar
                  value={dept.resolved}
                  color={dept.color}
                />
              </div>
            ))}
          </div>
        </Card>

        {/* RECENT PETITIONS */}
        <Card>
          <SectionTitle
            title="Recent Petitions"
            subtitle="Latest records in the demo system"
            action={
              <button
                onClick={() => setActiveTab("Petitions")}
                className="text-sm font-semibold text-emerald-700"
              >
                View all →
              </button>
            }
          />

          <div className="space-y-3">
            {petitions.slice(0, 4).map((petition) => (
              <button
                key={petition.id}
                onClick={() => {
                  setSelectedPetition(petition);
                  setActiveTab("Petitions");
                }}
                className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-left transition hover:border-emerald-300"
              >
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    {petition.id}
                  </p>
                  <p className="mt-1 font-semibold text-[#183B35]">
                    {petition.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {petition.location}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <PriorityBadge priority={petition.priority} />
                  <StatusBadge status={petition.status} />
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // ----------------------------------------------------------
  // PETITIONS PAGE
  // ----------------------------------------------------------

  function Petitions() {
    return (
      <div className="space-y-6">
        <Card>
          <SectionTitle
            title="Petition Management"
            subtitle="Search, filter and monitor civic grievances"
            action={
              <button
                onClick={exportCSV}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-500"
              >
                ↓ Export CSV
              </button>
            }
          />

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              Filters apply to the petition table and CSV export.
            </p>
            <button
              onClick={resetPetitionFilters}
              className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
            >
              Clear filters
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, title or location..."
              className="rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-3 text-sm text-[#183B35] outline-none focus:border-emerald-500"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-3 text-sm text-[#183B35] outline-none"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Escalated">Escalated</option>
            </select>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-xl border border-emerald-200 bg-[#F0F7F3] px-4 py-3 text-sm text-[#183B35] outline-none"
            >
              <option value="All">All departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex justify-between">
            <h3 className="font-semibold text-[#183B35]">
              Petition Records
            </h3>
            <span className="text-xs text-slate-500">
              {filteredPetitions.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-emerald-100 text-xs uppercase text-slate-500">
                  <th className="p-3">Reference</th>
                  <th className="p-3">Petition</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredPetitions.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-emerald-100 transition hover:bg-emerald-50/70"
                  >
                    <td className="p-3 font-semibold text-emerald-700">
                      {p.id}
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-[#183B35]">
                        {p.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {p.location}
                      </p>
                    </td>
                    <td className="p-3 text-slate-600">
                      {p.department}
                    </td>
                    <td className="p-3">
                      <PriorityBadge priority={p.priority} />
                    </td>
                    <td className="p-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => setSelectedPetition(p)}
                        className="rounded-lg border border-emerald-200 px-3 py-2 text-xs text-emerald-700 hover:border-emerald-500"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredPetitions.length === 0 && (
            <p className="py-10 text-center text-slate-500">
              No matching petitions found.
            </p>
          )}
        </Card>
      </div>
    );
  }

  // ----------------------------------------------------------
  // DEPARTMENTS PAGE
  // ----------------------------------------------------------

  function Departments() {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {departmentPerformance.map((dept, index) => (
            <Card key={dept.name}>
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl">
                  {["💧", "🛣️", "🧹", "⚡", "🏥", "🚔"][index]}
                </div>
                <span className="text-xs text-slate-500">
                  Department {index + 1}
                </span>
              </div>

              <h3 className="mt-5 font-bold text-[#183B35]">
                {dept.name}
              </h3>

              <p className="mt-2 text-3xl font-bold text-emerald-700">
                {dept.resolved}%
              </p>

              <p className="mb-3 text-xs text-slate-500">
                Illustrative resolution rate
              </p>

              <ProgressBar
                value={dept.resolved}
                color={dept.color}
              />

              <div className="mt-4 flex justify-between text-xs text-slate-500">
                <span>Sample workload</span>
                <span>{dept.workload}</span>
              </div>
            </Card>
          ))}
        </div>

        <Card>
          <SectionTitle
            title="Department Summary"
            subtitle="Illustrative performance indicators"
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-emerald-100 text-slate-500">
                  <th className="p-3">Department</th>
                  <th className="p-3">Resolution</th>
                  <th className="p-3">Sample workload</th>
                  <th className="p-3">Performance</th>
                </tr>
              </thead>

              <tbody>
                {departmentPerformance.map((dept) => (
                  <tr
                    key={dept.name}
                    className="border-b border-emerald-100"
                  >
                    <td className="p-3 text-[#183B35]">{dept.name}</td>
                    <td className="p-3 text-emerald-700">
                      {dept.resolved}%
                    </td>
                    <td className="p-3 text-slate-600">
                      {dept.workload}
                    </td>
                    <td className="p-3">
                      <span className="text-emerald-400">
                        {dept.resolved >= 85
                          ? "Strong"
                          : dept.resolved >= 75
                            ? "Moderate"
                            : "Needs attention"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  // ----------------------------------------------------------
  // HOTSPOTS PAGE
  // ----------------------------------------------------------

  function Hotspots() {
    return (
      <div className="space-y-6">
        <Card>
          <SectionTitle
            title="Civic Hotspot Monitoring"
            subtitle="Sample complaint concentrations across Chennai"
          />

          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="text-3xl">🗺️</span>
              <div>
                <h3 className="font-bold text-[#183B35]">
                  Chennai Civic Overview
                </h3>
                <p className="text-xs text-slate-500">
                  Illustrative hotspot data, not a live geographic map
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {hotspotData.map((spot) => (
                <div
                  key={spot.area}
                  className="rounded-xl border border-emerald-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-[#183B35]">
                      {spot.area}
                    </h4>
                    <span
                      className={`h-3 w-3 rounded-full ${
                        spot.level === "High"
                          ? "bg-rose-500"
                          : spot.level === "Medium"
                            ? "bg-amber-500"
                            : "bg-emerald-400"
                      }`}
                    />
                  </div>

                  <p className="mt-3 text-3xl font-bold text-emerald-700">
                    {spot.complaints}
                  </p>
                  <p className="text-xs text-slate-500">
                    Sample complaints
                  </p>
                  <p className="mt-3 text-sm text-slate-600">
                    {spot.category}
                  </p>
                  <span className="mt-2 inline-block text-xs text-slate-500">
                    {spot.level} concentration
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle
            title="Area-wise Complaint Concentration"
            subtitle="Ranked using sample records"
          />

          <div className="space-y-5">
            {hotspotData.map((spot) => (
              <div key={spot.area}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-[#183B35]">{spot.area}</span>
                  <span className="text-slate-500">
                    {spot.complaints}
                  </span>
                </div>

                <ProgressBar
                  value={(spot.complaints / 30) * 100}
                  color={
                    spot.level === "High"
                      ? "bg-rose-500"
                      : spot.level === "Medium"
                        ? "bg-amber-500"
                        : "bg-emerald-400"
                  }
                />
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // ----------------------------------------------------------
  // AI INSIGHTS PAGE
  // ----------------------------------------------------------

  function AIInsights() {
    return (
      <div className="space-y-6">
        <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 to-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                URBAI Intelligence
              </span>
              <h2 className="mt-3 text-2xl font-bold text-[#183B35]">
                City Intelligence Centre
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                A preview of how AI can support administrators
                in understanding civic complaints, priorities,
                and emerging trends.
              </p>
            </div>

            <div className="text-5xl">✦</div>
          </div>
        </Card>

        <div className="grid gap-5 md:grid-cols-2">
          {[
            {
              name: "LINGUA",
              title: "Language Intelligence",
              icon: "🌐",
              description:
                "Identify complaint languages and prepare multilingual text for processing.",
              status: "Demo preview",
              color: "text-emerald-700",
            },
            {
              name: "TRIAGE",
              title: "Complaint Classification",
              icon: "🧠",
              description:
                "Suggest a department, summarize a complaint and estimate urgency.",
              status: "Demo preview",
              color: "text-emerald-700",
            },
            {
              name: "CONNECT",
              title: "Duplicate Detection",
              icon: "🔗",
              description:
                "Find potentially related petitions using semantic similarity.",
              status: "Demo preview",
              color: "text-amber-400",
            },
            {
              name: "PULSE",
              title: "Civic Trend Detection",
              icon: "📈",
              description:
                "Identify complaint clusters by locality, category and time.",
              status: "Demo preview",
              color: "text-emerald-400",
            },
            {
              name: "EVIDENCE",
              title: "Explainable AI",
              icon: "🔍",
              description:
                "Show supporting phrases behind suggested classification and urgency.",
              status: "Demo preview",
              color: "text-pink-400",
            },
            {
              name: "COPILOT",
              title: "Administrator Assistant",
              icon: "🤖",
              description:
                "A future natural-language assistant for authorised city officials.",
              status: "Backend pending",
              color: "text-emerald-700",
            },
          ].map((module) => (
            <Card key={module.name}>
              <div className="flex items-center justify-between">
                <span className="text-3xl">{module.icon}</span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs text-slate-500">
                  {module.status}
                </span>
              </div>

              <p className={`mt-4 text-sm font-bold ${module.color}`}>
                {module.name}
              </p>

              <h3 className="mt-1 text-lg font-bold text-[#183B35]">
                {module.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {module.description}
              </p>
            </Card>
          ))}
        </div>

        <Card>
          <SectionTitle
            title="Priority Distribution"
            subtitle="Based on the current demo petitions"
          />

          {(["High", "Medium", "Low"] as Priority[]).map(
            (priority) => {
              const count = petitions.filter(
                (p) => p.priority === priority
              ).length;

              return (
                <div key={priority} className="mb-5">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-600">
                      {priority} priority
                    </span>
                    <span className="text-[#183B35]">{count}</span>
                  </div>

                  <ProgressBar
                    value={
                      total > 0 ? (count / total) * 100 : 0
                    }
                    color={
                      priority === "High"
                        ? "bg-rose-500"
                        : priority === "Medium"
                          ? "bg-amber-500"
                          : "bg-emerald-400"
                    }
                  />
                </div>
              );
            }
          )}
        </Card>
      </div>
    );
  }

  // ----------------------------------------------------------
  // ACTIVITY PAGE
  // ----------------------------------------------------------

  function Activity() {
    return (
      <Card>
        <SectionTitle
          title="Recent System Activity"
          subtitle="Illustrative platform activity timeline"
        />

        <div className="space-y-7">
          {activity.map((item, index) => (
            <div key={index} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                {item.icon}
              </div>

              <div className="flex-1 border-b border-emerald-100 pb-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-semibold text-[#183B35]">
                    {item.title}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {item.time}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  // ----------------------------------------------------------
  // SELECTED PETITION DETAILS
  // ----------------------------------------------------------

  function PetitionModal() {
    if (!selectedPetition) return null;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        onClick={() => setSelectedPetition(null)}
      >
        <div
          className="w-full max-w-xl rounded-2xl border border-emerald-200 bg-white p-6 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-emerald-700">
                {selectedPetition.id}
              </p>
              <h2 className="mt-2 text-xl font-bold text-[#183B35]">
                {selectedPetition.title}
              </h2>
            </div>

            <button
              onClick={() => setSelectedPetition(null)}
              className="rounded-lg px-3 py-1 text-xl text-slate-500 hover:bg-emerald-50"
              aria-label="Close petition details"
            >
              ×
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F0F7F3] p-4">
              <p className="text-xs text-slate-500">Department</p>
              <p className="mt-2 text-sm font-semibold text-[#183B35]">
                {selectedPetition.department}
              </p>
            </div>

            <div className="rounded-xl bg-[#F0F7F3] p-4">
              <p className="text-xs text-slate-500">Location</p>
              <p className="mt-2 text-sm font-semibold text-[#183B35]">
                {selectedPetition.location}
              </p>
            </div>

            <div className="rounded-xl bg-[#F0F7F3] p-4">
              <p className="text-xs text-slate-500">Date</p>
              <p className="mt-2 text-sm font-semibold text-[#183B35]">
                {selectedPetition.date}
              </p>
            </div>

            <div className="rounded-xl bg-[#F0F7F3] p-4">
              <p className="text-xs text-slate-500">Priority</p>
              <div className="mt-2">
                <PriorityBadge
                  priority={selectedPetition.priority}
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold text-[#183B35]">
              Administrative status
            </p>

            <select
              value={selectedPetition.status}
              onChange={(e) =>
                updateStatus(
                  selectedPetition.id,
                  e.target.value as PetitionStatus
                )
              }
              className="w-full rounded-xl border border-emerald-200 bg-[#F0F7F3] p-3 text-sm text-[#183B35] outline-none focus:border-emerald-500"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Escalated">Escalated</option>
            </select>

            <p className="mt-2 text-xs text-amber-400">
              Demo action only. Changes are stored in page state
              and are not sent to a backend.
            </p>
          </div>

          <button
            onClick={() => setSelectedPetition(null)}
            className="mt-6 w-full rounded-xl bg-emerald-600 py-3 font-bold text-slate-950 hover:bg-emerald-500"
          >
            Close Details
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // MAIN PAGE RENDER
  // ==========================================================

  return (
    <main className="min-h-screen bg-[#F0F7F3] text-[#183B35]">
      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 lg:px-8">
          <button
            onClick={() => setActiveTab("Overview")}
            className="text-3xl font-black tracking-tight"
          >
            URB<span className="text-emerald-700">AI</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#183B35]">
                City Administrator
              </p>
              <p className="text-xs text-slate-500">
                Demo account
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 font-bold text-emerald-700">
              AD
            </div>

            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative rounded-xl border border-emerald-200 p-3 text-lg hover:border-emerald-500"
              aria-label="Toggle notifications"
            >
              🔔
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
            </button>

            <button
              onClick={signOut}
              className="rounded-xl border border-emerald-200 px-4 py-2 text-sm text-slate-600 transition hover:border-rose-400 hover:text-rose-400"
            >
              Sign out
            </button>
          </div>
        </div>

        {showNotifications && (
          <div className="absolute right-5 top-full mt-2 w-80 rounded-xl border border-emerald-200 bg-white p-5 shadow-2xl">
            <h3 className="font-bold text-[#183B35]">Notifications</h3>
            <p className="mt-3 text-sm text-slate-500">
              New petition received in Anna Nagar.
            </p>
            <p className="mt-3 text-sm text-slate-500">
              One high-priority case requires review.
            </p>
          </div>
        )}
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        {/* SIDEBAR */}
        <aside className="hidden min-h-[calc(100vh-73px)] w-64 shrink-0 border-r border-emerald-100 bg-[#183B35] p-5 lg:block">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-emerald-100">
            Administration
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeTab === item.name
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "text-emerald-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
                {activeTab === item.name && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-emerald-500" />
                )}
              </button>
            ))}
          </nav>

          <div className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-4">
            <span className="text-2xl">✦</span>
            <h3 className="mt-3 font-bold text-white">
              URBAI Intelligence
            </h3>
            <p className="mt-2 text-xs leading-5 text-emerald-100">
              AI-supported civic administration with human
              oversight.
            </p>
          </div>

          <div className="mt-8 border-t border-emerald-100 pt-5">
            <p className="text-xs text-emerald-100">
              Platform status
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-xs text-emerald-100">
                Demo mode · Backend pending
              </span>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="min-w-0 flex-1 px-5 py-8 lg:px-8">
          {/* PAGE HEADER */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                CITY ADMINISTRATION
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                {activeTab === "Overview"
                  ? "Administrator Dashboard"
                  : activeTab}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Monitor civic services, petitions and citywide
                performance.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-white px-4 py-3">
              <p className="text-xs text-slate-500">
                Current workspace
              </p>
              <p className="mt-1 text-sm font-semibold text-emerald-700">
                Chennai · Demo
              </p>
            </div>
          </div>

          {/* MOBILE NAVIGATION */}
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.name)}
                className={`shrink-0 rounded-lg px-4 py-2 text-xs font-semibold ${
                  activeTab === item.name
                    ? "bg-emerald-600 text-slate-950"
                    : "bg-emerald-50 text-slate-600"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* TAB CONTENT */}
          {activeTab === "Overview" && <Overview />}
          {activeTab === "Petitions" && <Petitions />}
          {activeTab === "Departments" && <Departments />}
          {activeTab === "Hotspots" && <Hotspots />}
          {activeTab === "AI Insights" && <AIInsights />}
          {activeTab === "Activity" && <Activity />}

          {/* FOOTER */}
          <footer className="mt-12 border-t border-emerald-100 py-6 text-center">
            <p className="text-xs text-slate-500">
              © 2026 URBAI · Urban Intelligence, Powered by AI
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Administrator demo dashboard · Sample data only
            </p>
          </footer>
        </section>
      </div>

      {/* PETITION DETAIL MODAL */}
      <PetitionModal />
    </main>
  );
}


/* ============================================================================
   URBAI ADMIN DASHBOARD — IMPLEMENTATION NOTES
   ----------------------------------------------------------------------------
   This dashboard intentionally keeps the original page structure and the six
   original navigation areas: Overview, Petitions, Departments, Hotspots, AI
   Insights and Activity. The additions below are developer-facing notes for
   the student team. They do not claim that the demo is connected to a live API.

   VISUAL SYSTEM
   ----------------------------------------------------------------------------
   Primary background: #F0F7F3 (soft mint)
   Surface:           #FFFFFF (white)
   Primary green:     #168653 (emerald)
   Deep green:        #183B35 (forest)
   Supporting text:   slate neutral tones

   Keep the forest tone for navigation and high-emphasis headings. Use white
   for cards and tables. Use mint for subtle selected states and hover surfaces.
   Amber, rose and green remain reserved for status and priority communication.

   DATA AND BACKEND BOUNDARY
   ----------------------------------------------------------------------------
   The records in this page are illustrative sample data. They are not live
   citizen submissions. The localStorage persistence added to the demo helps
   preserve status changes in one browser, but it is not a database and it does
   not synchronize across users, devices, or the citizen and department portals.

   Before a real deployment, replace the local demo data source with the team's
   authenticated FastAPI endpoints. The server must verify the administrator's
   identity and permissions for every protected operation. A client-side role
   cookie or sessionStorage value is only a navigation convenience and must
   never be treated as proof of authorization.

   SUGGESTED API CONTRACTS (FOR BACKEND INTEGRATION)
   ----------------------------------------------------------------------------
   GET    /api/admin/analytics
          Returns aggregate counts, resolution rate, department metrics and
          timestamp metadata calculated from authorised records.

   GET    /api/admin/petitions
          Returns a paginated list of petitions visible to the administrator.
          Suggested query fields: search, status, department, priority, page.

   GET    /api/admin/hotspots
          Returns geographic aggregates with locality, category, count, period
          and the method used to calculate a hotspot.

   PATCH  /api/admin/petitions/{petition_id}/status
          Updates a petition status after server-side permission checks. The
          response should include the new status and an audit event identifier.

   GET    /api/admin/activity
          Returns an audit-safe activity feed with actor role, action, timestamp
          and a petition reference where appropriate. Avoid exposing private
          citizen contact details in administrator activity summaries.

   GET    /api/admin/departments/performance
          Returns department-level workload and resolution metrics for a clearly
          defined reporting window. Include denominators and data timestamps.

   MODULE RESPONSIBILITIES
   ----------------------------------------------------------------------------
   LINGUA
   Detects the language of a submitted grievance and prepares multilingual text
   for downstream processing. The interface should show the detected language
   and allow a human to inspect the original complaint. Never silently replace
   the original citizen text with a translation.

   TRIAGE
   Suggests a department, priority and concise summary. These are decision
   support outputs, not final administrative decisions. Keep the clerk review
   step in the workflow and record any human correction.

   CONNECT
   Finds potentially related petitions using semantic similarity. A similarity
   match is a suggestion, not proof that two complaints are duplicates. Show
   the related records and let an authorised clerk confirm or reject the link.

   PULSE
   Identifies patterns by locality, complaint category and time period. A hotspot
   must be calculated from real, timestamped records before being presented as
   a live civic trend. This page's current hotspot values are sample values.

   EVIDENCE
   Explains which phrases or facts support an AI classification or urgency
   suggestion. The explanation should be traceable to the submitted complaint
   and should not invent evidence that was not present in the source text.

   COPILOT
   Supports natural-language questions from authorised officials. It should
   retrieve data from permission-checked backend queries, show the period and
   scope of the answer, and say when the requested information is unavailable.
   It must not invent counts or claim a petition was resolved without a recorded
   status update.

   PETITION STATUS GUIDANCE
   ----------------------------------------------------------------------------
   Pending:      Awaiting review or assignment.
   In Progress:  Assigned and being worked on by the responsible department.
   Resolved:     The department has recorded a resolution update.
   Escalated:    The case requires higher-level review or urgent intervention.

   Keep status transitions auditable. For production, the server should record
   who changed a status, when it changed, the previous value and the new value.
   Do not let a dashboard-only state change masquerade as a persisted update.

   ACCESSIBILITY AND RESPONSIVE DESIGN
   ----------------------------------------------------------------------------
   Buttons should have visible focus styles and meaningful accessible labels.
   Tables should remain horizontally scrollable on narrow screens. Avoid using
   colour alone to communicate priority or status; retain the visible text badge.
   Ensure text contrast remains readable on both white cards and the dark forest
   navigation rail. Keep touch targets comfortably sized for mobile users.

   DATA QUALITY CHECKLIST
   ----------------------------------------------------------------------------
   * Display a clear reporting period for all aggregate metrics.
   * Distinguish zero from missing or unavailable values.
   * Avoid mixing sample and live records in the same chart without a label.
   * Keep petition identifiers stable across portals.
   * Preserve original complaint text and record translations separately.
   * Track model version and confidence for AI-generated suggestions.
   * Allow staff to correct department and priority suggestions.
   * Record duplicate confirmation as a human-reviewed relationship.
   * Keep personally identifying information out of public dashboards.
   * Use synthetic data for hackathon demonstrations and screenshots.

   TESTING CHECKLIST
   ----------------------------------------------------------------------------
   * Verify all six navigation tabs render without errors.
   * Search by petition ID, title and locality.
   * Combine search with status and department filters.
   * Clear filters and verify the full sample list returns.
   * Export the filtered records and inspect the generated CSV.
   * Open a petition and change its status.
   * Refresh the browser and verify the local demo status is restored.
   * Reset demo data and verify the initial sample records return.
   * Test the layout at mobile, tablet and desktop widths.
   * Confirm sign-out returns to the login page.
   * Confirm backend permissions are enforced independently of this UI.

   HACKATHON DEMONSTRATION FLOW
   ----------------------------------------------------------------------------
   1. Submit a synthetic citizen grievance in the citizen portal.
   2. Show the AI's language and triage suggestions.
   3. Open the clerk portal and review the proposed routing.
   4. Confirm or correct the department and priority.
   5. Open the department portal and record a progress update.
   6. Return to the citizen portal and show the updated status.
   7. Open this administrator dashboard and review aggregate trends.

   The intended architecture is a distributed client-server application. The
   portals share one backend and one authoritative database. This administrator
   page is one client of that system; it should not become a separate source of
   truth. Keep business rules and access checks on the server.

   MAINTENANCE NOTES
   ----------------------------------------------------------------------------
   Prefer small, reviewable changes to this page. Keep reusable badge, card and
   progress components near the top of the file until the team is ready to move
   them into a shared components directory. Keep API request code in a dedicated
   frontend library rather than scattering fetch calls through visual sections.

   When adding a new metric, document its numerator, denominator, reporting
   window and data source. When adding a new chart, provide an accessible text
   equivalent. When adding a new admin action, confirm that the backend exposes
   a permission-checked endpoint and writes an audit record.

   This notes block is intentionally non-executable. It documents the intended
   boundary between the current synthetic demo and the future integrated URBAI
   system so that judges and teammates are not misled about implementation.
   ============================================================================ */

/*
  INTEGRATION NOTE: Citizen portal
  The citizen portal owns submission and tracking experiences. The administrator
  view should consume the same petition identifier and status returned by the API.
  Do not generate a second identifier in the browser. Keep the submitted text
  immutable and attach translations or summaries as separate derived fields.
*/

/*
  INTEGRATION NOTE: Clerk portal
  The clerk is the human review point for AI-assisted routing. The administrator
  can monitor queue sizes, but should not bypass clerk approval by silently
  assigning a department from this dashboard. Record approval and correction
  events with the authenticated staff identity on the server.
*/

/*
  INTEGRATION NOTE: Department portal
  Department staff should see only the cases assigned to their department. A
  department status update should be reflected in the citizen tracking view and
  in administrator analytics after the backend confirms the write operation.
*/

/*
  INTEGRATION NOTE: Administrator permissions
  Administrator analytics may contain sensitive operational information. Apply
  server-side role checks to every endpoint and return only fields required by
  the current screen. Frontend route guards improve navigation but are not a
  security boundary. Never put API secrets in browser code or public variables.
*/

/*
  INTEGRATION NOTE: Synthetic data
  All sample petitions in this prototype are fictional. Do not replace them with
  real citizen records for a public hackathon demo. If the team imports public
  datasets for model evaluation, document the source, licence, transformations
  and any limitations before combining them with synthetic examples.
*/

/*
  INTEGRATION NOTE: Model evaluation
  Report department classification and priority performance on a held-out test
  set. Include precision, recall and F1 alongside accuracy. Inspect confusion
  between related departments and test English, Tamil, Hindi and code-mixed
  complaints separately where the dataset supports those languages.
*/

/*
  INTEGRATION NOTE: Explainability
  Evidence shown to staff should quote or highlight text from the original
  petition. Do not present generated rationales as verified facts. Store the
  model output, model version and human decision separately for auditability.
*/

/*
  INTEGRATION NOTE: Hotspot interpretation
  A high complaint count may reflect population, reporting access or a temporary
  event rather than service failure alone. Provide the date range and category
  behind each hotspot, and avoid drawing causal conclusions from counts alone.
*/

/*
  INTEGRATION NOTE: Operational reporting
  Department resolution percentages need a clearly defined denominator. Exclude
  cancelled or duplicate records only according to an agreed reporting rule.
  Display the last-updated timestamp returned by the backend when integrated.
*/

/*
  INTEGRATION NOTE: Error handling
  When API integration is added, show loading, empty, success and error states.
  Retry only safe requests automatically. For status updates, prevent duplicate
  submissions and display the server's confirmed result before showing success.
*/

/*
  INTEGRATION NOTE: Citizen portal
  The citizen portal owns submission and tracking experiences. The administrator
  view should consume the same petition identifier and status returned by the API.
  Do not generate a second identifier in the browser. Keep the submitted text
  immutable and attach translations or summaries as separate derived fields.
*/

/*
  INTEGRATION NOTE: Clerk portal
  The clerk is the human review point for AI-assisted routing. The administrator
  can monitor queue sizes, but should not bypass clerk approval by silently
  assigning a department from this dashboard. Record approval and correction
  events with the authenticated staff identity on the server.
*/

/*
  INTEGRATION NOTE: Department portal
  Department staff should see only the cases assigned to their department. A
  department status update should be reflected in the citizen tracking view and
  in administrator analytics after the backend confirms the write operation.
*/

/*
  INTEGRATION NOTE: Administrator permissions
  Administrator analytics may contain sensitive operational information. Apply
  server-side role checks to every endpoint and return only fields required by
  the current screen. Frontend route guards improve navigation but are not a
  security boundary. Never put API secrets in browser code or public variables.
*/

/*
  INTEGRATION NOTE: Synthetic data
  All sample petitions in this prototype are fictional. Do not replace them with
  real citizen records for a public hackathon demo. If the team imports public
  datasets for model evaluation, document the source, licence, transformations
  and any limitations before combining them with synthetic examples.
*/

/*
  INTEGRATION NOTE: Model evaluation
  Report department classification and priority performance on a held-out test
  set. Include precision, recall and F1 alongside accuracy. Inspect confusion
  between related departments and test English, Tamil, Hindi and code-mixed
  complaints separately where the dataset supports those languages.
*/

/*
  INTEGRATION NOTE: Explainability
  Evidence shown to staff should quote or highlight text from the original
  petition. Do not present generated rationales as verified facts. Store the
  model output, model version and human decision separately for auditability.
*/

/*
  INTEGRATION NOTE: Hotspot interpretation
  A high complaint count may reflect population, reporting access or a temporary
  event rather than service failure alone. Provide the date range and category
  behind each hotspot, and avoid drawing causal conclusions from counts alone.
*/

/*
  INTEGRATION NOTE: Operational reporting
  Department resolution percentages need a clearly defined denominator. Exclude
  cancelled or duplicate records only according to an agreed reporting rule.
  Display the last-updated timestamp returned by the backend when integrated.
*/

/*
  INTEGRATION NOTE: Error handling
  When API integration is added, show loading, empty, success and error states.
  Retry only safe requests automatically. For status updates, prevent duplicate
  submissions and display the server's confirmed result before showing success.
*/

/*
  INTEGRATION NOTE: Citizen portal
  The citizen portal owns submission and tracking experiences. The administrator
  view should consume the same petition identifier and status returned by the API.
  Do not generate a second identifier in the browser. Keep the submitted text
  immutable and attach translations or summaries as separate derived fields.
*/

/*
  INTEGRATION NOTE: Clerk portal
  The clerk is the human review point for AI-assisted routing. The administrator
  can monitor queue sizes, but should not bypass clerk approval by silently
  assigning a department from this dashboard. Record approval and correction
  events with the authenticated staff identity on the server.
*/

/*
  INTEGRATION NOTE: Department portal
  Department staff should see only the cases assigned to their department. A
  department status update should be reflected in the citizen tracking view and
  in administrator analytics after the backend confirms the write operation.
*/

/*
  INTEGRATION NOTE: Administrator permissions
  Administrator analytics may contain sensitive operational information. Apply
  server-side role checks to every endpoint and return only fields required by
  the current screen. Frontend route guards improve navigation but are not a
  security boundary. Never put API secrets in browser code or public variables.
*/

/*
  INTEGRATION NOTE: Synthetic data
  All sample petitions in this prototype are fictional. Do not replace them with
  real citizen records for a public hackathon demo. If the team imports public
  datasets for model evaluation, document the source, licence, transformations
  and any limitations before combining them with synthetic examples.
*/

/*
  INTEGRATION NOTE: Model evaluation
  Report department classification and priority performance on a held-out test
  set. Include precision, recall and F1 alongside accuracy. Inspect confusion
  between related departments and test English, Tamil, Hindi and code-mixed
  complaints separately where the dataset supports those languages.
*/

/*
  INTEGRATION NOTE: Explainability
  Evidence shown to staff should quote or highlight text from the original
  petition. Do not present generated rationales as verified facts. Store the
  model output, model version and human decision separately for auditability.
*/

/*
  INTEGRATION NOTE: Hotspot interpretation
  A high complaint count may reflect population, reporting access or a temporary
  event rather than service failure alone. Provide the date range and category
  behind each hotspot, and avoid drawing causal conclusions from counts alone.
*/

/*
  INTEGRATION NOTE: Operational reporting
  Department resolution percentages need a clearly defined denominator. Exclude
  cancelled or duplicate records only according to an agreed reporting rule.
  Display the last-updated timestamp returned by the backend when integrated.
*/

/*
  INTEGRATION NOTE: Error handling
  When API integration is added, show loading, empty, success and error states.
  Retry only safe requests automatically. For status updates, prevent duplicate
  submissions and display the server's confirmed result before showing success.
*/

/*
  INTEGRATION NOTE: Citizen portal
  The citizen portal owns submission and tracking experiences. The administrator
  view should consume the same petition identifier and status returned by the API.
  Do not generate a second identifier in the browser. Keep the submitted text
  immutable and attach translations or summaries as separate derived fields.
*/

/*
  INTEGRATION NOTE: Clerk portal
  The clerk is the human review point for AI-assisted routing. The administrator
  can monitor queue sizes, but should not bypass clerk approval by silently
  assigning a department from this dashboard. Record approval and correction
  events with the authenticated staff identity on the server.
*/

/*
  INTEGRATION NOTE: Department portal
  Department staff should see only the cases assigned to their department. A
  department status update should be reflected in the citizen tracking view and
  in administrator analytics after the backend confirms the write operation.
*/

/*
  INTEGRATION NOTE: Administrator permissions
  Administrator analytics may contain sensitive operational information. Apply
  server-side role checks to every endpoint and return only fields required by
  the current screen. Frontend route guards improve navigation but are not a
  security boundary. Never put API secrets in browser code or public variables.
*/

/*
  INTEGRATION NOTE: Synthetic data
  All sample petitions in this prototype are fictional. Do not replace them with
  real citizen records for a public hackathon demo. If the team imports public
  datasets for model evaluation, document the source, licence, transformations
  and any limitations before combining them with synthetic examples.
*/

/*
  INTEGRATION NOTE: Model evaluation
  Report department classification and priority performance on a held-out test
  set. Include precision, recall and F1 alongside accuracy. Inspect confusion
  between related departments and test English, Tamil, Hindi and code-mixed
  complaints separately where the dataset supports those languages.
*/

/*
  INTEGRATION NOTE: Explainability
  Evidence shown to staff should quote or highlight text from the original
  petition. Do not present generated rationales as verified facts. Store the
  model output, model version and human decision separately for auditability.
*/

/*
  INTEGRATION NOTE: Hotspot interpretation
  A high complaint count may reflect population, reporting access or a temporary
  event rather than service failure alone. Provide the date range and category
  behind each hotspot, and avoid drawing causal conclusions from counts alone.
*/

/*
  INTEGRATION NOTE: Operational reporting
  Department resolution percentages need a clearly defined denominator. Exclude
  cancelled or duplicate records only according to an agreed reporting rule.
  Display the last-updated timestamp returned by the backend when integrated.
*/

/*
  INTEGRATION NOTE: Error handling
  When API integration is added, show loading, empty, success and error states.
  Retry only safe requests automatically. For status updates, prevent duplicate
  submissions and display the server's confirmed result before showing success.
*/

/*
  INTEGRATION NOTE: Citizen portal
  The citizen portal owns submission and tracking experiences. The administrator
  view should consume the same petition identifier and status returned by the API.
  Do not generate a second identifier in the browser. Keep the submitted text
  immutable and attach translations or summaries as separate derived fields.
*/

/*
  INTEGRATION NOTE: Clerk portal
  The clerk is the human review point for AI-assisted routing. The administrator
  can monitor queue sizes, but should not bypass clerk approval by silently
  assigning a department from this dashboard. Record approval and correction
  events with the authenticated staff identity on the server.
*/

/*
  INTEGRATION NOTE: Department portal
  Department staff should see only the cases assigned to their department. A
  department status update should be reflected in the citizen tracking view and
  in administrator analytics after the backend confirms the write operation.
*/

/*
  INTEGRATION NOTE: Administrator permissions
  Administrator analytics may contain sensitive operational information. Apply
  server-side role checks to every endpoint and return only fields required by
  the current screen. Frontend route guards improve navigation but are not a
  security boundary. Never put API secrets in browser code or public variables.
*/

/*
  INTEGRATION NOTE: Synthetic data
  All sample petitions in this prototype are fictional. Do not replace them with
  real citizen records for a public hackathon demo. If the team imports public
  datasets for model evaluation, document the source, licence, transformations
  and any limitations before combining them with synthetic examples.
*/

/*
  INTEGRATION NOTE: Model evaluation
  Report department classification and priority performance on a held-out test
  set. Include precision, recall and F1 alongside accuracy. Inspect confusion
  between related departments and test English, Tamil, Hindi and code-mixed
  complaints separately where the dataset supports those languages.
*/

/* URBAI handoff reminder: keep demo records labelled, protect citizen data, and enforce roles on the backend. */

/* URBAI handoff reminder: keep demo records labelled, protect citizen data, and enforce roles on the backend. */

/* URBAI handoff reminder: keep demo records labelled, protect citizen data, and enforce roles on the backend. */

/* URBAI handoff reminder: keep demo records labelled, protect citizen data, and enforce roles on the backend. */

/* URBAI handoff reminder: keep demo records labelled, protect citizen data, and enforce roles on the backend. */

/* URBAI handoff reminder: keep demo records labelled, protect citizen data, and enforce roles on the backend. */

/* URBAI handoff reminder: keep demo records labelled, protect citizen data, and enforce roles on the backend. */

/* URBAI handoff reminder: keep demo records labelled, protect citizen data, and enforce roles on the backend. */
