import FormError from "components/ui/FormError";
import { Search } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import styles from "../users/AdminUsers.module.css";

interface ManagedListProps {
  /** What is listed, e.g. "elections". */
  items: string;
  searchLabel: string;
  /** The name being searched for. Empty when everything is listed. */
  name: string;
  /** How many match, including any beyond those listed. Missing until the list has loaded. */
  total?: number;
  errorMessage?: string;
  isSearching: boolean;
  onSearch: (name: string) => void;
  /** A row for each item on the list. */
  children?: ReactNode[];
}

/** A list for admins to pick from, with a search box above it. */
export default function ManagedList({
  items,
  searchLabel,
  name,
  total,
  errorMessage,
  isSearching,
  onSearch,
  children = [],
}: ManagedListProps) {
  const [query, setQuery] = useState("");

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    onSearch(query.trim());
  };

  return (
    <>
      <form onSubmit={handleSearch} role="search" className={styles.search}>
        <label className={styles.field}>
          {searchLabel}
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Leave empty to list all"
            className={styles.input}
          />
        </label>
        <button
          type="submit"
          className={styles.primary}
          disabled={isSearching}
          aria-busy={isSearching}
        >
          <Search size={18} aria-hidden="true" />
          Search
        </button>
        <FormError message={errorMessage} className={styles.fieldError} />
      </form>
      {total !== undefined && (
        <section
          className={styles.card}
          aria-label={items.charAt(0).toUpperCase() + items.slice(1)}
        >
          <p role="status" className={styles.hint}>
            {total === 0 &&
              (name
                ? `No ${items} found with that name.`
                : `There are no ${items}.`)}
            {total > 0 && `Showing ${children.length} of ${total}`}
          </p>
          {total > 0 && <ul className={styles.rows}>{children}</ul>}
        </section>
      )}
    </>
  );
}
