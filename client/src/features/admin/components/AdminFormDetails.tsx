import FormError from "components/ui/FormError";
import { Save, UserPlus, X } from "lucide-react";
import { useEffect, useRef, type FormEvent } from "react";

import AdminFormFieldFile from "./AdminFormFieldFile";
import AdminFormFieldRichText from "./AdminFormFieldRichText";
import AdminFormFieldSelect from "./AdminFormFieldSelect";
import AdminFormFieldText from "./AdminFormFieldText";
import type { ContestantForm } from "../hooks/useContestantForm";
import setupStyles from "./setup/Setup.module.css";
import styles from "./users/AdminUsers.module.css";

export interface AdminFormDetailsProps {
  form: ContestantForm;
}

/** The form for adding a contestant to the chosen election, or editing one of its contestants. */
export default function AdminFormDetails({ form }: AdminFormDetailsProps) {
  const { contestant, original, positions, isSaving, change } = form;
  const titleRef = useRef<HTMLHeadingElement>(null);
  const editedId = original?.contestant_id;
  const SubmitIcon = original ? Save : UserPlus;

  // The button that starts editing is in the list below, so the form may be out of view.
  useEffect(() => {
    if (editedId) titleRef.current?.focus();
  }, [editedId]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void form.submit();
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={isSaving} className={setupStyles.stack}>
        {original && (
          <h2 ref={titleRef} tabIndex={-1} className={styles.editing}>
            Editing {original.firstname} {original.surname}
          </h2>
        )}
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
            label={original ? "Choose a new picture" : "Choose a picture"}
            hint={
              original?.picture
                ? "Or keep the one they have"
                : "Shown on the ballot"
            }
            name="picture"
            file={contestant.picture}
            currentPicture={original?.picture}
            onChange={(picture) => change({ picture })}
          />
        </div>
        <AdminFormFieldRichText
          label="Manifesto"
          name="manifesto"
          value={contestant.manifesto}
          onChange={(manifesto) => change({ manifesto })}
          disabled={isSaving}
        />
        <AdminFormFieldRichText
          label="Profile (optional), such as education and work"
          name="profile"
          value={contestant.profile}
          onChange={(profile) => change({ profile })}
          disabled={isSaving}
        />
        <FormError message={form.errorMessage} />
        <p role="status" className={styles.success}>
          {form.successMessage}
        </p>
        <button
          type="submit"
          className={styles.primary}
          disabled={!form.isComplete}
          aria-busy={isSaving}
        >
          <SubmitIcon size={18} aria-hidden="true" />
          {isSaving && (original ? "Saving changes…" : "Adding contestant…")}
          {!isSaving && (original ? "Save changes" : "Add contestant")}
        </button>
        {original && (
          <button
            type="button"
            className={`${styles.secondary} ${styles.back}`}
            onClick={form.stopEditing}
          >
            <X size={18} aria-hidden="true" />
            Cancel
          </button>
        )}
      </fieldset>
    </form>
  );
}
