
export type ComplaintStatus =
  | "Pending Review"
  | "Approved"
  | "In Progress"
  | "Resolved"
  | "Rejected";

export type Priority = "Low" | "Medium" | "High" | "Critical";

export type Department =
  | "Water Department"
  | "Roads and Infrastructure"
  | "Electricity Department"
  | "Sanitation Department"
  | "Public Health Department"
  | "Police Department";

export interface Complaint {
  id: string;
  title: string;
  description: string;
  location: string;
  department: Department;
  priority: Priority;
  status: ComplaintStatus;
  citizenEmail: string;
  citizenName: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  clerkNote?: string;
  resolutionNote?: string;
  aiAnalysis: {
    language: string;
    confidence: number;
    summary: string;
    evidence: string[];
    duplicateId?: string;
  };
  history: {
    status: ComplaintStatus;
    note: string;
    date: string;
    updatedBy: string;
  }[];
}

const STORAGE_KEY = "urbai_complaints_v1";
const EVENT_NAME = "urbai_complaints_updated";

const departments: Department[] = [
  "Water Department",
  "Roads and Infrastructure",
  "Electricity Department",
  "Sanitation Department",
  "Public Health Department",
  "Police Department",
];

const demoComplaints: Complaint[] = [
  {
    id: "URB-2026-101",
    title: "Major water leakage near residential street",
    description:
      "A large water pipeline has been leaking continuously for two days. Water is flooding the road and affecting nearby houses.",
    location: "Anna Nagar, Chennai",
    department: "Water Department",
    priority: "High",
    status: "Pending Review",
    citizenEmail: "citizen@urbai.demo",
    citizenName: "Demo Citizen",
    createdAt: "2026-12-17T08:30:00.000Z",
    updatedAt: "2026-12-17T08:30:00.000Z",
    aiAnalysis: {
      language: "English",
      confidence: 96,
      summary: "Continuous pipeline leakage causing road flooding.",
      evidence: [
        "pipeline",
        "leaking continuously",
        "flooding the road",
      ],
    },
    history: [
      {
        status: "Pending Review",
        note: "Complaint submitted.",
        date: "2026-12-17T08:30:00.000Z",
        updatedBy: "Citizen",
      },
    ],
  },
  {
    id: "URB-2026-102",
    title: "Damaged road causing traffic problems",
    description:
      "Several potholes have appeared on the main road, making travel difficult and unsafe.",
    location: "Adyar, Chennai",
    department: "Roads and Infrastructure",
    priority: "Medium",
    status: "Pending Review",
    citizenEmail: "citizen@urbai.demo",
    citizenName: "Demo Citizen",
    createdAt: "2026-12-17T09:00:00.000Z",
    updatedAt: "2026-12-17T09:00:00.000Z",
    aiAnalysis: {
      language: "English",
      confidence: 93,
      summary: "Damaged road surface and potholes affecting traffic.",
      evidence: ["potholes", "main road", "unsafe"],
    },
    history: [
      {
        status: "Pending Review",
        note: "Complaint submitted.",
        date: "2026-12-17T09:00:00.000Z",
        updatedBy: "Citizen",
      },
    ],
  },
  {
    id: "URB-2026-103",
    title: "Garbage accumulation in public area",
    description:
      "Garbage has not been collected from the public area for several days.",
    location: "Velachery, Chennai",
    department: "Sanitation Department",
    priority: "Medium",
    status: "Pending Review",
    citizenEmail: "citizen@urbai.demo",
    citizenName: "Demo Citizen",
    createdAt: "2026-12-17T10:00:00.000Z",
    updatedAt: "2026-12-17T10:00:00.000Z",
    aiAnalysis: {
      language: "English",
      confidence: 94,
      summary: "Accumulated waste requires collection.",
      evidence: ["garbage", "not been collected", "public area"],
    },
    history: [
      {
        status: "Pending Review",
        note: "Complaint submitted.",
        date: "2026-12-17T10:00:00.000Z",
        updatedBy: "Citizen",
      },
    ],
  },
  {
    id: "URB-2026-104",
    title: "Streetlight not functioning",
    description:
      "The streetlight near the residential road has stopped working.",
    location: "Thoraipakkam, Chennai",
    department: "Electricity Department",
    priority: "Low",
    status: "Pending Review",
    citizenEmail: "citizen@urbai.demo",
    citizenName: "Demo Citizen",
    createdAt: "2026-12-17T11:00:00.000Z",
    updatedAt: "2026-12-17T11:00:00.000Z",
    aiAnalysis: {
      language: "English",
      confidence: 91,
      summary: "Non-functional streetlight requires inspection.",
      evidence: ["streetlight", "stopped working"],
    },
    history: [
      {
        status: "Pending Review",
        note: "Complaint submitted.",
        date: "2026-12-17T11:00:00.000Z",
        updatedBy: "Citizen",
      },
    ],
  },
];

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function notifyUpdate(): void {
  if (!isBrowser()) return;

  window.dispatchEvent(new Event(EVENT_NAME));
}

