
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Role = "citizen" | "clerk" | "department" | "admin";

interface DemoAccount {
  email: string;
  password: string;
  title: string;
  route: string;
}

interface RoleOption {
  id: Role;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const accounts: Record<Role, DemoAccount> = {
  citizen: {
    email: "citizen@urbai.demo",
    password: "Citizen@123",
    title: "Citizen",
    route: "/citizen",
  },
  clerk: {
    email: "clerk@urbai.demo",
    password: "Clerk@123",
    title: "Clerk",
    route: "/clerk",
  },
  department: {
    email: "department@urbai.demo",
    password: "Dept@123",
    title: "Department Official",
    route: "/department",
  },
  admin: {
    email: "admin@urbai.demo",
    password: "Admin@123",
    title: "Administrator",
    route: "/admin",
  },
};

const roles: RoleOption[] = [
  {
    id: "citizen",
    title: "Citizen",
    description: "Submit and track civic complaints",
    icon: "🏙️",
    color: "from-cyan-500/20 to-blue-500/10",
  },
  {
    id: "clerk",
    title: "Clerk",
    description: "Review and route petitions",
    icon: "📋",
    color: "from-violet-500/20 to-purple-500/10",
  },
  {
    id: "department",
    title: "Department Official",
    description: "Manage assigned complaints",
    icon: "🏢",
    color: "from-emerald-500/20 to-teal-500/10",
  },
  {
    id: "admin",
    title: "Administrator",
    description: "Monitor citywide performance",
    icon: "📊",
    color: "from-amber-500/20 to-orange-500/10",
  },
];

const features = [
  {
    icon: "🤖",
    title: "AI-powered classification",
    description: "Automatically analyse incoming civic complaints.",
  },
  {
    icon: "🔍",
    title: "Intelligent duplicate detection",
    description: "Identify potentially related petitions.",
  },
  {
    icon: "📍",
    title: "Transparent complaint tracking",
    description: "Follow complaints throughout their lifecycle.",
  },
  {
    icon: "📈",
    title: "Data-driven administration",
    description: "Discover civic trends and emerging hotspots.",
  },
];

export default function LoginPage() {
  const router = useRouter();

  const [selectedRole, setSelectedRole] =
    useState<Role>("citizen");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedAccount = accounts[selectedRole];

  function handleRoleChange(role: Role) {
    setSelectedRole(role);
    setEmail("");
    setPassword("");
    setError("");
  }

  function fillDemoCredentials() {
    setEmail(accounts[selectedRole].email);
    setPassword(accounts[selectedRole].password);
    setError("");
  }

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    const account = accounts[selectedRole];

    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    // FRONTEND DEMO AUTHENTICATION ONLY.
    // Replace this section with backend authentication later.

    window.setTimeout(() => {
      const isValid =
        cleanEmail === account.email.toLowerCase() &&
        password === account.password;

      if (!isValid) {
        setError(
          "Invalid credentials for this portal. Please check your details."
        );
        setLoading(false);
        return;
      }

      const session = {
        email: account.email,
        role: selectedRole,
        name: account.title,
        loginTime: new Date().toISOString(),
      };

      try {
        const storage = rememberMe
          ? localStorage
          : sessionStorage;

        storage.setItem(
          "urbai_session",
          JSON.stringify(session)
        );

        router.push(account.route);
      } catch {
        setError("Unable to save your session. Please try again.");
        setLoading(false);
      }
    }, 700);
  }

