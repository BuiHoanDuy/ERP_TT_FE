import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";
import {
  Customer,
  CustomerFormData,
  CustomerGroup,
  CustomerGroupSearchRequest,
  CustomerGroupFormData,
  CustomerGroupDetailResponse,
  CustomerAddress,
  CustomerCompany,
  CustomerLoyalty,
  CustomerLoyaltySearchRequest,
} from "@/types/customer";
import { BaseResponse, PaginatedResponse } from "@/types/response";
import { CustomerRank, CustomerRankBody, CustomerRes } from "@/types/customer";
import { Code } from "@/types/code";
export interface CustomerSearchRequest {
  pageNum?: number;
  pageSize?: number;
  search?: string;
  searchBy?: string;
  sortBy?: string;
  sortDirection?: string;
  status?: string;
  customerGroup?: string;
  customerRank?: string;
  fromDate?: string;
  toDate?: string;
  fromDateModified?: string;
  toDateModified?: string;
}

export const customerApi = createApi({
  reducerPath: "customerApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Customer", "CustomerGroup"],
  endpoints: (builder) => ({
    getCustomers: builder.query<
      PaginatedResponse<Customer>,
      CustomerSearchRequest | void
    >({
      query: (params) => {
        const p = (params ?? {}) as CustomerSearchRequest;
        const searchParams = new URLSearchParams();

        if (p.search) searchParams.append("search", p.search);
        if (p.pageNum) searchParams.append("pageNum", String(p.pageNum));
        if (p.pageSize) searchParams.append("pageSize", String(p.pageSize));
        if (p.sortBy) searchParams.append("sortBy", p.sortBy);
        if (p.sortDirection)
          searchParams.append("sortDirection", p.sortDirection);
        if (p.searchBy) searchParams.append("searchBy", p.searchBy);
        if (p.status) searchParams.append("status", p.status);
        if (p.customerGroup)
          searchParams.append("customerGroup", p.customerGroup);
        if (p.customerRank) searchParams.append("customerRank", p.customerRank);
        if (p.fromDate) searchParams.append("fromDate", p.fromDate);
        if (p.toDate) searchParams.append("toDate", p.toDate);
        if (p.fromDateModified)
          searchParams.append("fromDateModified", p.fromDateModified);
        if (p.toDateModified)
          searchParams.append("toDateModified", p.toDateModified);
        return {
          url: `/customers?${searchParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Customer"],
    }),

    getCustomerPoints: builder.query<
      BaseResponse<{ totalPoints?: number }>,
      string
    >({
      query: (id) => ({
        url: `/customers/points/${id}`,
        method: "GET",
      }),
    }),
    getCustomerSummary: builder.query<BaseResponse<any>, string>({
      query: (id) => ({
        url: `/customers/${id}/summary`,
        method: "GET",
      }),
      providesTags: (_result, _err, id) => [{ type: "Customer" as const, id }],
    }),

    getCustomerById: builder.query<BaseResponse<Customer>, string>({
      query: (id) => ({
        url: `/customers/${id}`,
        method: "GET",
      }),

      providesTags: (_result, _err, id) => [{ type: "Customer" as const, id }],
    }),

    createCustomer: builder.mutation<BaseResponse<Customer>, CustomerFormData>({
      query: (data) => ({
        url: "/customers",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Customer"],
    }),

    updateCustomer: builder.mutation<
      BaseResponse<Customer>,
      { id: string; data: CustomerFormData }
    >({
      query: ({ id, data }) => ({
        url: `/customers/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_res, _err, arg) => [
        "Customer",
        { type: "Customer" as const, id: arg.id },
      ],
    }),

    deleteCustomer: builder.mutation<BaseResponse, { id: string }>({
      query: ({ id }) => ({
        url: `/customers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Customer"],
    }),

    getCustomerRank: builder.query<
      PaginatedResponse<CustomerRank>,
      CustomerRes
    >({
      query: (params) => {
        const {
          pageNum = 1,
          pageSize = 10,
          sortBy,
          sortDirection,
          keyword,
          searchBy,
        } = params || {};

        const queryParams = new URLSearchParams();

        if (keyword) queryParams.append("keyword", keyword);
        if (searchBy) queryParams.append("searchBy", searchBy);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortDirection) queryParams.append("sortDirection", sortDirection);
        queryParams.append("pageNum", pageNum.toString());
        queryParams.append("pageSize", pageSize.toString());
        if (params.status) queryParams.append("status", params.status);

        return {
          url: `/customers/ranks/?${queryParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: () => [{ type: "Customer", id: "LIST" }],
    }),
    addCustomerRank: builder.mutation<
      BaseResponse<Code>,
      { body: CustomerRankBody }
    >({
      query: ({ body }) => ({
        url: `/customers/ranks`,
        method: "POST",
        body,
      }),
      invalidatesTags: () => [{ type: "Customer", id: "LIST" }],
    }),
    updateCustomerRank: builder.mutation<
      BaseResponse<Code>,
      { id: string; body: CustomerRankBody }
    >({
      query: ({ id, body }) => ({
        url: `/customers/ranks/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [{ type: "Customer", id: "LIST" }],
    }),
    deleteCustomerRank: builder.mutation<BaseResponse, { id: string }>({
      query: ({ id }) => ({
        url: `/customers/ranks/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: () => [{ type: "Customer", id: "LIST" }],
    }),

    // Get customers by rank
    getCustomersByRank: builder.query<
      BaseResponse<{
        data: Array<{
          customerId: string;
          customerName?: string;
          year?: number;
          totalPoints?: number;
          points?: number;
          lastUpdated?: string;
          lastUpdatedAt?: string;
          note?: string;
        }>;
        pagination?: { total?: number };
      }>,
      { rankId: string; pageNum?: number; pageSize?: number }
    >({
      query: ({ rankId, pageNum = 1, pageSize = 10 }) => {
        const params = new URLSearchParams();
        params.append("pageNum", String(pageNum));
        params.append("pageSize", String(pageSize));
        return {
          url: `/customers/ranks/${rankId}?${params.toString()}`,
          method: "GET",
        };
      },
    }),

    getAllCustomerGroup: builder.query<
      PaginatedResponse<CustomerGroup>,
      CustomerGroupSearchRequest | void
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params?.search) searchParams.append("search", params.search);
        if (params?.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params?.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params?.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params?.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params?.searchBy) searchParams.append("searchBy", params.searchBy);
        if (params?.status) searchParams.append("status", params.status);
        return {
          url: `/customers/groups?${searchParams.toString()}`,
          method: "GET",
        };
      },
      transformResponse: (
        response: PaginatedResponse<any>
      ): PaginatedResponse<CustomerGroup> => ({
        ...response,
        data: (response.data || []).map((item: any) => ({
          id: item.id,
          code: item.code ?? item.Code ?? "",
          displayAs: item.displayAs ?? item.DisplayAs ?? "",
          description: item.description ?? item.Description,
          totalCustomer: item.totalCustomer ?? item.TotalCustomer,
          status: item.status ?? item.Status,
        })),
      }),
      providesTags: ["CustomerGroup"],
    }),

    createCustomerGroup: builder.mutation<
      BaseResponse<CustomerGroup>,
      CustomerGroupFormData
    >({
      query: (data) => ({
        url: "/customers/groups",
        method: "POST",
        body: data,
      }),
      transformResponse: (
        response: BaseResponse<any>
      ): BaseResponse<CustomerGroup> => ({
        ...response,
        data: response.data
          ? {
              id: response.data.id,
              code: response.data.code ?? response.data.Code ?? "",
              displayAs:
                response.data.displayAs ?? response.data.DisplayAs ?? "",
              description:
                response.data.description ?? response.data.Description,
              totalCustomer:
                response.data.totalCustomer ?? response.data.TotalCustomer,
              status: response.data.status ?? response.data.Status,
            }
          : null,
      }),
      invalidatesTags: ["CustomerGroup"],
    }),

    updateCustomerGroup: builder.mutation<
      BaseResponse<CustomerGroup>,
      { id: string; data: CustomerGroupFormData }
    >({
      query: ({ id, data }) => ({
        url: `/customers/groups/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (
        response: BaseResponse<any>
      ): BaseResponse<CustomerGroup> => ({
        ...response,
        data: response.data
          ? {
              id: response.data.id,
              code: response.data.code ?? response.data.Code ?? "",
              displayAs:
                response.data.displayAs ?? response.data.DisplayAs ?? "",
              description:
                response.data.description ?? response.data.Description,
              totalCustomer:
                response.data.totalCustomer ?? response.data.TotalCustomer,
              status: response.data.status ?? response.data.Status,
            }
          : null,
      }),
      invalidatesTags: (_res, _err, arg) => [
        "CustomerGroup",
        { type: "CustomerGroup" as const, id: arg.id },
      ],
    }),

    deleteCustomerGroup: builder.mutation<BaseResponse<void>, string>({
      query: (id) => ({
        url: `/customers/groups/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CustomerGroup"],
    }),

    getCustomerGroupDetail: builder.query<
      CustomerGroupDetailResponse,
      | {
          code?: string;
          id?: string;
          pageNum?: number;
          pageSize?: number;
          search?: string;
          searchBy?: string;
          sort?: string;
        }
      | string
    >({
      query: (arg) => {
        const identifier =
          typeof arg === "string" ? arg : (arg.code ?? arg.id ?? "");
        const pageNum = typeof arg === "string" ? undefined : arg.pageNum;
        const pageSize = typeof arg === "string" ? undefined : arg.pageSize;
        const search = typeof arg === "string" ? undefined : arg.search;
        const searchBy = typeof arg === "string" ? undefined : arg.searchBy;
        const sort = typeof arg === "string" ? undefined : arg.sort;
        const params = new URLSearchParams();
        if (pageNum) params.append("pageNum", String(pageNum));
        if (pageSize) params.append("pageSize", String(pageSize));
        if (search) params.append("search", search);
        if (searchBy) params.append("searchBy", searchBy);
        if (sort) params.append("sort", sort);
        const qs = params.toString();
        return {
          url: `/customers/groups/${identifier}?${qs}`,
          method: "GET",
        };
      },
    }),

    // Customer Address History
    getCustomerAddresses: builder.query<
      BaseResponse<CustomerAddress[]>,
      string
    >({
      query: (customerId) => ({
        url: `/customers/${customerId}/address`,
        method: "GET",
      }),
      providesTags: (_result, _err, customerId) => [
        { type: "Customer" as const, id: `${customerId}-addresses` },
      ],
    }),

    // Customer Company History
    getCustomerCompanies: builder.query<
      BaseResponse<CustomerCompany[]>,
      string
    >({
      query: (customerId) => ({
        url: `/customers/${customerId}/company`,
        method: "GET",
      }),
      providesTags: (_result, _err, customerId) => [
        { type: "Customer" as const, id: `${customerId}-companies` },
      ],
    }),

    // Customer Loyalty History
    getCustomerLoyalty: builder.query<
      PaginatedResponse<CustomerLoyalty>,
      { customerId: string; params?: CustomerLoyaltySearchRequest }
    >({
      query: ({ customerId, params }) => {
        const searchParams = new URLSearchParams();

        if (params?.pageNum)
          searchParams.append("pageNum", String(params.pageNum));
        if (params?.pageSize)
          searchParams.append("pageSize", String(params.pageSize));
        if (params?.sortBy) searchParams.append("sortBy", params.sortBy);
        if (params?.sortDirection)
          searchParams.append("sortDirection", params.sortDirection);
        if (params?.fromDate) searchParams.append("fromDate", params.fromDate);
        if (params?.toDate) searchParams.append("toDate", params.toDate);
        if (params?.year?.length) {
          searchParams.append("year", params.year.join(","));
        }
        if (params?.transactionTypes?.length) {
          searchParams.append(
            "transactionTypes",
            params.transactionTypes.join(",")
          );
        }

        const queryString = searchParams.toString();
        return {
          url: `/customers/${customerId}/loyalty?${queryString}`,
          method: "GET",
        };
      },
      providesTags: ["Customer"],
    }),
  }),
});

export const {
  useGetCustomersQuery,
  useGetCustomerByIdQuery,
  useGetCustomerSummaryQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useGetCustomerPointsQuery,
  useGetCustomerRankQuery,
  useAddCustomerRankMutation,
  useUpdateCustomerRankMutation,
  useDeleteCustomerRankMutation,
  useGetCustomersByRankQuery,
  useGetAllCustomerGroupQuery,
  useCreateCustomerGroupMutation,
  useUpdateCustomerGroupMutation,
  useDeleteCustomerGroupMutation,
  useGetCustomerGroupDetailQuery,
  useGetCustomerAddressesQuery,
  useGetCustomerCompaniesQuery,
  useGetCustomerLoyaltyQuery,
  useDeleteCustomerMutation,
} = customerApi;
