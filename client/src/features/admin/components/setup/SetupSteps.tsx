import { useRef, useState, type ReactNode } from "react";

import ElectionStep from "./ElectionStep";
import OrganizationStep from "./OrganizationStep";
import styles from "./Setup.module.css";
import StepProgress, { type Step } from "./StepProgress";
import type { ElectionSetup } from "../../hooks/useElectionSetup";

interface StepNavigation {
  onBack: () => void;
  onContinue: () => void;
}

export interface SetupStep extends Step {
  title: string;
  render: (navigation: StepNavigation) => ReactNode;
}

interface SetupStepsProps {
  setup: ElectionSetup;
  /** The page's own steps, which come after choosing the organization and election. */
  pageSteps: SetupStep[];
}

/** Takes admins from an organization to one of its elections, then through the page's own steps. */
export default function SetupSteps({ setup, pageSteps }: SetupStepsProps) {
  const [current, setCurrent] = useState(1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { organization, election } = setup;

  const goTo = (next: number) => {
    setCurrent(next);
    titleRef.current?.focus();
  };

  const steps: SetupStep[] = [
    {
      title: "Choose an organization",
      label: "Organization",
      value: organization?.name ?? "Not chosen yet",
      isReachable: true,
      render: ({ onContinue }) => (
        <OrganizationStep setup={setup} onContinue={onContinue} />
      ),
    },
    {
      title: "Choose an election",
      label: "Election",
      value: election?.name ?? "Not chosen yet",
      isReachable: Boolean(organization),
      render: (navigation) => <ElectionStep setup={setup} {...navigation} />,
    },
    ...pageSteps,
  ];
  const { title, render } = steps[current - 1];

  return (
    <main className={styles.panel}>
      <StepProgress steps={steps} current={current} onSelect={goTo} />
      <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
        {title}
      </h1>
      {render({
        onBack: () => goTo(current - 1),
        onContinue: () => goTo(current + 1),
      })}
    </main>
  );
}
