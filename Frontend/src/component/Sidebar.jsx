import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  CalendarCheck,
  CalendarOff,
  Wallet,
  User,
  Settings,
  Users,
  ShieldCheck,
  ClipboardCheck,
  UserCheck,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../AuthContext";
import { listenTasks } from "../tasks";
import { listenFees } from "../fees";
import { subscribeMine, subscribePending } from "../attendanceRequests";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tasks", label: "Tasks", icon: ClipboardList, badgeKey: "tasks" },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck, badgeKey: "attendance" },
  { to: "/leaves", label: "Leaves", icon: CalendarOff },
  { to: "/fees", label: "Fees", icon: Wallet, badgeKey: "fees" },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

const adminLinks = [
  { to: "/admin", label: "Admin panel", icon: ShieldCheck, end: true },
  { to: "/admin/staff", label: "Staff", icon: Users },
  { to: "/admin/leaves", label: "Leave approvals", icon: ClipboardCheck },
  { to: "/admin/attendance", label: "Attendance approvals", icon: CalendarCheck, badgeKey: "pendingAttendance" },
  { to: "/admin/mark-attendance", label: "Mark attendance", icon: UserCheck },
  { to: "/admin/fees", label: "Fees", icon: Wallet },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [newTasks, setNewTasks] = useState(0);
  const [unpaidFees, setUnpaidFees] = useState(0);
  const [attendanceUpdates, setAttendanceUpdates] = useState(0);
  const [pendingAttendance, setPendingAttendance] = useState(0);
  const { user, isAdmin, logout: firebaseLogout } = useAuth();

  // Admin ko staff wale links (Tasks, Attendance, Leaves...) nahi dikhane
  const mainLinks = isAdmin
    ? links.filter((l) => l.to === "/dashboard")
    : links;

  const displayName = user?.displayName || user?.email || "User";
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const logout = async () => {
    await firebaseLogout();
    navigate("/login");
  };

  // Escape dabane par mobile menu band
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // LIVE: admin ke diye hue unseen tasks ginein (sirf staff ke liye)
  useEffect(() => {
    if (!user || isAdmin) {
      setNewTasks(0);
      return;
    }

    const unsub = listenTasks(
      user.uid,
      (list) =>
        setNewTasks(list.filter((t) => t.isAssigned && !t.seen).length),
      () => setNewTasks(0)
    );

    return unsub;
  }, [user, isAdmin]);

  // LIVE: unpaid fees ginein (sirf staff ke liye)
  useEffect(() => {
    if (!user || isAdmin) {
      setUnpaidFees(0);
      return;
    }

    const unsub = listenFees(
      user.uid,
      (list) => setUnpaidFees(list.filter((f) => f.status !== "paid").length),
      () => setUnpaidFees(0)
    );

    return unsub;
  }, [user, isAdmin]);

  // LIVE: staff ki reviewed attendance requests jo abhi seen nahi hui
  useEffect(() => {
    if (!user || isAdmin) {
      setAttendanceUpdates(0);
      return;
    }

    return subscribeMine(
      user.uid,
      (list) =>
        setAttendanceUpdates(
          list.filter((r) => r.status !== "pending" && r.staffSeen === false)
            .length
        ),
      () => setAttendanceUpdates(0)
    );
  }, [user, isAdmin]);

  // LIVE: admin ke liye pending attendance requests
  useEffect(() => {
    if (!user || !isAdmin) {
      setPendingAttendance(0);
      return;
    }

    return subscribePending(
      (list) => setPendingAttendance(list.length),
      () => setPendingAttendance(0)
    );
  }, [user, isAdmin]);

  const badges = {
    tasks: newTasks,
    fees: unpaidFees,
    attendance: attendanceUpdates,
    pendingAttendance,
  };
  const anyBadge =
    newTasks > 0 ||
    unpaidFees > 0 ||
    attendanceUpdates > 0 ||
    pendingAttendance > 0;

  const renderLink = ({ to, label, icon: Icon, end, badgeKey }) => {
    const count = badgeKey ? badges[badgeKey] : 0;

    return (
      <NavLink
        key={to}
        to={to}
        end={end}
        onClick={() => setOpen(false)}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            isActive
              ? "bg-teal-50 text-teal-800"
              : "text-stone-600 hover:bg-stone-100"
          }`
        }
      >
        <Icon size={18} />
        <span className="flex-1">{label}</span>
        {count > 0 && (
          <span
            aria-label={`${count} new`}
            className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white"
          >
            {count > 9 ? "9+" : count}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-stone-200 bg-white px-4 md:hidden">
        <span className="text-lg font-bold text-teal-700">Staff System</span>
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="relative rounded-md p-2 text-stone-600 hover:bg-stone-100"
        >
          <Menu size={22} />
          {anyBadge && (
            <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
          )}
        </button>
      </div>

      {/* Mobile overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-stone-900/40 transition-opacity duration-300 motion-reduce:transition-none md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-stone-200 bg-white transition-transform duration-300 ease-out motion-reduce:transition-none md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between px-5">
          <span className="text-lg font-bold text-teal-700">Staff System</span>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav
          className="flex-1 space-y-1 overflow-y-auto px-3 py-2"
          aria-label="Main"
        >
          {mainLinks.map(renderLink)}

          {isAdmin && (
            <>
              <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-stone-400">
                Admin
              </p>
              {adminLinks.map(renderLink)}
            </>
          )}
        </nav>

        {/* User + logout */}
        <div className="border-t border-stone-200 p-3">
          <div className="mb-2 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
              {initials}
            </div>
            <p className="truncate text-sm font-medium text-stone-800">
              {displayName}
            </p>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}