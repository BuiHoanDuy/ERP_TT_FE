export interface CategoryTreeNode {
  Id: string;
  Code: string;
  Name: string;
  ParentId: string;
  Level: number;
  Status: string;
  Description?: string;
  Note?: string;
  CreatedOn?: string;
  ModifiedOn?: string;
  children?: CategoryTreeNode[];
}

import { CategoryData } from "@/types/category";

export const buildCategoryTree = (
  categories: CategoryData[]
): CategoryTreeNode[] => {
  const nodes: CategoryTreeNode[] = (categories || []).map((c) => ({
    Id: c.id,
    Code: c.categoryCode,
    Name: c.name,
    ParentId: (c.pid || "") as string,
    Level: c.level,
    Status: c.status,
    Description: c.description,
    Note: c.note,
    CreatedOn: c.createdOn,
    ModifiedOn: c.modifiedOn,
    children: [],
  }));

  const nodeMap = new Map<string, CategoryTreeNode>();
  nodes.forEach((n) => nodeMap.set(n.Id, n));

  const roots: CategoryTreeNode[] = [];
  nodes.forEach((n) => {
    if (!n.ParentId) {
      roots.push(n);
    } else {
      const parent = nodeMap.get(n.ParentId);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(n);
      } else {
        roots.push(n);
      }
    }
  });

  const sortNodes = (list: CategoryTreeNode[]) => {
    list.sort((a, b) => a.Level - b.Level || a.Name.localeCompare(b.Name));
    list.forEach(
      (n) => n.children && n.children.length && sortNodes(n.children)
    );
  };

  sortNodes(roots);
  return roots;
};
