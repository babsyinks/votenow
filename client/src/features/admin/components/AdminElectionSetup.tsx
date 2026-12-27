import { Building2, Plus, Search, Vote } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/features/election-manager-dashboard/components/ui/Button";
import { Input } from "@/features/election-manager-dashboard/components/ui/Input";
import { Label } from "@/features/election-manager-dashboard/components/ui/Label";
import { Textarea } from "@/features/election-manager-dashboard/components/ui/Textarea";
import { useAxios } from "hooks/useAxios";

interface Organization {
  organization_id: string;
  name: string;
}

interface Election {
  election_id: string;
  name: string;
  status: string;
}

interface AdminElectionSetupProps {
  onElectionSelected: (electionId: string | null) => void;
}

export default function AdminElectionSetup({
  onElectionSelected,
}: AdminElectionSetupProps) {
  const [mode, setMode] = useState<"search" | "create">("search");
  const [organizationQuery, setOrganizationQuery] = useState("");
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [elections, setElections] = useState<Election[]>([]);
  const [organizationName, setOrganizationName] = useState("");
  const [description, setDescription] = useState("");
  const [managerEmail, setManagerEmail] = useState("");
  const [electionName, setElectionName] = useState("");
  const { triggerRequest: searchOrganizations } = useAxios<Organization[]>();
  const { triggerRequest: createOrganization, error: organizationError } =
    useAxios<Organization>();
  const { triggerRequest: getElections } = useAxios<Election[]>();
  const { triggerRequest: createElection } = useAxios<Election>();

  useEffect(() => {
    if (organizationError) {
      toast.error("Could not create organization", {
        description: organizationError.message,
      });
    }
  }, [organizationError]);

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = await searchOrganizations({
      params: {
        method: "GET",
        url: `/api/v1/organization/search?name=${encodeURIComponent(organizationQuery)}`,
      },
    });
    if (!result) {
      toast.error("Could not search organizations");
      return;
    }
    setOrganizations(result);
    setOrganization(null);
    setElections([]);
    onElectionSelected(null);
  };

  const selectOrganization = async (selected: Organization) => {
    setOrganization(selected);
    setElections([]);
    onElectionSelected(null);
    const result = await getElections({
      params: {
        method: "GET",
        url: `/api/v1/election/organization/${selected.organization_id}`,
      },
    });
    if (!result) {
      toast.error("Could not load elections for this organization");
      return;
    }
    setElections(result);
  };

  const submitOrganization = async (event: React.FormEvent) => {
    event.preventDefault();
    const created = await createOrganization({
      params: {
        method: "POST",
        url: "/api/v1/organization/admin",
        data: {
          name: organizationName.trim(),
          description: description.trim(),
          managerEmail: managerEmail.trim(),
        },
      },
    });
    if (!created) return;
    toast.success("Organization created and election manager assigned.");
    setOrganizationName("");
    setDescription("");
    setManagerEmail("");
    await selectOrganization(created);
    setMode("search");
  };

  const submitElection = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!organization || !electionName.trim()) return;

    const created = await createElection({
      params: {
        method: "POST",
        url: "/api/v1/election/",
        data: {
          organizationId: organization.organization_id,
          name: electionName.trim(),
          mode: "demo",
        },
      },
    });
    if (!created) {
      toast.error("Could not create election");
      return;
    }
    setElections((current) => [...current, { ...created, status: "inActive" }]);
    setElectionName("");
    onElectionSelected(created.election_id);
    toast.success("Election created successfully.");
  };

  const selectableElections = elections.filter(
    ({ status }) => status === "inActive" || status === "active_election_ended",
  );

  return (
    <section className="space-y-4 rounded-lg border p-4">
      <h2 className="text-xl font-semibold">
        Choose an organization and election
      </h2>
      <div className="flex gap-2">
        <Button
          type="button"
          variant={mode === "search" ? "default" : "outline"}
          onClick={() => setMode("search")}
        >
          <Search aria-hidden="true" />
          Find organization
        </Button>
        <Button
          type="button"
          variant={mode === "create" ? "default" : "outline"}
          onClick={() => setMode("create")}
        >
          <Plus aria-hidden="true" />
          Create organization
        </Button>
      </div>

      {mode === "search" ? (
        <>
          <form onSubmit={search} className="flex items-end gap-3">
            <div className="flex-1 space-y-2">
              <Label htmlFor="organization-search">Organization name</Label>
              <Input
                id="organization-search"
                value={organizationQuery}
                onChange={(event) => setOrganizationQuery(event.target.value)}
                required
              />
            </div>
            <Button type="submit">
              <Search aria-hidden="true" />
              Search
            </Button>
          </form>
          <div className="space-y-2">
            {organizations.map((item) => (
              <Button
                type="button"
                key={item.organization_id}
                variant={
                  organization?.organization_id === item.organization_id
                    ? "default"
                    : "outline"
                }
                onClick={() => void selectOrganization(item)}
              >
                <Building2 aria-hidden="true" />
                {item.name}
              </Button>
            ))}
          </div>
        </>
      ) : (
        <form onSubmit={submitOrganization} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="new-organization-name">Organization name</Label>
            <Input
              id="new-organization-name"
              value={organizationName}
              onChange={(event) => setOrganizationName(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-organization-description">Description</Label>
            <Textarea
              id="new-organization-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="manager-email">Election manager email</Label>
            <Input
              id="manager-email"
              type="email"
              value={managerEmail}
              onChange={(event) => setManagerEmail(event.target.value)}
              required
            />
          </div>
          <Button type="submit">
            <Plus aria-hidden="true" />
            Create organization
          </Button>
        </form>
      )}

      {organization && (
        <div className="space-y-3 border-t pt-4">
          <h3 className="font-medium">Elections for {organization.name}</h3>
          {selectableElections.map((election) => (
            <Button
              key={election.election_id}
              type="button"
              variant="outline"
              onClick={() => onElectionSelected(election.election_id)}
            >
              <Vote aria-hidden="true" />
              {election.name}
              {election.status === "active_election_ended"
                ? " (concluded)"
                : ""}
            </Button>
          ))}
          {selectableElections.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No inactive or concluded elections are available. Create one
              below.
            </p>
          )}
          <form onSubmit={submitElection} className="flex items-end gap-3">
            <div className="flex-1 space-y-2">
              <Label htmlFor="new-election-name">New election name</Label>
              <Input
                id="new-election-name"
                value={electionName}
                onChange={(event) => setElectionName(event.target.value)}
                required
              />
            </div>
            <Button type="submit">
              <Plus aria-hidden="true" />
              Create election
            </Button>
          </form>
        </div>
      )}
    </section>
  );
}
