import { db } from "./firebase";
import {
  collection,
  getDocs,
  getDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

// Sab users
export const getAllUsers = async () => {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

// Ek staff ka profile document
export const getUserById = async (uid) => {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

// Sab staff ki leaves (har user ke andar se)
export const getAllLeaves = async () => {
  const users = await getAllUsers();

  const lists = await Promise.all(
    users.map(async (u) => {
      const snap = await getDocs(collection(db, "users", u.id, "leaves"));
      return snap.docs.map((d) => ({
        id: d.id,
        uid: u.id,
        staffName: u.name || u.email || "Unknown",
        staffEmail: u.email || "",
        ...d.data(),
      }));
    })
  );

  return lists
    .flat()
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
};

// Approve ya reject
export const reviewLeave = (uid, leaveId, status) =>
  updateDoc(doc(db, "users", uid, "leaves", leaveId), {
    status,
    reviewedAt: serverTimestamp(),
  });

// Admin panel ke liye: har user ka khulasa
// (aaj ki attendance, tasks, leaves)
export const getAdminOverview = async () => {
  const users = await getAllUsers();
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

  return Promise.all(
    users.map(async (u) => {
      const [att, tasksSnap, leavesSnap] = await Promise.all([
        getDoc(doc(db, "users", u.id, "attendance", today)),
        getDocs(collection(db, "users", u.id, "tasks")),
        getDocs(collection(db, "users", u.id, "leaves")),
      ]);

      return {
        ...u,
        today: att.exists() ? att.data() : null,
        tasks: tasksSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
        leaves: leavesSnap.docs.map((d) => ({
          id: d.id,
          uid: u.id,
          staffName: u.name || u.email || "Unknown",
          staffEmail: u.email || "",
          ...d.data(),
        })),
      };
    })
  );
};