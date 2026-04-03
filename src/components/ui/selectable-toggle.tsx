import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

type SelectableToggleProps = {
  id: string;
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
};

export function SelectableToggle({
  id,
  label,
  checked,
  onChange,
  className = "",
}: SelectableToggleProps) {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      {label && <Label htmlFor={id}>{label}</Label>}
    </div>
  );
}
