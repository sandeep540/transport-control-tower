import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Badge, Text } from "@tremor/react";
import { navItems } from "../nav.js";

function Icon({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const icons = {
  "/": (
    <Icon>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </Icon>
  ),
  "/supplier-risk": (
    <Icon>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 10v4" />
      <path d="M12 17h.01" />
    </Icon>
  ),
  "/disruption-predictions": (
    <Icon>
      <path d="M3 7h11v8H3z" />
      <path d="M14 10h4l3 3v2h-7" />
      <circle cx="7" cy="18" r="1.5" />
      <circle cx="17" cy="18" r="1.5" />
    </Icon>
  ),
  "/inventory-forecast": (
    <Icon>
      <path d="M4 19V9" />
      <path d="M4 19h16" />
      <path d="M8 19v-5" />
      <path d="M12 19V8" />
      <path d="M16 19v-7" />
      <path d="M7 8l5-4 5 4" />
    </Icon>
  ),
  "/demand-forecast": (
    <Icon>
      <path d="M4 16l5-5 3 3 8-8" />
      <path d="M14 6h6v6" />
    </Icon>
  ),
  "/dependency-mapping": (
    <Icon>
      <circle cx="6" cy="7" r="2" />
      <circle cx="18" cy="7" r="2" />
      <circle cx="12" cy="17" r="2" />
      <path d="M8 8.2 10.5 15" />
      <path d="M16 8.2 13.5 15" />
    </Icon>
  ),
  "/route-optimization": (
    <Icon>
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="18" r="2" />
      <path d="M8 7c6 0 2 10 8 10" />
    </Icon>
  ),
  "/ai-assistant": (
    <Icon>
      <path d="M6 16.5 4 20l4-1.5" />
      <path d="M8 16h8a4 4 0 0 0 0-8H9a3 3 0 0 0-1 5.8" />
    </Icon>
  ),
};

export default function AppShell() {
  const { pathname } = useLocation();
  const current =
    navItems.find((item) =>
      item.to === "/" ? pathname === "/" : pathname.startsWith(item.to),
    ) ?? navItems[0];

  return (
    <div className="flex h-screen bg-slate-100 text-slate-900">
      <aside className="flex w-64 shrink-0 flex-col bg-slate-800 text-white">
        <div className="flex items-center gap-2 px-5 py-5">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-slate-300"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2 22 12 12 22 2 12 12 2Z" />
          </svg>
          <span className="text-base font-semibold tracking-tight">
            SupplyChain IQ
          </span>
        </div>
        <nav className="flex flex-col gap-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${
                  isActive
                    ? "bg-slate-600 text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              {icons[item.to]}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
          <Text className="font-medium text-tremor-content-strong">
            {current.crumb}
          </Text>
          <div className="flex items-center gap-4">
            <Badge color="emerald">Live demo</Badge>
            <Text className="text-tremor-content-emphasis">
              Supply Chain Manager
            </Text>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