function saveComplaints(complaints: Complaint[]): void {
  if (!isBrowser()) return;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  notifyUpdate();
}

export function initializeDemoData(): void {
  if (!isBrowser()) return;

  const existing = localStorage.getItem(STORAGE_KEY);

  if (!existing) {
    saveComplaints(demoComplaints);
  }
}

export function getComplaints(): Complaint[] {
  if (!isBrowser()) return [];

  initializeDemoData();

  try {
    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) return [];

    const parsed = JSON.parse(data);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not read URBAI complaints:", error);
    return [];
  }
}

export function getComplaintById(
  id: string
): Complaint | undefined {
  return getComplaints().find((complaint) => complaint.id === id);
}

export function getCitizenComplaints(
  email: string
): Complaint[] {
  return getComplaints().filter(
    (complaint) =>
      complaint.citizenEmail.toLowerCase() === email.toLowerCase()
  );
}

export function getDepartmentComplaints(
  department: Department
): Complaint[] {
  return getComplaints().filter(
    (complaint) =>
      complaint.department === department &&
      complaint.status !== "Pending Review" &&
      complaint.status !== "Rejected"
  );
}

export function getPendingComplaints(): Complaint[] {
  return getComplaints().filter(
    (complaint) => complaint.status === "Pending Review"
  );
}

export function generateComplaintId(): string {
  const year = new Date().getFullYear();
  const complaints = getComplaints();

  const numbers = complaints
    .map((complaint) => {
      const match = complaint.id.match(/URB-\d+-(\d+)/);
      return match ? Number(match[1]) : 0;
    });

  const nextNumber = Math.max(0, ...numbers) + 1;

  return `URB-${year}-${String(nextNumber).padStart(3, "0")}`;
}

export function createComplaint(
  input: {
    title: string;
    description: string;
    location: string;
    citizenEmail: string;
    citizenName: string;
    department?: Department;
  }
): Complaint {
  const complaints = getComplaints();
  const now = new Date().toISOString();

  const department =
    input.department || "Water Department";

  const complaint: Complaint = {
    id: generateComplaintId(),
    title: input.title.trim(),
    description: input.description.trim(),
    location: input.location.trim(),
    department,
    priority: "Medium",
    status: "Pending Review",
    citizenEmail: input.citizenEmail.trim().toLowerCase(),
    citizenName: input.citizenName.trim(),
    createdAt: now,
    updatedAt: now,
    aiAnalysis: {
      language: "English",
      confidence: 85,
      summary: input.description.trim().slice(0, 180),
      evidence: [],
    },
    history: [
      {
        status: "Pending Review",
        note: "Complaint submitted successfully.",
        date: now,
        updatedBy: input.citizenName,
      },
    ],
  };

  complaints.unshift(complaint);
  saveComplaints(complaints);

  return complaint;
}

