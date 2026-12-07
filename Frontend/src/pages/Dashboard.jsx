import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  User,
  Mail,
  ArrowRight,
  ListChecks,
  Clock,
  Loader,
  CheckCircle2,
  BellRing,
  Wallet,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../AuthContext";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { listenTasks } from "../tasks";
import { listenFees } from "../fees";

const quickLinks = [
  {
    to: "/tasks",
    label: "Tasks",
    desc: "Add, edit and delete your tasks",
    icon: ClipboardList,
  },
  {
    to: "/fees",
    label: "Fees",
    desc: "See your fees and payment status",
    icon: Wallet,
  },
  {
    to: "/profile",
    label: "Profile",
    desc: "View and edit your account",
    icon: User,
  },
];

const money = (n) => `Rs ${Number(n || 0).toLocaleString("en-US")}`;

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { user } = useAuth();

  const [userData, setUserData] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // User profile (ek baar)
  useEffect(() => {
    const fetchUser = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const userSnap = await getDoc(doc(db, "users", user.uid));
        if (userSnap.exists()) setUserData(userSnap.data());
      } catch (err) {
        console.error("Firestore Error:", err);
        setError("Could not load user data");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [user]);

  // Tasks (LIVE): admin task de to counts khud update ho jayein
  useEffect(() => {
    if (!user) return;

    const unsub = listenTasks(
      user.uid,
      (list) => setTasks(list),
      () => setTasks([])
    );

    return unsub;
  }, [user]);

  // Fees (LIVE): admin fee add ya paid kare to khud update ho jaye
  useEffect(() => {
    if (!user) return;

    const unsub = listenFees(
      user.uid,
      (list) => setFees(list),
      () => setFees([])
    );

    return unsub;
  }, [user]);

  const name = userData?.name || user?.displayName || user?.email || "User";
  const email = userData?.email || user?.email;
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Admin ke diye hue naye tasks jo staff ne abhi tak nahi dekhe
  const newAssigned = tasks.filter((t) => t.isAssigned && !t.seen).length;

  // Fees
  const todayStr = new Date().toLocaleDateString("en-CA");
  const unpaidFees = fees.filter((f) => f.status !== "paid");
  const overdueFees = unpaidFees.filter(
    (f) => f.dueDate && f.dueDate < todayStr
  );
  const unpaidAmount = unpaidFees.reduce(
    (s, f) => s + (Number(f.amount) || 0),
    0
  );

  const stats = [
    {
      label: "Total tasks",
      value: tasks.length,
      icon: ListChecks,
      color: "bg-stone-100 text-stone-700",
    },
    {
      label: "Pending",
      value: tasks.filter((t) => t.status === "pending").length,
      icon: Clock,
      color: "bg-amber-100 text-amber-700",
    },
    {
      label: "In progress",
      value: tasks.filter((t) => t.status === "in-progress").length,
      icon: Loader,
      color: "bg-blue-100 text-blue-700",
    },
    {
      label: "Done",
      value: tasks.filter((t) => t.status === "done").length,
      icon: CheckCircle2,
      color: "bg-teal-100 text-teal-800",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm text-stone-500">{today}</p>
        <h1 className="mt-1 text-2xl font-bold text-stone-800 md:text-3xl">
          {getGreeting()},{" "}
          <span className="text-teal-700">
            {loading ? "..." : name.split(" ")[0]}
          </span>
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Welcome to the Staff Management System. What would you like to do
          today?
        </p>
      </div>

      {/* Error */}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Naya task alert */}
      {newAssigned > 0 && (
        <Link
          to="/tasks"
          className="group flex items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-violet-50 p-4 transition hover:border-violet-300 hover:shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
              <BellRing size={20} />
            </div>
            <div>
              <p className="font-semibold text-violet-900">
                {newAssigned === 1
                  ? "Admin ne aap ko 1 naya task diya hai"
                  : `Admin ne aap ko ${newAssigned} naye tasks diye hain`}
              </p>
              <p className="text-sm text-violet-700">Tap to view</p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="shrink-0 text-violet-700 transition-transform group-hover:translate-x-1"
          />
        </Link>
      )}

      {/* Fees alert */}
      {unpaidFees.length > 0 && (
        <Link
          to="/fees"
          className={`group flex items-center justify-between gap-3 rounded-2xl border p-4 transition hover:shadow-sm ${
            overdueFees.length > 0
              ? "border-red-200 bg-red-50 hover:border-red-300"
              : "border-amber-200 bg-amber-50 hover:border-amber-300"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${
                overdueFees.length > 0 ? "bg-red-600" : "bg-amber-500"
              }`}
            >
              {overdueFees.length > 0 ? (
                <AlertCircle size={20} />
              ) : (
                <Wallet size={20} />
              )}
            </div>
            <div>
              <p
                className={`font-semibold ${
                  overdueFees.length > 0 ? "text-red-900" : "text-amber-900"
                }`}
              >
                {overdueFees.length > 0
                  ? `${overdueFees.length} fee ki due date guzar chuki hai`
                  : `Aap ki ${unpaidFees.length} fee baqi hai`}
              </p>
              <p
                className={`text-sm ${
                  overdueFees.length > 0 ? "text-red-700" : "text-amber-700"
                }`}
              >
                Total due: {money(unpaidAmount)}
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className={`shrink-0 transition-transform group-hover:translate-x-1 ${
              overdueFees.length > 0 ? "text-red-700" : "text-amber-700"
            }`}
          />
        </Link>
      )}

      {/* Account card */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        {loading ? (
          <div className="flex animate-pulse items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-stone-200" />
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-stone-200" />
              <div className="h-3 w-56 rounded bg-stone-200" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-teal-700 text-lg font-semibold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-stone-800">
                {name}
              </h2>
              <p className="flex items-center gap-1.5 truncate text-sm text-stone-500">
                <Mail size={14} className="shrink-0" />
                <span className="truncate">{email}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Task stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
          >
            <div
              className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${color}`}
            >
              <Icon size={18} />
            </div>
            <p className="text-2xl font-bold text-stone-800">
              {loading ? "-" : value}
            </p>
            <p className="text-sm text-stone-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">
          Quick access
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map(({ to, label, desc, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow-md"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
                <Icon size={20} />
              </div>

              <h4 className="font-semibold text-stone-800">{label}</h4>
              <p className="mt-1 text-sm text-stone-500">{desc}</p>

              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-teal-700">
                Open
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}