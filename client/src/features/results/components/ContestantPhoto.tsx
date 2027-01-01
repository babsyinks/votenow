import * as Avatar from "@radix-ui/react-avatar";
import PersonAvatar from "components/icons/PersonAvatar";

import styles from "./ContestantPhoto.module.css";
import type { ContestantResult } from "../types/positionResult.type";

interface ContestantPhotoProps {
  contestant: Pick<ContestantResult, "picture"> &
    Partial<Pick<ContestantResult, "initials">>;
}

/**
 * A contestant's picture. When they have none or it can't load, it shows their initials, or a head
 * and shoulders if those are left out. It fills its container, which also sets the size of the
 * initials.
 */
export default function ContestantPhoto({
  contestant: { picture, initials },
}: ContestantPhotoProps) {
  return (
    <Avatar.Root className={styles.photo} aria-hidden="true">
      {picture && (
        <Avatar.Image src={picture} alt="" className={styles.picture} />
      )}
      {initials ? (
        <Avatar.Fallback>{initials}</Avatar.Fallback>
      ) : (
        <Avatar.Fallback className={styles.picture}>
          <PersonAvatar />
        </Avatar.Fallback>
      )}
    </Avatar.Root>
  );
}
