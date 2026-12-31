/** What is listed about a contestant. Their profile and manifesto have to be asked for. */
export interface ListedContestant {
  contestant_id: string;
  firstname: string;
  surname: string;
  position: string;
  /** The URL of their picture. It is empty when they have none. */
  picture: string;
}

export interface ContestantsResponse {
  organizationName: string;
  /** Missing when the election has no voting dates yet, and so is the end. */
  startDate: string | null;
  endDate: string | null;
  /** The positions that people are standing for, in the order of the ballot. */
  ballot: { position: string; contestants: ListedContestant[] }[];
}

/** What the pages about an election's contestants get from ContestantsLoader. */
export interface ElectionContestantsContext extends ContestantsResponse {
  electionId: string;
  electionName: string;
  /** The code that identifies the election in addresses. */
  shortLink: string;
}
