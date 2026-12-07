import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Clock } from "lucide-react";

import { getAttendance } from "../attendance";
import {
  Empty,
  SubHeader,
  fmtAttDay,
  fmtDuration,
  fmtTime,
  useStaffPerson,
} from "./staffShared";

export default function AdminStaffAttendance() {
  const { uid } = useParams();
  const { name, error } = useStaffPerson(uid);
  const [attendance, setAttendance] = useState([]);

  useEffect(() => {
    getAttendance(uid).then(setAttendance).catch(console.error);
  }, [uid]);

  return (
    <div className="space-y-6">
      <SubHeader uid={uid} title="Attendance" name={name} error={error} />

      {attendance.length === 0 ? (
        <Empty text="No attendance records yet." />
      ) : (
        <ul className="space-y-3">
          {attendance.map((r) => (
            <li
              key={r.id}
              className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <p className="font-semibold text-stone-800">{fmtAttDay(r.id)}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-500">
                <Clock size={14} />
                {r.checkOut ? (
                  <>
                    {fmtTime(r.checkIn)} to {fmtTime(r.checkOut)}
                    <span className="text-stone-400">
                      ({fmtDuration(r.checkIn, r.checkOut)})
                    </span>
                  </>
                ) : (
                  <>{fmtTime(r.checkIn)} - not checked out yet</>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}