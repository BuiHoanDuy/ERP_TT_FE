"use client";
import { useMemo, useCallback, useState } from "react";
import {
  useQueryState,
  parseAsInteger,
  parseAsString,
  parseAsArrayOf,
} from "nuqs";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

import {
  useGetProductsQuery,
  useDeleteProductMutation,
  useExportProductsExcelMutation,
  useImportProductsExcelMutation,
  useGetProductsImportTemplateMutation,
} from "@/store/features/product/productApi";
import ImportModal from "@/components/modal/import-modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProductListingContent } from "./product-listing-content";
import { ProductTable } from "./product-tables";
import { createColumns } from "./product-tables/columns";
import { useGetProductTypeQuery } from "@/store/features/code/codeApi";
import { AlertModal } from "@/components/modal/alert-modal";
import { useGetCategoriesQuery } from "@/store/features/category/categoryApi";
import { useRouter } from "next/navigation";
import type { ProductEntity } from "@/types/product";
import { toast } from "sonner";

export default function ProductListingPage() {
  const [pageNum] = useQueryState("pageNum", parseAsInteger.withDefault(1));
  const [pageSize] = useQueryState("pageSize", parseAsInteger.withDefault(10));
  const [search] = useQueryState("search", parseAsString.withDefault(""));
  const [productType] = useQueryState(
    "productType",
    parseAsArrayOf(parseAsString).withDefault([])
  );
  const [categoryId] = useQueryState(
    "categoryId",
    parseAsString.withDefault("")
  );
  const [status] = useQueryState(
    "status",
    parseAsArrayOf(parseAsString).withDefault([])
  );
  const [startDate] = useQueryState("startDate", parseAsString.withDefault(""));
  const [endDate] = useQueryState("endDate", parseAsString.withDefault(""));
  const [sortBy] = useQueryState("sortBy", parseAsString.withDefault(""));
  const [sortDirection] = useQueryState(
    "sortDirection",
    parseAsString.withDefault("")
  );

  const debouncedSearch = useDebouncedValue(search, 500);

  const { data: response } = useGetProductsQuery({
    pageNum,
    pageSize,
    search: debouncedSearch || undefined,
    productType: productType.length > 0 ? productType : undefined,
    categoryId: categoryId || undefined,
    status: status.length > 0 ? status : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    sortBy: sortBy || undefined,
    sortDirection: sortDirection || undefined,
  });

  const { data: productTypeData } = useGetProductTypeQuery();
  const productTypeOptions = useMemo(
    () =>
      (productTypeData?.data || []).map((c) => ({
        label: c.DisplayAs || c.Name,
        value: c.Code,
      })),
    [productTypeData]
  );

  const { data: categoriesPage } = useGetCategoriesQuery({
    pageNum: 1,
    pageSize: 1000,
  });
  const categoryOptions = useMemo(
    () =>
      (categoriesPage?.data || []).map((cat) => ({
        label: cat.name,
        value: cat.id,
      })),
    [categoriesPage]
  );

  const router = useRouter();
  const [exportProductsExcel, { isLoading: isExporting }] =
    useExportProductsExcelMutation();
  const [importProductsExcel, { isLoading: isImporting }] =
    useImportProductsExcelMutation();

  const [deleteProduct] = useDeleteProductMutation();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ProductEntity | null>(
    null
  );
  const [isImportOpen, setIsImportOpen] = useState(false);

  const handleAddProduct = () => {
    router.push("/sale/product-management/product-list/upsert");
  };

  const handleEditProduct = useCallback(
    (product: ProductEntity) => {
      // Reuse create page UI for editing by passing editId
      router.push(
        `/sale/product-management/product-list/upsert?editId=${product.id}`
      );
    },
    [router]
  );

  const handleDeleteProduct = useCallback((product: ProductEntity) => {
    setPendingDelete(product);
    setShowDeleteModal(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    try {
      await deleteProduct(pendingDelete.id).unwrap();
      toast.success("Đã xóa sản phẩm");
    } catch (e) {
      console.error(e);
      toast.error("Xóa sản phẩm thất bại");
    } finally {
      setShowDeleteModal(false);
      setPendingDelete(null);
    }
  }, [deleteProduct, pendingDelete]);

  const columns = useMemo(() => {
    if (!productTypeOptions.length || !categoryOptions.length) return [];
    return createColumns(
      productTypeOptions,
      categoryOptions,
      handleEditProduct,
      handleDeleteProduct
    );
  }, [
    productTypeOptions,
    categoryOptions,
    handleEditProduct,
    handleDeleteProduct,
  ]);

  const handleExport = useCallback(async () => {
    try {
      const blob = await exportProductsExcel({
        pageNum,
        pageSize,
        search: search || undefined,
        productType: Array.isArray(productType)
          ? productType[0]
          : productType || undefined,
        categoryId: Array.isArray(categoryId)
          ? categoryId[0]
          : categoryId || undefined,
        status: Array.isArray(status) ? status[0] : status || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        sortBy: sortBy || undefined,
        sortDirection: sortDirection || undefined,
      }).unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "products.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Đã xuất Excel sản phẩm");
    } catch (e) {
      console.error(e);
      toast.error("Xuất Excel thất bại");
    }
  }, [
    exportProductsExcel,
    pageNum,
    pageSize,
    search,
    productType,
    categoryId,
    status,
    startDate,
    endDate,
    sortBy,
    sortDirection,
  ]);

  const handleImport = useCallback(async () => {
    setIsImportOpen(true);
  }, []);

  const [getTemplate] = useGetProductsImportTemplateMutation();

  const ImportResultsTable = ({ results }: { results: Array<any> }) => {
    return (
      <Table className="w-full text-xs md:text-sm border-collapse">
        <TableHeader>
          <TableRow>
            <TableHead className="text-center px-3 py-2">STT</TableHead>
            <TableHead className="text-center px-3 py-2">Mã SP</TableHead>
            <TableHead className="text-center px-3 py-2">Tên SP</TableHead>
            <TableHead className="text-center px-3 py-2">Kết quả</TableHead>
            <TableHead className="text-center px-3 py-2">Lỗi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results?.map((r, i) => (
            <TableRow key={i}>
              <TableCell className="text-center align-top truncate max-w-[40px] px-3 py-2">
                {i + 1}
              </TableCell>
              <TableCell className="text-center align-top truncate max-w-[200px] px-3 py-2">
                {r?.productCode ?? "-"}
              </TableCell>
              <TableCell className="text-center align-top truncate max-w-[200px] px-3 py-2">
                {r?.name ?? "-"}
              </TableCell>
              <TableCell className="text-center align-top w-24 px-3 py-2">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${r?.success ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                >
                  {r?.success ? "Thành công" : "Thất bại"}
                </span>
              </TableCell>
              <TableCell className="text-left align-top break-words whitespace-normal text-xs text-red-600 leading-snug md:max-w-[220px] px-3 py-2">
                {Array.isArray(r?.errors)
                  ? r.errors.join("; ")
                  : r?.error || ""}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <ProductListingContent
      onImport={handleImport}
      onExport={handleExport}
      isImporting={isImporting}
      isExporting={isExporting}
    >
      {columns.length > 0 && (
        <ProductTable
          data={response?.data || []}
          totalItems={response?.total || 0}
          columns={columns}
          onAdd={handleAddProduct}
        />
      )}
      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={() => {}}
        title="Import dữ liệu sản phẩm"
        description="Tải lên file .csv hoặc .xlsx để nhập dữ liệu sản phẩm"
        templateFileName="product_import_template.xlsx"
        templateDescription="File import phải đúng định dạng template hệ thống."
        importMutation={{
          mutateAsync: async (formData: FormData) => {
            const res = await importProductsExcel(formData).unwrap();
            return res as any;
          },
          isLoading: isImporting,
        }}
        getTemplateMutation={{
          mutateAsync: async () => {
            const blob = await getTemplate().unwrap();
            return blob as any;
          },
          isLoading: false,
        }}
        ResultTableComponent={ImportResultsTable}
      />
      <AlertModal
        title="Xác nhận xóa sản phẩm"
        description={`Bạn có chắc chắn muốn xóa sản phẩm "${pendingDelete?.name ?? ""}"? Hành động này không thể hoàn tác.`}
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setPendingDelete(null);
        }}
        onConfirm={confirmDelete}
        loading={false}
      />
    </ProductListingContent>
  );
}
