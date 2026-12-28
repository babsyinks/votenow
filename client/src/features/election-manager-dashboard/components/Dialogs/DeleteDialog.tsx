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
import type { DeletionWarning } from "features/election-manager-dashboard/helpers/deletionWarnings";
import { Check, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";

interface DeleteDialogProps extends DeletionWarning {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  onConfirm: () => void;
}

/** Asks before deleting something for good, or says why it can't be deleted yet. */
export default function DeleteDialog({
  trigger,
  question,
  details,
  confirmLabel,
  onConfirm,
}: DeleteDialogProps) {
  const CancelIcon = confirmLabel ? X : Check;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="dash">
        <AlertDialogHeader>
          <AlertDialogTitle>{question}</AlertDialogTitle>
          <AlertDialogDescription>{details}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <CancelIcon aria-hidden="true" />
            {confirmLabel ? "Cancel" : "Got it"}
          </AlertDialogCancel>
          {confirmLabel && (
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={onConfirm}
            >
              <Trash2 aria-hidden="true" />
              {confirmLabel}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
