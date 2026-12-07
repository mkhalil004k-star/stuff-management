import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Wallet, CheckCircle2, AlertCircle } from "lucide-react";

import { useAuth } from "../AuthContext";
import { listenFees } from "../fees";

const money = (n) => `Rs ${Number(n || 0).toLocaleString("en-US")}`;

const fmtDay = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const fmtTs = (ts) =>
  ts?.toDate
    ? ts.toDate().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

const filters = [
  { key: "all", label: "All" },
  { key: "unpaid", label: "Unpaid" },
  { key: "paid", label: "Paid" },
];

export default function Fees() {
  const { user } = useAuth();

  const [fees, setFees] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LIVE: admin fee add ya paid kare to khud update ho jaye
  useEffect(() => {
    if (!user) return;

    const unsub = listenFees(
      user.uid,
      (list) => {
        setFees(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
        setError("Could not load fees");
      }
    );

    return unsub;
  }, [user]);

  const today = new Date().toLocaleDateString("en-CA");
  const isOverdue = (f) => f.status !== "paid" && f.dueDate && f.dueDate < today;

  // admin ka lagaya hua fine
  const isFine = (f) => f.title?.startsWith("Fine:");

  const totals = useMemo(() => {
    const unpaid = fees.filter((f) => f.status !== "paid");
    const paid = fees.filter((f) => f.status === "paid");
    const sum = (arr) => arr.reduce((s, f) => s + (Number(f.amount) || 0), 0);

    return {
      all: fees.length,
      unpaid: unpaid.length,
      paid: paid.length,
      unpaidAmount: sum(unpaid),
      paidAmount: sum(paid),
      overdue: unpaid.filter(isOverdue).length,
    };
    // eslint-disable-next-line
  }, [fees]);

  const visible =
    filter === "all"
      ? fees
      : fees.filter((f) =>
          filter === "paid" ? f.status === "paid" : f.status !== "paid"
        );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">
          My Fees
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Fees added by admin. Payment status is updated by admin.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-700">
            <Wallet size={18} />
          </div>
          <p className="text-2xl font-bold text-stone-800">
            {loading ? "-" : money(totals.unpaidAmount)}
          </p>
          <p className="text-sm text-stone-500">
            Total due ({loading ? 0 : totals.unpaid})
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-800">
            <CheckCircle2 size={18} />
          </div>
          <p className="text-2xl font-bold text-stone-800">
            {loading ? "-" : money(totals.paidAmount)}
          </p>
          <p className="text-sm text-stone-500">
            Paid ({loading ? 0 : totals.paid})
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <AlertCircle size={18} />
          </div>
          <p className="text-2xl font-bold text-stone-800">
            {loading ? "-" : totals.overdue}
          </p>
          <p className="text-sm text-stone-500">Overdue</p>
        </div>
      </div>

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
              {totals[f.key]}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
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
          {fees.length === 0 ? "No fees yet." : "No fees in this filter."}
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((f) => (
            <li
              key={f.id}
              className={`rounded-2xl border border-l-4 border-stone-200 bg-white p-5 shadow-sm ${
                f.status === "paid"
                  ? "border-l-teal-500"
                  : isOverdue(f)
                  ? "border-l-red-500"
                  : "border-l-amber-400"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-stone-800">{f.title}</h3>
                    {isFine(f) && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                        Fine
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-lg font-bold text-stone-800">
                    {money(f.amount)}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    f.status === "paid"
                      ? "bg-teal-100 text-teal-800"
                      : isOverdue(f)
                      ? "bg-red-100 text-red-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {f.status === "paid"
                    ? "Paid"
                    : isOverdue(f)
                    ? "Overdue"
                    : "Unpaid"}
                </span>
              </div>

              {f.note && (
                <p className="mt-2 whitespace-pre-line text-sm text-stone-600">
                  {f.note}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                {f.dueDate && (
                  <p
                    className={`flex items-center gap-1.5 ${
                      isOverdue(f) ? "font-semibold text-red-600" : ""
                    }`}
                  >
                    <CalendarDays size={14} />
                    Due: {fmtDay(f.dueDate)}
                  </p>
                )}
                {f.status === "paid" && (
                  <p className="text-teal-700">Paid on {fmtTs(f.paidAt)}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}