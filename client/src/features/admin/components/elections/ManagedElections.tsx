import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import DeleteAllElections from "./DeleteAllElections";
import ManagedElectionRow from "./ManagedElectionRow";
import { useManagedElections } from "../../hooks/useManagedElections";
import styles from "../users/AdminUsers.module.css";

/** Lists elections to pick from or search, and deletes one or all of them. */
export default function ManagedElections() {
  const [query, setQuery] = useState("");
  const { list, error, name, isDeleting, search, ...actions } =
    useManagedElections();

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    search(query.trim());
  };

  return (
    <>
      <form onSubmit={handleSearch} role="search" className={styles.search}>
        <label className={styles.field}>
          Election name
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Leave empty to list all"
            className={styles.input}
          />
        </label>
        <button type="submit" className={styles.primary}>
          <Search size={18} aria-hidden="true" />
          Search
        </button>
      </form>
      {error && (
        <p role="alert" className={styles.error}>
          {error.message}
        </p>
      )}
      {list && (
        <section className={styles.card} aria-label="Elections">
          <p role="status" className={styles.hint}>
            {list.total === 0 &&
              (name
                ? "No elections found with that name."
                : "There are no elections.")}
            {list.total > 0 &&
              `Showing ${list.elections.length} of ${list.total}`}
          </p>
          {list.total > 0 && (
            <ul className={styles.rows}>
              {list.elections.map((election) => (
                <ManagedElectionRow
                  key={election.electionId}
                  election={election}
                  isDeleting={isDeleting}
                  onDelete={actions.deleteElection}
                />
              ))}
            </ul>
          )}
        </section>
      )}
      <DeleteAllElections
        isDeleting={isDeleting}
        onDeleteAll={actions.deleteAllElections}
      />
    </>
  );
}
