import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { getStatusStyle } from "@/utils/common";
import { STATUS_LABELS, ROLE_STATUS_OPTIONS } from "@/utils/constants";
import { PermissionCellAction } from "./components/permission-cell-action";
import { ColumnDef, Row } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  PERMISSION_TYPES,
  PERMISSION_LABELS,
} from "@/constants/role_permission";

export function getRoleFunctionColumns(
  onTogglePermission: (functionId: string, perm: string) => void
): ColumnDef<any>[] {
  return [
    {
      id: "index",
      header: "STT",
      cell: ({ row }: { row: Row<any> }) => row.index + 1,
      size: 50,
    },
    {
      accessorKey: "functionName",
      header: "CHỨC NĂNG",
      cell: ({ row }: { row: Row<any> }) => {
        const name = row.original.functionName;
        return name?.length > 50 ? `${name.slice(0, 50)}...` : name;
      },
      meta: {
        label: "CHỨC NĂNG",
        placeholder: "Tìm kiếm chức năng...",
        variant: "text",
      },
      enableColumnFilter: true,
    },
    {
      accessorKey: "status",
      header: "TRẠNG THÁI",
      cell: ({ row }: { row: Row<any> }) => {
        const status = row.original.status;
        return (
          <Badge
            variant="outline"
            className={`capitalize flex items-center gap-1 px-2 py-1 ${getStatusStyle(status)}`}
          >
            {STATUS_LABELS[status] || status}
          </Badge>
        );
      },
      meta: {
        label: "TRẠNG THÁI",
        variant: "multiSelect",
        options: ROLE_STATUS_OPTIONS,
      },
      enableColumnFilter: true,
      filterFn: (row, columnId, filterValue) => {
        if (Array.isArray(filterValue)) {
          return filterValue.includes(row.getValue(columnId));
        }
        return row.getValue(columnId) === filterValue;
      },
    },
    ...PERMISSION_TYPES.map((perm) => ({
      id: perm,
      accessorKey: perm,
      header: () => (
        <div className="w-full text-center">{PERMISSION_LABELS[perm]}</div>
      ),
      cell: ({ row }: { row: Row<any> }) => {
        const func = row.original;
        const perms = func.permissions || {
          Create: false,
          Read: false,
          Update: false,
          Delete: false,
        };
        const isEditing = func.isEditing;
        return (
          <div className="flex justify-center">
            <Checkbox
              checked={perms[perm]}
              disabled={!isEditing}
              onCheckedChange={() => onTogglePermission(func.functionId, perm)}
            />
          </div>
        );
      },
      enableHiding: true,
      meta: {
        label: PERMISSION_LABELS[perm],
      },
    })),
    {
      id: "actions",
      header: () => <div className="w-full text-center">THAO TÁC</div>,
      cell: ({ row }: { row: Row<any> }) => {
        const func = row.original;
        const isEditing = func.isEditing;
        return (
          <div className="flex justify-center items-center w-full h-full min-h-[40px] gap-2">
            {isEditing ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => func.onEditCancel?.(func.functionId)}
                  className="px-3 py-1 rounded-md text-xs"
                >
                  HỦY
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => func.onEditConfirm?.(func.functionId)}
                  disabled={func.isUpdating}
                  className="px-3 py-1 rounded-md text-xs font-semibold"
                >
                  LƯU
                </Button>
              </>
            ) : (
              <PermissionCellAction
                func={func}
                onEdit={func.onEdit}
                onDelete={func.onDelete}
                onToggleStatus={func.onToggleStatus}
              />
            )}
          </div>
        );
      },
    },
  ];
}
