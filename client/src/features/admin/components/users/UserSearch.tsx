import FormError from "components/ui/FormError";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import styles from "./AdminUsers.module.css";
import UserCard from "./UserCard";
import type { ManagedUser } from "../../types/managedUserTypes";

/** Finds users by email and shows a card for managing each one. */
export default function UserSearch() {
  const [email, setEmail] = useState("");
  const [users, setUsers] = useState<ManagedUser[] | null>(null);
  const { error, triggerRequest } = useAxios<ManagedUser[]>();
  const { isPending, track } = usePending();

  const search = async (event: FormEvent) => {
    event.preventDefault();
    const found = await track(
      triggerRequest({
        params: {
          method: "GET",
          url: "/api/v1/admin/users/search",
          params: { email: email.trim() },
        },
      }),
    );
    setUsers(found);
  };

  const replaceUser = (updated: ManagedUser) =>
    setUsers(
      (current) =>
        current?.map((user) =>
          user.userId === updated.userId ? updated : user,
        ) ?? null,
    );

  return (
    <>
      <form onSubmit={search} role="search" className={styles.search}>
        <label className={styles.field}>
          User&apos;s email
          <input
            type="search"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="All or part of an email"
            className={styles.input}
            required
          />
        </label>
        <button
          type="submit"
          className={styles.primary}
          disabled={isPending}
          aria-busy={isPending}
        >
          <Search size={18} aria-hidden="true" />
          Search
        </button>
        <FormError message={error?.message} className={styles.fieldError} />
      </form>
      {users?.length === 0 && (
        <p role="status" className={styles.hint}>
          No users found with that email.
        </p>
      )}
      {users?.map((user) => (
        <UserCard key={user.userId} user={user} onUserChange={replaceUser} />
      ))}
    </>
  );
}
