import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/features/election-manager-dashboard/components/ui/Dialog";
import { Button } from "@/features/election-manager-dashboard/components/ui/Button";
import { Textarea } from "@/features/election-manager-dashboard/components/ui/Textarea";
import { Input } from "@/features/election-manager-dashboard/components/ui/Input";
import { Label } from "@/features/election-manager-dashboard/components/ui/Label";
import { toast } from "sonner";

import { useAxios } from "hooks/useAxios";

interface CreateOrganizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateOrganization: (org: {
    id: string;
    name: string;
    description: string;
  }) => void;
}

export const CreateOrganizationDialog = ({
  open,
  onOpenChange,
  onCreateOrganization,
}: CreateOrganizationDialogProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { error, triggerRequest } = useAxios<{
    organization_id: string;
    name: string;
    description?: string;
  }>();

  useEffect(() => {
    if (error) {
      toast.error("Could not create organization", {
        description: error.message,
      });
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter an organization name");
      return;
    }

    setIsSubmitting(true);

    const created = await triggerRequest({
      params: {
        method: "POST",
        url: "/api/v1/organization",
        data: { name: name.trim(), description: description.trim() },
      },
    });
    if (created) {
      onCreateOrganization({
        id: created.organization_id,
        name: created.name,
        description: created.description || "",
      });
      toast.success("Organization created successfully!");
      setName("");
      setDescription("");
      onOpenChange(false);
    }
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] dash">
        <DialogHeader>
          <DialogTitle>Create New Organization</DialogTitle>
          <DialogDescription>
            Enter the details for your new organization
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Organization Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter organization name"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your organization"
              rows={4}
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
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1"
            >
              <Plus aria-hidden="true" />
              {isSubmitting ? "Creating..." : "Create Organization"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
