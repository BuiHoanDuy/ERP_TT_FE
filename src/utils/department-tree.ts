import { DepartmentData } from "@/types/department";
import { DepartmentTreeNode } from "@/types/department-api";

export const buildDepartmentTree = (
  departments: DepartmentData[]
): DepartmentTreeNode[] => {
  // Chuyển đổi format để phù hợp với component hiện tại
  const nodes: DepartmentTreeNode[] = departments.map((dept) => ({
    Id: dept.id,
    Code: dept.code,
    Name: dept.name,
    ParentId: dept.parentId,
    Level: dept.level,
    Status: dept.status,
    children: [],
  }));

  // Tạo map để tìm nhanh
  const nodeMap = new Map<string, DepartmentTreeNode>();
  nodes.forEach((node) => nodeMap.set(node.Id, node));

  // Xây dựng cây phân cấp
  const rootNodes: DepartmentTreeNode[] = [];

  nodes.forEach((node) => {
    if (!node.ParentId || node.ParentId === "") {
      // Level 1 - gốc
      rootNodes.push(node);
    } else {
      // Level 2, 3 - con, cháu
      const parent = nodeMap.get(node.ParentId);
      if (parent) {
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(node);
      }
    }
  });

  // Sắp xếp theo level và tên
  const sortNodes = (nodes: DepartmentTreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.Level !== b.Level) {
        return a.Level - b.Level;
      }
      return a.Name.localeCompare(b.Name);
    });

    nodes.forEach((node) => {
      if (node.children && node.children.length > 0) {
        sortNodes(node.children);
      }
    });
  };

  sortNodes(rootNodes);
  return rootNodes;
};
