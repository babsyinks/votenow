import { PositionList } from "features/election-manager-dashboard/components/Elections/PositionList";
import { createPositionEditor } from "features/election-manager-dashboard/helpers/positionEditor";
import { useState } from "react";

import AddPosition from "./AddPosition";
import PositionRow from "./PositionRow";
import styles from "./Positions.module.css";
import setupStyles from "./Setup.module.css";
import StepActions from "./StepActions";
import type { ElectionPositions } from "../../hooks/useElectionPositions";
import adminStyles from "../users/AdminUsers.module.css";

interface PositionsStepProps {
  electionPositions: ElectionPositions;
  onBack: () => void;
  onContinue: () => void;
}

/** Lists what people can stand for in the election, before its contestants are added. */
export default function PositionsStep({
  electionPositions,
  onBack,
  onContinue,
}: PositionsStepProps) {
  const [problem, setProblem] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const { positions, countContestants, isLocked, changePositions } =
    electionPositions;
  const editor = createPositionEditor({
    positions,
    onChange: (...changes) => {
      setProblem("");
      changePositions(...changes);
    },
    onProblem: setProblem,
  });

  return (
    <div className={setupStyles.stack}>
      <p className={`${adminStyles.hint} ${setupStyles.status}`}>
        What people can stand for, in the order voters see it. Voters only see
        positions that have a contestant.
      </p>
      {positions.length > 0 && (
        <PositionList
          positions={positions}
          className={styles.list}
          onMoveTo={(position, index) =>
            setAnnouncement(editor.moveTo(position, index))
          }
        >
          {positions.map((position, index) => (
            <PositionRow
              key={position}
              position={position}
              contestantCount={countContestants(position)}
              isLocked={isLocked(position)}
              onRename={(name) => editor.rename(position, name)}
              onDelete={() => editor.remove(position)}
              isFirst={index === 0}
              isLast={index === positions.length - 1}
              onMove={(step) => setAnnouncement(editor.move(position, step))}
            />
          ))}
        </PositionList>
      )}
      <p role="status" className={styles.announcement}>
        {announcement}
      </p>
      {problem && (
        <p role="alert" className={adminStyles.error}>
          {problem}
        </p>
      )}
      <AddPosition
        commonPositions={editor.commonPositions}
        onAdd={editor.add}
      />
      <StepActions
        onBack={onBack}
        onContinue={onContinue}
        canContinue={positions.length > 0}
      />
    </div>
  );
}
