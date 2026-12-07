import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";

import { useAuth } from "../AuthContext";
import { listenTasks, updateTask, markSeen } from "../tasks";

const selectClass =
  "rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:opacity-60";

const statusStyle = {
  pending: "bg-amber-100 text-amber-700",
  "in-progress": "bg-blue-100 text-blue-700",
  done: "bg-teal-100 text-teal-800",
};

const statusBar = {
  pending: "border-l-amber-400",
  "in-progress": "border-l-blue-400",
  done: "border-l-teal-500",
};

const statusLabel = {
  pending: "Pending",
  "in-progress": "In Progress",
  done: "Done",
};

const filters = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

export default function Tasks() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  // jin tasks ko "seen" mark kar diya, unhe dobara mark na karein
  const markedRef = useRef(new Set());

  // LIVE listener: admin task de to refresh ke baghair nazar aa jata hai
  useEffect(() => {
    if (!user) return;

    const unsub = listenTasks(
      user.uid,
      (list) => {
        // sirf admin ke diye hue tasks
        const assigned = list.filter((t) => t.isAssigned);
        setTasks(assigned);
        setLoading(false);

        // naye tasks ko seen mark karein
        assigned.forEach((t) => {
          if (!t.seen && !markedRef.current.has(t.id)) {
            markedRef.current.add(t.id);
            markSeen(user.uid, t.id).catch((err) => {
              console.error(err);
              markedRef.current.delete(t.id);
            });
          }
        });
      },
      () => {
        setLoading(false);
        setMessage({ type: "error", text: "Could not load tasks" });
      }
    );

    return unsub; // page band hone par listener band
  }, [user]);

  const counts = useMemo(
    () => ({
      all: tasks.length,
      pending: tasks.filter((t) => t.status === "pending").length,
      "in-progress": tasks.filter((t) => t.status === "in-progress").length,
      done: tasks.filter((t) => t.status === "done").length,
    }),
    [tasks]
  );

  const visible =
    filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  const isOverdue = (t) => t.dueDate && t.status !== "done" && t.dueDate < today;

  // sirf status badalna
  const handleStatusChange = async (t, status) => {
    try {
      setBusyId(t.id);
      setMessage({ type: "", text: "" });

      await updateTask(user.uid, t.id, {
        title: t.title || "",
        details: t.details || "",
        status,
        dueDate: t.dueDate || "",
      });

      setMessage({ type: "success", text: "Status updated" });
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not update the status" });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">
          My Tasks
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Tasks assigned to you by admin
        </p>
      </div>

      {message.text && (
        <p
          role="status"
          className={`rounded-lg border p-3 text-sm ${
            message.type === "success"
              ? "border-teal-200 bg-teal-50 text-teal-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="space-y-4">
        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                filter === f.key
                  ? "bg-teal-700 text-white"
                  : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
              }`}
            >
              {f.label}
              <span
                className={`ml-1.5 text-xs ${
                  filter === f.key ? "text-teal-100" : "text-stone-400"
                }`}
              >
                {counts[f.key]}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-stone-200 bg-white"
              />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
            {tasks.length === 0
              ? "No tasks assigned to you yet."
              : "No tasks in this filter."}
          </div>
        ) : (
          <ul className="space-y-3">
            {visible.map((t) => (
              <li
                key={t.id}
                className={`rounded-2xl border border-l-4 border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md ${
                  statusBar[t.status] || statusBar.pending
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3
                    className={`font-semibold text-stone-800 ${
                      t.status === "done" ? "line-through opacity-60" : ""
                    }`}
                  >
                    {t.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-medium text-violet-700">
                      Assigned by {t.assignedByName || "Admin"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        statusStyle[t.status] || statusStyle.pending
                      }`}
                    >
                      {statusLabel[t.status] || "Pending"}
                    </span>
                  </div>
                </div>

                {t.details && (
                  <p className="mt-2 whitespace-pre-line text-sm text-stone-600">
                    {t.details}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  {t.dueDate ? (
                    <p
                      className={`flex items-center gap-1.5 text-xs ${
                        isOverdue(t)
                          ? "font-semibold text-red-600"
                          : "text-stone-500"
                      }`}
                    >
                      <CalendarDays size={14} />
                      Due: {t.dueDate}
                      {isOverdue(t) && " (overdue)"}
                    </p>
                  ) : (
                    <span />
                  )}

                  <label className="flex items-center gap-2 text-sm text-stone-600">
                    Status
                    <select
                      value={t.status || "pending"}
                      disabled={busyId === t.id}
                      onChange={(e) => handleStatusChange(t, e.target.value)}
                      className={selectClass}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </label>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}