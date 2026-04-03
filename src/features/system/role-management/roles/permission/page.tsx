"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import AddFunctionModal from "./modal/add-function-modal";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
} from "@tanstack/react-table";
import { FunctionGroupSelect } from "./components/funtion-group-select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import {
  useGetFunctionsByRoleAndLevelQuery,
  useUpdateRoleFunctionMutation,
  useRemoveRoleFunctionMutation,
} from "@/store/features/roleFunctions/roleFunctionApi";
import { skipToken } from "@reduxjs/toolkit/query";
import { getRoleFunctionColumns } from "./role-functions-columns";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { toast } from "sonner";
import { setRoleName } from "@/store/slices/roleSlice";
import { useGetRoleQuery } from "@/store/features/roles/roleApi";

const useRoleData = (roleId: string) => {
  const roleNames = useSelector((state: RootState) => state.roleName.roleNames);
  const roleName = roleId ? roleNames[roleId] || "" : "";
  const dispatch = useDispatch();

  const { data: roleData, isSuccess } = useGetRoleQuery(
    !roleName && roleId ? roleId : skipToken
  );

  useEffect(() => {
    if (isSuccess && roleData && roleId && !roleName) {
      dispatch(setRoleName({ id: roleId, name: roleData.name }));
    }
  }, [isSuccess, roleData, roleId, roleName, dispatch]);

  return { roleName };
};

const useFunctionLevels = (roleId: string) => {
  const [selectedLevel1, setSelectedLevel1] = useState("");
  const [selectedLevel2, setSelectedLevel2] = useState("");
  const [isChangingLevel, setIsChangingLevel] = useState(false);

  const {
    data: level1Data,
    isLoading: isLoadingLevel1,
    refetch: refetchLevel1,
  } = useGetFunctionsByRoleAndLevelQuery(
    roleId ? { roleId, level: "1" } : skipToken,
    {
      skip: !roleId,
    }
  );

  const {
    data: level2Data,
    isLoading: isLoadingLevel2,
    refetch: refetchLevel2,
  } = useGetFunctionsByRoleAndLevelQuery(
    roleId && selectedLevel1
      ? { roleId, functionId: selectedLevel1 }
      : skipToken,
    { skip: !roleId || !selectedLevel1 }
  );

  const {
    data: level3Data,
    isLoading: isLoadingLevel3,
    refetch: refetchLevel3,
  } = useGetFunctionsByRoleAndLevelQuery(
    roleId && selectedLevel2
      ? { roleId, functionId: selectedLevel2 }
      : skipToken,
    { skip: !roleId || !selectedLevel2 }
  );

  useEffect(() => {
    if (selectedLevel1 && typeof refetchLevel2 === "function") {
      refetchLevel2();
    }
  }, [selectedLevel1, refetchLevel2]);

  useEffect(() => {
    if (selectedLevel2 && typeof refetchLevel3 === "function") {
      refetchLevel3();
    }
  }, [selectedLevel2, refetchLevel3]);

  const level1Options = useMemo(() => {
    const rawData: any = level1Data;
    const arr = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.data)
        ? rawData.data
        : [];
    return arr.map((item: any) => ({
      id: item.functionId,
      name: item.functionName || "",
    }));
  }, [level1Data]);

  const level2Options = useMemo(() => {
    const rawData: any = level2Data;
    const arr = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.data)
        ? rawData.data
        : [];
    return arr.map((item: any) => ({
      id: item.functionId,
      name: item.functionName || "",
    }));
  }, [level2Data]);

  const handleLevel1Change = (id: string) => {
    setIsChangingLevel(true);
    setSelectedLevel1(id);
    setSelectedLevel2("");
  };

  const handleLevel2Change = (id: string) => {
    setIsChangingLevel(true);
    setSelectedLevel2(id);
  };

  const clearFilters = () => {
    setSelectedLevel1("");
    setSelectedLevel2("");
  };

  return {
    selectedLevel1,
    selectedLevel2,
    isChangingLevel,
    setIsChangingLevel,
    level1Options,
    level2Options,
    level3Data,
    isLoadingLevel1,
    isLoadingLevel2,
    isLoadingLevel3,
    refetchLevel1,
    refetchLevel2,
    refetchLevel3,
    handleLevel1Change,
    handleLevel2Change,
    clearFilters,
  };
};

