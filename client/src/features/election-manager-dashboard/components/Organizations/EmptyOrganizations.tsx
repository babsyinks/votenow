import { Building2, Plus } from "lucide-react";
import { Button } from "features/election-manager-dashboard/components/ui/Button";

interface EmptyOrganizationsProps {
  /** Leave out when the user can't create organizations. */
  onCreateOrganization?: () => void;
}

export const EmptyOrganizations = ({
  onCreateOrganization,
}: EmptyOrganizationsProps) => (
  <div className="flex flex-col items-center gap-4 rounded-[28px] border bg-card px-6 py-16 text-center">
    <Building2 className="size-12 text-primary" aria-hidden="true" />
    <h1 className="text-2xl font-bold">No organizations yet</h1>
    <p className="max-w-md text-muted-foreground">
      {onCreateOrganization
        ? "An organization holds your elections. Create one to set up your first election."
        : "Ask an admin to add you to an organization as an election manager."}
    </p>
    {onCreateOrganization && (
      <Button onClick={onCreateOrganization}>
        <Plus aria-hidden="true" />
        Create your first organization
      </Button>
    )}
  </div>
);
