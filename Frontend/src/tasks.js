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

// Path: users/{uid}/tasks/{taskId}
const col = (uid) => collection(db, "users", uid, "tasks");

// Naye tasks pehle (createdAt ke hisaab se)
const sortNewestFirst = (list) =>
  list.sort(
    (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
  );

// CREATE (staff apna task khud banata hai)
export const createTask = (uid, data) =>
  addDoc(col(uid), { ...data, createdAt: serverTimestamp() });

// ASSIGN (admin kisi staff ko task deta hai)
export const assignTask = (staffUid, adminUser, data) =>
  addDoc(col(staffUid), {
    ...data,
    assignedBy: adminUser.uid,
    assignedByName: adminUser.displayName || adminUser.email || "Admin",
    isAssigned: true, // firestore rules is par depend karte hain
    seen: false, // staff ne dekha ya nahi
    createdAt: serverTimestamp(),
  });

// READ (ek baar)
export const getTasks = async (uid) => {
  const snap = await getDocs(col(uid));
  return sortNewestFirst(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
};

// READ (live): jab bhi task add/change ho, callback khud chalta hai
// Return: unsubscribe function (useEffect cleanup mein use karein)
export const listenTasks = (uid, callback, onError) =>
  onSnapshot(
    col(uid),
    (snap) =>
      callback(
        sortNewestFirst(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      ),
    (err) => {
      console.error(err);
      if (onError) onError(err);
    }
  );

// UPDATE
export const updateTask = (uid, id, data) =>
  updateDoc(doc(db, "users", uid, "tasks", id), data);

// Staff ne assigned task dekh liya
export const markSeen = (uid, id) =>
  updateDoc(doc(db, "users", uid, "tasks", id), { seen: true });

// DELETE
export const deleteTask = (uid, id) =>
  deleteDoc(doc(db, "users", uid, "tasks", id));