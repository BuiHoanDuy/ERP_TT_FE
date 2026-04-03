import { createApi } from "@reduxjs/toolkit/query/react";
import {
  CodeRequestParams,
  CreateCodeBody,
  GetAllCodeResponse,
  ModuleType,
  UpdateCodeBody,
} from "@/types/code";
import { customBaseQueryWithReauth } from "@/lib/api";

export const codeApi = createApi({
  reducerPath: "codeApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Code"],
  endpoints: (builder) => ({
    getModules: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=Module",
    }),
    getCategories: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=Category",
    }),
    getFunctionCode: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=Function",
    }),
    getStatusCode: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=CodeStatus",
    }),
    getStatusPosition: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=PositionStatus",
    }),
    getWorkingType: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=WorkingType",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getWorkingLevel: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=WorkingLevel",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getManagementLevel: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=ManagementLevel",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getSalary: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=Salary",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getUOM: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=UOM",
    }),
    getDepartmentTypes: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=DepartmentType",
    }),
    getProductType: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=ProductType",
    }),
    getProductAttribute: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=ProductAttribute",
    }),
    getDiscountType: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=DiscountType",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getDiscountStatus: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=DiscountStatus",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getCodesbyType: builder.query<ModuleType, { type: string }>({
      query: ({ type }) => `codes/by-type?type=${type}`,
    }),
    getPayType: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=PayType",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getCustomerType: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=CustomerType",
    }),
    getCodesbyPaymentStatus: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=PaymentStatus",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getCodesbyOrderStatus: builder.query<ModuleType, void>({
      query: () => "codes/by-type?type=OrderStatus",
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    getAllCode: builder.query<GetAllCodeResponse, CodeRequestParams | void>({
      query: (params = {}) => {
        const {
          codeTypeId,
          pageNum = 1,
          pageSize = 10,
          sortBy,
          sortDirection,
          search,
          status,
          searchBy,
        } = params || {};

        const queryParams = new URLSearchParams();

        if (codeTypeId) queryParams.append("codeTypeId", codeTypeId);
        if (search) queryParams.append("search", search);
        if (searchBy) queryParams.append("searchBy", searchBy);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortDirection) queryParams.append("sortDirection", sortDirection);
        queryParams.append("pageNum", pageNum.toString());
        queryParams.append("pageSize", pageSize.toString());

        if (status) {
          if (Array.isArray(status)) {
            status.forEach((v) => queryParams.append("status", String(v)));
          } else {
            queryParams.append("status", String(status));
          }
        }

        return {
          url: `/codes?${queryParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: () => [{ type: "Code", id: "LIST" }],
    }),
    addCode: builder.mutation<void, { body: CreateCodeBody }>({
      query: ({ body }) => ({
        url: `/codes`,
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Code", id: "LIST" }],
    }),
    updateCode: builder.mutation<
      void,
      { codeId: string; body: UpdateCodeBody }
    >({
      query: ({ codeId, body }) => ({
        url: `/codes/${codeId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "Code", id: "LIST" }],
    }),
    deleteCode: builder.mutation<void, { codeId: string }>({
      query: ({ codeId }) => ({
        url: `/codes/${codeId}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Code", id: "LIST" }],
    }),
  }),
});

export const {
  useGetModulesQuery,
  useGetCategoriesQuery,
  useGetFunctionCodeQuery,
  useGetStatusCodeQuery,
  useGetManagementLevelQuery,
  useGetWorkingLevelQuery,
  useGetStatusPositionQuery,
  useGetSalaryQuery,
  useGetWorkingTypeQuery,
  useGetPayTypeQuery,
  useGetUOMQuery,
  useGetDepartmentTypesQuery,
  useGetProductTypeQuery,
  useGetProductAttributeQuery,
  useGetDiscountTypeQuery,
  useGetDiscountStatusQuery,
  useGetCustomerTypeQuery,
  useGetCodesbyTypeQuery,
  useGetCodesbyPaymentStatusQuery,
  useGetCodesbyOrderStatusQuery,
  useGetAllCodeQuery,
  useAddCodeMutation,
  useUpdateCodeMutation,
  useDeleteCodeMutation,
} = codeApi;
