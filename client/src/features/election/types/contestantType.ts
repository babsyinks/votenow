export interface ContestantType {
  contestant_id: string;
  votes: string[];
  surname: string;
  firstname: string;
  /** Rich text as HTML. It is empty when there is none. */
  manifesto: string;
  picture: string;
}
