import { create } from "zustand";
import type { Filters, Role } from "./types";
import { defaultFilters } from "./types";

export const ACTORS: { role: Role; name: string }[] = [
  { role: "cfo", name: "Ananya Rao" },
  { role: "treasury_head", name: "Vikram Sethi" },
  { role: "finance_manager", name: "Meera Iyer" },
  { role: "operations", name: "Rohan Das" },
  { role: "viewer", name: "Leela Krishnan" },
];

type Desk = {
  filters: Filters;
  setFilters: (patch: Partial<Filters>) => void;
  resetFilters: () => void;
  role: Role;
  actorName: string;
  setRole: (role: Role) => void;
  collapsed: boolean;
  toggleCollapsed: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  composer: boolean;
  setComposer: (open: boolean) => void;
};

export const useDesk = create<Desk>((set) => ({
  filters: defaultFilters,
  setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
  resetFilters: () => set({ filters: defaultFilters }),
  role: "treasury_head",
  actorName: "Vikram Sethi",
  setRole: (role) => set({ role, actorName: ACTORS.find((a) => a.role === role)?.name ?? role }),
  collapsed: false,
  toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
  mobileOpen: false,
  setMobileOpen: (mobileOpen) => set({ mobileOpen }),
  composer: false,
  setComposer: (composer) => set({ composer }),
}));
