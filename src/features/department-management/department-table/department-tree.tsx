"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  IconSearch,
  IconPlus,
  IconChevronDown,
  IconChevronRight,
  IconFileDescription,
  IconLoader2,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { DepartmentTreeNode } from "@/types/department-api";
import { CellAction } from "./cell-action";

interface DepartmentTreeProps {
  departments: DepartmentTreeNode[];
  onAdd?: (parent?: DepartmentTreeNode) => void;
  onEdit?: (department: DepartmentTreeNode) => void;
  onDelete?: (department: DepartmentTreeNode) => void;
  isLoading?: boolean;
}

export const DepartmentTree: React.FC<DepartmentTreeProps> = ({
  departments,
  onAdd,
  onEdit,
  onDelete,
  isLoading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedDepts, setExpandedDepts] = useState<Record<string, boolean>>(
    {}
  );
  const [selectedDepartment, setSelectedDepartment] = useState<
    DepartmentTreeNode | undefined
  >();

  const toggleExpand = (deptId: string) => {
    setExpandedDepts((prev) => ({
      ...prev,
      [deptId]: !prev[deptId],
    }));
  };

  const findParentIds = (
    list: DepartmentTreeNode[],
    targetId: string,
    parentIds: string[] = []
  ): string[] => {
    for (const dept of list) {
      if (dept.Id === targetId) {
        return parentIds;
      }
      if (dept.children && dept.children.length > 0) {
        const found = findParentIds(dept.children, targetId, [
          ...parentIds,
          dept.Id,
        ]);
        if (
          found.length > 0 ||
          dept.children.some((child) => child.Id === targetId)
        ) {
          return found.length > 0 ? found : [...parentIds, dept.Id];
        }
      }
    }
    return [];
  };

  const findMatchingNodes = (
    list: DepartmentTreeNode[],
    term: string
  ): string[] => {
    const matchingIds: string[] = [];

    const dfs = (dept: DepartmentTreeNode) => {
      const name = (dept.Name ?? "").toLowerCase();
      const code = (dept.Code ?? "").toLowerCase();
      const isSelfMatch = name.includes(term) || code.includes(term);

      if (isSelfMatch) {
        matchingIds.push(dept.Id);
      }

      if (dept.children) {
        dept.children.forEach(dfs);
      }
    };

    list.forEach(dfs);
    return matchingIds;
  };

  // Auto expand all parent nodes when searching
  useEffect(() => {
    const term = searchTerm.trim().toLowerCase();
    if (term) {
      const matchingNodeIds = findMatchingNodes(departments, term);
      const allParentIds = new Set<string>();

      // Find all parent nodes that need to be expanded
      matchingNodeIds.forEach((nodeId) => {
        const parentIds = findParentIds(departments, nodeId);
        parentIds.forEach((id) => allParentIds.add(id));
      });

      // Update state to expand all parent nodes
      const newExpandedState: Record<string, boolean> = {};
      allParentIds.forEach((id) => {
        newExpandedState[id] = true;
      });

      setExpandedDepts(newExpandedState);
    }
  }, [searchTerm, departments]);

  const searchDepartments = (
    list: DepartmentTreeNode[],
    rawTerm: string
  ): DepartmentTreeNode[] => {
    const term = rawTerm.trim().toLowerCase();
    if (!term) return list;

    const dfs = (dept: DepartmentTreeNode): DepartmentTreeNode | null => {
      const children = dept.children ?? [];
      const filteredChildren = children
        .map(dfs)
        .filter((x): x is DepartmentTreeNode => x !== null);

      const name = (dept.Name ?? "").toLowerCase();
      const code = (dept.Code ?? "").toLowerCase();
      const isSelfMatch = name.includes(term) || code.includes(term);

      if (isSelfMatch) {
        return { ...dept, children };
      }

      if (filteredChildren.length) {
        return { ...dept, children: filteredChildren };
      }

      return null;
    };

    return list.map(dfs).filter((x): x is DepartmentTreeNode => x !== null);
  };

  const filteredDepartments = searchDepartments(departments, searchTerm);

  const handleRowClick = (dept: DepartmentTreeNode) => {
    setSelectedDepartment(dept);
    if (dept.children && dept.children.length > 0) {
      toggleExpand(dept.Id);
    }
  };

  const handleAddRoot = () => {
    if (onAdd) {
      onAdd(undefined);
    }
  };

  const renderDepartment = (dept: DepartmentTreeNode, level = 0) => {
    const hasChildren = dept.children && dept.children.length > 0;
    const isExpanded = expandedDepts[dept.Id];
    const isInactive = dept.Status === "INA";

    return (
      <div key={dept.Id} className="department-item">
        <div
          className={`
            flex items-center p-3 
            hover:bg-muted/50 
            ${level > 0 ? "pl-" + level * 6 : ""} 
            cursor-pointer
            ${isInactive ? "bg-gray-100 text-black" : "bg-white text-black"}
          `}
          style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
          onClick={(e) => {
            if (
              e.target === e.currentTarget ||
              e.target instanceof HTMLSpanElement ||
              e.target instanceof HTMLDivElement
            ) {
              handleRowClick(dept);
            }
          }}
        >
          {hasChildren && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(dept.Id);
              }}
              className={`mr-2 w-6 h-6 flex items-center justify-center hover:bg-muted rounded-sm ${
                isInactive ? "text-gray-400" : "text-muted-foreground"
              }`}
            >
              {isExpanded ? (
                <IconChevronDown className="h-4 w-4" />
              ) : (
                <IconChevronRight className="h-4 w-4" />
              )}
            </button>
          )}
          {!hasChildren && (
            <div className="mr-2 w-6 h-6 flex items-center justify-center">
              {/* No arrow for department without children */}
            </div>
          )}

          <div className="flex-1 flex flex-col">
            <span
              className={`font-medium text-base ${
                isInactive ? "text-gray-500" : "text-gray-600"
              }`}
            >
              {dept.Name}
            </span>
            <div
              className={`mt-0.5 text-[10px] uppercase tracking-wide font-bold ${
                isInactive ? "text-gray-400" : "text-black"
              }`}
            >
              Mã: {dept.Code}
            </div>
          </div>

          <div
            className="flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <CellAction
              data={dept}
              onAdd={onAdd}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="department-children">
            {dept.children!.map((child) => renderDepartment(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="department-tree w-full flex flex-col">
      <div className="p-4 border-b flex items-center justify-between gap-4">
        <div className="relative flex-1">
          <IconSearch className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm phòng ban..."
            className="pl-8 w-[224px] h-[32px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={isLoading}
          />
        </div>
        <Button
          onClick={handleAddRoot}
          size="sm"
          disabled={isLoading}
          title={
            selectedDepartment?.Status === "INA"
              ? "Không thể thêm phòng ban con vào phòng ban không hoạt động"
              : "Thêm phòng ban mới"
          }
        >
          <IconPlus className="mr-2 h-4 w-4" /> Thêm phòng ban
        </Button>
      </div>
      <div className="department-list overflow-y-auto max-h-[calc(100vh-200px)] p-0">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <IconLoader2
              className="h-14 w-14 text-foreground mb-3 animate-spin"
              stroke={1.5}
            />
            <h3 className="text-xl font-semibold text-foreground">
              Đang tải dữ liệu...
            </h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-[520px]">
              Vui lòng chờ trong giây lát
            </p>
          </div>
        ) : filteredDepartments.length > 0 ? (
          filteredDepartments.map((dept) => renderDepartment(dept))
        ) : (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <IconFileDescription
              className="h-14 w-14 text-foreground mb-3"
              stroke={1.5}
            />
            <h3 className="text-xl font-semibold text-foreground">
              Không tìm thấy dữ liệu nào từ hệ thống
            </h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-[520px]">
              Hiện tại chưa có thông tin nào để hiển thị. Dữ liệu có thể đang
              được cập nhật hoặc chưa được tải lên hệ thống.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
