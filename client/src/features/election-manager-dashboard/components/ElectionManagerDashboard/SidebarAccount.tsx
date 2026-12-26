import { LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import SignOutButton from "features/auth/components/SignOutButton";
import type { Manager } from "features/election-manager-dashboard/types/managementAccess.type";

export const SidebarAccount = ({ manager }: { manager: Manager }) => {
  const name =
    [manager.firstname, manager.lastname].filter(Boolean).join(" ") ||
    manager.username;

  return (
    <div className="mt-auto flex flex-col gap-3 border-t border-white/20 pt-5">
      <div className="flex items-center gap-3 px-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold uppercase text-blue-700"
          aria-hidden="true"
        >
          {name.charAt(0)}
        </span>
        <span className="min-w-0 break-words font-bold capitalize">{name}</span>
      </div>
      <Link
        to="/dashboard"
        className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-[15px] hover:bg-white/10"
      >
        <LayoutDashboard className="size-5" aria-hidden="true" />
        My dashboard
      </Link>
      <div className="px-3">
        <SignOutButton variant="dashboard" />
      </div>
    </div>
  );
};
