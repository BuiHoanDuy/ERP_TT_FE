import { useCallback, useEffect, useState } from "react";
import { useGetAllCategoriesQuery } from "@/store/features/category/categoryApi";

type UseLazyCategoriesReturn = {
  categories: any[];
  isLoading: boolean;
  hasMore: boolean;
  loadMore: () => void;
  reset: () => void;
};

export const useLazyCategories = (): UseLazyCategoriesReturn => {
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const pageSize = 20;

  const { data: categoriesResp, isLoading } = useGetAllCategoriesQuery({
    pageNum: currentPage,
    pageSize,
  });

  useEffect(() => {
    if (categoriesResp?.data) {
      if (currentPage === 1) {
        setAllCategories(categoriesResp.data);
      } else {
        setAllCategories((prev) => {
          const existingIds = new Set(prev.map((cat) => cat.id));
          const newCategories = categoriesResp.data.filter(
            (cat: any) => !existingIds.has(cat.id)
          );
          return [...prev, ...newCategories];
        });
      }
      setHasMore(categoriesResp.data.length === pageSize);
    }
  }, [categoriesResp?.data, currentPage, pageSize]);

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [isLoading, hasMore]);

  const reset = useCallback(() => {
    setAllCategories([]);
    setCurrentPage(1);
    setHasMore(true);
  }, []);

  return {
    categories: allCategories,
    isLoading,
    hasMore,
    loadMore,
    reset,
  };
};

export default useLazyCategories;
