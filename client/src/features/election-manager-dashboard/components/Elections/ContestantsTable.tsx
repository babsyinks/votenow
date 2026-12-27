import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "features/election-manager-dashboard/components/ui/Table";
import type { Election } from "features/election-manager-dashboard/types/election.type";

import { ContestantAvatar } from "./ContestantAvatar";

export const ContestantsTable = ({
  ballot,
}: {
  ballot: Election["ballot"];
}) => (
  <Table className="text-[15px]">
    <TableHeader className="border-t bg-blue-50">
      <TableRow className="hover:bg-transparent">
        <TableHead scope="col" className="px-6">
          Name
        </TableHead>
        <TableHead scope="col" className="px-6">
          Position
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
            <th scope="row" className="px-6 py-3 text-left font-bold">
              <span className="flex items-center gap-3 capitalize">
                <ContestantAvatar contestant={contestant} />
                {contestant.firstname} {contestant.surname}
              </span>
            </th>
            <TableCell className="px-6 py-3 text-muted-foreground">
              {position}
            </TableCell>
          </TableRow>
        )),
      )}
    </TableBody>
  </Table>
);
