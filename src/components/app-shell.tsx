"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Popover } from "@base-ui/react/popover";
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
  Search,
  Settings,
  X,
} from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { formatDateOnly, workspaceDateString } from "@/lib/date-only";
import { ToastProvider } from "@/components/toast-provider";

export type WorkspaceNotification = {
  id: string;
  projectId: string;
  title: string;
  dueDate: string;
  priority: string;
};

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: PanelLeftClose },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Project Assistant", href: "/ai-assistant", icon: Bot },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function dueText(value: string) {
  const today = workspaceDateString();
  if (value < today) return "Overdue";
  if (value === today) return "Due today";
  return `Due ${formatDateOnly(value)}`;
}

function Sidebar({
  onNavigate,
  user,
}: {
  onNavigate?: () => void;
  user: { name: string; email: string };
}) {
  const pathname = usePathname();
  return (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white px-4 py-5">
      <Link
        href="/dashboard"
        className="flex items-center gap-3 px-2"
        onClick={onNavigate}
      >
        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white shadow-sm">
          F
        </span>
        <span>
          <span className="block text-lg font-semibold tracking-tight">
            Flowboard
          </span>
          <span className="block text-[11px] font-medium text-slate-500">
            Personal workspace
          </span>
        </span>
      </Link>
      <Link
        href="/projects/new"
        className="mt-8 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        onClick={onNavigate}
      >
        <Plus className="size-4" /> New project
      </Link>
      <nav className="mt-7 space-y-1" aria-label="Main navigation">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active =
            pathname === href ||
            (href === "/projects" && pathname.startsWith("/projects/"));
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}
            >
              <Icon className="size-5" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-slate-200 pt-4">
        <Link
          href="/settings"
          onClick={onNavigate}
          aria-current={pathname === "/settings" ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${pathname === "/settings" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}
        >
          <Settings className="size-5" /> Settings
        </Link>
        <Link
          href="/settings"
          onClick={onNavigate}
          aria-label={`Open profile settings for ${user.name}`}
          aria-current={pathname === "/settings" ? "page" : undefined}
          className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3 transition-colors hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          <span className="grid size-9 place-items-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
            {initials(user.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </Link>
      </div>
    </aside>
  );
}

function Notifications({ items }: { items: WorkspaceNotification[] }) {
  const [open, setOpen] = useState(false);
  const today = workspaceDateString();
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className="relative grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100"
        aria-label={`Notifications${items.length ? `, ${items.length} items need attention` : ""}`}
      >
        <Bell className="size-5" />
        {items.length > 0 && (
          <span className="absolute right-2 top-2 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-50">
          <Popover.Popup className="w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl outline-none data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0">
            <div className="flex items-center justify-between px-3 py-2">
              <div>
                <Popover.Title className="font-semibold">
                  Needs attention
                </Popover.Title>
                <Popover.Description className="text-xs text-slate-500">
                  Upcoming and overdue task deadlines.
                </Popover.Description>
              </div>
              <Popover.Close
                className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close notifications"
              >
                <X className="size-4" />
              </Popover.Close>
            </div>
            {items.length ? (
              <div className="mt-1 max-h-80 space-y-1 overflow-y-auto">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={`/projects/${item.projectId}/tasks/${item.id}`}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-3 hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 truncate text-sm font-medium text-slate-800">
                        {item.title}
                      </p>
                      <span
                        className={`shrink-0 text-xs font-medium ${item.dueDate < today ? "text-rose-600" : "text-amber-700"}`}
                      >
                        {dueText(item.dueDate)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs capitalize text-slate-500">
                      {item.priority} priority
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="m-1 rounded-xl bg-slate-50 px-4 py-6 text-center">
                <p className="text-sm font-medium text-slate-700">
                  You are all caught up
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  No task deadlines need attention.
                </p>
              </div>
            )}
            <Link
              href="/calendar"
              onClick={() => setOpen(false)}
              className="mt-1 flex h-9 items-center justify-center rounded-xl text-sm font-medium text-indigo-600 hover:bg-indigo-50"
            >
              Open calendar
            </Link>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function AppShell({
  children,
  user,
  notifications,
}: {
  children: React.ReactNode;
  user: { name: string; email: string };
  notifications: WorkspaceNotification[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <ToastProvider>
      <div className="min-h-screen bg-slate-50">
        <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">
          <Sidebar user={user} />
        </div>
        <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Dialog.Trigger
            className="fixed left-4 top-3 z-30 grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-40 bg-slate-950/35 data-starting-style:opacity-0 data-ending-style:opacity-0 lg:hidden" />
            <Dialog.Popup className="fixed inset-y-0 left-0 z-50 outline-none data-starting-style:-translate-x-full data-ending-style:-translate-x-full lg:hidden">
              <Dialog.Title className="sr-only">Main navigation</Dialog.Title>
              <div className="relative h-full">
                <Sidebar user={user} onNavigate={() => setMenuOpen(false)} />
                <Dialog.Close
                  className="absolute right-3 top-5 grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="Close menu"
                >
                  <X className="size-5" />
                </Dialog.Close>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
        <div className="lg:pl-72">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
            <form
              action="/search"
              role="search"
              className="hidden min-w-0 max-w-xl flex-1 sm:block"
            >
              <label htmlFor="workspace-search" className="sr-only">
                Search projects and tasks
              </label>
              <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 transition-colors focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100">
                <Search
                  className="size-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="workspace-search"
                  type="search"
                  name="q"
                  required
                  maxLength={120}
                  placeholder="Search projects and tasks"
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
                <kbd className="hidden shrink-0 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400 md:inline">
                  Enter
                </kbd>
              </div>
            </form>
            <div className="ml-auto flex items-center gap-1 sm:gap-3">
              <Link
                href="/search"
                aria-label="Search projects and tasks"
                title="Search projects and tasks"
                className="grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 sm:hidden"
              >
                <Search className="size-5" aria-hidden="true" />
              </Link>
              <Notifications items={notifications} />
              <Link
                href="/settings"
                aria-label={`Open profile settings for ${user.name}`}
                className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                <span className="hidden text-sm font-medium sm:block">
                  {user.name}
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700"
                >
                  {initials(user.name)}
                </span>
              </Link>
              <form action={signOut}>
                <button className="rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950">
                  Log out
                </button>
              </form>
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
