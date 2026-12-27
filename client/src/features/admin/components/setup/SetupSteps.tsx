import { useRef, useState, type ReactNode } from "react";
import type { ElectionSetup } from "../../hooks/useElectionSetup";
import ElectionStep from "./ElectionStep";
import OrganizationStep from "./OrganizationStep";
import StepProgress from "./StepProgress";
import styles from "./Setup.module.css";

interface SetupStepsProps {
  setup: ElectionSetup;
  /** The step that comes after choosing the organization and election. */
  lastStep: { title: string; label: string; value: string };
  /** What the last step shows. */
  children: ReactNode;
}

/** Takes admins from an organization to one of its elections, then to the page's own last step. */
export default function SetupSteps({
  setup,
  lastStep,
  children,
}: SetupStepsProps) {
  const [step, setStep] = useState(1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { organization, election } = setup;

  const goTo = (next: number) => {
    setStep(next);
    titleRef.current?.focus();
  };

  const steps = [
    {
      title: "Choose an organization",
      label: "Organization",
      value: organization?.name ?? "Not chosen yet",
      isReachable: true,
    },
    {
      title: "Choose an election",
      label: "Election",
      value: election?.name ?? "Not chosen yet",
      isReachable: Boolean(organization),
    },
    { ...lastStep, isReachable: Boolean(election) },
  ];

  return (
    <main className={styles.panel}>
      <StepProgress steps={steps} current={step} onSelect={goTo} />
      <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
        {steps[step - 1].title}
      </h1>
      {step === 1 && (
        <OrganizationStep setup={setup} onContinue={() => goTo(2)} />
      )}
      {step === 2 && (
        <ElectionStep
          setup={setup}
          onBack={() => goTo(1)}
          onContinue={() => goTo(3)}
        />
      )}
      {step === 3 && children}
    </main>
  );
}
