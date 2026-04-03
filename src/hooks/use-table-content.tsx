import React, { useMemo } from "react";
import { toast } from "sonner";
import { TableRow, TableCell } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { SelectableToggle } from "@/components/ui/selectable-toggle";
import { getErrorTableMessage } from "@/utils/errorMessages";

export const useTableContent = (
  tableData: any[],
  selectedPermissions: Record<string, any>,
  selectedFunctionIds: string[],
  isLoadingTable: boolean,
  errorTable: any,
  searchTerm: string,
  handleTogglePermission: (functionId: string, permission: string) => void,
  handleSelectFunction: (functionId: string) => void
): JSX.Element[] => {
  return useMemo(() => {
    if (isLoadingTable) {
      return [
        <TableRow key="loading">
          <TableCell
            colSpan={6}
            className="text-center py-4 text-muted-foreground"
          >
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mx-auto mb-2" />
            Đang tải danh sách chức năng...
          </TableCell>
        </TableRow>,
      ];
    }

    if (errorTable) {
      toast.error(
        `Lỗi khi tải danh sách chức năng: ${getErrorTableMessage(errorTable)}`
      );
      return [
        <TableRow key="error">
          <TableCell
            colSpan={6}
            className="text-center py-4 text-destructive"
          ></TableCell>
        </TableRow>,
      ];
    }

    if (!tableData || tableData.length === 0) {
      return [
        <TableRow key="nodata">
          <TableCell
            colSpan={6}
            className="text-center py-4 text-muted-foreground"
          >
            Không tìm thấy chức năng phù hợp.
          </TableCell>
        </TableRow>,
      ];
    }

    const filteredData = tableData.filter((func: any) =>
      (func.name || func.Name).toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredData.length === 0) {
      return [
        <TableRow key="notfound">
          <TableCell
            colSpan={6}
            className="text-center py-4 text-muted-foreground"
          >
            Không tìm thấy chức năng nào khớp với tìm kiếm.
          </TableCell>
        </TableRow>,
      ];
    }

    return filteredData.map((func: any) => {
      const perms = selectedPermissions[func.id || func.Id] || {
        create: false,
        read: false,
        update: false,
        delete: false,
      };
      const isSelected = selectedFunctionIds.includes(func.id || func.Id);
      return (
        <TableRow
          key={func.id || func.Id}
          className={
            isSelected
              ? "bg-muted font-semibold"
              : "hover:bg-accent transition-colors"
          }
        >
          <TableCell className="py-2 px-2">
            <div className="flex flex-col">
              {(func.name || func.Name).length > 50
                ? `${(func.name || func.Name).slice(0, 50)}...`
                : func.name || func.Name}
              <span className="text-xs text-muted-foreground">
                Cấp: {func.level || func.Level || "N/A"}
              </span>
            </div>
          </TableCell>
          {["create", "read", "update", "delete"].map((perm) => (
            <TableCell key={perm} className="py-2 px-1 text-center">
              <Checkbox
                checked={perms[perm] || false}
                onCheckedChange={() =>
                  handleTogglePermission(func.id || func.Id, perm)
                }
                disabled={!isSelected}
              />
            </TableCell>
          ))}
          <TableCell className="py-2 px-1 flex justify-center mt-2">
            <SelectableToggle
              id={`toggle-${func.id || func.Id}`}
              checked={isSelected}
              onChange={() => handleSelectFunction(func.id || func.Id)}
            />
          </TableCell>
        </TableRow>
      );
    });
  }, [
    tableData,
    selectedPermissions,
    selectedFunctionIds,
    isLoadingTable,
    errorTable,
    searchTerm,
    handleTogglePermission,
    handleSelectFunction,
  ]);
};
