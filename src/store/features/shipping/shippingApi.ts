import { createApi } from "@reduxjs/toolkit/query/react";
import { customBaseQueryWithReauth } from "@/lib/api";

export type ShippingType = {
  id: string;
  code: string;
  codeTypeId: string;
  value: string;
  description?: string | null;
  status?: string;
  createdOn?: string;
  createdBy?: string;
  canDelete?: boolean;
  canEdit?: boolean;
  displayAs?: string;
  pId?: string;
  valueType?: string | null;
  sequence?: number;
};

type ShippingTypesResponse = {
  succeeded: boolean;
  message: string;
  statusCode: number;
  code: string;
  data: ShippingType[];
  errors: unknown;
};

export const shippingApi = createApi({
  reducerPath: "shippingApi",
  baseQuery: customBaseQueryWithReauth,
  endpoints: (builder) => ({
    getOrganizationShippingTypes: builder.query<ShippingTypesResponse, void>({
      query: () => ({ url: "/organizations/shipping/types", method: "GET" }),
    }),
    getInternalShippingPartners: builder.query<
      { data: Array<{ id: string; name: string }> },
      void
    >({
      query: () => ({ url: "/organizations/shipping/internal", method: "GET" }),
    }),
    getExternalShippingPartners: builder.query<
      { data: Array<{ id: string; name: string }> },
      void
    >({
      query: () => ({ url: "/organizations/shipping/external", method: "GET" }),
    }),
  }),
});

export const {
  useGetOrganizationShippingTypesQuery,
  useGetInternalShippingPartnersQuery,
  useGetExternalShippingPartnersQuery,
} = shippingApi;
