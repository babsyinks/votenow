import Button from "components/ui/Button";
import {
  setAllElectionData,
  setVoterSession,
} from "features/election/electionSlice";
import { setUserInfo } from "features/user/userSlice";
import { useAxios } from "hooks/useAxios";
import { usePending } from "hooks/usePending";
import { Check } from "lucide-react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

/**
 * Ends the session of someone who signed in with a Voter ID and Key, so the next person can use the
 * same device. It leaves any account on the device signed in.
 */
export default function FinishVotingButton() {
  const dispatch = useDispatch();
  const { triggerRequest } = useAxios();
  const { isPending, track } = usePending();

  const finish = async () => {
    const signedOut = await track(
      triggerRequest({
        params: { method: "POST", url: "/api/v1/voter/signout" },
      }),
    );
    if (!signedOut) {
      toast.error("You are still signed in", {
        description: "Check your connection, then try again.",
      });
      return;
    }
    dispatch(setAllElectionData([]));
    dispatch(setUserInfo({ username: "", userId: "", role: "" }));
    dispatch(setVoterSession("finished"));
  };

  return (
    <Button
      onClick={finish}
      className="bg-slateblue text-white"
      disabled={isPending}
      aria-busy={isPending}
    >
      <Check aria-hidden="true" />
      Finish
    </Button>
  );
}
