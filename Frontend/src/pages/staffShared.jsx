import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getUserById } from "../admin";

export const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

export const money = (n) => `Rs ${Number(n || 0).toLocaleString("en-US")}`;

export const initialsOf = (name) =>
  (name || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const fmtTs = (ts) =>
  ts?.toDate
    ? ts.toDate().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

export const fmtDay = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const fmtAttDay = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const fmtTime = (ts) =>
  ts?.toDate
    ? ts.toDate().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

export const fmtDuration = (a, b) => {
  if (!a || !b) return "-";
  const mins = Math.max(0, Math.round((b.seconds - a.seconds) / 60));
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

export const countDays = (from, to) => {
  const a = new Date(from + "T00:00:00");
  const b = new Date(to + "T00:00:00");
  return Math.round((b - a) / 86400000) + 1;
};

export function Empty({ text }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
      {text}
    </div>
  );
}

export function useStaffPerson(uid) {
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const p = await getUserById(uid);
        if (!p) setError("Staff member not found");
        else setPerson(p);
      } catch (err) {
        console.error(err);
        setError("Could not load this staff member's data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [uid]);

  const name = person?.name || person?.email || "Staff member";
  return { person, name, loading, error };
}

export function SubHeader({ uid, title, name, error }) {
  return (
    <>
      <Link
        to={`/admin/staff/${uid}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline"
      >
        <ArrowLeft size={16} />
        Back to staff detail
      </Link>

      <div>
        <h1 className="text-xl font-bold text-stone-800 md:text-2xl">{title}</h1>
        <p className="text-sm text-stone-500">{name}</p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </>
  );
}