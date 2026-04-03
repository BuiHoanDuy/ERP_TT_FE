import { SortState } from "@/types/customer";

export const parseSort = (raw: unknown): SortState => {
  if (!raw) return { sortBy: "CreatedOn", sortDirection: "desc" };
  try {
    const arr = Array.isArray(raw) ? raw : JSON.parse(String(raw));
    if (!arr?.length) return { sortBy: "CreatedOn", sortDirection: "desc" };
    const { id, desc } = arr[0] ?? {};
    return { sortBy: id || "CreatedOn", sortDirection: desc ? "desc" : "asc" };
  } catch {
    return { sortBy: "CreatedOn", sortDirection: "desc" };
  }
};
