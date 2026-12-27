import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  Tabs,
  TabsContent,
} from "features/election-manager-dashboard/components/ui/Tabs";
import {
  filterElections,
  type ElectionFilter,
} from "features/election-manager-dashboard/helpers/electionStatuses";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import type { Organization } from "features/election-manager-dashboard/types/organization.type";
import { Plus } from "lucide-react";
import { useState } from "react";

import { CreateElectionDialog } from "./CreateElectionDialog";
import { ElectionPreviewCarousel } from "./ElectionPreviewCarousel";
import { ElectionStatusTabs } from "./ElectionStatusTabs";
import { ElectionTable } from "./ElectionTable";
import { EmptyElections } from "./EmptyElections";

interface ElectionsOverviewProps {
  organization: Organization;
  elections: Election[];
  onCreated: () => void;
  onSelectElection: (election: Election) => void;
}

export const ElectionsOverview = ({
  organization,
  elections,
  onCreated,
  onSelectElection,
}: ElectionsOverviewProps) => {
  const [filter, setFilter] = useState<ElectionFilter>("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const visibleElections = filterElections(elections, filter);

  return (
    <div className="flex animate-fade-in flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight">Elections</h1>
          <p className="text-muted-foreground">{organization.name}</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus aria-hidden="true" />
          Create election
        </Button>
      </div>

      <Tabs
        value={filter}
        onValueChange={(value) => setFilter(value as ElectionFilter)}
      >
        <ElectionStatusTabs elections={elections} />
        {/* The key starts each tab's carousel from its first election. */}
        <TabsContent
          key={filter}
          value={filter}
          className="mt-6 flex flex-col gap-6"
        >
          {visibleElections.length > 0 ? (
            <>
              <ElectionPreviewCarousel
                elections={visibleElections}
                onSelectElection={onSelectElection}
              />
              <ElectionTable
                elections={visibleElections}
                onSelectElection={onSelectElection}
              />
            </>
          ) : (
            <EmptyElections filter={filter} />
          )}
        </TabsContent>
      </Tabs>

      <CreateElectionDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        organizationId={organization.id}
        onCreated={onCreated}
      />
    </div>
  );
};
