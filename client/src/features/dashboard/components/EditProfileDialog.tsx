import FormError from "components/ui/FormError";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "features/election-manager-dashboard/components/ui/Dialog";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import { Pencil, Save } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import styles from "./EditProfileDialog.module.css";
import ProfilePictureField from "./ProfilePictureField";
import { useSaveProfile } from "../hooks/useSaveProfile";
import type { DashboardUser } from "../types/dashboardTypes";

const MAX_NAME_LENGTH = 100; // The server has the same limit.

interface EditProfileDialogProps {
  user: DashboardUser;
  /** Receives the user's details as they are after the change. */
  onSaved: (user: DashboardUser) => void;
}

/** Changes the user's name and picture. It stays open when they can't be saved. */
export default function EditProfileDialog({
  user,
  onSaved,
}: EditProfileDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isSaving, errorMessage, clearError, saveProfile } = useSaveProfile();
  const id = useId();
  const nameFields = [
    { name: "firstname", label: "First name", value: user.firstname },
    { name: "lastname", label: "Last name", value: user.lastname },
  ];

  const handleOpenChange = (open: boolean) => {
    clearError();
    setIsOpen(open);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const savedUser = await saveProfile(new FormData(event.currentTarget));
    if (!savedUser) return;
    onSaved(savedUser);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Pencil aria-hidden="true" />
          Edit profile
        </Button>
      </DialogTrigger>
      <DialogContent className="dash">
        <DialogHeader>
          <DialogTitle>Edit your profile</DialogTitle>
          <DialogDescription>
            Your username and email stay the same.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          onChange={clearError}
          className={styles.form}
        >
          {nameFields.map(({ name, label, value }) => (
            <div key={name} className={styles.field}>
              <Label htmlFor={`${id}${name}`}>{label}</Label>
              <Input
                id={`${id}${name}`}
                name={name}
                defaultValue={value}
                maxLength={MAX_NAME_LENGTH}
                required
              />
            </div>
          ))}
          <ProfilePictureField user={user} />
          <FormError message={errorMessage} />
          <Button
            type="submit"
            className={styles.save}
            disabled={isSaving}
            aria-busy={isSaving}
          >
            <Save aria-hidden="true" />
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
