import FormError from "components/ui/FormError";
import { usePending } from "hooks/usePending";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import type { ElectionSetup } from "../../hooks/useElectionSetup";
import AdminFormFieldText from "../AdminFormFieldText";
import AdminFormFieldTextArea from "../AdminFormFieldTextArea";
import styles from "./Setup.module.css";
import adminStyles from "../users/AdminUsers.module.css";

interface CreateOrganizationProps {
  setup: ElectionSetup;
  onCreated: () => void;
}

export default function CreateOrganization({
  setup,
  onCreated,
}: CreateOrganizationProps) {
  const [name, setName] = useState("");
  const [managerEmail, setManagerEmail] = useState("");
  const [description, setDescription] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
  const { isPending, track } = usePending();

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setHasFailed(false);
    const isCreated = await track(
      setup.createOrganization({
        name: name.trim(),
        description: description.trim(),
        managerEmail: managerEmail.trim(),
      }),
    );
    setHasFailed(!isCreated);
    if (isCreated) onCreated();
  };

  return (
    <form
      onSubmit={create}
      onChange={() => setHasFailed(false)}
      className={styles.stack}
    >
      <AdminFormFieldText
        label="Organization name"
        name="new-organization-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
      />
      <AdminFormFieldText
        label="Election manager email"
        name="manager-email"
        type="email"
        value={managerEmail}
        onChange={(event) => setManagerEmail(event.target.value)}
        required
      />
      <AdminFormFieldTextArea
        label="Description (optional)"
        name="new-organization-description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      {hasFailed && <FormError message={setup.organizationError?.message} />}
      <button
        type="submit"
        className={adminStyles.secondary}
        disabled={isPending}
        aria-busy={isPending}
      >
        <Plus size={18} aria-hidden="true" />
        Create organization
      </button>
    </form>
  );
}
