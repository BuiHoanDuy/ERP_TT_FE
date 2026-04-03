import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import React from "react";

export interface StatusOption {
  value: string | number;
  label: string;
}

interface StatusFilterProps {
  value: string | number | undefined;
  onChange: (value: string | number) => void;
  options: StatusOption[];
}

const StatusFilter: React.FC<StatusFilterProps> = ({
  value,
  onChange,
  options,
}) => {
  return (
    <Select value={value?.toString()} onValueChange={onChange as any}>
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Trạng thái" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value.toString()}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default StatusFilter;
