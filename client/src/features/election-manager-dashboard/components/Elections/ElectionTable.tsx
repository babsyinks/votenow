import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Card } from "features/election-manager-dashboard/components/ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "features/election-manager-dashboard/components/ui/Table";
import { describeVotingPeriod } from "features/election-manager-dashboard/helpers/describeElection";
import { ELECTION_STATUSES } from "features/election-manager-dashboard/helpers/electionStatuses";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import { ChevronRight } from "lucide-react";

import { ElectionStatusBadge } from "./ElectionStatusBadge";

interface ElectionTableProps {
  elections: Election[];
  onSelectElection: (election: Election) => void;
}

const COLUMNS = ["Election", "Status", "Voting period", "Next step"];

export const ElectionTable = ({
  elections,
  onSelectElection,
}: ElectionTableProps) => (
  <Card className="overflow-hidden">
    <Table className="min-w-[760px] text-[15px]">
      <TableHeader className="bg-blue-50">
        <TableRow className="hover:bg-transparent">
          {COLUMNS.map((column) => (
            <TableHead key={column} scope="col" className="px-6">
              {column}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {elections.map((election) => (
          <TableRow key={election.id} className="hover:bg-blue-50/50">
            <th scope="row" className="px-6 py-3 text-left font-bold">
              {election.name}
            </th>
            <TableCell className="whitespace-nowrap px-6 py-3">
              <ElectionStatusBadge status={election.status} />
            </TableCell>
            <TableCell className="px-6 py-3 text-muted-foreground">
              {describeVotingPeriod(election)}
            </TableCell>
            <TableCell className="px-6 py-3">
              <Button
                variant="link"
                className="px-0 text-[15px]"
                onClick={() => onSelectElection(election)}
              >
                {ELECTION_STATUSES[election.status].action}
                <span className="sr-only">: {election.name}</span>
                <ChevronRight aria-hidden="true" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Card>
);
