import { useEffect, useMemo, useState } from "react";
import { Check, X, CalendarDays } from "lucide-react";

import { getAllLeaves, reviewLeave } from "../admin";

const typeLabel = {
  casual: "Casual leave",
  sick: "Sick leave",
  annual: "Annual leave",
  other: "Other",
};

const statusStyle = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-teal-100 text-teal-800",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-stone-200 text-stone-600",
};

const statusBar = {
  pending: "border-l-amber-400",
  approved: "border-l-teal-500",
  rejected: "border-l-red-400",
  cancelled: "border-l-stone-300",
};

const filters = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

const countDays = (from, to) => {
  const a = new Date(from + "T00:00:00");
  const b = new Date(to + "T00:00:00");
  return Math.round((b - a) / 86400000) + 1;
};

const fmt = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function AdminLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  const load = async () => {
    try {
      setLeaves(await getAllLeaves());
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not load leave requests" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(
    () => ({
      pending: leaves.filter((l) => l.status === "pending").length,
      approved: leaves.filter((l) => l.status === "approved").length,
      rejected: leaves.filter((l) => l.status === "rejected").length,
      all: leaves.length,
    }),
    [leaves]
  );

  const visible =
    filter === "all" ? leaves : leaves.filter((l) => l.status === filter);

  const handleReview = async (l, status) => {
    const word = status === "approved" ? "Approve" : "Reject";
    if (!window.confirm(`${word} this request from ${l.staffName}?`)) return;

    try {
      setBusyId(l.id);
      setMessage({ type: "", text: "" });
      await reviewLeave(l.uid, l.id, status);
      setMessage({ type: "success", text: `Request ${status}` });
      await load();
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not update the request" });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">
          Leave Approvals
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Review leave requests from all staff
        </p>
      </div>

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

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
          No requests here.
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((l) => (
            <li
              key={`${l.uid}-${l.id}`}
              className={`rounded-2xl border border-l-4 border-stone-200 bg-white p-5 shadow-sm ${
                statusBar[l.status] || statusBar.pending
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-stone-800">
                    {l.staffName}
                  </h3>
                  <p className="text-xs text-stone-500">{l.staffEmail}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                    statusStyle[l.status] || statusStyle.pending
                  }`}
                >
                  {l.status}
                </span>
              </div>

              <p className="mt-3 text-sm font-medium text-stone-700">
                {typeLabel[l.type] || "Leave"}
              </p>

              <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-600">
                <CalendarDays size={14} />
                {fmt(l.fromDate)} to {fmt(l.toDate)}
                <span className="text-stone-400">
                  ({countDays(l.fromDate, l.toDate)} day
                  {countDays(l.fromDate, l.toDate) > 1 ? "s" : ""})
                </span>
              </p>

              {l.reason && (
                <p className="mt-2 whitespace-pre-line text-sm text-stone-600">
                  {l.reason}
                </p>
              )}

              {l.status === "pending" && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleReview(l, "approved")}
                    disabled={busyId === l.id}
                    className="flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
                  >
                    <Check size={14} />
                    Approve
                  </button>
                  <button
                    onClick={() => handleReview(l, "rejected")}
                    disabled={busyId === l.id}
                    className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    <X size={14} />
                    Reject
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}