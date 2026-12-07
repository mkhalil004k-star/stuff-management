import {
  addDoc, collection, doc, onSnapshot, query, serverTimestamp,
  updateDoc, where, writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";

const col = collection(db, "attendanceRequests");

const byNewest = (a, b) =>
  (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);

// STAFF: nayi request
export const createRequest = (user, { date, type, reason }) =>
  addDoc(col, {
    userId: user.uid,
    userName: user.displayName || "",
    userEmail: user.email || "",
    date,
    type,
    reason,
    status: "pending",
    adminNote: "",
    staffSeen: true,
    createdAt: serverTimestamp(),
  });

// STAFF: apni requests (live)
export const subscribeMine = (uid, cb) =>
  onSnapshot(query(col, where("userId", "==", uid)), (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    cb(list.sort(byNewest));
  });

// ADMIN: pending requests (live)
export const subscribePending = (cb) =>
  onSnapshot(query(col, where("status", "==", "pending")), (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    cb(list.sort(byNewest));
  });

// ADMIN: approve / reject
export const reviewRequest = (id, status, adminNote, adminUid) =>
  updateDoc(doc(db, "attendanceRequests", id), {
    status,
    adminNote: adminNote || "",
    reviewedBy: adminUid,
    reviewedAt: serverTimestamp(),
    staffSeen: false,
  });

// STAFF: notification seen
export const markSeen = async (ids) => {
  if (!ids.length) return;
  const batch = writeBatch(db);
  ids.forEach((id) =>
    batch.update(doc(db, "attendanceRequests", id), { staffSeen: true })
  );
  await batch.commit();
};