import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "features/election-manager-dashboard/components/ui/Dialog";
import { useState, type ReactNode } from "react";

interface KeyDialogProps {
  /** The button that opens the dialog. */
  trigger: ReactNode;
  title: string;
  description: string;
  /** Renders the contents, which start afresh each time the dialog opens. */
  children: (close: () => void) => ReactNode;
}

/** The frame of every dialog about voters' keys. */
export const KeyDialog = ({
  trigger,
  title,
  description,
  children,
}: KeyDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      {/* The column may be narrower than a long link or email, so those wrap on phones. */}
      <DialogContent className="dash max-h-[90vh] grid-cols-[minmax(0,1fr)] overflow-y-auto sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="leading-snug">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children(() => setIsOpen(false))}
      </DialogContent>
    </Dialog>
  );
};
