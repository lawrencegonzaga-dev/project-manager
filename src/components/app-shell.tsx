"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Bot,
  CalendarDays,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  Plus,
  Settings,
  Users,
  X,
} from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { ToastProvider } from "@/components/toast-provider";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: PanelLeftClose },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "AI Assistant", href: "/ai-assistant", icon: Bot },
  { label: "Team", href: "/team", icon: Users },
];

function initials(name: string) {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function Sidebar({ onNavigate, user }: { onNavigate?: () => void; user: { name: string; email: string } }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white px-4 py-5">
      <Link href="/dashboard" className="flex items-center gap-3 px-2" onClick={onNavigate}>
        <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-lg font-bold text-white">F</span>
        <span className="text-lg font-semibold tracking-tight">Flowboard</span>
      </Link>

      <Link href="/projects/new" className="mt-9 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-medium text-white transition hover:bg-indigo-700" onClick={onNavigate}>
        <Plus className="size-4" /> New project
      </Link>

      <nav className="mt-7 space-y-1" aria-label="Main navigation">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href === "/projects" && pathname.startsWith("/projects/"));
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}
            >
              <Icon className="size-5" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-slate-200 pt-4">
        <Link href="/settings" onClick={onNavigate} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950">
          <Settings className="size-5" /> Settings
        </Link>
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
          <span className="grid size-9 place-items-center rounded-full bg-violet-200 text-sm font-semibold text-violet-800">{initials(user.name)}</span>
          <div className="min-w-0"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div>
        </div>
      </div>
    </aside>
  );
}

export function AppShell({ children, user }: { children: React.ReactNode; user: { name: string; email: string } }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return <ToastProvider>
    <div className="min-h-screen bg-slate-50">
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block"><Sidebar user={user} /></div>
      {menuOpen && <button className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <div className={`fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:hidden ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="relative h-full"><Sidebar user={user} onNavigate={() => setMenuOpen(false)} /><button className="absolute right-3 top-5 grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X className="size-5" /></button></div>
      </div>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button className="grid size-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu className="size-5" /></button>
          <div className="hidden text-sm text-slate-500 lg:block">Friday, August 14</div>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <button className="relative grid size-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100" aria-label="Notifications"><Bell className="size-5" /><span className="absolute right-2 top-2 size-2 rounded-full bg-indigo-600 ring-2 ring-white" /></button>
            <span className="hidden text-sm font-medium sm:block">{user.name}</span><span className="grid size-8 place-items-center rounded-full bg-violet-200 text-xs font-semibold text-violet-800">{initials(user.name)}</span><form action={signOut}><button className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950">Log out</button></form>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  </ToastProvider>;
}