export function updateComplaint(
  id: string,
  updates: Partial<
    Pick<
      Complaint,
      | "title"
      | "description"
      | "location"
      | "department"
      | "priority"
      | "status"
      | "assignedTo"
      | "clerkNote"
      | "resolutionNote"
    >
  >
): Complaint | null {
  const complaints = getComplaints();
  const index = complaints.findIndex((item) => item.id === id);

  if (index === -1) return null;

  const previous = complaints[index];

  const updated: Complaint = {
    ...previous,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (updates.status && updates.status !== previous.status) {
    updated.history = [
      ...previous.history,
      {
        status: updates.status,
        note: `Status changed from ${previous.status} to ${updates.status}.`,
        date: updated.updatedAt,
        updatedBy: updates.assignedTo || "URBAI Official",
      },
    ];
  }

  complaints[index] = updated;
  saveComplaints(complaints);

  return updated;
}

export function approveAndAssignComplaint(
  id: string,
  department: Department,
  clerkName = "Demo Clerk"
): Complaint | null {
  const complaints = getComplaints();
  const index = complaints.findIndex((item) => item.id === id);

  if (index === -1) return null;

  const complaint = complaints[index];
  const now = new Date().toISOString();

  const updated: Complaint = {
    ...complaint,
    department,
    status: "Approved",
    assignedTo: clerkName,
    updatedAt: now,
    history: [
      ...complaint.history,
      {
        status: "Approved",
        note: `Approved and assigned to ${department}.`,
        date: now,
        updatedBy: clerkName,
      },
    ],
  };

  complaints[index] = updated;
  saveComplaints(complaints);

  return updated;
}

export function updateComplaintStatus(
  id: string,
  status: ComplaintStatus,
  officialName = "Demo Department Official",
  note?: string
): Complaint | null {
  const complaints = getComplaints();
  const index = complaints.findIndex((item) => item.id === id);

  if (index === -1) return null;

  const complaint = complaints[index];
  const now = new Date().toISOString();

  const updated: Complaint = {
    ...complaint,
    status,
    updatedAt: now,
    resolutionNote: note || complaint.resolutionNote,
    history: [
      ...complaint.history,
      {
        status,
        note: note || `Complaint status updated to ${status}.`,
        date: now,
        updatedBy: officialName,
      },
    ],
  };

  complaints[index] = updated;
  saveComplaints(complaints);

  return updated;
}

export function deleteComplaint(id: string): boolean {
  const complaints = getComplaints();
  const filtered = complaints.filter((item) => item.id !== id);

  if (filtered.length === complaints.length) return false;

  saveComplaints(filtered);
  return true;
}

export function getDashboardStats() {
  const complaints = getComplaints();

  return {
    total: complaints.length,
    pending: complaints.filter(
      (item) => item.status === "Pending Review"
    ).length,
    approved: complaints.filter(
      (item) => item.status === "Approved"
    ).length,
    inProgress: complaints.filter(
      (item) => item.status === "In Progress"
    ).length,
    resolved: complaints.filter(
      (item) => item.status === "Resolved"
    ).length,
    rejected: complaints.filter(
      (item) => item.status === "Rejected"
    ).length,
    highPriority: complaints.filter(
      (item) =>
        item.priority === "High" ||
        item.priority === "Critical"
    ).length,
  };
}

export function getDepartmentStats() {
  const complaints = getComplaints();

  return departments.map((department) => {
    const items = complaints.filter(
      (item) => item.department === department
    );

    return {
      department,
      total: items.length,
      pending: items.filter(
        (item) => item.status === "Pending Review"
      ).length,
      inProgress: items.filter(
        (item) => item.status === "In Progress"
      ).length,
      resolved: items.filter(
        (item) => item.status === "Resolved"
      ).length,
    };
  });
}

export function subscribeToComplaints(
  callback: () => void
): () => void {
  if (!isBrowser()) return () => {};

  const handleUpdate = () => callback();

  window.addEventListener(EVENT_NAME, handleUpdate);
  window.addEventListener("storage", handleUpdate);

  return () => {
    window.removeEventListener(EVENT_NAME, handleUpdate);
    window.removeEventListener("storage", handleUpdate);
  };
}

export function resetDemoData(): void {
  if (!isBrowser()) return;

  localStorage.removeItem(STORAGE_KEY);
  initializeDemoData();
  notifyUpdate();
}

export { departments };
