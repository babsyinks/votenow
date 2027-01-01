import FormError from "components/ui/FormError";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { Search } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import styles from "./AdminUsers.module.css";

export interface PickedOrganization {
  organizationId: string;
  name: string;
}

interface OrganizationPickerProps {
  picked: PickedOrganization | null;
  /** Organizations that can't be picked because the user already belongs to them. */
  memberOf: string[];
  onPick: (organization: PickedOrganization | null) => void;
}

/** Searches organizations by name and lets one be picked from the results. */
export default function OrganizationPicker({
  picked,
  memberOf,
  onPick,
}: OrganizationPickerProps) {
  const [name, setName] = useState("");
  const groupName = useId();
  const { response, error, triggerRequest } =
    useAxios<{ organization_id: string; name: string }[]>();
  const { isPending, track } = usePending();

  const search = (event: FormEvent) => {
    event.preventDefault();
    onPick(null);
    void track(
      triggerRequest({
        params: {
          method: "GET",
          url: "/api/v1/organization/search",
          params: { name: name.trim() },
        },
      }),
    );
  };

  return (
    <>
      <form onSubmit={search} role="search" className={styles.search}>
        <label className={styles.field}>
          Organization name
          <input
            type="search"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={styles.input}
            required
          />
        </label>
        <button
          type="submit"
          className={styles.secondary}
          disabled={isPending}
          aria-busy={isPending}
        >
          <Search size={18} aria-hidden="true" />
          Find organization
        </button>
        <FormError message={error?.message} className={styles.fieldError} />
      </form>
      {response?.length === 0 && (
        <p role="status" className={styles.hint}>
          No organizations found with that name.
        </p>
      )}
      {response && response.length > 0 && (
        <fieldset className={styles.options}>
          <legend className={styles.hint}>Choose an organization</legend>
          {response.map(({ organization_id: organizationId, name: label }) => {
            const isMember = memberOf.includes(organizationId);
            return (
              <label key={organizationId} className={styles.option}>
                <input
                  type="radio"
                  name={groupName}
                  checked={picked?.organizationId === organizationId}
                  disabled={isMember}
                  onChange={() => onPick({ organizationId, name: label })}
                />
                {label}
                {isMember && " (already a member)"}
              </label>
            );
          })}
        </fieldset>
      )}
    </>
  );
}
