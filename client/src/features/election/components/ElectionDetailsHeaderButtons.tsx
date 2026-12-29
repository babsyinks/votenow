import Block from "components/ui/Block";
import { BlockProps } from "components/ui/Block";
import SignOutButton from "features/auth/components/SignOutButton";
import { usesVoterKeys } from "features/election/electionSlice";
import useOrientation from "hooks/useOrientation";
import { ShieldCheck } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import ElectionDetailsHeaderButton from "./ElectionDetailsHeaderButton";
import FinishVotingButton from "./voterKey/FinishVotingButton";

interface ElectionDetailsHeaderButtonsProps {
  role: string;
}

const ElectionDetailsHeaderButtons: React.FC<
  ElectionDetailsHeaderButtonsProps
> = ({ role }) => {
  const navigate = useNavigate();
  const isPortrait = useOrientation();
  const isKeyVoter = useSelector(usesVoterKeys);

  const styleToApply: { type: BlockProps["type"]; class: string } = isPortrait
    ? { type: "flex-vert-sb", class: "mb-5p" }
    : { type: "flex-horz-sb", class: "mr-5p" };

  return (
    <Block type={styleToApply.type}>
      {role === "admin" && (
        <ElectionDetailsHeaderButton
          btnLabel="Admin In"
          icon={ShieldCheck}
          onClick={() => navigate("/admin")}
          className={styleToApply.class}
        />
      )}
      {isKeyVoter ? (
        <FinishVotingButton />
      ) : (
        <SignOutButton variant="election" />
      )}
    </Block>
  );
};

export default ElectionDetailsHeaderButtons;
