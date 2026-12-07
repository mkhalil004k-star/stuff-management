import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";

// Ek date ki hazri: { uid: "present" | "absent" | "late" | "leave" | "" }
export const getDayStatuses = async (uids, date) => {
  const entries = await Promise.all(
    uids.map(async (uid) => {
      const snap = await getDoc(doc(db, "users", uid, "attendanceMarks", date));
      return [uid, snap.exists() ? snap.data().status || "" : ""];
    })
  );
  return Object.fromEntries(entries);
};

// Is mahine kitni absent: { uid: number }
export const getMonthAbsents = async (uids, monthPrefix) => {
  const entries = await Promise.all(
    uids.map(async (uid) => {
      const snap = await getDocs(
        collection(db, "users", uid, "attendanceMarks")
      );
      const count = snap.docs.filter(
        (d) => d.id.startsWith(monthPrefix) && d.data().status === "absent"
      ).length;
      return [uid, count];
    })
  );
  return Object.fromEntries(entries);
};

// Sab ki hazri ek sath save
export const saveDay = async (date, statuses, adminUid) => {
  const batch = writeBatch(db);

  Object.entries(statuses).forEach(([uid, status]) => {
    if (!status) return;
    batch.set(
      doc(db, "users", uid, "attendanceMarks", date),
      { status, markedBy: adminUid, markedAt: serverTimestamp() },
      { merge: true }
    );
  });

  await batch.commit();
};