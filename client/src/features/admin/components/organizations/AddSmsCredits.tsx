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
import { MessageSquarePlus, Plus } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import type { ManagedOrganization } from "../../types/managedOrganizationTypes";
import adminStyles from "../users/AdminUsers.module.css";

interface AddSmsCreditsProps {
  organization: ManagedOrganization;
  isSaving: boolean;
  /** Resolves to whether the credits were added. */
  onAdd: (amount: number) => Promise<boolean>;
  /** Why the last credits were not added, to this organization or another. */
  addError?: string;
}

/** Tops up the SMS credits that an organization paid for. */
export default function AddSmsCredits({
  organization: { name, smsCredits },
  isSaving,
  onAdd,
  addError,
}: AddSmsCreditsProps) {
  const inputId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
  const errorMessage = hasFailed ? addError : undefined;

  const handleOpenChange = (open: boolean) => {
    setAmount("");
    setHasFailed(false);
    setIsOpen(open);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setHasFailed(false);
    const isAdded = await onAdd(Number(amount));
    setHasFailed(!isAdded);
    if (isAdded) setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={adminStyles.secondary}
          disabled={isSaving}
          aria-label={`Add SMS credits for ${name}`}
        >
          <MessageSquarePlus size={18} aria-hidden="true" />
          SMS credits
        </button>
      </DialogTrigger>
      <DialogContent className="dash sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>SMS credits for {name}</DialogTitle>
          <DialogDescription>
            It has {smsCredits.toLocaleString()} now. Each text costs one.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor={inputId}>Credits to add</Label>
            <Input
              id={inputId}
              type="number"
              step={1}
              min={-smsCredits}
              required
              value={amount}
              aria-describedby={`${inputId}-hint`}
              aria-invalid={Boolean(errorMessage)}
              onChange={(event) => {
                setHasFailed(false);
                setAmount(event.target.value);
              }}
            />
            <FormError message={errorMessage} />
            <p id={`${inputId}-hint`} className="text-sm text-muted-foreground">
              To correct a mistake, enter a number below zero, such as -50.
            </p>
          </div>
          <Button
            type="submit"
            className="self-end"
            disabled={isSaving || !Number(amount)}
            aria-busy={isSaving}
          >
            <Plus aria-hidden="true" />
            {isSaving ? "Saving..." : "Add credits"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
