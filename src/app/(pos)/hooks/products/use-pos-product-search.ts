import React from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useGetProductsQuery } from "@/store/features/product/productApi";
import { SearchProduct } from "@/app/(pos)/types";

export function usePosProductSearch(open: boolean) {
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const PAGE_SIZE = 10;
  const [pageNum, setPageNum] = React.useState(1);
  const [results, setResults] = React.useState<SearchProduct[]>([]);
  const [hasMore, setHasMore] = React.useState(true);

  const { data: productsResponse, isLoading } = useGetProductsQuery(
    {
      pageNum,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      sortBy: "Name",
      sortDirection: "asc",
    },
    { skip: !open }
  );

  React.useEffect(() => {
    setPageNum(1);
    setResults([]);
    setHasMore(true);
  }, [debouncedSearch, open]);

  React.useEffect(() => {
    if (!productsResponse?.data) return;
    const mapped: SearchProduct[] = (productsResponse.data as any[]).map(
      (product: any) => ({
        id: product.id,
        name: product.name,
        productCode: product.productCode || "N/A",
        thumbnailUrl:
          product.thumbnailUrl ||
          (Array.isArray(product.imageUrls) ? product.imageUrls[0] : undefined),
        barcode: product.barcode || "N/A",
        uom: product.uom || "kg",
      })
    );
    setResults((prev) => (pageNum === 1 ? mapped : [...prev, ...mapped]));
    setHasMore((mapped?.length ?? 0) >= PAGE_SIZE);
  }, [productsResponse, pageNum]);

  const loadMore = React.useCallback(() => {
    if (hasMore && !isLoading) setPageNum((p) => p + 1);
  }, [hasMore, isLoading]);

  return {
    search,
    setSearch,
    debouncedSearch,
    results,
    isLoading,
    loadMore,
    hasMore,
    pageNum,
  } as const;
}
