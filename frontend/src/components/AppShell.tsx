import { BarChart3, ClipboardList, FileArchive, Home, Languages, LogOut, Map, Menu, Route, ScanLine, ShieldCheck, Siren, Wrench, X } from "lucide-react";
import { useState } from "react";
import { Navigate, NavLink, Outlet, useNavigate } from "react-router";
import { api, clearAuth, getAuth } from "../lib/api";
import { useI18n, type Language } from "../lib/i18n";
import { Button } from "./ui";

const links = [
  ["/", "nav.executive", Home],
  ["/assets", "nav.assets", ScanLine],
  ["/map", "nav.gis", Map],
  ["/route-advisory", "nav.route", Route],
  ["/complaints", "nav.complaints", Siren],
  ["/operations", "nav.operations", Wrench],
  ["/documents", "nav.documents", FileArchive],
  ["/ai", "nav.ai", BarChart3],
  ["/citizen", "nav.citizen", ClipboardList],
  ["/audit", "nav.audit", ShieldCheck]
] as const;

export function AppShell() {
  const navigate = useNavigate();
  const auth = getAuth();
  const { language, setLanguage, t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  if (!auth) return <Navigate to="/login" replace />;

  function changeLanguage(next: Language) {
    setLanguage(next);
    api.updateLanguage(next).catch(() => undefined);
  }

  function signOut() {
    clearAuth();
    navigate("/login");
  }

  const nav = <nav className="grid gap-1">
    {links.map(([href, label, Icon]) => (
      <NavLink
        key={href}
        to={href}
        onClick={() => setMenuOpen(false)}
        className={({ isActive }) => `flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium ${isActive ? "bg-primary text-white" : "text-slate-700 hover:bg-slate-100"}`}
      >
        <Icon size={18} />{t(label)}
      </NavLink>
    ))}
  </nav>;

  return <div className="min-h-screen">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-white p-4 md:block">
      <h1 className="text-lg font-bold">Public Asset Passport</h1>
      <div className="mt-6">{nav}</div>
    </aside>

    {menuOpen && <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={() => setMenuOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform border-r border-border bg-white p-4 shadow-xl transition md:hidden ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">Public Asset Passport</h1>
        <Button variant="muted" className="h-9 px-3" onClick={() => setMenuOpen(false)}><X size={16} /></Button>
      </div>
      <div className="mt-6">{nav}</div>
    </aside>

    <main className="md:pl-64">
      <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border bg-white/90 px-3 py-3 backdrop-blur sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="muted" className="h-9 px-3 md:hidden" onClick={() => setMenuOpen(true)}><Menu size={16} /></Button>
          <div className="min-w-0">
            <p className="truncate text-xs text-muted sm:text-sm">{auth.role}</p>
            <p className="truncate text-sm font-semibold sm:text-base">{auth.fullName}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <Languages size={16} />
            <select className="input h-9 w-28 sm:w-36" value={language} onChange={e => changeLanguage(e.target.value as Language)}>
              <option value="en">English</option>
              <option value="kn">Kannada</option>
              <option value="hi">Hindi</option>
            </select>
          </label>
          <Button variant="muted" className="h-9 px-3" onClick={signOut}><LogOut size={16} /> <span className="hidden sm:inline">{t("auth.signOut")}</span></Button>
        </div>
      </header>
      <section className="p-3 sm:p-5"><Outlet /></section>
    </main>
  </div>;
}
