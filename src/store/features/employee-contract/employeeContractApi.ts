// @/services/apis/employee-contract-api.ts
import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import { BaseEmployeeContract, SearchParams } from "@/types/employee-contract";
import { BaseResponse } from "@/types/response";

export const employeeContractApi = createApi({
  reducerPath: "employeeContractApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["EmployeeContract"],
  endpoints: (builder) => ({
    getAllBaseEmployeeContracts: builder.query<
      BaseResponse<BaseEmployeeContract[]>,
      SearchParams
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.search) {
          searchParams.append("search", params.search);
        }

        return {
          url: `/employee-contracts/search?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["EmployeeContract"],
    }),
  }),
});

export const { useGetAllBaseEmployeeContractsQuery } = employeeContractApi;
