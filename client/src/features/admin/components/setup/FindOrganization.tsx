import FormError from "components/ui/FormError";
import { usePending } from "hooks/usePending";
import { ArrowRight, Building2, Search } from "lucide-react";
import { useState, type FormEvent } from "react";

import type { ElectionSetup } from "../../hooks/useElectionSetup";
import AdminFormFieldText from "../AdminFormFieldText";
import PickButton from "./PickButton";
import styles from "./Setup.module.css";
import adminStyles from "../users/AdminUsers.module.css";

interface FindOrganizationProps {
  setup: ElectionSetup;
  onContinue: () => void;
}

export default function FindOrganization({
  setup,
  onContinue,
}: FindOrganizationProps) {
  const [name, setName] = useState("");
  const { isPending, track } = usePending();
  const { organizations, organization, searchError } = setup;

  const search = (event: FormEvent) => {
    event.preventDefault();
    void track(setup.searchOrganizations(name.trim()));
  };

  return (
    <>
      <form onSubmit={search} role="search" className={adminStyles.search}>
        <AdminFormFieldText
          label="Organization name"
          name="organization-search"
          type="search"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <button
          type="submit"
          className={adminStyles.primary}
          disabled={isPending}
          aria-busy={isPending}
        >
          <Search size={18} aria-hidden="true" />
          Search
        </button>
        <FormError
          message={searchError?.message}
          className={adminStyles.fieldError}
        />
      </form>
      {organizations?.length === 0 && (
        <p role="status" className={adminStyles.hint}>
          No organizations found with that name.
        </p>
      )}
      <div className={styles.picks}>
        {organizations?.map((item) => (
          <PickButton
            key={item.organization_id}
            icon={Building2}
            name={item.name}
            isPicked={organization?.organization_id === item.organization_id}
            onPick={() => void setup.selectOrganization(item)}
          />
        ))}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={`${adminStyles.secondary} ${styles.next}`}
          disabled={!organization}
          onClick={onContinue}
        >
          Continue
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
