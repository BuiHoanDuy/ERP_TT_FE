import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React from "react";

interface Option {
  id: string;
  name: string;
}

interface FunctionGroupSelectProps {
  level1Options: Option[];
  level2Options: Option[];
  selectedParent: string;
  onParentChange: (v: string) => void;
  selectedChild: string;
  onChildChange: (v: string) => void;
  onClearFilter: () => void;
}

export const FunctionGroupSelect: React.FC<FunctionGroupSelectProps> = ({
  level1Options,
  level2Options,
  selectedParent,
  onParentChange,
  selectedChild,
  onChildChange,
}) => {
  return (
    <div className="flex gap-2 items-end mb-4">
      <div className="flex-1">
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Nhóm chức năng cấp 1
        </label>
        <Select value={selectedParent} onValueChange={onParentChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn nhóm chức năng cấp 1" />
          </SelectTrigger>
          <SelectContent>
            {level1Options.map((opt) => (
              <SelectItem key={opt.id} value={opt.id}>
                {typeof opt.name === "string"
                  ? opt.name.length > 50
                    ? `${opt.name.slice(0, 50)}...`
                    : opt.name
                  : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1">
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Nhóm chức năng cấp 2
        </label>
        <Select
          value={selectedChild}
          onValueChange={onChildChange}
          disabled={!selectedParent}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn nhóm chức năng cấp 2" />
          </SelectTrigger>
          <SelectContent>
            {level2Options.map((opt) => (
              <SelectItem key={opt.id} value={opt.id}>
                {typeof opt.name === "string"
                  ? opt.name.length > 50
                    ? `${opt.name.slice(0, 50)}...`
                    : opt.name
                  : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
