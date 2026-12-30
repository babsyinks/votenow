import FormError from "components/ui/FormError";
import { Plus, X } from "lucide-react";
import { useState } from "react";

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
import { Textarea } from "@/features/election-manager-dashboard/components/ui/Textarea";
import { useChangeRequest } from "@/features/election-manager-dashboard/hooks/useChangeRequest";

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
  const { isSaving, send, errorMessage, showError, clearError } =
    useChangeRequest<{
      organization_id: string;
      name: string;
      description?: string;
    }>();

  const handleOpenChange = (isOpen: boolean) => {
    clearError();
    onOpenChange(isOpen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showError("Please enter an organization name");
      return;
    }

    const created = await send(
      {
        params: {
          method: "POST",
          url: "/api/v1/organization",
          data: { name: name.trim(), description: description.trim() },
        },
      },
      "Organization created successfully!",
    );
    if (!created) return;
    onCreateOrganization({
      id: created.organization_id,
      name: created.name,
      description: created.description || "",
    });
    setName("");
    setDescription("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] dash">
        <DialogHeader>
          <DialogTitle>Create New Organization</DialogTitle>
          <DialogDescription>
            Enter the details for your new organization
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          onChange={clearError}
          className="space-y-4 mt-4"
        >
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
          <FormError message={errorMessage} />
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="flex-1"
            >
              <X aria-hidden="true" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              aria-busy={isSaving}
              className="flex-1"
            >
              <Plus aria-hidden="true" />
              {isSaving ? "Creating..." : "Create Organization"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
