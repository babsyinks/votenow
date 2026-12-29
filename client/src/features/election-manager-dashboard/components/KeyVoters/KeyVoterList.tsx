import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import { matchesSearch } from "features/election-manager-dashboard/helpers/keyDelivery";
import type { Election } from "features/election-manager-dashboard/types/election.type";
import type { KeyVoterList as VoterList } from "features/election-manager-dashboard/types/keyVoter.type";
import { useId, useState } from "react";

import { KeyVoterItem } from "./KeyVoterItem";

/** The most voters shown at once, so that long lists don't slow the page down. */
const MAX_SHOWN = 100;

interface KeyVoterListProps {
  election: Election;
  list: VoterList;
  onKeysChanged: () => void;
  onRemoved: () => void;
}

export const KeyVoterList = ({ list, ...itemProps }: KeyVoterListProps) => {
  const id = useId();
  const [search, setSearch] = useState("");
  const { voters } = list;

  if (voters.length === 0) {
    return (
      <p className="rounded-2xl bg-blue-50 p-5">
        There are no voters yet, so nobody can vote. Add the people who can.
      </p>
    );
  }
  const found = voters.filter((voter) => matchesSearch(voter, search));

  return (
    <section aria-label="Voter list" className="flex flex-col gap-3">
      <h3 className="font-bold">
        {voters.length.toLocaleString()}{" "}
        {voters.length === 1 ? "person" : "people"} can vote
      </h3>
      <div className="flex flex-col gap-2">
        <Label htmlFor={id}>Find a voter by name, phone or email</Label>
        <Input
          id={id}
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <ul className="flex max-h-[32rem] flex-col gap-2 overflow-y-auto">
        {found.slice(0, MAX_SHOWN).map((voter) => (
          <KeyVoterItem
            key={voter.id}
            voter={voter}
            list={list}
            {...itemProps}
          />
        ))}
      </ul>
      <p role="status" className="text-sm text-muted-foreground">
        {found.length === 0 && "Nobody on the list matches this."}
        {found.length > MAX_SHOWN &&
          `Showing ${MAX_SHOWN} of ${found.length.toLocaleString()}. Search to find the others.`}
      </p>
    </section>
  );
};
