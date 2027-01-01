import { Search } from "lucide-react";

import styles from "./ElectionSearch.module.css";

interface ElectionSearchProps {
  name: string;
  onNameChange: (name: string) => void;
}

/** Narrows a list of elections down by name while it is typed. */
export default function ElectionSearch({
  name,
  onNameChange,
}: ElectionSearchProps) {
  return (
    <label className={styles.search}>
      <Search size={20} aria-hidden="true" />
      <input
        type="search"
        aria-label="Search elections by name"
        placeholder="Search by election name"
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
      />
    </label>
  );
}
