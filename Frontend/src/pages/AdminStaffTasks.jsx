import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CalendarDays, Plus, Send, X } from "lucide-react";

import { useAuth } from "../AuthContext";
import { getTasks, assignTask } from "../tasks";
import { Empty, SubHeader, inputClass, useStaffPerson } from "./staffShared";

const taskStatusStyle = {
  pending: "bg-amber-100 text-amber-700",
  "in-progress": "bg-blue-100 text-blue-700",
  done: "bg-teal-100 text-teal-800",
};

const taskStatusLabel = {
  pending: "Pending",
  "in-progress": "In Progress",
  done: "Done",
};

const emptyTaskForm = { title: "", details: "", dueDate: "" };

export default function AdminStaffTasks() {
  const { uid } = useParams();
  const { user } = useAuth();
  const { name, error } = useStaffPerson(uid);

  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [assigning, setAssigning] = useState(false);
  const [taskMsg, setTaskMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    getTasks(uid).then(setTasks).catch(console.error);
  }, [uid]);

  const handleTaskChange = (e) =>
    setTaskForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const closeForm = () => {
    setShowForm(false);
    setTaskForm(emptyTaskForm);
  };

  const handleAssign = async (e) => {
    e.preventDefault();

    const title = taskForm.title.trim();
    if (!title) {
      setTaskMsg({ type: "error", text: "Title cannot be empty" });
      return;
    }

    try {
      setAssigning(true);
      setTaskMsg({ type: "", text: "" });

      await assignTask(uid, user, {
        title,
        details: taskForm.details.trim(),
        status: "pending",
        dueDate: taskForm.dueDate,
      });

      setTasks(await getTasks(uid));
      closeForm();
      setTaskMsg({ type: "success", text: "Task assigned successfully" });
    } catch (err) {
      console.error(err);
      setTaskMsg({
        type: "error",
        text: "Could not assign the task. Check Firestore rules.",
      });
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-6">
      <SubHeader uid={uid} title="Tasks" name={name} error={error} />

      <div className="space-y-4">
        {!showForm ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setShowForm(true);
                setTaskMsg({ type: "", text: "" });
              }}
              className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 active:scale-[0.99]"
            >
              <Plus size={18} />
              Assign task
            </button>

            {taskMsg.text && (
              <p
                role="status"
                className={`rounded-lg border px-3 py-2 text-sm ${
                  taskMsg.type === "success"
                    ? "border-teal-200 bg-teal-50 text-teal-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {taskMsg.text}
              </p>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleAssign}
            className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-stone-800">
              Assign task to {name}
            </h2>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Title
              </label>
              <input
                name="title"
                value={taskForm.title}
                onChange={handleTaskChange}
                placeholder="Task name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Details
              </label>
              <textarea
                name="details"
                rows={3}
                value={taskForm.details}
                onChange={handleTaskChange}
                placeholder="Write details (optional)"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                Due date
              </label>
              <input
                type="date"
                name="dueDate"
                value={taskForm.dueDate}
                onChange={handleTaskChange}
                className={inputClass}
              />
            </div>

            {taskMsg.text && (
              <p
                role="status"
                className={`rounded-lg border p-3 text-sm ${
                  taskMsg.type === "success"
                    ? "border-teal-200 bg-teal-50 text-teal-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {taskMsg.text}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={assigning}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 active:scale-[0.99] disabled:opacity-60"
              >
                <Send size={18} />
                {assigning ? "Assigning..." : "Assign"}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2.5 font-medium text-stone-700 transition hover:bg-stone-100"
              >
                <X size={18} />
                Cancel
              </button>
            </div>
          </form>
        )}

        {tasks.length === 0 ? (
          <Empty text="No tasks yet." />
        ) : (
          <ul className="space-y-3">
            {tasks.map((t) => (
              <li
                key={t.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-semibold text-stone-800">{t.title}</h3>
                  <div className="flex flex-wrap items-center gap-2">
                    {t.isAssigned && (
                      <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-medium text-violet-700">
                        Assigned
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        taskStatusStyle[t.status] || taskStatusStyle.pending
                      }`}
                    >
                      {taskStatusLabel[t.status] || "Pending"}
                    </span>
                  </div>
                </div>
                {t.details && (
                  <p className="mt-2 whitespace-pre-line text-sm text-stone-600">
                    {t.details}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                  {t.dueDate && (
                    <p className="flex items-center gap-1.5 text-xs text-stone-500">
                      <CalendarDays size={14} />
                      Due: {t.dueDate}
                    </p>
                  )}
                  {t.isAssigned && (
                    <p
                      className={`text-xs ${
                        t.seen ? "text-teal-700" : "text-stone-400"
                      }`}
                    >
                      {t.seen ? "Seen by staff" : "Not seen yet"}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}