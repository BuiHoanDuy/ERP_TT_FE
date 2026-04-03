import {
  FunctionNode,
  AvailableFunction,
  ApiFunctionRaw,
  AppFunction,
} from "@/types/role-function";

export interface AvailableFunctionUI extends AvailableFunction {
  level: number;
  module: string;
  parentPath: string;
  parentId?: string;
  level1ParentId?: string | null;
  level2ParentId?: string | null;
  level1ParentName?: string;
  level2ParentName?: string;
}

export function flattenAvailableFunctionNodes(
  nodes: FunctionNode[]
): AvailableFunctionUI[] {
  const result: AvailableFunctionUI[] = [];
  const traverseNodes = (nodeList: FunctionNode[], parentPath: string = "") => {
    nodeList.forEach((node) => {
      let currentPath = parentPath;
      if (node.function) {
        currentPath = parentPath
          ? `${parentPath} > ${node.function.Name}`
          : node.function.Name;
      }
      if (node.function && (!node.children || node.children.length === 0)) {
        const parentInfo = extractParentInfoForAvailable(node.function, nodes);
        result.push({
          functionId: node.function.Id,
          functionName: node.function.Name,
          functionCode: node.function.Code,
          functionDescription: node.function.Description || "",
          functionCategory: node.function.Category || "",
          level: node.function.Level,
          module: node.function.Module,
          parentPath: currentPath,
          parentId: node.function.Pid,
          level1ParentId: parentInfo.level1ParentId,
          level2ParentId: parentInfo.level2ParentId,
          level1ParentName: parentInfo.level1ParentName,
          level2ParentName: parentInfo.level2ParentName,
        });
      }
      if (node.children && node.children.length > 0) {
        traverseNodes(node.children, currentPath);
      }
    });
  };
  traverseNodes(nodes);
  return result;
}

export interface ParentFunction {
  id: string;
  name: string;
  code: string;
  description: string;
  module: string;
  category: string;
  level: number;
}

export function extractParentFunctions(
  nodes: FunctionNode[]
): ParentFunction[] {
  const parentFunctions: ParentFunction[] = [];
  nodes.forEach((node) => {
    if (node.function && node.function.Level === 1) {
      parentFunctions.push({
        id: node.function.Id,
        name: node.function.Name,
        code: node.function.Code,
        description: node.function.Description,
        module: node.function.Module,
        category: node.function.Category,
        level: node.function.Level,
      });
    }
  });
  return parentFunctions;
}

export interface ChildFunction {
  id: string;
  name: string;
  code: string;
  description: string;
  module: string;
  category: string;
  level: number;
  parentId: string;
}

export function extractChildFunctions(
  nodes: FunctionNode[],
  parentId: string
): ChildFunction[] {
  const childFunctions: ChildFunction[] = [];
  const traverseNodes = (nodeList: FunctionNode[]) => {
    nodeList.forEach((node) => {
      if (
        node.function &&
        node.function.Level === 2 &&
        node.function.Pid === parentId
      ) {
        childFunctions.push({
          id: node.function.Id,
          name: node.function.Name,
          code: node.function.Code,
          description: node.function.Description,
          module: node.function.Module,
          category: node.function.Category,
          level: node.function.Level,
          parentId: node.function.Pid || "",
        });
      }
      if (node.children && node.children.length > 0) {
        traverseNodes(node.children);
      }
    });
  };
  traverseNodes(nodes);
  return childFunctions;
}

