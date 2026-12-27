import { Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "features/election-manager-dashboard/components/ui/AlertDialog";
import { buttonVariants } from "features/election-manager-dashboard/components/ui/Button";

interface DeleteDialogProps {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  question: string;
  /** What will be lost. */
  details: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/** Asks before deleting something for good. */
export default function DeleteDialog({
  trigger,
  question,
  details,
  confirmLabel,
  onConfirm,
}: DeleteDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{question}</AlertDialogTitle>
          <AlertDialogDescription>{details}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <X aria-hidden="true" />
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className={buttonVariants({ variant: "destructive" })}
            onClick={onConfirm}
          >
            <Trash2 aria-hidden="true" />
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
