import { useAxios } from "hooks/useAxios";
import { Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/features/election-manager-dashboard/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/features/election-manager-dashboard/components/ui/Dialog";
import { Input } from "@/features/election-manager-dashboard/components/ui/Input";
import { Label } from "@/features/election-manager-dashboard/components/ui/Label";

interface CreateElectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizationId?: string;
  onCreated: () => void;
}

export const CreateElectionDialog = ({
  open,
  onOpenChange,
  organizationId,
  onCreated,
}: CreateElectionDialogProps) => {
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { triggerRequest } = useAxios<{ election_id: string }>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter an election name");
      return;
    }

    setIsSubmitting(true);

    if (!organizationId) {
      toast.error("Please select an organization");
      setIsSubmitting(false);
      return;
    }

    const created = await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/election/",
        data: { organizationId, name: name.trim(), mode: "demo" },
      },
    });
    if (created) {
      onCreated();
      toast.success("Election created successfully!");
      setName("");
      onOpenChange(false);
    } else {
      toast.error("Could not create election");
    }
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] dash">
        <DialogHeader>
          <DialogTitle>Create New Election</DialogTitle>
          <DialogDescription>
            Enter the name for your new election
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Election Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter election name"
              required
            />
          </div>
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              <X aria-hidden="true" />
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              <Plus aria-hidden="true" />
              {isSubmitting ? "Creating..." : "Create Election"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
