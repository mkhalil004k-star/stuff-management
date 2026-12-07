import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

import { useAuth } from "../AuthContext";
import { subscribePending, reviewRequest } from "../attendanceRequests";

const typeLabel = {
  present: "Present",
  late: "Late",
  "half-day": "Half day",
  correction: "Correction",
};

export default function AdminAttendance() {
  const { user } = useAuth();

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    return subscribePending(
      (data) => {
        setList(data);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setMessage({ type: "error", text: "Could not load requests" });
        setLoading(false);
      }
    );
  }, []);

  const review = async (id, status) => {
    try {
      setBusyId(id);
      setMessage({ type: "", text: "" });
      await reviewRequest(id, status, notes[id], user.uid);
      setMessage({
        type: "success",
        text: status === "approved" ? "Request accepted" : "Request rejected",
      });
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
          Attendance approvals
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Accept or reject attendance requests from staff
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

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
          No pending requests.
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((r) => (
            <li
              key={r.id}
              className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="font-semibold text-stone-800">
                  {r.userName}{" "}
                  <span className="text-sm font-normal text-stone-500">
                    ({r.userEmail})
                  </span>
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  {r.date} · {typeLabel[r.type] || r.type}
                </p>
                <p className="mt-1 text-sm text-stone-500">{r.reason}</p>
              </div>

              <input
                placeholder="Note (optional)"
                value={notes[r.id] || ""}
                onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />

              <div className="flex gap-2">
                <button
                  onClick={() => review(r.id, "approved")}
                  disabled={busyId === r.id}
                  className="flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
                >
                  <Check size={16} />
                  Accept
                </button>
                <button
                  onClick={() => review(r.id, "rejected")}
                  disabled={busyId === r.id}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                >
                  <X size={16} />
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}