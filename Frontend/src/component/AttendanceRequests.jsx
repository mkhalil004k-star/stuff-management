import { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import { createRequest, subscribeMine, markSeen } from "../attendanceRequests";

const badge = {
  pending: "text-amber-700 border-amber-400",
  approved: "text-green-700 border-green-500",
  rejected: "text-red-700 border-red-500",
};

export default function AttendanceRequests() {
  const user = getAuth().currentUser;
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ date: "", type: "present", reason: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;
    return subscribeMine(user.uid, setList);
  }, [user]);

  const unseen = list.filter((r) => r.status !== "pending" && r.staffSeen === false);

  useEffect(() => {
    if (!unseen.length) return;
    const t = setTimeout(() => markSeen(unseen.map((r) => r.id)), 3000);
    return () => clearTimeout(t);
  }, [unseen.length]);

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await createRequest(user, form);
      setForm({ date: "", type: "present", reason: "" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-8">
      <h2 className="mb-4 text-xl font-bold">Attendance requests</h2>

      {unseen.length > 0 && (
        <div className="mb-4 rounded-xl border border-teal-500 p-3 text-sm">
          {unseen.length} of your attendance request(s) were reviewed by the admin.
        </div>
      )}

      <form onSubmit={submit} className="mb-6 grid gap-3 rounded-xl border p-4 md:grid-cols-4">
        <input type="date" required value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="rounded border p-2" />
        <select value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="rounded border p-2">
          <option value="present">Present</option>
          <option value="late">Late</option>
          <option value="half-day">Half day</option>
          <option value="correction">Correction</option>
        </select>
        <input required placeholder="Reason" value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
          className="rounded border p-2" />
        <button disabled={sending} className="rounded bg-teal-700 p-2 text-white">
          {sending ? "Sending..." : "Send request"}
        </button>
      </form>

      <div className="space-y-3">
        {list.length === 0 && <p className="text-sm">No requests yet.</p>}
        {list.map((r) => (
          <div key={r.id} className="flex items-start justify-between rounded-xl border p-4">
            <div>
              <div className="font-semibold">{r.date} · {r.type}</div>
              <div className="text-sm">{r.reason}</div>
              {r.adminNote && <div className="mt-1 text-sm">Admin note: {r.adminNote}</div>}
            </div>
            <span className={`rounded-full border px-3 py-1 text-sm capitalize ${badge[r.status]}`}>
              {r.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}