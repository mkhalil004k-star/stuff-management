import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { Mail, Save } from "lucide-react";

import { useAuth } from "../AuthContext";
import { db } from "../firebase";

export default function Profile() {
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        setName(snap.exists() && snap.data().name ? snap.data().name : user.displayName || "");
      } catch (err) {
        console.error(err);
        setName(user.displayName || "");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const initials = (name || user?.email || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSave = async (e) => {
    e.preventDefault();
    const newName = name.trim();
    if (!newName) {
      setMessage({ type: "error", text: "Name cannot be empty" });
      return;
    }

    try {
      setSaving(true);
      setMessage({ type: "", text: "" });

      await updateProfile(user, { displayName: newName });
      await setDoc(
        doc(db, "users", user.uid),
        { name: newName, email: user.email },
        { merge: true }
      );

      setMessage({ type: "success", text: "Profile updated" });
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Could not update profile" });
    } finally {
      setSaving(false);
    }
  };

  const joined = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
   <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-800 md:text-3xl">Profile</h1>
        <p className="mt-1 text-sm text-stone-500">Manage your account</p>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-700 text-xl font-semibold text-white">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-stone-800">
              {loading ? "..." : name || "User"}
            </p>
            <p className="flex items-center gap-1.5 truncate text-sm text-stone-500">
              <Mail size={14} className="shrink-0" />
              <span className="truncate">{user?.email}</span>
            </p>
            {joined && (
              <p className="mt-0.5 text-xs text-stone-400">Member since {joined}</p>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="w-full rounded-lg border border-stone-300 px-4 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:bg-stone-50"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              Email
            </label>
            <input
              value={user?.email || ""}
              disabled
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm text-stone-500"
            />
          </div>

          {message.text && (
            <p
              className={`rounded-lg border p-3 text-sm ${
                message.type === "success"
                  ? "border-teal-200 bg-teal-50 text-teal-800"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}