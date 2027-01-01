import type { KeyVoter } from "features/election-manager-dashboard/types/keyVoter.type";

/** Warns that voters' current keys stop working, if any of them have one. */
export const KeyWarning = ({ voters }: { voters: KeyVoter[] }) => {
  const count = voters.filter(({ keyIssuedAt }) => keyIssuedAt).length;
  if (count === 0) return null;
  return (
    <p className="rounded-2xl bg-amber-50 p-4">
      {count === 1
        ? "One voter already has a key. It stops working, and they get a new one."
        : `${count.toLocaleString()} voters already have a key. Those keys stop working, and they get new ones.`}
    </p>
  );
};
