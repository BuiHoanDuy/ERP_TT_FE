import { createApi } from "@reduxjs/toolkit/query/react";
import { MenuResponse } from "@/types/menu";
import { customBaseQueryWithReauth } from "@/lib/api";

export const menuApi = createApi({
  reducerPath: "menuApi",
  baseQuery: customBaseQueryWithReauth,
  tagTypes: ["Menu"],
  endpoints: (builder) => ({
    getMenu: builder.query<MenuResponse, void>({
      query: () => "/menu",
      providesTags: ["Menu"],
      keepUnusedDataFor: 60 * 60,
    }),
  }),
});

export const { useGetMenuQuery } = menuApi;
