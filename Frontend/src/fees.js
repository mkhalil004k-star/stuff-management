import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

// Path: users/{uid}/fees/{feeId}
const col = (uid) => collection(db, "users", uid, "fees");

// Naye pehle
const sortNewestFirst = (list) =>
  list.sort(
    (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
  );

const toList = (snap) =>
  sortNewestFirst(snap.docs.map((d) => ({ id: d.id, ...d.data() })));

// ADMIN: staff ke liye nayi fee banana
export const createFee = (staffUid, adminUser, data) =>
  addDoc(col(staffUid), {
    title: data.title,
    amount: Number(data.amount),
    dueDate: data.dueDate || "",
    note: data.note || "",
    status: "unpaid",
    paidAt: null,
    createdBy: adminUser.uid,
    createdAt: serverTimestamp(),
  });

// READ (ek baar)
export const getFees = async (uid) => toList(await getDocs(col(uid)));

// READ (live)
export const listenFees = (uid, callback, onError) =>
  onSnapshot(
    col(uid),
    (snap) => callback(toList(snap)),
    (err) => {
      console.error(err);
      if (onError) onError(err);
    }
  );

// ADMIN: paid / unpaid karna
export const markFeePaid = (uid, id) =>
  updateDoc(doc(db, "users", uid, "fees", id), {
    status: "paid",
    paidAt: serverTimestamp(),
  });

export const markFeeUnpaid = (uid, id) =>
  updateDoc(doc(db, "users", uid, "fees", id), {
    status: "unpaid",
    paidAt: null,
  });

// ADMIN: delete
export const deleteFee = (uid, id) =>
  deleteDoc(doc(db, "users", uid, "fees", id));