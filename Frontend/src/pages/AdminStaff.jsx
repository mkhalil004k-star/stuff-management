import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Users, ChevronRight } from "lucide-react";

import { getAllUsers } from "../admin";

const fmtDate = (ts) =>
  ts?.toDate
    ? ts.toDate().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

const initialsOf = (name) =>
  (name || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function AdminStaff() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setUsers(await getAllUsers());
      } catch (err) {
        console.error(err);
        setError("Could not load staff list");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">
          Staff
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Click a staff member to see their full details
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Users size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-stone-800">
              {loading ? "-" : users.length}
            </p>
            <p className="text-sm text-stone-500">Total members</p>
          </div>
        </div>

        <div className="relative min-w-[220px] flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-10 pr-3 text-sm text-stone-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
          No staff found.
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((u) => (
            <li key={u.id}>
              <Link
                to={`/admin/staff/${u.id}`}
                className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-teal-300 hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
                    {initialsOf(u.name || u.email)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-stone-800">
                      {u.name || "No name"}
                    </p>
                    <p className="truncate text-sm text-stone-500">
                      {u.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      u.role === "admin"
                        ? "bg-teal-100 text-teal-800"
                        : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {u.role || "staff"}
                  </span>
                  <span className="text-xs text-stone-500">
                    Joined: {fmtDate(u.createdAt)}
                  </span>
                  <ChevronRight
                    size={18}
                    className="text-stone-400 transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}