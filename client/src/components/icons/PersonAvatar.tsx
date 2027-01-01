interface PersonAvatarProps {
  /** Sets the size. The avatar is square, like the pictures it stands in for. */
  className?: string;
}

/** A head and shoulders that could be anyone's, for people without a picture. */
export default function PersonAvatar({ className }: PersonAvatarProps) {
  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true">
      <rect width="300" height="300" fill="#dbeafe" />
      <g fill="#60a5fa">
        <circle cx="150" cy="118" r="54" />
        <path d="M42 300c0-64 46-108 108-108s108 44 108 108Z" />
      </g>
    </svg>
  );
}
