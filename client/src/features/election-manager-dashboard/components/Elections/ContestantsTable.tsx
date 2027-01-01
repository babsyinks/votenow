import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "features/election-manager-dashboard/components/ui/Table";
import type { Election } from "features/election-manager-dashboard/types/election.type";

import { ContestantActions } from "./ContestantActions";
import { ContestantAvatar } from "./ContestantAvatar";

interface ContestantsTableProps {
  electionId: string;
  positions: string[];
  ballot: Election["ballot"];
  /** Called after a contestant is edited or deleted. */
  onChange: () => void;
}

export const ContestantsTable = ({
  electionId,
  positions,
  ballot,
  onChange,
}: ContestantsTableProps) => (
  <Table className="text-[15px]">
    <TableHeader className="border-t bg-blue-50">
      <TableRow className="hover:bg-transparent">
        <TableHead scope="col" className="px-3 sm:px-6">
          Name
        </TableHead>
        <TableHead scope="col" className="px-3 sm:px-6">
          Position
        </TableHead>
        <TableHead scope="col" className="px-2 sm:px-6">
          <span className="sr-only">Edit or delete</span>
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {ballot.flatMap(({ position, contestants }) =>
        contestants.map((contestant) => (
          <TableRow
            key={contestant.contestant_id}
            className="hover:bg-blue-50/50"
          >
            <th scope="row" className="px-3 py-3 text-left font-bold sm:px-6">
              <span className="flex items-center gap-3 capitalize">
                <ContestantAvatar contestant={contestant} />
                {contestant.firstname} {contestant.surname}
              </span>
            </th>
            <TableCell className="px-3 py-3 text-muted-foreground sm:px-6">
              {position}
            </TableCell>
            <TableCell className="px-2 py-3 sm:px-6">
              <ContestantActions
                electionId={electionId}
                positions={positions}
                contestant={{ ...contestant, position }}
                onChange={onChange}
              />
            </TableCell>
          </TableRow>
        )),
      )}
    </TableBody>
  </Table>
);
