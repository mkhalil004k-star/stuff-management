import { useEffect, useMemo, useState } from "react";
import { Plus, Send, X, Check, RotateCcw, Trash2 } from "lucide-react";

import { useAuth } from "../AuthContext";
import { getAllUsers } from "../admin";
import {
  createFee,
  getFees,
  markFeePaid,
  markFeeUnpaid,
  deleteFee,
} from "../fees";
import { getMonthAbsents } from "../adminAttendance";

const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

const labelClass = "mb-1 block text-xs font-medium text-stone-600";

const emptyForm = {
  title: "",
  amount: "",
  dueDate: "",
  perAbsent: "",
  deduction: "",
};

const money = (n) => `Rs ${Number(n || 0).toLocaleString("en-US")}`;

const initialsOf = (name) =>
  (name || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function AdminFees() {
  const { user } = useAuth();

  const today = new Date().toLocaleDateString("en-CA");

  const [staff, setStaff] = useState([]);
  const [month, setMonth] = useState(today.slice(0, 7)); // YYYY-MM
  const [absents, setAbsents] = useState({});
  const [feesByUid, setFeesByUid] = useState({});

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [openFor, setOpenFor] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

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

  // mahina ya staff badle to absent count dobara lao
  useEffect(() => {
    if (staff.length === 0) return;

    const load = async () => {
      try {
        setLoading(true);
        setAbsents(await getMonthAbsents(uids, month));
      } catch (err) {
        console.error(err);
        setMessage({ type: "error", text: "Could not load absent counts" });
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line
  }, [uids, month]);

  // har staff ki fees lao
  const loadAllFees = async () => {
    const entries = await Promise.all(
      uids.map(async (id) => [id, await getFees(id).catch(() => [])])
    );
    setFeesByUid(Object.fromEntries(entries));
  };

  useEffect(() => {
    if (uids.length === 0) return;
    loadAllFees();
    // eslint-disable-next-line
  }, [uids]);

  const refreshFees = async (uid) => {
    const list = await getFees(uid).catch(() => []);
    setFeesByUid((m) => ({ ...m, [uid]: list }));
  };

  const openForm = (uid) => {
    setOpenFor(uid);
    setForm(emptyForm);
    setMessage({ type: "", text: "" });
  };

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // per absent amount likho to cutai khud nikal aaye
  const handlePerAbsent = (e, uid) => {
    const value = e.target.value;
    setForm((f) => ({
      ...f,
      perAbsent: value,
      deduction: value ? String(Number(value) * (absents[uid] || 0)) : "",
    }));
  };

  const handleGive = async (e, person) => {
    e.preventDefault();

    const title = form.title.trim();
    const amount = Number(form.amount);
    const deduction = Number(form.deduction) || 0;
    const net = amount - deduction;
    const abs = absents[person.id] || 0;

    if (!title) {
      setMessage({ type: "error", text: "Title cannot be empty" });
      return;
    }
    if (!amount || amount <= 0) {
      setMessage({ type: "error", text: "Enter a valid fee amount" });
      return;
    }
    if (deduction < 0 || net <= 0) {
      setMessage({
        type: "error",
        text: "Deduction must be less than the fee amount",
      });
      return;
    }

    const note =
      deduction > 0
        ? `Fee ${money(amount)} - cut ${money(deduction)} (${abs} absent in ${month})`
        : "";

    try {
      setSaving(true);
      setMessage({ type: "", text: "" });

      await createFee(person.id, user, {
        title,
        amount: net,
        dueDate: form.dueDate,
        note,
      });

      await refreshFees(person.id);
      setOpenFor(null);
      setMessage({
        type: "success",
        text: `Fee of ${money(net)} given to ${person.name || person.email}`,
      });
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not give the fee" });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePaid = async (uid, f) => {
    try {
      if (f.status === "paid") await markFeeUnpaid(uid, f.id);
      else await markFeePaid(uid, f.id);
      await refreshFees(uid);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not update the fee" });
    }
  };

  const handleDeleteFee = async (uid, id) => {
    if (!window.confirm("Do you want to delete this fee?")) return;
    try {
      await deleteFee(uid, id);
      await refreshFees(uid);
      setMessage({ type: "success", text: "Fee deleted" });
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not delete the fee" });
    }
  };

  const isOverdue = (f) => f.status !== "paid" && f.dueDate && f.dueDate < today;

  const net = Number(form.amount || 0) - Number(form.deduction || 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">
          Give fee
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Give a fee to staff. Cut for absents at the same time
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-stone-600" htmlFor="month">
          Absents of month
        </label>
        <input
          id="month"
          type="month"
          value={month}
          max={today.slice(0, 7)}
          onChange={(e) => e.target.value && setMonth(e.target.value)}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
        />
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
          {staff.map((p) => {
            const fees = feesByUid[p.id] || [];

            return (
              <li
                key={p.id}
                className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
                      {initialsOf(p.name || p.email)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-stone-800">
                        {p.name || p.email}
                      </p>
                      <p className="text-xs text-stone-500">
                        Absent in this month:{" "}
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

                  {openFor !== p.id && (
                    <button
                      onClick={() => openForm(p.id)}
                      className="flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-teal-800"
                    >
                      <Plus size={14} />
                      Give fee
                    </button>
                  )}
                </div>

                {openFor === p.id && (
                  <form
                    onSubmit={(e) => handleGive(e, p)}
                    className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4"
                  >
                    <div>
                      <label className={labelClass}>Title</label>
                      <input
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="e.g. December 2026 fee"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Fee amount (Rs)</label>
                        <input
                          type="number"
                          min="0"
                          name="amount"
                          value={form.amount}
                          onChange={handleChange}
                          placeholder="0"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Due date</label>
                        <input
                          type="date"
                          name="dueDate"
                          value={form.dueDate}
                          onChange={handleChange}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Cut per absent (Rs), {absents[p.id] || 0} absent
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={form.perAbsent}
                          onChange={(e) => handlePerAbsent(e, p.id)}
                          placeholder="Optional"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Total cut (Rs)</label>
                        <input
                          type="number"
                          min="0"
                          name="deduction"
                          value={form.deduction}
                          onChange={handleChange}
                          placeholder="0"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 bg-white px-3 py-2">
                      <span className="text-sm text-stone-600">Net fee</span>
                      <span
                        className={`text-lg font-bold ${
                          net > 0 ? "text-teal-700" : "text-red-600"
                        }`}
                      >
                        {money(net)}
                      </span>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
                      >
                        <Send size={16} />
                        {saving ? "Saving..." : "Give fee"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenFor(null)}
                        className="flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
                      >
                        <X size={16} />
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Is staff ki di hui fees: paid / unpaid / delete */}
                {fees.length > 0 && (
                  <ul className="space-y-2 border-t border-stone-200 pt-3">
                    {fees.map((f) => (
                      <li
                        key={f.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-stone-800">
                            {f.title}
                          </p>
                          <p className="text-xs text-stone-500">
                            {money(f.amount)}
                            {f.dueDate ? ` · Due: ${f.dueDate}` : ""}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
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

                          <button
                            onClick={() => handleTogglePaid(p.id, f)}
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                              f.status === "paid"
                                ? "border border-stone-300 text-stone-700 hover:bg-stone-100"
                                : "bg-teal-700 text-white hover:bg-teal-800"
                            }`}
                          >
                            {f.status === "paid" ? (
                              <>
                                <RotateCcw size={14} />
                                Mark unpaid
                              </>
                            ) : (
                              <>
                                <Check size={14} />
                                Mark paid
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleDeleteFee(p.id, f.id)}
                            className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}