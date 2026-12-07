import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  CalendarClock,
  ClipboardList,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import { getAdminOverview } from "../admin";

const leaveTypeLabel = {
  casual: "Casual leave",
  sick: "Sick leave",
  annual: "Annual leave",
  other: "Other",
};

const fmtDay = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const countDays = (from, to) => {
  const a = new Date(from + "T00:00:00");
  const b = new Date(to + "T00:00:00");
  return Math.round((b - a) / 86400000) + 1;
};

export default function AdminPanel() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setRows(await getAdminOverview());
      } catch (err) {
        console.error(err);
        setError("Could not load the admin overview");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const data = useMemo(() => {
    const total = rows.length;

    const allTasks = rows.flatMap((r) => r.tasks);
    const doneTasks = allTasks.filter((t) => t.status === "done").length;

    const pendingLeaves = rows
      .flatMap((r) => r.leaves)
      .filter((l) => l.status === "pending")
      .sort(
        (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
      );

    return {
      total,
      totalTasks: allTasks.length,
      doneTasks,
      progress: allTasks.length
        ? Math.round((doneTasks / allTasks.length) * 100)
        : 0,
      pendingLeaves,
    };
  }, [rows]);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const stats = [
    {
      label: "Total members",
      value: data.total,
      icon: Users,
      color: "bg-stone-100 text-stone-700",
    },
    {
      label: "Pending leaves",
      value: data.pendingLeaves.length,
      icon: CalendarClock,
      color: "bg-amber-100 text-amber-700",
    },
    {
      label: "Total tasks",
      value: data.totalTasks,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-700",
    },
    {
      label: "Tasks done",
      value: data.doneTasks,
      icon: CheckCircle2,
      color: "bg-teal-100 text-teal-800",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-stone-500">{todayLabel}</p>
        <h1 className="mt-1 text-2xl font-bold text-stone-800 md:text-3xl">
          Admin <span className="text-teal-700">Panel</span>
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Overview of all staff, attendance, leaves and tasks
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Stats */}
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

      {/* Task progress */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold text-stone-800">Overall task progress</h2>
          <span className="text-sm font-medium text-teal-700">
            {loading ? "-" : `${data.progress}%`}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
          <div
            className="h-full rounded-full bg-teal-600 transition-all"
            style={{ width: `${loading ? 0 : data.progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-stone-500">
          {loading ? "" : `${data.doneTasks} of ${data.totalTasks} tasks done`}
        </p>
      </div>

      {/* Pending leaves */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-stone-800">
            Pending leave requests
          </h2>
          <Link
            to="/admin/leaves"
            className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:underline"
          >
            Review
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-lg bg-stone-100"
              />
            ))}
          </div>
        ) : data.pendingLeaves.length === 0 ? (
          <p className="rounded-lg border border-dashed border-stone-300 p-4 text-center text-sm text-stone-500">
            No pending requests. All caught up.
          </p>
        ) : (
          <ul className="space-y-2">
            {data.pendingLeaves.slice(0, 5).map((l) => (
              <li
                key={`${l.uid}-${l.id}`}
                className="rounded-lg border border-l-4 border-stone-100 border-l-amber-400 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-stone-800">
                    {l.staffName}
                  </p>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                    Pending
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-600">
                  {leaveTypeLabel[l.type] || "Leave"}: {fmtDay(l.fromDate)} to{" "}
                  {fmtDay(l.toDate)} ({countDays(l.fromDate, l.toDate)} day
                  {countDays(l.fromDate, l.toDate) > 1 ? "s" : ""})
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}