const usePermissionsState = (
  level3Data: any,
  selectedLevel1: string,
  selectedLevel2: string,
  isLoadingLevel3: boolean,
  setIsChangingLevel: (value: boolean) => void
) => {
  const [editingFunctionId, setEditingFunctionId] = useState<string | null>(
    null
  );
  const [permissionsState, setPermissionsState] = useState<Record<string, any>>(
    {}
  );
  const [editBackup, setEditBackup] = useState<any>(null);

  useEffect(() => {
    let arr: any[] = [];
    const rawData: any = level3Data;
    if (Array.isArray(rawData)) {
      arr = rawData;
    } else if (rawData && typeof rawData === "object") {
      if (Array.isArray(rawData.data)) {
        arr = rawData.data;
      } else if (Array.isArray(rawData.data?.data)) {
        arr = rawData.data.data;
      }
    }
    const newState: Record<string, any> = {};
    arr.forEach((item: any) => {
      newState[item.functionId] = {
        Create: item.create ?? false,
        Read: item.read ?? false,
        Update: item.update ?? false,
        Delete: item.delete ?? false,
      };
    });
    setPermissionsState(newState);
    if (selectedLevel1 && selectedLevel2 && !isLoadingLevel3) {
      setIsChangingLevel(false);
    }
  }, [
    level3Data,
    selectedLevel1,
    selectedLevel2,
    isLoadingLevel3,
    setIsChangingLevel,
  ]);

  const onTogglePermission = useCallback((functionId: string, perm: string) => {
    setPermissionsState((prev) => ({
      ...prev,
      [functionId]: {
        ...prev[functionId],
        [perm]: !prev[functionId]?.[perm],
      },
    }));
  }, []);

  const onEdit = useCallback(
    (functionId: string) => {
      setEditBackup({
        functionId,
        perms: { ...permissionsState[functionId] },
      });
      setEditingFunctionId(functionId);
    },
    [permissionsState]
  );

  const onEditCancel = useCallback(
    (functionId: string) => {
      if (editBackup && editBackup.functionId === functionId) {
        setPermissionsState((prev) => ({
          ...prev,
          [functionId]: { ...editBackup.perms },
        }));
      }
      setEditingFunctionId(null);
      setEditBackup(null);
    },
    [editBackup]
  );

  const clearEditState = useCallback(() => {
    setEditingFunctionId(null);
    setEditBackup(null);
  }, []);

  return {
    editingFunctionId,
    permissionsState,
    onTogglePermission,
    onEdit,
    onEditCancel,
    clearEditState,
  };
};

const useConfirmDialog = () => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: "",
    description: "",
    onConfirm: () => {},
  });

  const showConfirm = useCallback(
    (title: string, description: string, onConfirm: () => void) => {
      setConfirmConfig({ title, description, onConfirm });
      setConfirmOpen(true);
    },
    []
  );

  const hideConfirm = useCallback(() => {
    setConfirmOpen(false);
  }, []);

  return {
    confirmOpen,
    confirmConfig,
    showConfirm,
    hideConfirm,
  };
};

