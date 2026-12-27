import { UserPlus } from "lucide-react";
import type { FormEvent } from "react";

import AdminFormFieldFile from "./AdminFormFieldFile";
import AdminFormFieldSelect from "./AdminFormFieldSelect";
import AdminFormFieldText from "./AdminFormFieldText";
import AdminFormFieldTextArea from "./AdminFormFieldTextArea";
import type { ContestantForm } from "../hooks/useContestantForm";
import setupStyles from "./setup/Setup.module.css";
import styles from "./users/AdminUsers.module.css";

export interface AdminFormDetailsProps {
  form: ContestantForm;
}

/** The form for adding a contestant to the chosen election. */
export default function AdminFormDetails({ form }: AdminFormDetailsProps) {
  const { contestant, positions, isComplete, isSaving, change } = form;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void form.submit();
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={isSaving} className={setupStyles.stack}>
        <div className={setupStyles.columns}>
          <AdminFormFieldText
            label="Surname"
            name="surname"
            value={contestant.surname}
            onChange={(event) => change({ surname: event.target.value })}
          />
          <AdminFormFieldText
            label="First name"
            name="firstName"
            value={contestant.firstName}
            onChange={(event) => change({ firstName: event.target.value })}
          />
          <AdminFormFieldSelect
            label="Position"
            name="post"
            options={positions}
            placeholder="Select a position"
            value={contestant.post}
            onChange={(event) => change({ post: event.target.value })}
          />
          <AdminFormFieldFile
            label="Choose a picture"
            hint="Shown on the ballot"
            name="picture"
            file={contestant.picture}
            onChange={(picture) => change({ picture })}
          />
        </div>
        <AdminFormFieldTextArea
          label="Manifesto"
          name="manifesto"
          value={contestant.manifesto}
          onChange={(event) => change({ manifesto: event.target.value })}
        />
        {form.errorMessage && (
          <p role="alert" className={styles.error}>
            {form.errorMessage}
          </p>
        )}
        <p role="status" className={styles.success}>
          {form.successMessage}
        </p>
        <button type="submit" className={styles.primary} disabled={!isComplete}>
          <UserPlus size={18} aria-hidden="true" />
          {isSaving ? "Adding contestant…" : "Add contestant"}
        </button>
      </fieldset>
    </form>
  );
}
