import { Building2, Plus } from "lucide-react";
import { cn } from "features/election-manager-dashboard/lib/utils";
import type { Organization } from "features/election-manager-dashboard/types/organization.type";

interface SidebarOrganizationsProps {
  organizations: Organization[];
  selectedId?: string;
  onSelectOrganization: (organizationId: string) => void;
  onCreateOrganization?: () => void;
}

const ITEM_CLASS_NAME =
  "flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-[15px] " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

export const SidebarOrganizations = ({
  organizations,
  selectedId,
  onSelectOrganization,
  onCreateOrganization,
}: SidebarOrganizationsProps) => (
  <nav aria-label="Organizations">
    <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-blue-200">
      Organizations
    </p>
    <ul className="flex flex-col gap-1.5">
      {organizations.map(({ id, name }) => {
        const isSelected = id === selectedId;
        return (
          <li key={id}>
            <button
              type="button"
              aria-current={isSelected || undefined}
              className={cn(
                ITEM_CLASS_NAME,
                isSelected
                  ? "bg-blue-600 font-bold"
                  : "bg-transparent hover:bg-white/10",
              )}
              onClick={() => onSelectOrganization(id)}
            >
              <Building2 className="size-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">{name}</span>
            </button>
          </li>
        );
      })}
      {onCreateOrganization && (
        <li>
          <button
            type="button"
            className={cn(
              ITEM_CLASS_NAME,
              "bg-transparent font-bold text-amber-400 hover:bg-white/10",
            )}
            onClick={onCreateOrganization}
          >
            <Plus className="size-5 shrink-0" aria-hidden="true" />
            Create organization
          </button>
        </li>
      )}
    </ul>
  </nav>
);
