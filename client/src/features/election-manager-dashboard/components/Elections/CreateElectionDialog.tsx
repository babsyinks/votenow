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
import { useChangeRequest } from "@/features/election-manager-dashboard/hooks/useChangeRequest";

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
  const { isSaving, send, errorMessage, showError, clearError } =
    useChangeRequest();

  const handleOpenChange = (isOpen: boolean) => {
    clearError();
    onOpenChange(isOpen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showError("Please enter an election name");
      return;
    }

    if (!organizationId) {
      showError("Please select an organization");
      return;
    }

    const created = await send(
      {
        params: {
          method: "POST",
          url: "/api/v1/election/",
          data: { organizationId, name: name.trim(), mode: "demo" },
        },
      },
      "Election created successfully!",
    );
    if (!created) return;
    onCreated();
    setName("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] dash">
        <DialogHeader>
          <DialogTitle>Create New Election</DialogTitle>
          <DialogDescription>
            Enter the name for your new election
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          onChange={clearError}
          className="space-y-4 mt-4"
        >
          <div className="space-y-2">
            <Label htmlFor="name">Election Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter election name"
              aria-invalid={Boolean(errorMessage)}
              required
            />
            <FormError message={errorMessage} />
          </div>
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
              {isSaving ? "Creating..." : "Create Election"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
