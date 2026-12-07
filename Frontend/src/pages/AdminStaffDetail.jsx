import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";

import { getUserById } from "../admin";
import { getTasks } from "../tasks";
import { getAttendance } from "../attendance";
import { getLeaves } from "../leaves";
import { getFees } from "../fees";
import { fmtTs, initialsOf } from "./staffShared";

export default function AdminStaffDetail() {
  const { uid } = useParams();

  const [person, setPerson] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [p, t, a, l, f] = await Promise.all([
          getUserById(uid),
          getTasks(uid),
          getAttendance(uid),
          getLeaves(uid),
          getFees(uid).catch(() => []),
        ]);

        if (!p) {
          setError("Staff member not found");
          return;
        }

        setPerson(p);
        setTasks(t);
        setAttendance(a);
        setLeaves(l);
        setFees(f);
      } catch (err) {
        console.error(err);
        setError("Could not load this staff member's data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [uid]);

  const monthPrefix = new Date().toLocaleDateString("en-CA").slice(0, 7);

  const stats = useMemo(
    () => [
      { label: "Total tasks", value: tasks.length },
      {
        label: "Tasks done",
        value: tasks.filter((t) => t.status === "done").length,
      },
      {
        label: "Present this month",
        value: attendance.filter((r) => r.id.startsWith(monthPrefix)).length,
      },
      {
        label: "Pending leaves",
        value: leaves.filter((l) => l.status === "pending").length,
      },
    ],
    [tasks, attendance, leaves, monthPrefix]
  );

  const links = [
    { to: "tasks", label: "Tasks", count: tasks.length },
    { to: "attendance", label: "Attendance", count: attendance.length },
    { to: "leaves", label: "Leaves", count: leaves.length },
    { to: "fees", label: "Fees", count: fees.length },
  ];

  const name = person?.name || person?.email || "Staff member";

  return (
    <div className="space-y-6">
      <Link
        to="/admin/staff"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline"
      >
        <ArrowLeft size={16} />
        Back to staff
      </Link>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white" />
          <div className="h-24 animate-pulse rounded-2xl border border-stone-200 bg-white" />
        </div>
      ) : (
        person && (
          <>
            {/* Profile card */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xl font-semibold text-white">
                  {initialsOf(name)}
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-xl font-bold text-stone-800 md:text-2xl">
                    {name}
                  </h1>
                  <p className="flex items-center gap-1.5 truncate text-sm text-stone-500">
                    <Mail size={14} className="shrink-0" />
                    <span className="truncate">{person.email}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-stone-400">
                    Joined: {fmtTs(person.createdAt)}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                  person.role === "admin"
                    ? "bg-teal-100 text-teal-800"
                    : "bg-stone-100 text-stone-600"
                }`}
              >
                {person.role || "staff"}
              </span>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                >
                  <p className="text-2xl font-bold text-stone-800">{s.value}</p>
                  <p className="text-sm text-stone-500">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Links to separate pages */}
            <div className="flex flex-wrap gap-2">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={`/admin/staff/${uid}/${l.to}`}
                  className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-600 transition hover:bg-stone-100"
                >
                  {l.label}
                  <span className="ml-1.5 text-xs text-stone-400">
                    {l.count}
                  </span>
                </Link>
              ))}
            </div>
          </>
        )
      )}
    </div>
  );
}