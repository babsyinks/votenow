import { Camera } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import styles from "./AdminFormFieldFile.module.css";

export interface AdminFormFieldFileProps {
  /** What the field asks for, shown until a picture is chosen */
  label: string;
  /** Where or how the picture is used */
  hint: string;
  name: string;
  /** The chosen picture */
  file: File | null;
  /** The URL of the picture in use, shown until another one is chosen */
  currentPicture?: string;
  onChange: (file: File | null) => void;
}

/** A round button for choosing a picture, which then shows the picture inside the circle. */
export default function AdminFormFieldFile({
  label,
  hint,
  name,
  file,
  currentPicture,
  onChange,
}: AdminFormFieldFileProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const picture = preview || currentPicture;

  useEffect(() => {
    if (!file) {
      // Otherwise choosing the same picture again would not count as a change
      if (inputRef.current) inputRef.current.value = "";
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreview("");
    };
  }, [file]);

  return (
    <label className={styles.picker}>
      <span className={styles.circle}>
        {picture ? (
          <img src={picture} alt="" className={styles.preview} />
        ) : (
          <Camera size={30} aria-hidden="true" />
        )}
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{file?.name ?? label}</span>
        <span className={styles.hint}>{hint}</span>
      </span>
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept="image/*"
        aria-label={label}
        className={styles.input}
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
    </label>
  );
}
