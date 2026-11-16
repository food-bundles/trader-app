/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, LayoutDashboard, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import createAxiosClient, { setToken } from "../hooks/axiosClient";

type RoleItem = { role: string; label: string };

const FOOD_APP_URL = (process.env.NEXT_PUBLIC_FOOD_APP_URL || "").replace(/\/+$/, "");

/** Leaving the trader app for another role: its own session ends here */
function endTraderSession() {
  localStorage.removeItem("auth-token");
  localStorage.removeItem("user");
  document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
}

/**
 * The person's other roles (customer, admin…) and, for admins allowed to open
 * any dashboard, the dashboards they can open. Every role except Trader lives
 * in the Food Bundles app: the new session is handed over in the URL #fragment.
 */
export function RoleSwitchMenu() {
  const [others, setOthers] = useState<RoleItem[]>([]);
  const [actAs, setActAs] = useState<RoleItem[]>([]);
  const [switching, setSwitching] = useState<string | null>(null);
  // The account opened at every login (people with several accounts)
  const [mine, setMine] = useState<RoleItem[]>([]);
  const [defaultRole, setDefaultRole] = useState("");

  useEffect(() => {
    const client = createAxiosClient();
    client
      .get("/my-roles")
      .then((r) => {
        const d = r.data?.data;
        setOthers((d?.roles ?? []).filter((x: any) => x.status === "ACTIVE" && x.role !== d?.activeRole));
        setMine((d?.roles ?? []).filter((x: any) => x.status === "ACTIVE" && x.profileId));
        setDefaultRole(d?.defaultRole ?? "");
      })
      .catch(() => undefined);
    client
      .get("/role-applications/options")
      .then((r) => setActAs(r.data?.data?.actAs ?? []))
      .catch(() => undefined);
  }, []);

  const switchTo = async (role: string) => {
    setSwitching(role);
    try {
      const res = await createAxiosClient().post("/switch-role", { role });
      const token: string = res.data.token;
      const active: string = res.data.data.activeRole;
      if (active === "TRADER") {
        setToken(token);
        window.location.assign("/");
        return;
      }
      endTraderSession();
      window.location.assign(`${FOOD_APP_URL}/switch-session#token=${encodeURIComponent(token)}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Could not switch role");
      setSwitching(null);
    }
  };

  const saveDefault = async (role: string) => {
    const before = defaultRole;
    setDefaultRole(role);
    try {
      await createAxiosClient().put("/my-default-role", { role: role || null });
      toast.success("Saved: this account opens when you log in");
    } catch (error: any) {
      setDefaultRole(before);
      toast.error(error?.response?.data?.message || "Could not save");
    }
  };

  if (!others.length && !actAs.length) return null;
  const row =
    "w-full flex items-center px-3 py-2 text-xs text-green-100 transition-colors hover:bg-green-700 hover:text-white disabled:opacity-50";
  const icon = (role: string, Icon: typeof ArrowLeftRight) =>
    switching === role ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Icon className="mr-2 h-4 w-4" />;

  return (
    <div className="border-b border-green-600 py-1">
      {others.map((r) => (
        <button key={r.role} type="button" disabled={!!switching} onClick={() => switchTo(r.role)} className={row}>
          {icon(r.role, ArrowLeftRight)}
          Switch to {r.label}
        </button>
      ))}
      {actAs.length > 0 && (
        <p className="m-0 px-3 pt-2 text-[10px] font-bold uppercase tracking-wider text-green-300">Open as a real user</p>
      )}
      {actAs.map((r) => (
        <button key={r.role} type="button" disabled={!!switching} onClick={() => switchTo(r.role)} className={row}>
          {icon(r.role, LayoutDashboard)}
          {r.label} dashboard
        </button>
      ))}
      {mine.length > 1 && (
        <label className="flex flex-col gap-1 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-green-300">
          Account opened at login
          <select
            value={defaultRole}
            onChange={(e) => saveDefault(e.target.value)}
            className="rounded-md border border-green-600 bg-green-900 px-2 py-1.5 text-xs font-normal normal-case tracking-normal text-green-50"
          >
            <option value="">The one I used last</option>
            {mine.map((r) => (
              <option key={r.role} value={r.role}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
