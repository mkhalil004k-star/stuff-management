import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  CalendarDays,
  Check,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  X,
} from "lucide-react";

import { useAuth } from "../AuthContext";
import {
  getFees,
  createFee,
  markFeePaid,
  markFeeUnpaid,
  deleteFee,
} from "../fees";
import {
  Empty,
  SubHeader,
  fmtDay,
  fmtTs,
  inputClass,
  money,
  useStaffPerson,
} from "./staffShared";

const emptyFeeForm = { title: "", amount: "", dueDate: "", note: "" };

export default function AdminStaffFees() {
  const { uid } = useParams();
  const { user } = useAuth();
  const { name, error } = useStaffPerson(uid);

  const [fees, setFees] = useState([]);
  const [showFeeForm, setShowFeeForm] = useState(false);
  const [feeForm, setFeeForm] = useState(emptyFeeForm);
  const [feeSaving, setFeeSaving] = useState(false);
  const [feeMsg, setFeeMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    getFees(uid).then(setFees).catch(() => setFees([]));
  }, [uid]);

  const handleFeeChange = (e) =>
    setFeeForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const closeFeeForm = () => {
    setShowFeeForm(false);
    setFeeForm(emptyFeeForm);
  };

  const handleAddFee = async (e) => {
    e.preventDefault();

    const title = feeForm.title.trim();
    const amount = Number(feeForm.amount);

    if (!title) {
      setFeeMsg({ type: "error", text: "Title cannot be empty" });
      return;
    }
    if (!amount || amount <= 0) {
      setFeeMsg({ type: "error", text: "Enter a valid amount" });
      return;
    }

    try {
      setFeeSaving(true);
      setFeeMsg({ type: "", text: "" });

      await createFee(uid, user, {
        title,
        amount,
        dueDate: feeForm.dueDate,
        note: feeForm.note.trim(),
      });

      setFees(await getFees(uid));
      closeFeeForm();
      setFeeMsg({ type: "success", text: "Fee added successfully" });
    } catch (err) {
      console.error(err);
      setFeeMsg({
        type: "error",
        text: "Could not add the fee. Check Firestore rules.",
      });
    } finally {
      setFeeSaving(false);
    }
  };

  const handleTogglePaid = async (f) => {
    try {
      if (f.status === "paid") await markFeeUnpaid(uid, f.id);
      else await markFeePaid(uid, f.id);
      setFees(await getFees(uid));
    } catch (err) {
      console.error(err);
      setFeeMsg({ type: "error", text: "Could not update the fee" });
    }
  };

  const handleDeleteFee = async (id) => {
    if (!window.confirm("Do you want to delete this fee?")) return;
    try {
      await deleteFee(uid, id);
      setFees(await getFees(uid));
      setFeeMsg({ type: "success", text: "Fee deleted" });
    } catch (err) {
      console.error(err);
      setFeeMsg({ type: "error", text: "Could not delete the fee" });
    }
  };

  const today = new Date().toLocaleDateString("en-CA");
  const isFeeOverdue = (f) =>
    f.status !== "paid" && f.dueDate && f.dueDate < today;

  const feeTotals = useMemo(() => {
    const unpaid = fees.filter((f) => f.status !== "paid");
    return {
      unpaidCount: unpaid.length,
      unpaidAmount: unpaid.reduce((s, f) => s + (Number(f.amount) || 0), 0),
      paidAmount: fees
        .filter((f) => f.status === "paid")
        .reduce((s, f) => s + (Number(f.amount) || 0), 0),
    };
  }, [fees]);

  return (
    <div className="space-y-6">
      <SubHeader uid={uid} title="Fees" name={name} error={error} />

      <div className="space-y-4">
        {/* Summary */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <p className="text-xl font-bold text-red-600">
              {money(feeTotals.unpaidAmount)}
            </p>
            <p className="text-sm text-stone-500">
              Unpaid ({feeTotals.unpaidCount})
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <p className="text-xl font-bold text-teal-700">
              {money(feeTotals.paidAmount)}
            </p>
            <p className="text-sm text-stone-500">Paid</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <p className="text-xl font-bold text-stone-800">{fees.length}</p>
            <p className="text-sm text-stone-500">Total fee records</p>
          </div>
        </div>

        {/* Add fee */}
        {!showFeeForm ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setShowFeeForm(true);
                setFeeMsg({ type: "", text: "" });
              }}
              className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 active:scale-[0.99]"
            >
              <Plus size={18} />
              Add fee
            </button>

            {feeMsg.text && (
              <p
                role="status"
                className={`rounded-lg border px-3 py-2 text-sm ${
                  feeMsg.type === "success"
                    ? "border-teal-200 bg-teal-50 text-teal-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {feeMsg.text}
              </p>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleAddFee}
            className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-stone-800">
              Add fee for {name}
            </h2>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Title
              </label>
              <input
                name="title"
                value={feeForm.title}
                onChange={handleFeeChange}
                placeholder="e.g. December 2026 fee"
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">
                  Amount (Rs)
                </label>
                <input
                  type="number"
                  min="0"
                  name="amount"
                  value={feeForm.amount}
                  onChange={handleFeeChange}
                  placeholder="0"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">
                  Due date
                </label>
                <input
                  type="date"
                  name="dueDate"
                  value={feeForm.dueDate}
                  onChange={handleFeeChange}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Note
              </label>
              <textarea
                name="note"
                rows={2}
                value={feeForm.note}
                onChange={handleFeeChange}
                placeholder="Optional note"
                className={`${inputClass} resize-none`}
              />
            </div>

            {feeMsg.text && (
              <p
                role="status"
                className={`rounded-lg border p-3 text-sm ${
                  feeMsg.type === "success"
                    ? "border-teal-200 bg-teal-50 text-teal-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {feeMsg.text}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={feeSaving}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 active:scale-[0.99] disabled:opacity-60"
              >
                <Send size={18} />
                {feeSaving ? "Saving..." : "Save fee"}
              </button>
              <button
                type="button"
                onClick={closeFeeForm}
                className="flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2.5 font-medium text-stone-700 transition hover:bg-stone-100"
              >
                <X size={18} />
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Fee list */}
        {fees.length === 0 ? (
          <Empty text="No fees yet." />
        ) : (
          <ul className="space-y-3">
            {fees.map((f) => (
              <li
                key={f.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-stone-800">{f.title}</h3>
                    <p className="mt-0.5 text-lg font-bold text-stone-800">
                      {money(f.amount)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      f.status === "paid"
                        ? "bg-teal-100 text-teal-800"
                        : isFeeOverdue(f)
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {f.status === "paid"
                      ? "Paid"
                      : isFeeOverdue(f)
                      ? "Overdue"
                      : "Unpaid"}
                  </span>
                </div>

                {f.note && (
                  <p className="mt-2 whitespace-pre-line text-sm text-stone-600">
                    {f.note}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                    {f.dueDate && (
                      <p className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        Due: {fmtDay(f.dueDate)}
                      </p>
                    )}
                    {f.status === "paid" && (
                      <p className="text-teal-700">Paid on {fmtTs(f.paidAt)}</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleTogglePaid(f)}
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
                      onClick={() => handleDeleteFee(f.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}