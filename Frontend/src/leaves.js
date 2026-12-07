import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

// Path: users/{uid}/leaves/{leaveId}
const col = (uid) => collection(db, "users", uid, "leaves");

// CREATE
export const createLeave = (uid, data) =>
  addDoc(col(uid), { ...data, status: "pending", createdAt: serverTimestamp() });

// READ (naye pehle)
export const getLeaves = async (uid) => {
  const snap = await getDocs(col(uid));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
};

// UPDATE (edit ya cancel)
export const updateLeave = (uid, id, data) =>
  updateDoc(doc(db, "users", uid, "leaves", id), data);

// DELETE
export const deleteLeave = (uid, id) =>
  deleteDoc(doc(db, "users", uid, "leaves", id));