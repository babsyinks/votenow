import { Button } from "features/election-manager-dashboard/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "features/election-manager-dashboard/components/ui/Dialog";
import { Check } from "lucide-react";

interface PaidPlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Tells users on the free plan why they can't create an organization, and what to do about it. */
export const PaidPlanDialog = ({ open, onOpenChange }: PaidPlanDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="dash sm:max-w-[440px]">
      <DialogHeader>
        <DialogTitle>Creating organizations needs a paid plan</DialogTitle>
        <DialogDescription>
          You are on the free plan. You can keep managing the organizations you
          were added to. To create your own, ask a VoteNow admin to change your
          plan.
        </DialogDescription>
      </DialogHeader>
      <Button className="mt-4" onClick={() => onOpenChange(false)}>
        <Check aria-hidden="true" />
        Got it
      </Button>
    </DialogContent>
  </Dialog>
);
