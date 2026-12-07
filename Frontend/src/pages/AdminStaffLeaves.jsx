import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CalendarDays } from "lucide-react";

import { getLeaves } from "../leaves";
import {
  Empty,
  SubHeader,
  countDays,
  fmtDay,
  useStaffPerson,
} from "./staffShared";

const leaveStatusStyle = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-teal-100 text-teal-800",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-stone-200 text-stone-600",
};

const leaveTypeLabel = {
  casual: "Casual leave",
  sick: "Sick leave",
  annual: "Annual leave",
  other: "Other",
};

export default function AdminStaffLeaves() {
  const { uid } = useParams();
  const { name, error } = useStaffPerson(uid);
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    getLeaves(uid).then(setLeaves).catch(console.error);
  }, [uid]);

  return (
    <div className="space-y-6">
      <SubHeader uid={uid} title="Leaves" name={name} error={error} />

      {leaves.length === 0 ? (
        <Empty text="No leave requests yet." />
      ) : (
        <ul className="space-y-3">
          {leaves.map((l) => (
            <li
              key={l.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-semibold text-stone-800">
                  {leaveTypeLabel[l.type] || "Leave"}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                    leaveStatusStyle[l.status] || leaveStatusStyle.pending
                  }`}
                >
                  {l.status}
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-600">
                <CalendarDays size={14} />
                {fmtDay(l.fromDate)} to {fmtDay(l.toDate)}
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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}