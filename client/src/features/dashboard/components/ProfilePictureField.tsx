import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import UserAvatar from "features/user/components/UserAvatar";
import {
  getPictureProblem,
  PICTURE_TYPES,
} from "features/user/helpers/profilePicture";
import type { Profile } from "features/user/types/profileTypes";
import { useId, useState, type ChangeEvent } from "react";

import styles from "./EditProfileDialog.module.css";

/** Picks a new profile picture. The form it is in can't be sent with one that isn't allowed. */
export default function ProfilePictureField({ user }: { user: Profile }) {
  const [problem, setProblem] = useState("");
  const id = useId();

  const handleChange = ({ currentTarget }: ChangeEvent<HTMLInputElement>) => {
    const file = currentTarget.files?.[0];
    const newProblem = file ? getPictureProblem(file) : "";
    currentTarget.setCustomValidity(newProblem);
    setProblem(newProblem);
  };

  return (
    <div className={styles.field}>
      <Label htmlFor={id}>
        {user.picture ? "New picture (optional)" : "Picture (optional)"}
      </Label>
      <div className={styles.picture}>
        <UserAvatar user={user} className={styles.avatar} />
        <Input
          id={id}
          name="picture"
          type="file"
          accept={PICTURE_TYPES.join(",")}
          onChange={handleChange}
          aria-invalid={Boolean(problem)}
          aria-describedby={`${id}hint`}
        />
      </div>
      <p id={`${id}hint`} className={styles.hint}>
        JPG, PNG or WebP. Large pictures are made smaller for you.
      </p>
      {problem && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}
    </div>
  );
}
