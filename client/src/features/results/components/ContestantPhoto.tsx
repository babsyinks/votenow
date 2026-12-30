import * as Avatar from "@radix-ui/react-avatar";

import styles from "./ContestantPhoto.module.css";
import type { ContestantResult } from "../types/positionResult.type";

interface ContestantPhotoProps {
  contestant: ContestantResult;
}

/**
 * A contestant's picture, or their initials when they have none or it can't load. It fills its
 * container, which also sets the size of the initials.
 */
export default function ContestantPhoto({
  contestant: { picture, initials },
}: ContestantPhotoProps) {
  return (
    <Avatar.Root className={styles.photo} aria-hidden="true">
      {picture && (
        <Avatar.Image src={picture} alt="" className={styles.picture} />
      )}
      <Avatar.Fallback>{initials}</Avatar.Fallback>
    </Avatar.Root>
  );
}