export default function RolePermissionsPage() {
  const router = useRouter();
  const params = useParams();
  const roleId = params?.roleId as string;

  const { roleName } = useRoleData(roleId);
  const {
    selectedLevel1,
    selectedLevel2,
    isChangingLevel,
    setIsChangingLevel,
    level1Options,
    level2Options,
    level3Data,
    isLoadingLevel1,
    isLoadingLevel2,
    isLoadingLevel3,
    refetchLevel1,
    refetchLevel3,
    handleLevel1Change,
    handleLevel2Change,
    clearFilters,
  } = useFunctionLevels(roleId);

  const {
    editingFunctionId,
    permissionsState,
    onTogglePermission,
    onEdit,
    onEditCancel,
    clearEditState,
  } = usePermissionsState(
    level3Data,
    selectedLevel1,
    selectedLevel2,
    isLoadingLevel3,
    setIsChangingLevel
  );

  const { confirmOpen, confirmConfig, showConfirm, hideConfirm } =
    useConfirmDialog();

  const [openModal, setOpenModal] = useState(false);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [updateRoleFunction, { isLoading: isUpdating }] =
    useUpdateRoleFunctionMutation();
  const [removeRoleFunction, { isLoading: isDeleting }] =
    useRemoveRoleFunctionMutation();

  const onEditConfirm = useCallback(
    async (functionId: string) => {
      const perms = permissionsState[functionId];

      showConfirm(
        "Xác nhận cập nhật quyền",
        "Bạn có chắc chắn muốn lưu thay đổi quyền chức năng này?",
        async () => {
          try {
            await updateRoleFunction({
              roleId,
              functionId,
              create: perms.Create,
              read: perms.Read,
              update: perms.Update,
              delete: perms.Delete,
            }).unwrap();
            if (typeof refetchLevel3 === "function") {
              await refetchLevel3();
            }
            toast.success("Cập nhật quyền thành công!");
          } catch (err) {
            toast.error("Cập nhật quyền thất bại!");
          }
          clearEditState();
          hideConfirm();
        }
      );
    },
    [
      permissionsState,
      roleId,
      updateRoleFunction,
      refetchLevel3,
      showConfirm,
      hideConfirm,
      clearEditState,
    ]
  );

  const onDelete = useCallback(
    (roleFunctionId: string, functionName: string) => {
      showConfirm(
        "Xác nhận xóa chức năng",
        `Bạn có chắc chắn muốn xóa chức năng "${functionName}" khỏi vai trò?`,
        async () => {
          try {
            await removeRoleFunction({ roleFunctionId, roleId }).unwrap();
            if (typeof refetchLevel1 === "function") await refetchLevel1();
            clearFilters();
            toast.success("Xóa chức năng thành công!");
          } catch (err) {
            toast.error("Xóa chức năng thất bại!");
          }
          clearEditState();
          hideConfirm();
        }
      );
    },
    [
      roleId,
      refetchLevel1,
      removeRoleFunction,
      showConfirm,
      hideConfirm,
      clearEditState,
      clearFilters,
    ]
  );

  const onToggleStatus = useCallback(
    (functionId: string, currentStatus: string) => {
      const newStatus = currentStatus === "ACT" ? "INA" : "ACT";

      showConfirm(
        currentStatus === "ACT" ? "Xác nhận vô hiệu hóa" : "Xác nhận kích hoạt",
        currentStatus === "ACT"
          ? "Bạn có chắc chắn muốn vô hiệu hóa chức năng này?"
          : "Bạn có chắc chắn muốn kích hoạt lại chức năng này?",
        async () => {
          try {
            const perms = permissionsState[functionId];
            await updateRoleFunction({
              roleId,
              functionId,
              create: perms.Create,
              read: perms.Read,
              update: perms.Update,
              delete: perms.Delete,
              status: newStatus,
            }).unwrap();
            await refetchLevel3();
            toast.success("Cập nhật trạng thái thành công!");
          } catch (err) {
            toast.error("Cập nhật trạng thái thất bại!");
          }
          clearEditState();
          hideConfirm();
        }
      );
    },
    [
      permissionsState,
      roleId,
      updateRoleFunction,
      refetchLevel3,
      showConfirm,
      hideConfirm,
      clearEditState,
    ]
  );

  const dataForTable = useMemo(() => {
    if (
      !selectedLevel1 ||
      !selectedLevel2 ||
      isLoadingLevel3 ||
      isChangingLevel
    )
      return [];
    const rawData: any = level3Data;
    const arr = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.data)
        ? rawData.data
        : [];
    return arr.map((item: any) => ({
      ...item,
      functionId: item.functionId,
      functionName: item.functionName || "",
      roleFunctionId: item.id || item.roleFunctionId,
      status: item.status,
      permissions: permissionsState[item.functionId] || {
        Create: item.create ?? false,
        Read: item.read ?? false,
        Update: item.update ?? false,
        Delete: item.delete ?? false,
      },
      isEditing: editingFunctionId === item.functionId,
      isUpdating: false,
      onEdit: () => onEdit(item.functionId),
      onEditCancel: () => onEditCancel(item.functionId),
      onEditConfirm: () => onEditConfirm(item.functionId),
      onDelete: () =>
        onDelete(item.id || item.roleFunctionId, item.functionName),
      onTogglePermission: (functionId: string, perm: string) => {
        onTogglePermission(functionId, perm);
      },
      onToggleStatus: () => onToggleStatus(item.functionId, item.status),
    }));
  }, [
    level3Data,
    selectedLevel1,
    selectedLevel2,
    permissionsState,
    editingFunctionId,
    isLoadingLevel3,
    isChangingLevel,
    onEdit,
    onEditCancel,
    onEditConfirm,
    onDelete,
    onTogglePermission,
    onToggleStatus,
  ]);

  const columns = useMemo(
    () => getRoleFunctionColumns(onTogglePermission),
    [onTogglePermission]
  );

  const table = useReactTable({
    data: dataForTable,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: { pagination },
    onPaginationChange: setPagination,
    manualPagination: false,
    pageCount: Math.ceil(dataForTable.length / pagination.pageSize),
    autoResetPageIndex: false,
  });

  const handleBack = () => {
    router.back();
  };

  const handleAddFunctionSuccess = useCallback(async () => {
    try {
      if (typeof refetchLevel1 === "function") {
        await refetchLevel1();
      }
      clearFilters();
    } catch (err) {
      clearFilters();
    }
  }, [refetchLevel1, clearFilters]);

  const isLoading = isLoadingLevel3 || isLoadingLevel2 || isLoadingLevel1;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">
          Quản lý quyền của vai trò &quot;
          {roleName.length > 50
            ? `${roleName.slice(0, 50)}...`
            : roleName || ""}
          &quot;
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleBack}>
            Quay lại
          </Button>
          <Button variant="default" onClick={() => setOpenModal(true)}>
            Thêm chức năng
          </Button>
        </div>
      </div>

      <AddFunctionModal
        open={openModal}
        onOpenChange={setOpenModal}
        roleId={roleId as string}
        onSuccess={handleAddFunctionSuccess}
        roleName={roleName}
      />

      <div className="flex gap-4 items-center">
        <DataTableToolbar table={table} />
      </div>

      <FunctionGroupSelect
        level1Options={level1Options}
        level2Options={level2Options}
        selectedParent={selectedLevel1}
        onParentChange={handleLevel1Change}
        selectedChild={selectedLevel2}
        onChildChange={handleLevel2Change}
        onClearFilter={clearFilters}
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3" />
          <span className="text-muted-foreground">Đang tải dữ liệu...</span>
        </div>
      ) : (
        <DataTable table={table} totalRecords={dataForTable.length} />
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={confirmConfig.title}
        description={confirmConfig.description}
        onConfirm={confirmConfig.onConfirm}
        onCancel={hideConfirm}
        loading={isUpdating || isDeleting}
      />
    </div>
  );
}
