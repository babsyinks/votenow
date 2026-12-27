import { useState } from "react";
import { UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "features/election-manager-dashboard/components/ui/Button";
import { Input } from "features/election-manager-dashboard/components/ui/Input";
import { Label } from "features/election-manager-dashboard/components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "features/election-manager-dashboard/components/ui/Select";
import { Textarea } from "features/election-manager-dashboard/components/ui/Textarea";
import { useAxios } from "hooks/useAxios";

interface ContestantFormProps {
  electionId: string;
  positions: string[];
  onContestantAdded: () => void;
  onClose: () => void;
}

/** Adds contestants one after another. It clears after each one instead of closing. */
export const ContestantForm = ({
  electionId,
  positions,
  onContestantAdded,
  onClose,
}: ContestantFormProps) => {
  const [position, setPosition] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { triggerRequest } = useAxios<{ contestant: unknown }>();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const picture = data.get("picture");
    if (picture instanceof File && picture.size === 0) data.delete("picture");
    ["firstName", "surname", "manifesto"].forEach((field) =>
      data.set(field, String(data.get(field)).trim()),
    );
    if (!data.get("firstName") || !data.get("surname") || !position) {
      toast.error("Please fill in all required fields");
      return;
    }
    data.set("post", position);
    data.set("election_id", electionId);

    setIsSubmitting(true);
    const response = await triggerRequest({
      params: {
        method: "POST",
        url: `/api/v1/election/contestants?electionId=${encodeURIComponent(electionId)}`,
        data,
      },
      useDefaultJsonHeader: false,
    });
    setIsSubmitting(false);
    if (!response) {
      toast.error("Could not add contestant");
      return;
    }
    toast.success("Contestant added successfully!");
    form.reset();
    setPosition("");
    onContestantAdded();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-2xl bg-blue-50 p-5 lg:grid-cols-2"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="firstName">First name</Label>
        <Input id="firstName" name="firstName" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="surname">Surname</Label>
        <Input id="surname" name="surname" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="position">Position</Label>
        <Select value={position} onValueChange={setPosition}>
          <SelectTrigger id="position">
            <SelectValue placeholder="Select a position" />
          </SelectTrigger>
          <SelectContent>
            {positions.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="picture">Picture (optional)</Label>
        <Input id="picture" name="picture" type="file" accept="image/*" />
      </div>
      <div className="flex flex-col gap-2 lg:col-span-2">
        <Label htmlFor="manifesto">Manifesto (optional)</Label>
        <Textarea id="manifesto" name="manifesto" rows={4} />
      </div>
      <div className="flex flex-wrap gap-3 lg:col-span-2">
        <Button type="submit" disabled={isSubmitting}>
          <UserPlus aria-hidden="true" />
          {isSubmitting ? "Adding..." : "Add contestant"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          <X aria-hidden="true" />
          Close
        </Button>
      </div>
    </form>
  );
};
