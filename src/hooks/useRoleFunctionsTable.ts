import { useState, useEffect, useCallback, useMemo } from "react";
import {
  useGetFunctionsByRoleQuery,
  useUpdateRoleFunctionMutation,
  useRemoveRoleFunctionMutation,
} from "@/store/features/roleFunctions/roleFunctionApi";
import { skipToken } from "@reduxjs/toolkit/query";
import { toast } from "sonner";
import {
  PermissionType,
  PermissionsState,
  FlattenedRoleFunction,
  FunctionNode,
  RoleFunction,
  AppFunction,
} from "@/types/role-function";
import { STATUS } from "@/utils/constants";
import {
  getNodeById,
  getLevel1Options,
  getLevel2Options,
} from "@/utils/roleFunctionUtils";

export function useRoleFunctionsTable(roleId: string, status?: string) {
  const [permissionsState, setPermissionsState] = useState<PermissionsState>(
    {}
  );
  const [statuses, setStatuses] = useState<{ [functionId: string]: string }>(
    {}
  );
  const [editingFunctionId, setEditingFunctionId] = useState<string | null>(
    null
  );
  const [editBackup, setEditBackup] = useState<any>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: "",
    description: "",
    onConfirm: () => {},
  });
  const [localMessage, setLocalMessage] = useState<{
    text: string;
    type: string;
  }>({ text: "", type: "" });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedParentId, setSelectedParentId] = useState("");
  const [selectedChildId, setSelectedChildId] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const {
    data: roleFunctions,
    isLoading,
    error,
    refetch,
  } = useGetFunctionsByRoleQuery(roleId ? { roleId, status } : skipToken, {
    skip: !roleId,
  });
  const [updateRoleFunction, { isLoading: isUpdating }] =
    useUpdateRoleFunctionMutation();
  const [removeRoleFunction] = useRemoveRoleFunctionMutation();

  const [treeState, setTreeState] = useState<FunctionNode[]>([]);
  useEffect(() => {
    if (roleFunctions?.data?.functionTree) {
      function mapNodeRecursive(node: any): FunctionNode {
        return {
          function: node.function
            ? {
                Id: node.function.Id ?? node.function.id,
                Name: node.function.Name ?? node.function.name,
                Code: node.function.Code ?? node.function.code,
                Description: node.function.Description ?? "",
                Module: node.function.Module ?? "",
                Category: node.function.Category ?? "",
                Level: node.function.Level ?? node.function.level,
                Status: node.function.Status ?? STATUS.ACTIVE,
                Pid: node.function.Pid ?? node.function.pid,
              }
            : undefined,
          role_function: node.role_function
            ? {
                id: node.role_function.id,
                functionId: node.role_function.functionId,
                functionName: node.role_function.functionName,
                functionCode: node.role_function.functionCode,
                Level: node.role_function.level,
                parentId: node.role_function.parentId || "",
                create: node.role_function.create,
                read: node.role_function.read,
                update: node.role_function.update,
                delete: node.role_function.delete,
                status: node.role_function.status || STATUS.ACTIVE,
                tableName: node.role_function.tableName || "",
              }
            : undefined,
          children: node.children
            ? node.children.map((child: any) => mapNodeRecursive(child))
            : [],
        };
      }
      setTreeState(
        roleFunctions.data.functionTree.map((node: any) =>
          mapNodeRecursive(node)
        )
      );
    }
  }, [roleFunctions]);

  const getAllLeafRoleFunctions = useCallback(
    (nodes: FunctionNode[]): FlattenedRoleFunction[] => {
      let result: FlattenedRoleFunction[] = [];
      nodes.forEach((node) => {
        if (node.role_function) {
          result.push({
            functionId: node.role_function.functionId || "",
            functionName: node.role_function.functionName || "",
            functionCode: node.role_function.functionCode || "",
            functionDescription: node.function?.Description || "",
            functionCategory: node.function?.Category || "",
            create: node.role_function.create,
            read: node.role_function.read,
            update: node.role_function.update,
            delete: node.role_function.delete,
            level: node.role_function.Level || 0,
            tableName: node.role_function.tableName || "",
            status: node.role_function.status || "",
            parentPath: "",
            parentId: node.role_function.parentId || "",
            level1ParentId: node.function?.Pid || "",
            level2ParentId: node.function?.Id || "",
            level1ParentName: getNodeById(treeState, node.function?.Pid || "")
              ?.function?.Name,
            level2ParentName: node.function?.Name,
            roleFunctionId: node.role_function.id || "",
            module: node.function?.Module || "",
          });
        }
        if (node.children && node.children.length > 0) {
          result = result.concat(getAllLeafRoleFunctions(node.children));
        }
      });
      return result;
    },
    [treeState]
  );

  const level1Options = useMemo(() => getLevel1Options(treeState), [treeState]);

  const level2Options = useMemo(() => {
    if (!selectedParentId || selectedParentId === "all") return [];
    return getLevel2Options(treeState, selectedParentId);
  }, [treeState, selectedParentId]);

  const getFilteredTree = useCallback(
    (tree: FunctionNode[], parentId: string | null) => {
      if (!parentId || parentId === "all") return tree;
      const result: FunctionNode[] = [];
      const walk = (nodes: FunctionNode[]) => {
        for (const node of nodes) {
          if (node.function?.Id === parentId) {
            result.push(node);
          } else if (node.children?.length) {
            walk(node.children);
          }
        }
      };
      walk(tree);
      return result;
    },
    []
  );

  const getFilteredTreeByChild = useCallback(
    (tree: FunctionNode[], childId: string | null) => {
      if (!childId || childId === "all") return tree;
      const result: FunctionNode[] = [];
      const walk = (nodes: FunctionNode[]) => {
        for (const node of nodes) {
          if (node.function?.Id === childId) {
            result.push(node);
          } else if (node.children?.length) {
            walk(node.children);
          }
        }
      };
      walk(tree);
      return result;
    },
    []
  );

  const visibleTree = useMemo(() => {
    let filtered = getFilteredTree(treeState, selectedParentId);
    filtered = getFilteredTreeByChild(filtered, selectedChildId);
    return filtered;
  }, [
    treeState,
    selectedParentId,
    selectedChildId,
    getFilteredTree,
    getFilteredTreeByChild,
  ]);

  const tableData = useMemo(() => {
    const result: FlattenedRoleFunction[] =
      getAllLeafRoleFunctions(visibleTree);
    return result.filter(
      (f) =>
        f.functionName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.functionCode?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [visibleTree, searchTerm, getAllLeafRoleFunctions]);

  useEffect(() => {
    const initialPerms: PermissionsState = {};
    const initialStatuses: { [functionId: string]: string } = {};
    const allRoleFunctions = getAllLeafRoleFunctions(treeState);
    allRoleFunctions.forEach((func) => {
      initialPerms[func.functionId] = {
        Create: func.create || false,
        Read: func.read || false,
        Update: func.update || false,
        Delete: func.delete || false,
      };
      initialStatuses[func.functionId] = func.status || STATUS.ACTIVE;
    });
    setPermissionsState(initialPerms);
    setStatuses(initialStatuses);
  }, [treeState, getAllLeafRoleFunctions]);

  const addNewRoleFunction = (
    newRoleFunction: RoleFunction,
    ancestors: AppFunction[] = []
  ) => {
    setTreeState((prevTree) => {
      const deepClone = (nodes: FunctionNode[]): FunctionNode[] =>
        nodes.map((node) => ({
          function: node.function ? { ...node.function } : undefined,
          role_function: node.role_function
            ? { ...node.role_function }
            : undefined,
          children: node.children ? deepClone(node.children) : [],
        }));
      const newTree = deepClone(prevTree);
      const parentNode = ancestors[0];

      if (newRoleFunction.Level === 2 && parentNode) {
        let level1TreeNode = newTree.find(
          (node) => node.function?.Id === parentNode.Id
        );
        if (!level1TreeNode) {
          level1TreeNode = {
            function: { ...parentNode },
            role_function: undefined,
            children: [],
          };
          newTree.push(level1TreeNode);
        }
        level1TreeNode.children = level1TreeNode.children || [];
        level1TreeNode.children.push({
          function: {
            Id: newRoleFunction.functionId,
            Name: newRoleFunction.functionName,
            Code: newRoleFunction.functionCode || "",
            Description: "",
            Module: newRoleFunction.tableName || "",
            Category: "",
            Level: 2,
            Status: newRoleFunction.status || STATUS.ACTIVE,
            Pid: parentNode.Id,
          },
          role_function: {
            id: newRoleFunction.id,
            functionId: newRoleFunction.functionId,
            functionName: newRoleFunction.functionName,
            functionCode: newRoleFunction.functionCode || "",
            Level: 2,
            parentId: parentNode.Id,
            create: newRoleFunction.create || false,
            read: newRoleFunction.read || false,
            update: newRoleFunction.update || false,
            delete: newRoleFunction.delete || false,
            status: newRoleFunction.status || STATUS.ACTIVE,
            tableName: newRoleFunction.tableName || "",
          },
          children: [],
        });
      } else if (newRoleFunction.Level === 3 && parentNode) {
        const findLevel2Node = (
          nodes: FunctionNode[],
          id: string
        ): FunctionNode | undefined => {
          for (const node of nodes) {
            if (node.function?.Id === id) return node;
            if (node.children && node.children.length > 0) {
              const found = findLevel2Node(node.children, id);
              if (found) return found;
            }
          }
          return undefined;
        };
        let level2TreeNode = findLevel2Node(newTree, parentNode.Id);
        if (!level2TreeNode) {
          level2TreeNode = {
            function: { ...parentNode },
            role_function: undefined,
            children: [],
          };
          newTree.push(level2TreeNode);
        }
        level2TreeNode.children = level2TreeNode.children || [];
        level2TreeNode.children.push({
          function: {
            Id: newRoleFunction.functionId,
            Name: newRoleFunction.functionName,
            Code: newRoleFunction.functionCode || "",
            Description: "",
            Module: newRoleFunction.tableName || "",
            Category: "",
            Level: 3,
            Status: newRoleFunction.status || STATUS.ACTIVE,
            Pid: parentNode.Id,
          },
          role_function: {
            id: newRoleFunction.id,
            functionId: newRoleFunction.functionId,
            functionName: newRoleFunction.functionName,
            functionCode: newRoleFunction.functionCode || "",
            Level: 3,
            parentId: parentNode.Id,
            create: newRoleFunction.create || false,
            read: newRoleFunction.read || false,
            update: newRoleFunction.update || false,
            delete: newRoleFunction.delete || false,
            status: newRoleFunction.status || STATUS.ACTIVE,
            tableName: newRoleFunction.tableName || "",
          },
          children: [],
        });
      } else {
        newTree.push({
          function: {
            Id: newRoleFunction.functionId,
            Name: newRoleFunction.functionName,
            Code: newRoleFunction.functionCode || "",
            Description: "",
            Module: newRoleFunction.tableName || "",
            Category: "",
            Level: newRoleFunction.Level,
            Status: newRoleFunction.status || STATUS.ACTIVE,
            Pid: newRoleFunction.parentId || "",
          },
          role_function: {
            id: newRoleFunction.id,
            functionId: newRoleFunction.functionId,
            functionName: newRoleFunction.functionName,
            functionCode: newRoleFunction.functionCode || "",
            Level: newRoleFunction.Level,
            parentId: newRoleFunction.parentId || "",
            create: newRoleFunction.create || false,
            read: newRoleFunction.read || false,
            update: newRoleFunction.update || false,
            delete: newRoleFunction.delete || false,
            status: newRoleFunction.status || STATUS.ACTIVE,
            tableName: newRoleFunction.tableName || "",
          },
          children: [],
        });
      }
      return newTree;
    });

    setPermissionsState((prev) => ({
      ...prev,
      [newRoleFunction.functionId]: {
        Create: newRoleFunction.create || false,
        Read: newRoleFunction.read || false,
        Update: newRoleFunction.update || false,
        Delete: newRoleFunction.delete || false,
      },
    }));

    setStatuses((prev) => ({
      ...prev,
      [newRoleFunction.functionId]: newRoleFunction.status || STATUS.ACTIVE,
    }));
  };

  const handleTogglePermission = (funcId: string, perm: PermissionType) => {
    setPermissionsState((prev) => ({
      ...prev,
      [funcId]: {
        ...prev[funcId],
        [perm]: !prev[funcId][perm],
      },
    }));
  };

  const handleEdit = (functionId: string) => {
    setEditBackup({
      perms: { ...permissionsState[functionId] },
      status: statuses[functionId],
    });
    setEditingFunctionId(functionId);
  };

  const handleEditConfirm = async (functionId: string) => {
    setConfirmConfig({
      title: "Xác nhận cập nhật quyền chức năng",
      description: "Bạn có chắc chắn muốn lưu thay đổi quyền chức năng này?",
      onConfirm: async () => {
        try {
          const perms = permissionsState[functionId];
          const status = statuses[functionId];
          const func = tableData.find((f) => f.functionId === functionId);
          if (!func) return;
          await updateRoleFunction({
            roleId,
            functionId: func.functionId,
            tableName: func.tableName,
            create: perms.Create,
            read: perms.Read,
            update: perms.Update,
            delete: perms.Delete,
            status,
          }).unwrap();
          setEditingFunctionId(null);
          setEditBackup(null);
          toast.success("Cập nhật thành công!");
        } catch (err) {
          toast.error("Lỗi khi cập nhật quyền chức năng");
        }
        setConfirmOpen(false);
      },
    });
    setConfirmOpen(true);
  };

  const handleEditCancel = () => {
    if (editBackup && editingFunctionId) {
      setPermissionsState((prev) => ({
        ...prev,
        [editingFunctionId]: { ...editBackup.perms },
      }));
      setStatuses((prev) => ({
        ...prev,
        [editingFunctionId]: editBackup.status,
      }));
    }
    setEditingFunctionId(null);
    setEditBackup(null);
  };

  const handleDelete = (roleFunctionId: string) => {
    setConfirmConfig({
      title: "Xác nhận xóa chức năng",
      description: "Bạn có chắc chắn muốn xóa chức năng này khỏi vai trò?",
      onConfirm: async () => {
        try {
          await removeRoleFunction({ roleFunctionId, roleId }).unwrap();
          toast.success("Xóa chức năng thành công!");
          setTreeState((prevTree) =>
            removeNodeByRoleFunctionId(prevTree, roleFunctionId)
          );
        } catch (err) {
          toast.error("Lỗi khi xóa chức năng");
        }
        setConfirmOpen(false);
      },
    });
    setConfirmOpen(true);
  };

  function removeNodeByRoleFunctionId(
    nodes: FunctionNode[],
    roleFunctionId: string
  ): FunctionNode[] {
    return nodes
      .map((node) => {
        if (node.role_function?.id === roleFunctionId) {
          return null;
        }
        const children = node.children
          ? removeNodeByRoleFunctionId(node.children, roleFunctionId)
          : [];
        return { ...node, children };
      })
      .filter(Boolean) as FunctionNode[];
  }

  const handleToggleStatus = async (
    functionId: string,
    currentStatus: string
  ) => {
    const newStatus =
      currentStatus === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE;
    try {
      const func = tableData.find((f) => f.functionId === functionId);
      if (!func) throw new Error("Không tìm thấy chức năng");
      await updateRoleFunction({
        roleId,
        functionId: func.functionId,
        tableName: func.tableName,
        create: func.create,
        read: func.read,
        update: func.update,
        delete: func.delete,
        status: newStatus,
      }).unwrap();
      setStatuses((prev) => ({
        ...prev,
        [functionId]: newStatus,
      }));
      await refetch();
      toast.success(
        `Đã ${newStatus === STATUS.INACTIVE ? "khóa" : "mở khóa"} "${func.tableName}" thành công`
      );
    } catch (err) {
      toast.error("Không thể cập nhật trạng thái.");
    }
  };

  return {
    functions: tableData,
    isLoading,
    error,
    permissionsState,
    statuses,
    editingFunctionId,
    handleEdit,
    handleEditConfirm,
    handleEditCancel,
    handleDelete,
    handleTogglePermission,
    confirmOpen,
    setConfirmOpen,
    confirmConfig,
    localMessage,
    setLocalMessage,
    isUpdating,
    searchTerm,
    setSearchTerm,
    level1Options,
    level2Options,
    selectedParentId,
    setSelectedParentId,
    selectedChildId,
    setSelectedChildId,
    selectedStatus,
    setSelectedStatus,
    addNewRoleFunction,
    handleToggleStatus,
  };
}
