import type { LucideIcon } from "lucide-react";
import Button from "components/ui/Button";

export interface ElectionDetailsHeaderButtonProps {
  onClick: () => void;
  btnLabel: string;
  icon: LucideIcon;
  className?: string;
}

const ElectionDetailsHeaderButton: React.FC<ElectionDetailsHeaderButtonProps> = ({
  onClick,
  btnLabel,
  icon: Icon,
  className = "",
}) => {
  return (
    <Button
      onClick={onClick}
      className={`bg-slateblue text-white ${className}`}
    >
      <Icon aria-hidden="true" />
      {btnLabel}
    </Button>
  );
};

export default ElectionDetailsHeaderButton;
