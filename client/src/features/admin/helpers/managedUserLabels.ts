import type { OrganizationRole } from "../types/managedUserTypes";

/** The plans an admin can give to a user, from lowest to highest. */
export const ASSIGNABLE_PLANS = [
  "free",
  "basic",
  "standard",
  "premium",
  "ultimate",
];

export const ROLE_LABELS: Record<OrganizationRole, string> = {
  user: "User",
  "election-manager": "Election manager",
};

export const getPlanLabel = (plan: string) =>
  plan.charAt(0).toUpperCase() + plan.slice(1);
