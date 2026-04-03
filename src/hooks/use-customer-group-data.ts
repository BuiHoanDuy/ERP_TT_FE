import { useGetCustomerGroupDetailQuery } from "@/store/features/customer/customerApi";
import { skipToken } from "@reduxjs/toolkit/query";
import { setDisplayAsById } from "@/store/slices/customerGroupSlice";
import { useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import type { RootState } from "@/store/store";

export const useCustomerGroupData = (id: string) => {
  const displayAs = useSelector(
    (state: RootState) => state.customerGroupDetail.displayAs
  );
  const displayAsValue = id ? displayAs[id] || "" : "";
  const dispatch = useDispatch();

  const { data: customerGroupData, isSuccess } = useGetCustomerGroupDetailQuery(
    (!displayAsValue || displayAsValue === "") && id
      ? { id, pageNum: 1, pageSize: 1 }
      : skipToken
  );

  useEffect(() => {
    if (
      isSuccess &&
      customerGroupData &&
      id &&
      (!displayAsValue || displayAsValue === "")
    ) {
      dispatch(setDisplayAsById({ id, name: customerGroupData.displayAs }));
    }
  }, [isSuccess, customerGroupData, id, displayAsValue, dispatch]);

  return { displayAs: displayAsValue };
};
