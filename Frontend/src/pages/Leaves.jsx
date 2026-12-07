import { useEffect, useState } from "react";
import { Plus, Save, Pencil, Trash2, X, Ban, CalendarDays } from "lucide-react";

import { useAuth } from "../AuthContext";
import { createLeave, getLeaves, updateLeave, deleteLeave } from "../leaves";

const emptyForm = { type: "casual", fromDate: "", toDate: "", reason: "" };

const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

const typeLabel = {
  casual: "Casual leave",
  sick: "Sick leave",
  annual: "Annual leave",
  other: "Other",
};

const statusStyle = {
  pending: "bg-amber-100 text-amber-700",
  cancelled: "bg-stone-200 text-stone-600",
};

const statusBar = {
  pending: "border-l-amber-400",
  cancelled: "border-l-stone-300",
};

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

export default function Leaves() {
  const { user } = useAuth();

  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const load = async () => {
    try {
      setLeaves(await getLeaves(user.uid));
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not load leave requests" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) load();
    // eslint-disable-next-line
  }, [user]);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  // CREATE + UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.fromDate || !form.toDate) {
      setMessage({ type: "error", text: "Please select both dates" });
      return;
    }
    if (form.toDate < form.fromDate) {
      setMessage({
        type: "error",
        text: "End date cannot be before start date",
      });
      return;
    }
    if (!form.reason.trim()) {
      setMessage({ type: "error", text: "Please write a reason" });
      return;
    }

    try {
      setSaving(true);
      setMessage({ type: "", text: "" });

      const data = {
        type: form.type,
        fromDate: form.fromDate,
        toDate: form.toDate,
        reason: form.reason.trim(),
      };

      if (editId) {
        await updateLeave(user.uid, editId, data);
        setMessage({ type: "success", text: "Request updated" });
      } else {
        await createLeave(user.uid, data);
        setMessage({ type: "success", text: "Request submitted" });
      }

      resetForm();
      await load();
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not save, please try again" });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (l) => {
    setEditId(l.id);
    setForm({
      type: l.type || "casual",
      fromDate: l.fromDate || "",
      toDate: l.toDate || "",
      reason: l.reason || "",
    });
    setMessage({ type: "", text: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this leave request?")) return;
    try {
      await updateLeave(user.uid, id, { status: "cancelled" });
      if (editId === id) resetForm();
      setMessage({ type: "success", text: "Request cancelled" });
      await load();
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not cancel the request" });
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this leave request?")) return;
    try {
      await deleteLeave(user.uid, id);
      if (editId === id) resetForm();
      setMessage({ type: "success", text: "Request deleted" });
      await load();
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not delete the request" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">
          Leave Requests
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Apply for leave and manage your requests
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        {/* Form */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-6 lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-stone-800">
            {editId ? "Update request" : "New request"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Leave type
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className={inputClass}
              >
                {Object.entries(typeLabel).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">
                  From
                </label>
                <input
                  type="date"
                  name="fromDate"
                  value={form.fromDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-700">
                  To
                </label>
                <input
                  type="date"
                  name="toDate"
                  value={form.toDate}
                  min={form.fromDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Reason
              </label>
              <textarea
                name="reason"
                rows={3}
                value={form.reason}
                onChange={handleChange}
                placeholder="Why do you need leave?"
                className={`${inputClass} resize-none`}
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

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
              >
                {editId ? <Save size={18} /> : <Plus size={18} />}
                {saving ? "Saving..." : editId ? "Update" : "Submit"}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2.5 font-medium text-stone-700 transition hover:bg-stone-100"
                >
                  <X size={18} />
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* List */}
        <div className="space-y-3 lg:col-span-3">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-stone-200 bg-white"
              />
            ))
          ) : leaves.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
              No leave requests yet.
            </div>
          ) : (
            <ul className="space-y-3">
              {leaves.map((l) => {
                const isPending = l.status === "pending";
                return (
                  <li
                    key={l.id}
                    className={`rounded-2xl border border-l-4 border-stone-200 bg-white p-5 shadow-sm ${
                      statusBar[l.status] || statusBar.pending
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-semibold text-stone-800">
                        {typeLabel[l.type] || "Leave"}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          statusStyle[l.status] || statusStyle.pending
                        }`}
                      >
                        {l.status}
                      </span>
                    </div>

                    <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-600">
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

                    <div className="mt-4 flex flex-wrap gap-2">
                      {isPending && (
                        <>
                          <button
                            onClick={() => handleEdit(l)}
                            className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-700 transition hover:bg-stone-100"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                          <button
                            onClick={() => handleCancel(l.id)}
                            className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-700 transition hover:bg-stone-100"
                          >
                            <Ban size={14} />
                            Cancel request
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDelete(l.id)}
                        className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}