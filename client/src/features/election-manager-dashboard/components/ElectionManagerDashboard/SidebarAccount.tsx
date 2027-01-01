import SignOutButton from "features/auth/components/SignOutButton";
import type { Manager } from "features/election-manager-dashboard/types/managementAccess.type";
import UserAvatar from "features/user/components/UserAvatar";
import { getFullName } from "features/user/helpers/getFullName";
import { LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";

export const SidebarAccount = ({ manager }: { manager: Manager }) => {
  return (
    <div className="mt-auto flex flex-col gap-3 border-t border-white/20 pt-5">
      <div className="flex items-center gap-3 px-3">
        <UserAvatar user={manager} className="size-10" />
        <span className="min-w-0 break-words font-bold capitalize">
          {getFullName(manager)}
        </span>
      </div>
      <Link
        to="/dashboard"
        className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-[15px] hover:bg-white/10"
      >
        <LayoutDashboard className="size-5" aria-hidden="true" />
        My dashboard
      </Link>
      <div className="px-3">
        <SignOutButton variant="on-dark" />
      </div>
    </div>
  );
};
