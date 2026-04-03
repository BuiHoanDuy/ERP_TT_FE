import { useState, useEffect } from "react";
import { useGetFunctionsQuery } from "@/store/features/function/functionApi";

interface Option {
  id: string;
  name: string;
}

export function useAddFunctionModal(open: boolean) {
  const [selectedParent, setSelectedParent] = useState("");
  const [selectedChild, setSelectedChild] = useState("");

  const {
    data: level1Data,
    isLoading: isLoadingLevel1,
    error: errorLevel1,
  } = useGetFunctionsQuery(
    { level: 1, pageNum: 1, pageSize: 100 },
    { skip: !open }
  );

  const {
    data: level2Data,
    isLoading: isLoadingLevel2,
    error: errorLevel2,
  } = useGetFunctionsQuery(
    { pid: selectedParent, pageNum: 1, pageSize: 100 },
    { skip: !selectedParent }
  );

  const {
    data: tableDataRaw,
    isLoading: isLoadingTable,
    error: errorTable,
  } = useGetFunctionsQuery(
    { pid: selectedChild, pageNum: 1, pageSize: 100 },
    { skip: !selectedChild }
  );

  const level1Options: Option[] = Array.isArray(level1Data?.data)
    ? level1Data.data.map((item: any) => ({
        id: item.id || item.Id,
        name: item.name || item.Name,
      }))
    : [];
  const level2Options: Option[] = Array.isArray(level2Data?.data)
    ? level2Data.data.map((item: any) => ({
        id: item.id || item.Id,
        name: item.name || item.Name,
      }))
    : [];
  const tableData = Array.isArray(tableDataRaw?.data) ? tableDataRaw.data : [];

  useEffect(() => {
    setSelectedChild("");
  }, [selectedParent, open]);

  useEffect(() => {
    if (open) setSelectedParent("");
  }, [open]);

  return {
    // Select cấp 1
    level1Options,
    selectedParent,
    setSelectedParent,
    isLoadingLevel1,
    errorLevel1,
    // Select cấp 2
    level2Options,
    selectedChild,
    setSelectedChild,
    isLoadingLevel2,
    errorLevel2,
    // Bảng
    tableData,
    isLoadingTable,
    errorTable,
  };
}
