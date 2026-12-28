import * as Avatar from "@radix-ui/react-avatar";

import styles from "./UserAvatar.module.css";
import { getFullName } from "../helpers/getFullName";
import type { Profile } from "../types/profileTypes";

interface UserAvatarProps {
  user: Profile;
  /** Sets the size of the avatar and of the initials. */
  className: string;
}

/** A user's picture, or their initials when they have none or it can't load. */
export default function UserAvatar({ user, className }: UserAvatarProps) {
  const initials = getFullName(user)
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <Avatar.Root className={`${styles.avatar} ${className}`} aria-hidden="true">
      {user.picture && (
        <Avatar.Image src={user.picture} alt="" className={styles.picture} />
      )}
      <Avatar.Fallback>{initials}</Avatar.Fallback>
    </Avatar.Root>
  );
}
