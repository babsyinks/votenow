/** What a dialog says before something is deleted. */
export interface DeletionWarning {
  question: string;
  /** What will be lost, or why it can't be deleted. */
  details: string;
  /** The button that deletes it. Missing when it can't be deleted yet. */
  confirmLabel?: string;
}

const ask = (name: string) =>
  `Are you sure you want to delete ${name}? This cannot be undone!`;

export const describeContestantCount = (count: number) =>
  `${count} ${count === 1 ? "contestant" : "contestants"}`;

export const warnAboutElection = ({
  name,
  isLive,
}: {
  name: string;
  isLive: boolean;
}): DeletionWarning => ({
  question: ask(name),
  details:
    `${isLive ? "People are voting in it now. " : ""}Its votes, results, positions, ` +
    "contestants, dates and voter list will be deleted too. Its organization is kept.",
  confirmLabel: "Delete election",
});

export const warnAboutOrganization = ({
  name,
  electionCount,
  hasLiveElection,
}: {
  name: string;
  electionCount: number;
  hasLiveElection: boolean;
}): DeletionWarning => {
  const elections =
    electionCount === 1 ? "Its election" : `Its ${electionCount} elections`;
  return {
    question: ask(name),
    details: [
      hasLiveElection && "People are voting in one of its elections now.",
      electionCount > 0 &&
        `${elections} will be deleted too, with all votes, results, positions, contestants, dates and voter lists.`,
      "Its members will no longer belong to it, but they keep their accounts.",
    ]
      .filter(Boolean)
      .join(" "),
    confirmLabel: "Delete organization",
  };
};

/** A position can only be deleted once nobody is standing for it. */
export const warnAboutPosition = (
  position: string,
  contestantCount: number,
): DeletionWarning =>
  contestantCount > 0
    ? {
        question: `${position} can't be deleted yet`,
        details: `It still has ${describeContestantCount(contestantCount)}. Remove all contestants for this position first, then delete it.`,
      }
    : {
        question: ask(position),
        details:
          "Nobody will be able to stand for it. It has no contestants, so nothing else is deleted.",
        confirmLabel: "Delete position",
      };

export const warnAboutContestant = (
  name: string,
  position: string,
): DeletionWarning => ({
  question: ask(name),
  details: `They will be taken off the ballot for ${position}. Their manifesto, their picture and any votes for them will be deleted too.`,
  confirmLabel: "Delete contestant",
});
