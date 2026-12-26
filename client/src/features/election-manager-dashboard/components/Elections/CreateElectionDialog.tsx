import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/features/election-manager-dashboard/components/ui/Dialog";
import { Button } from "@/features/election-manager-dashboard/components/ui/Button";
import { Input } from "@/features/election-manager-dashboard/components/ui/Input";
import { Label } from "@/features/election-manager-dashboard/components/ui/Label";
import { toast } from "sonner";
import { useAxios } from "hooks/useAxios";

interface CreateElectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizationId?: string;
  onCreateElection: (election: {
    id: string;
    name: string;
    status: "upcoming" | "ongoing" | "concluded";
    short_link?: string;
  }) => void;
}

export const CreateElectionDialog = ({
  open,
  onOpenChange,
  organizationId,
  onCreateElection,
}: CreateElectionDialogProps) => {
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { triggerRequest } = useAxios<{
    election_id: string;
    name: string;
    short_link?: string;
  }>();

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
      onCreateElection({
        id: created.election_id,
        name: created.name,
        status: "upcoming" as const,
        short_link: created.short_link,
      });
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
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-primary to-primary/80"
            >
              {isSubmitting ? "Creating..." : "Create Election"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
