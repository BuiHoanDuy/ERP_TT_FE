import { useGetMenuQuery } from "@/store/features/menu/menuApi";
import { FunctionMenuItem } from "@/types/menu";

function normalizeMenuItem(item: any): FunctionMenuItem {
  return {
    title: item.title,
    url: item.url?.startsWith("/")
      ? item.url
      : item.url
        ? `/${item.url}`
        : undefined, // Giữ undefined nếu url rỗng
    items: item.items?.map(normalizeMenuItem) || [],
  };
}

export function useDynamicNavItems() {
  const { data, isLoading, isError } = useGetMenuQuery();

  const navItems: FunctionMenuItem[] = data?.data?.map(normalizeMenuItem) || [];

  return { navItems, isLoading, isError };
}
