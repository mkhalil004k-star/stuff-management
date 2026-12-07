import { useEffect, useMemo, useState } from "react";
import { CheckCheck, Save } from "lucide-react";

import { useAuth } from "../AuthContext";
import { getAllUsers } from "../admin";
import {
  getDayStatuses,
  getMonthAbsents,
  saveDay,
} from "../adminAttendance";

const options = [
  { key: "present", label: "Present", on: "bg-teal-700 text-white border-teal-700" },
  { key: "absent", label: "Absent", on: "bg-red-600 text-white border-red-600" },
  { key: "late", label: "Late", on: "bg-amber-500 text-white border-amber-500" },
  { key: "leave", label: "Leave", on: "bg-blue-600 text-white border-blue-600" },
];

const initialsOf = (name) =>
  (name || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function AdminMarkAttendance() {
  const { user } = useAuth();

  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

  const [staff, setStaff] = useState([]);
  const [date, setDate] = useState(today);
  const [statuses, setStatuses] = useState({});
  const [absents, setAbsents] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const monthPrefix = date.slice(0, 7);

  // staff list (admin ko chhod kar)
  useEffect(() => {
    const load = async () => {
      try {
        const all = await getAllUsers();
        setStaff(all.filter((u) => u.role !== "admin"));
      } catch (err) {
        console.error(err);
        setMessage({ type: "error", text: "Could not load staff list" });
        setLoading(false);
      }
    };
    load();
  }, []);

  const uids = useMemo(() => staff.map((s) => s.id), [staff]);

  // date ya staff badle to hazri dobara lao
  useEffect(() => {
    if (staff.length === 0) return;

    const load = async () => {
      try {
        setLoading(true);
        const [day, month] = await Promise.all([
          getDayStatuses(uids, date),
          getMonthAbsents(uids, monthPrefix),
        ]);
        setStatuses(day);
        setAbsents(month);
      } catch (err) {
        console.error(err);
        setMessage({ type: "error", text: "Could not load attendance" });
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line
  }, [uids, date]);

  const setStatus = (uid, status) =>
    setStatuses((s) => ({ ...s, [uid]: status }));

  const markAllPresent = () =>
    setStatuses(Object.fromEntries(uids.map((id) => [id, "present"])));

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage({ type: "", text: "" });
      await saveDay(date, statuses, user.uid);
      setAbsents(await getMonthAbsents(uids, monthPrefix));
      setMessage({ type: "success", text: "Attendance saved" });
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: "Could not save attendance. Check Firestore rules.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">
          Mark attendance
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Mark daily attendance of all staff
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="date"
          value={date}
          max={today}
          onChange={(e) => e.target.value && setDate(e.target.value)}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
        />
        <button
          onClick={markAllPresent}
          disabled={loading || staff.length === 0}
          className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-60"
        >
          <CheckCheck size={16} />
          Mark all present
        </button>
        <button
          onClick={handleSave}
          disabled={saving || loading || staff.length === 0}
          className="flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save attendance"}
        </button>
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
              className="h-20 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : staff.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
          No staff found.
        </div>
      ) : (
        <ul className="space-y-3">
          {staff.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
                  {initialsOf(p.name || p.email)}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-stone-800">
                    {p.name || p.email}
                  </p>
                  <p className="text-xs text-stone-500">
                    Absent this month:{" "}
                    <span
                      className={
                        (absents[p.id] || 0) > 0
                          ? "font-semibold text-red-600"
                          : ""
                      }
                    >
                      {absents[p.id] || 0}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {options.map((o) => (
                  <button
                    key={o.key}
                    onClick={() => setStatus(p.id, o.key)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                      statuses[p.id] === o.key
                        ? o.on
                        : "border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}