export function extractParentInfoForAvailable(
  functionData: any,
  allNodes: FunctionNode[]
): any {
  const result: {
    level1ParentId: string | null;
    level2ParentId: string | null;
    level1ParentName: string;
    level2ParentName: string;
  } = {
    level1ParentId: null,
    level2ParentId: null,
    level1ParentName: "",
    level2ParentName: "",
  };
  const findParentById = (parentId: string, level: number) => {
    const traverseNodes = (nodes: FunctionNode[]) => {
      for (const node of nodes) {
        if (node.function && node.function.Id === parentId) {
          if (level === 1) {
            result.level1ParentId = parentId;
            result.level1ParentName = node.function.Name;
          } else if (level === 2) {
            result.level2ParentId = parentId;
            result.level2ParentName = node.function.Name;
          }
          return;
        }
        if (node.children && node.children.length > 0) {
          traverseNodes(node.children);
        }
      }
    };
    traverseNodes(allNodes);
  };
  if (functionData.Pid) {
    findParentById(functionData.Pid, functionData.Level === 3 ? 2 : 1);
  }
  return result;
}

export function getErrorMessage(error: any): string {
  if (typeof error === "string") return error;
  if (error?.message) return error.message;
  if (error?.data?.message) return error.data.message;
  if (error?.error) return error.error;
  return "Unknown error";
}

export function mapFunctionApiToFE(apiFunc: ApiFunctionRaw): AppFunction {
  return {
    Id: apiFunc.id,
    Name: apiFunc.name,
    Code: apiFunc.code,
    Description: apiFunc.description,
    Module: apiFunc.module,
    Category: apiFunc.category,
    Level: apiFunc.level,
    Status: apiFunc.status,
    CreatedOn: apiFunc.createdOn,
    CreatedBy: apiFunc.createdBy,
    ModifiedOn: apiFunc.modifiedOn,
    ModifiedBy: apiFunc.modifiedBy,
    Pid: apiFunc.pid,
  };
}

// --- Tree utility functions for DRY ---

export function getNodeById(
  nodes: FunctionNode[],
  id: string
): FunctionNode | null {
  for (const node of nodes) {
    if (node.function?.Id === id) return node;
    if (node.children) {
      const found = getNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function getAllLeafNodes(nodes: FunctionNode[]): AvailableFunctionUI[] {
  let result: AvailableFunctionUI[] = [];
  nodes.forEach((node) => {
    if (!node.function || !node.function.Id) return;
    if (!node.children || node.children.length === 0) {
      result.push({
        functionId: node.function.Id,
        functionName: node.function.Name,
        functionCode: node.function.Code,
        functionDescription: node.function.Description || "",
        functionCategory: node.function.Category || "",
        level: node.function.Level,
        module: node.function.Module,
        parentPath: "",
        parentId: node.function.Pid,
        level1ParentId: null,
        level2ParentId: null,
        level1ParentName: "",
        level2ParentName: "",
      });
    } else {
      result = result.concat(getAllLeafNodes(node.children));
    }
  });
  return result;
}

export function getChildrenByParentId(
  nodes: FunctionNode[],
  parentId: string
): FunctionNode[] {
  for (const node of nodes) {
    if (!node.function) continue;
    if (node.function.Id === parentId) return node.children || [];
    if (node.children) {
      const found = getChildrenByParentId(node.children, parentId);
      if (found.length > 0) return found;
    }
  }
  return [];
}

export function getLeafNodesByParentId(
  nodes: FunctionNode[],
  parentId: string
): AvailableFunctionUI[] {
  for (const node of nodes) {
    if (!node.function) continue;
    const f = node.function;
    if (f.Id === parentId) return getAllLeafNodes([node]);
    if (node.children) {
      const found = getLeafNodesByParentId(node.children, parentId);
      if (found.length > 0) return found;
    }
  }
  return [];
}

export function getLevel1Options(tree: FunctionNode[]) {
  return tree
    .filter((node) => node.function)
    .map((node) => ({
      id: node.function!.Id,
      name: node.function!.Name,
      ...node.function!,
    }));
}

export function getLevel2Options(
  tree: FunctionNode[],
  selectedParentId: string
) {
  if (!selectedParentId || selectedParentId === "all") return [];
  const children = getChildrenByParentId(tree, selectedParentId);
  return children
    .filter((child) => child.function)
    .map((child) => ({
      id: child.function!.Id,
      name: child.function!.Name,
      ...child.function!,
    }));
}
