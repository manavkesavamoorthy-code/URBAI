
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const roles = [
  {
    id: "citizen",
    title: "Citizen",
    description: "Submit and track civic complaints",
    icon: "🏙️",
  },
  {
    id: "clerk",
    title: "Clerk",
    description: "Review and route petitions",
    icon: "📋",
  },
  {
    id: "department",
    title: "Department Official",
    description: "Manage assigned complaints",
    icon: "🏢",
  },
  {
    id: "admin",
    title: "Administrator",
    description: "Monitor citywide performance",
    icon: "📊",
  },
];

const demoUsers = [
  {
    email: "citizen@urbai.demo",
    password: "Citizen@123",
    role: "citizen",
    name: "Demo Citizen",
  },
  {
    email: "clerk@urbai.demo",
    password: "Clerk@123",
    role: "clerk",
    name: "Demo Clerk",
  },
  {
    email: "department@urbai.demo",
    password: "Dept@123",
    role: "department",
    name: "Demo Department Official",
  },
  {
    email: "admin@urbai.demo",
    password: "Admin@123",
    role: "admin",
    name: "Demo Administrator",
  },
];

const portalRoutes: Record<string, string> = {
  citizen: "/citizen",
  clerk: "/clerk",
  department: "/department",
  admin: "/admin",
};

export default function LoginPage() {
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState("citizen");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const user = demoUsers.find(
      (account) =>
        account.email.toLowerCase() === email.trim().toLowerCase() &&
        account.password === password &&
        account.role === selectedRole
    );

    if (!user) {
      setError("Invalid email, password, or selected portal.");
      setLoading(false);
      return;
    }

    // Demo-only session. Replace with backend authentication later.
    try {
      sessionStorage.setItem(
        "urbai_user",
        JSON.stringify({
          email: user.email,
          name: user.name,
          role: user.role,
        })
      );

      router.push(portalRoutes[user.role]);
    } catch {
      setError("Unable to save your session. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f0fdf9] px-5 py-12 text-slate-900">
      <div className="w-full max-w-5xl">

        {/* HEADER */}
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="text-3xl font-bold tracking-tight">
            URB<span className="text-emerald-600">AI</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-medium text-slate-600 transition hover:text-emerald-600"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-xl md:grid-cols-2">

          {/* LEFT INFORMATION PANEL */}
          <section className="flex flex-col justify-center bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-8 md:p-12">

            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Urban Intelligence, Powered by AI
            </p>

            <h1 className="text-4xl font-bold leading-tight md:text-5xl">
              Welcome to a
              <span className="block text-emerald-700">
                Smarter City.
              </span>
            </h1>

            <p className="mt-6 leading-7 text-slate-600">
              A unified civic grievance platform connecting citizens,
              officials and departments through intelligent technology.
            </p>

            <div className="mt-12 space-y-5">
              {[
                "AI-powered complaint classification",
                "Intelligent duplicate detection",
                "Transparent complaint tracking",
                "Data-driven civic administration",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    ✓
                  </span>

                  <span className="text-sm text-slate-700">
                    {item}
                  </span>
                </div>
              ))}
            </div>

          </section>

          {/* RIGHT LOGIN PANEL */}
          <section className="p-8 md:p-12">

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900">
                Sign In
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Select your portal and enter your demo credentials.
              </p>
            </div>

            {/* ROLE SELECTION */}
            <div className="mb-7 grid grid-cols-2 gap-3">
              {roles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setSelectedRole(role.id);
                    setError("");
                  }}
                  className={`rounded-xl border p-4 text-left transition duration-200 ${
                    selectedRole === role.id
                      ? "border-emerald-500 bg-emerald-50 shadow-sm"
                      : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/50"
                  }`}
                >
                  <div className="mb-2 text-2xl">
                    {role.icon}
                  </div>

                  <div className="text-sm font-semibold text-slate-800">
                    {role.title}
                  </div>

                  <div className="mt-1 text-xs leading-5 text-slate-500">
                    {role.description}
                  </div>

                  {selectedRole === role.id && (
                    <div className="mt-2 text-xs font-semibold text-emerald-700">
                      ✓ Selected
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* LOGIN FORM */}
            <form onSubmit={handleLogin} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  required
                  autoComplete="username"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-600 py-3.5 font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In →"}
              </button>

            </form>

            {/* DEMO CREDENTIALS */}
            <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">

              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Demo account for selected portal
              </p>

              <p className="text-sm text-slate-700">
                Email:{" "}
                <span className="font-mono font-medium text-slate-900">
                  {demoUsers.find((user) => user.role === selectedRole)?.email}
                </span>
              </p>

              <p className="mt-1 text-sm text-slate-700">
                Password:{" "}
                <span className="font-mono font-medium text-slate-900">
                  {demoUsers.find((user) => user.role === selectedRole)?.password}
                </span>
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Demo-only credentials. Do not use real or sensitive passwords.
              </p>

            </div>

            <p className="mt-7 text-center text-xs text-slate-500">
              URBAI · Demo authentication
            </p>

          </section>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          © 2026 URBAI. Making cities smarter, one petition at a time.
        </p>

      </div>
    </main>
  );
}
