import type { Role } from "./types";

export type Action =
  | "view"
  | "create"
  | "remark"
  | "amend"
  | "release"
  | "approve"
  | "limits"
  | "settings"
  | "import"
  | "reconcile"
  | "exceptions"
  | "charges";

const MATRIX: Record<Role, Action[]> = {
  viewer: ["view"],
  operations: ["view", "remark", "release", "exceptions"],
  finance_manager: ["view", "create", "remark", "amend", "release", "import", "reconcile", "exceptions", "charges"],
  treasury_head: ["view", "create", "remark", "amend", "release", "approve", "limits", "import", "reconcile", "exceptions", "charges"],
  cfo: ["view", "create", "remark", "amend", "release", "approve", "limits", "settings", "import", "reconcile", "exceptions", "charges"],
};

export function can(role: Role, action: Action): boolean {
  return MATRIX[role].includes(action);
}

export function canApprove(checker: Role, makerRole: string): boolean {
  if (!can(checker, "approve")) return false;
  if (checker === makerRole) return false;
  return checker === "cfo" || checker === "treasury_head";
}
