import BrandLogo from "components/ui/BrandLogo";
import SignOutButton from "features/auth/components/SignOutButton";
import {
  Building2,
  CalendarClock,
  House,
  LayoutDashboard,
  ListChecks,
  Users,
  Vote,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import styles from "./AdminSidebar.module.css";

const ADMIN_LINKS = [
  { to: "/admin", label: "Admin dashboard", icon: LayoutDashboard },
  { to: "/admin/users", label: "Manage users", icon: Users },
  {
    to: "/admin/organizations",
    label: "Manage organizations",
    icon: Building2,
  },
  { to: "/admin/elections", label: "Manage elections", icon: ListChecks },
];

const OTHER_LINKS = [
  { to: "/vote", label: "Voting page", icon: Vote },
  { to: "/time", label: "Election schedule", icon: CalendarClock },
  { to: "/", label: "Home page", icon: House },
];

const renderLink = ({
  to,
  label,
  icon: Icon,
}: (typeof ADMIN_LINKS)[number]) => (
  <NavLink key={to} to={to} end className={styles.link}>
    <Icon size={20} aria-hidden="true" />
    {label}
  </NavLink>
);

/** The menu beside every admin page. */
export default function AdminSidebar() {
  return (
    <aside className={styles.sidebar}>
      <BrandLogo size={44} onLight />
      <nav aria-label="Admin" className={styles.links}>
        {ADMIN_LINKS.map(renderLink)}
        <hr className={styles.groove} />
        {OTHER_LINKS.map(renderLink)}
      </nav>
      <div className={styles.signOut}>
        <SignOutButton variant="neumorphic" />
      </div>
    </aside>
  );
}
