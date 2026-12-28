/** What a user is recognized by on their dashboards. */
export interface Profile {
  username: string;
  firstname: string;
  lastname: string;
  /** The URL of their profile picture. */
  picture?: string | null;
}
