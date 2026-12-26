import { useState } from "react";
import { Menu, X } from "lucide-react";
import BrandLogo from "components/ui/BrandLogo";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { cn } from "features/election-manager-dashboard/lib/utils";
import type { Manager } from "features/election-manager-dashboard/types/managementAccess.type";
import type { Organization } from "features/election-manager-dashboard/types/organization.type";
import { SidebarAccount } from "./SidebarAccount";
import { SidebarOrganizations } from "./SidebarOrganizations";

interface SidebarProps {
  manager: Manager;
  organizations: Organization[];
  selectedId?: string;
  onSelectOrganization: (organizationId: string) => void;
  /** Leave out when the user can't create organizations. */
  onCreateOrganization?: () => void;
}

/** A side column on wide screens, and a top bar with a menu button on narrow ones. */
export const Sidebar = ({
  manager,
  organizations,
  selectedId,
  onSelectOrganization,
  onCreateOrganization,
}: SidebarProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const MenuIcon = isMenuOpen ? X : Menu;

  return (
    <aside className="flex shrink-0 flex-col bg-navy px-5 py-4 text-white lg:sticky lg:top-0 lg:h-screen lg:w-[264px] lg:overflow-y-auto lg:py-7">
      <div className="flex items-center justify-between lg:px-2">
        <BrandLogo />
        <Button
          variant="outline-on-dark"
          size="icon"
          className="lg:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="dashboard-menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <MenuIcon aria-hidden="true" />
        </Button>
      </div>
      <div
        id="dashboard-menu"
        className={cn(
          "flex-1 flex-col gap-8 pt-8 lg:flex",
          isMenuOpen ? "flex" : "hidden",
        )}
      >
        <SidebarOrganizations
          organizations={organizations}
          selectedId={selectedId}
          onSelectOrganization={(organizationId) => {
            onSelectOrganization(organizationId);
            setIsMenuOpen(false);
          }}
          onCreateOrganization={onCreateOrganization}
        />
        <SidebarAccount manager={manager} />
      </div>
    </aside>
  );
};
