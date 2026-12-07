import { db } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

// Path: users/{uid}/attendance/{YYYY-MM-DD}
const col = (uid) => collection(db, "users", uid, "attendance");
const ref = (uid, id) => doc(db, "users", uid, "attendance", id);

export const todayKey = () => new Date().toLocaleDateString("en-CA"); // 2026-11-27

// READ: aaj ka record
export const getToday = async (uid) => {
  const snap = await getDoc(ref(uid, todayKey()));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

// READ: poori history (naye din pehle)
export const getAttendance = async (uid) => {
  const snap = await getDocs(col(uid));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.id < b.id ? 1 : -1));
};

// CREATE
export const checkIn = (uid) =>
  setDoc(ref(uid, todayKey()), {
    date: todayKey(),
    checkIn: serverTimestamp(),
    checkOut: null,
  });

// UPDATE
export const checkOut = (uid) =>
  updateDoc(ref(uid, todayKey()), { checkOut: serverTimestamp() });

// DELETE
export const deleteAttendance = (uid, id) => deleteDoc(ref(uid, id));