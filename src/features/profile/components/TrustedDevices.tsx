import React, { useMemo, useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { DataTable } from "@/components/ui/table/data-table";
import { DataTableToolbar } from "@/components/ui/table/data-table-toolbar";
import { DataTableSkeleton } from "@/components/ui/table/data-table-skeleton";
import { useDataTable } from "@/hooks/use-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import dayjs from "dayjs";
import {
  useRevokeDeviceMutation,
  useGetAllDevicesOfUserQuery,
} from "@/store/features/device/deviceApi";
import { Device } from "@/types/device";
import { DeviceTypeIcon } from "@/components/icons/device-icons";
import { getCookie } from "@/lib/utils";
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { getStatusStyle } from "@/utils";

export default function TrustedDevices() {
  // Pagination, search, sort state (URL synced)
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [sort] = useQueryState("sort", parseAsString.withDefault(""));
  const [status] = useQueryState("status", parseAsString.withDefault(""));

  const parseSort = useCallback(
    (sortParam: string | string[] | null | undefined) => {
      if (!sortParam) {
        return { sortBy: "CreatedOn", sortDirection: "desc" };
      }
      try {
        let sortArray;
        if (Array.isArray(sortParam)) {
          sortArray = sortParam;
        } else if (typeof sortParam === "string") {
          sortArray = JSON.parse(sortParam);
        } else {
          return { sortBy: "", sortDirection: "asc" };
        }
        if (!sortArray || sortArray.length === 0) {
          return { sortBy: "", sortDirection: "asc" };
        }
        const { id, desc } = sortArray[0];
        return {
          sortBy: id,
          sortDirection: desc ? "desc" : "asc",
        };
      } catch (error) {
        console.error("Error parsing sort parameter:", error);
        return { sortBy: "", sortDirection: "asc" };
      }
    },
    []
  );
  const { sortBy, sortDirection } = useMemo(
    () => parseSort(sort),
    [parseSort, sort]
  );

  // API call
  const apiParams: any = {
    pageNum,
    pageSize,
    search,
  };
  if (sortBy) apiParams.sortBy = sortBy;
  if (sortDirection) apiParams.sortDirection = sortDirection;
  if (status) apiParams.status = status;

  const { data, isLoading, error, refetch } =
    useGetAllDevicesOfUserQuery(apiParams);
  const devices = data || [];
  const total = devices.length || 0;

  const [revokeDevice, { isLoading: isRevoking, isSuccess: isRevokeSuccess }] =
    useRevokeDeviceMutation();
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const currentDeviceId =
    typeof window !== "undefined" ? getCookie("deviceId") : null;

  const handleRevoke = (deviceId: string | undefined) => {
    if (!deviceId) {
      console.error("Device ID is undefined, cannot revoke.");
      return;
    }

    // Kiểm tra xem có phải thiết bị hiện tại không
    if (deviceId === currentDeviceId) {
      toast.error("Không thể thu hồi thiết bị đang được sử dụng");
      return;
    }

    setRevokeId(deviceId);
    setShowDialog(true);
  };

  const confirmRevoke = async () => {
    if (!revokeId) {
      console.error("Device ID is undefined, cannot revoke.");
      return;
    }

    // Kiểm tra lại một lần nữa trước khi gọi API
    if (revokeId === currentDeviceId) {
      toast.error("Không thể thu hồi thiết bị đang được sử dụng");
      setShowDialog(false);
      setRevokeId(null);
      return;
    }

    try {
      await revokeDevice(revokeId).unwrap();
    } catch (error: any) {
      const errorMessage =
        error.data?.message || error.error || "Thu hồi thiết bị thất bại";
      toast.error(errorMessage);
      setShowDialog(false);
      setRevokeId(null);
    }
  };

  // Handle success toast
  useEffect(() => {
    if (isRevokeSuccess) {
      toast.success("Thu hồi thiết bị thành công");
      setShowDialog(false);
      setRevokeId(null);
      refetch();
    }
  }, [isRevokeSuccess, refetch]);

  // Table columns
  const columns = useMemo<ColumnDef<Device>[]>(
    () => [
      {
        id: "Tên ứng dụng",
        accessorKey: "AppName",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Tên ứng dụng" />
        ),
        cell: ({ row }) => (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <DeviceTypeIcon type={row.original.deviceType} size={20} />
            <span>{row.original.appName || row.original.deviceId}</span>
            {row.original.deviceId === currentDeviceId && (
              <span className="ml-2 px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs font-medium">
                Thiết bị này
              </span>
            )}
          </div>
        ),
      },
      {
        id: "Trạng thái",
        accessorKey: "Status",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Trạng thái" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          const color = getStatusStyle(status);
          return (
            <Badge
              variant="outline"
              className={`capitalize flex items-center gap-1 px-2 py-1 ${color}`}
            >
              {status === "ACT" ? "Được tin cậy" : "Không được tin cậy"}
            </Badge>
          );
        },
      },
      {
        id: "Lần sử dụng cuối",
        accessorKey: "CreatedOn",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Lần sử dụng cuối" />
        ),
        cell: ({ row }) =>
          row.original.createdOn
            ? dayjs(row.original.createdOn).format("HH:mm DD/MM/YYYY")
            : "-",
      },
      {
        id: "actions",
        header: "Hành động",
        cell: ({ row }) => {
          const isCurrentDevice = row.original.deviceId === currentDeviceId;
          return row.original.deviceId ? (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleRevoke(row.original.deviceId)}
              disabled={isRevoking || isCurrentDevice}
              title={
                isCurrentDevice
                  ? "Không thể thu hồi thiết bị đang được sử dụng"
                  : ""
              }
            >
              Thu hồi
            </Button>
          ) : (
            <span>Không có ID</span>
          );
        },
        enableSorting: false,
      },
    ],
    [isRevoking, currentDeviceId]
  );

  // Table setup
  const { table } = useDataTable<Device>({
    data: devices,
    columns,
    pageCount: Math.ceil(total / pageSize),
    shallow: false,
    debounceMs: 300,
  });

  if (isLoading) {
    return <DataTableSkeleton columnCount={3} rowCount={5} />;
  }

  if (error) {
    return (
      <div className="text-red-500">Không thể tải danh sách thiết bị.</div>
    );
  }

  return (
    <>
      <DataTable table={table} totalRecords={total}>
        <DataTableToolbar table={table} />
      </DataTable>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận thu hồi thiết bị</DialogTitle>
          </DialogHeader>
          <div>Bạn có chắc chắn muốn thu hồi thiết bị này không?</div>
          <DialogFooter>
            <Button
              onClick={confirmRevoke}
              disabled={isRevoking}
              className="bg-red-600 text-white"
            >
              {isRevoking ? "Đang thu hồi..." : "Thu hồi"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowDialog(false);
                setRevokeId(null);
              }}
            >
              Hủy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
