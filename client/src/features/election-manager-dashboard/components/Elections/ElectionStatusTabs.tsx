import {
  TabsList,
  TabsTrigger,
} from "features/election-manager-dashboard/components/ui/Tabs";
import {
  ELECTION_STATUSES,
  STATUS_ORDER,
  filterElections,
  type ElectionFilter,
} from "features/election-manager-dashboard/helpers/electionStatuses";
import type { Election } from "features/election-manager-dashboard/types/election.type";

const FILTERS: ElectionFilter[] = ["all", ...STATUS_ORDER];

export const ElectionStatusTabs = ({
  elections,
}: {
  elections: Election[];
}) => (
  <TabsList
    aria-label="Elections by status"
    className="flex h-auto flex-wrap justify-start gap-2 rounded-none bg-transparent p-0"
  >
    {FILTERS.map((filter) => (
      <TabsTrigger
        key={filter}
        value={filter}
        className="min-h-11 rounded-full border border-blue-200 bg-white px-5 text-[15px] font-bold text-blue-900 hover:bg-blue-50 data-[state=active]:border-navy data-[state=active]:bg-navy data-[state=active]:text-white"
      >
        {filter === "all" ? "All" : ELECTION_STATUSES[filter].label}{" "}
        {filterElections(elections, filter).length}
      </TabsTrigger>
    ))}
  </TabsList>
);