  return (
    <main className="min-h-screen bg-[#020617] px-4 py-8 text-white sm:px-6 lg:px-10">

      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <header className="mb-8 flex items-center justify-between">

          <Link
            href="/"
            className="text-3xl font-extrabold tracking-tight"
          >
            URB<span className="text-cyan-400">AI</span>
          </Link>

          <Link
            href="/"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-400"
          >
            ← Back to Home
          </Link>

        </header>

        {/* LOGIN CONTAINER */}

        <div className="grid overflow-hidden rounded-3xl border border-slate-800 bg-[#0f172a] shadow-2xl lg:grid-cols-2">

          {/* LEFT PANEL */}

          <section className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-cyan-950 via-[#082b40] to-slate-950 p-8 sm:p-12">

            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative z-10">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-xs font-semibold tracking-widest text-cyan-300">

                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />

                URBAN INTELLIGENCE PLATFORM

              </div>

              <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">

                Welcome to a

                <span className="mt-2 block text-cyan-400">
                  Smarter City.
                </span>

              </h1>

              <p className="mt-6 max-w-lg text-base leading-8 text-slate-300">

                A unified civic grievance platform connecting citizens,
                officials and departments through intelligent technology.

              </p>

              {/* PLATFORM FEATURES */}

              <div className="mt-12 space-y-6">

                {features.map((feature) => (

                  <div
                    key={feature.title}
                    className="flex items-start gap-4"
                  >

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-xl">

                      {feature.icon}

                    </div>

                    <div>

                      <h3 className="font-semibold text-white">
                        {feature.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {feature.description}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

              <div className="mt-12 border-t border-cyan-400/20 pt-6">

                <p className="text-sm font-medium text-cyan-300">
                  Making cities smarter, one petition at a time.
                </p>

              </div>

            </div>

          </section>

          {/* RIGHT PANEL */}

          <section className="p-6 sm:p-10 lg:p-12">

            {/* TITLE */}

            <div className="mb-8">

              <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-400">
                Secure Access
              </p>

              <h2 className="mt-3 text-3xl font-bold">
                Sign In
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Select your portal to continue to URBAI.
              </p>

            </div>

            {/* ROLE SELECTION */}

            <div className="mb-7 grid grid-cols-2 gap-3">

              {roles.map((role) => {

                const active = selectedRole === role.id;

                return (

                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleRoleChange(role.id)}
                    aria-pressed={active}
                    className={`rounded-xl border bg-gradient-to-br p-4 text-left transition duration-200 ${role.color} ${
                      active
                        ? "border-cyan-400 ring-1 ring-cyan-400/30"
                        : "border-slate-700 hover:border-slate-500"
                    }`}
                  >

                    <div className="mb-3 flex items-center justify-between">

                      <span className="text-2xl">
                        {role.icon}
                      </span>

                      {active && (
                        <span className="text-xs font-bold text-cyan-400">
                          ✓ Selected
                        </span>
                      )}

                    </div>

                    <h3 className="text-sm font-bold">
                      {role.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      {role.description}
                    </p>

                  </button>

                );

              })}

            </div>

            {/* DEMO CREDENTIALS */}

            <div className="mb-6 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">

              <div className="flex items-center justify-between gap-3">

                <div>

                  <p className="text-sm font-semibold text-cyan-300">
                    Demo account
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Test the {selectedAccount.title} portal.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="rounded-lg bg-cyan-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
                >
                  Autofill
                </button>

              </div>

              <button
                type="button"
                onClick={() => setShowDemo(!showDemo)}
                className="mt-3 text-xs font-medium text-slate-400 underline underline-offset-4 hover:text-cyan-300"
              >
                {showDemo
                  ? "Hide credentials"
                  : "View demo credentials"}
              </button>

              {showDemo && (

                <div className="mt-3 space-y-2 border-t border-slate-700 pt-3 text-xs">

                  <p className="text-slate-400">
                    Email:

                    <span className="ml-2 select-all font-mono text-slate-200">
                      {selectedAccount.email}
                    </span>
                  </p>

                  <p className="text-slate-400">
                    Password:

                    <span className="ml-2 select-all font-mono text-slate-200">
                      {selectedAccount.password}
                    </span>
                  </p>

                </div>

              )}

            </div>

            {/* LOGIN FORM */}

            <form
              onSubmit={handleLogin}
              className="space-y-5"
            >

              {/* EMAIL */}

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
                />

              </div>

              {/* PASSWORD */}

              <div>

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Password
                </label>

                <div className="relative">

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3.5 pr-20 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>

                </div>

              </div>

              {/* REMEMBER ME */}

              <div className="flex items-center justify-between gap-3">

                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 accent-cyan-400"
                  />

                  Remember me

                </label>

                <span className="text-xs text-slate-500">
                  Demo authentication
                </span>

              </div>

              {/* ERROR MESSAGE */}

              {error && (

                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
                >
                  ⚠ {error}
                </div>

              )}

              {/* SUBMIT BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-4 font-bold text-slate-950 shadow-lg shadow-cyan-500/10 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (

                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                    Signing in...
                  </>

                ) : (

                  <>Sign In to {selectedAccount.title} →</>

                )}

              </button>

            </form>

            {/* FOOTER */}

            <div className="mt-8 border-t border-slate-800 pt-6 text-center">

              <p className="text-xs leading-6 text-slate-500">
                Protected demo environment · URBAI Intelligence Platform
              </p>

              <p className="mt-2 text-xs text-slate-600">
                © 2026 URBAI. All rights reserved.
              </p>

            </div>

          </section>

        </div>

      </div>

    </main>
  );
}
