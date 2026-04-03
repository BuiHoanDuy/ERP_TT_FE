import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import {
  GetWarehouseExportsRequest,
  GetWarehouseExportsResponse,
} from "@/types/warehouseExport";

export const warehouseExportApi = createApi({
  reducerPath: "warehouseExportApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["WarehouseExport"],
  endpoints: (builder) => ({
    getWarehouseExports: builder.query<
      GetWarehouseExportsResponse,
      GetWarehouseExportsRequest
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params.search) searchParams.append("search", params.search);
        if (params.searchBy) searchParams.append("searchBy", params.searchBy);
        if (params.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params.status) searchParams.append("status", params.status);
        if (params.exportType) {
          searchParams.append("exportType", params.exportType);
        }
        if (params.warehouseExportName) {
          searchParams.append(
            "warehouseExportName",
            params.warehouseExportName
          );
        }
        if (params.createdOn) {
          searchParams.append("createdOn", params.createdOn);
        }
        return {
          url: `/warehouse-export/?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (response: any) => response,
      providesTags: () => [{ type: "WarehouseExport", id: "LIST" }],
    }),
  }),
});

export const { useGetWarehouseExportsQuery } = warehouseExportApi;
