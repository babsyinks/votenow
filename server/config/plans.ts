const PAID_PLANS = ["basic", "standard", "premium", "ultimate"] as const;

/** Every plan a user can be on. New users start on "free"; "admin" is for VoteNow's own admins. */
export const PLANS = ["free", ...PAID_PLANS, "admin"] as const;

/** The plans an admin can give to a user. Nobody can be made an admin through the app. */
export const ASSIGNABLE_PLANS = ["free", ...PAID_PLANS] as const;

export type Plan = (typeof PLANS)[number];
export type AssignablePlan = (typeof ASSIGNABLE_PLANS)[number];

export const isAdminPlan = (plan: Plan): boolean => plan === "admin";

export const canCreateOrganizations = (plan: Plan): boolean =>
  isAdminPlan(plan) || PAID_PLANS.some((paidPlan) => paidPlan === plan);
