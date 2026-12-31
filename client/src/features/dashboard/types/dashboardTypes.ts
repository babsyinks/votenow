import type { Profile } from "features/user/types/profileTypes";
import type { LucideIcon } from "lucide-react";

export interface DashboardUser extends Profile {
  email: string;
  role: "admin" | "user";
}

export interface DashboardElection {
  electionId: string;
  name: string;
  organizationName: string;
  shortLink: string;
  startDate: string;
  endDate: string;
  contestantCount: number;
}

export interface DashboardElections {
  active: DashboardElection[];
  upcoming: DashboardElection[];
  concluded: DashboardElection[];
}

export interface DashboardResponse {
  user: DashboardUser;
  /** The user is on a paid plan or manages an organization. */
  canManageElections: boolean;
  elections: DashboardElections;
}

export type DashboardSectionKey =
  "active" | "upcoming" | "results" | "statistics";

export interface DashboardRow {
  id: string;
  name: string;
  details: string;
  tag: string;
  to: string;
}

/** One overview card, together with the list its View button opens. */
export interface DashboardSection {
  key: DashboardSectionKey;
  title: string;
  icon: LucideIcon;
  caption: string;
  hint: string;
  isLive: boolean;
  rows: DashboardRow[];
}
