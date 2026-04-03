"use client";

import { useState, useMemo } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { Modal } from "./modal";
import { Button } from "./button";
import { Input } from "./input";
import { FormCombobox } from "./combobox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import { Checkbox } from "./checkbox";

export interface TableColumn<T> {
  key: string;
  header: string;
  width?: string;
  render?: (item: T, index: number) => React.ReactNode;
}

export interface FilterOption {
  key: string;
  label: string;
  options: { label: string; value: string; disabled?: boolean }[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  defaultValue?: string;
}

export interface SelectedItem {
  id: string;
  [key: string]: any;
}

interface DataTableModalProps<T> {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedItems: SelectedItem[]) => void;
  title: string;
  description?: React.ReactNode;
  modalClassName?: string;
  data: T[];
  columns: TableColumn<T>[];
  filters?: FilterOption[];
  selectedItems: SelectedItem[];
  onSelectedItemsChange: (items: SelectedItem[]) => void;
  loading?: boolean;
  searchPlaceholder?: string;
  itemsPerPageOptions?: number[];
  defaultItemsPerPage?: number;
  getItemId: (item: T) => string;
  getItemDisplayName?: (item: T) => string;
  searchKeys?: (keyof T)[];
  filterKeys?: Record<string, keyof T>;
  hasMore?: boolean;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  onSearch?: (value: string) => void;
  onFilter?: (filterKey: string, value: string) => void;
  useExternalPagination?: boolean;
  currentSearch?: string;
  currentFilters?: Record<string, string>;
  // Pagination info
  total?: number;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export function DataTableModal<T>({
  isOpen,
  onClose,
  onConfirm,
  title,
  description = "",
  modalClassName,
  data,
  columns,
  filters = [],
  selectedItems,
  onSelectedItemsChange,
  loading = false,
  searchPlaceholder = "Tìm kiếm",
  itemsPerPageOptions = [5, 10, 20, 50],
  defaultItemsPerPage = 5,
  getItemId,
  searchKeys = [],
  filterKeys = {},
  onSearch,
  onFilter,
  useExternalPagination = false,
  currentSearch = "",
  currentFilters = {},
  total = 0,
  currentPage = 1,
  pageSize = defaultItemsPerPage,
  onPageChange,
  onPageSizeChange,
}: DataTableModalProps<T>) {
  const [search, setSearch] = useState(
    useExternalPagination ? currentSearch : ""
  );
  const initialFilters: Record<string, string> = {};
  filters.forEach((filter) => {
    if (filter.defaultValue) {
      initialFilters[filter.key] = filter.defaultValue;
    }
  });

  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string>
  >(
    useExternalPagination
      ? { ...initialFilters, ...currentFilters }
      : initialFilters
  );
  const [internalCurrentPage, setInternalCurrentPage] = useState(1);
  const [internalItemsPerPage, setInternalItemsPerPage] =
    useState(defaultItemsPerPage);

  const effectiveCurrentPage = useExternalPagination
    ? currentPage
    : internalCurrentPage;
  const effectiveItemsPerPage = useExternalPagination
    ? pageSize
    : internalItemsPerPage;

  const filteredData = useMemo(() => {
    if (useExternalPagination) {
      return data;
    }
    return data.filter((item) => {
      const matchesSearch =
        !search ||
        searchKeys.some((key) => {
          const value = item[key];
          if (value == null) return false;
          return String(value).toLowerCase().includes(search.toLowerCase());
        });

      const matchesFilters = Object.entries(selectedFilters).every(
        ([filterKey, filterValue]) => {
          if (!filterValue) return true;
          const dataKey = filterKeys[filterKey];
          if (!dataKey) return true;
          return item[dataKey] === filterValue;
        }
      );

      return matchesSearch && matchesFilters;
    });
  }, [
    data,
    search,
    selectedFilters,
    searchKeys,
    filterKeys,
    useExternalPagination,
  ]);

  const paginatedData = useMemo(() => {
    if (useExternalPagination) {
      return data;
    }
    const startIndex = (effectiveCurrentPage - 1) * effectiveItemsPerPage;
    const endIndex = startIndex + effectiveItemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [
    filteredData,
    effectiveCurrentPage,
    effectiveItemsPerPage,
    useExternalPagination,
    data,
  ]);

  const totalPages = useExternalPagination
    ? Math.ceil(total / effectiveItemsPerPage)
    : Math.ceil(filteredData.length / effectiveItemsPerPage);

  const handleItemToggle = (itemId: string) => {
    const isSelected = selectedItems.some((item) => item.id === itemId);

    if (isSelected) {
      onSelectedItemsChange(selectedItems.filter((item) => item.id !== itemId));
    } else {
      onSelectedItemsChange([...selectedItems, { id: itemId }]);
    }
  };

  const isItemSelected = (itemId: string) => {
    return selectedItems.some((item) => item.id === itemId);
  };

  const handleFilterChange = (filterKey: string, value: string) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [filterKey]: value,
    }));

    if (useExternalPagination && onFilter) {
      onFilter(filterKey, value);
    } else {
      setInternalCurrentPage(1);
    }
  };

  const debouncedOnSearch = useDebouncedCallback((value: string) => {
    if (useExternalPagination && onSearch) {
      onSearch(value);
    } else {
      setInternalCurrentPage(1);
    }
  }, 500);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    debouncedOnSearch(value);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      className={modalClassName}
    >
      <div className="flex flex-col h-[600px] max-h-[80vh]">
        <div className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
          {filters.map((filter) => (
            <div key={filter.key} className="w-48">
              <FormCombobox
                value={selectedFilters[filter.key] || ""}
                onChange={(value) =>
                  handleFilterChange(filter.key, value as string)
                }
                options={filter.options}
                placeholder={filter.placeholder || filter.label}
                searchPlaceholder={
                  filter.searchPlaceholder ||
                  `Tìm ${filter.label.toLowerCase()}...`
                }
                emptyMessage={
                  filter.emptyMessage ||
                  `Không có ${filter.label.toLowerCase()} phù hợp`
                }
              />
            </div>
          ))}
        </div>

        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 border rounded-lg overflow-hidden">
            <div className="h-full overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-white z-10">
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={
                          paginatedData.length > 0 &&
                          paginatedData.every((item) =>
                            isItemSelected(getItemId(item))
                          )
                        }
                        onCheckedChange={(checked) => {
                          if (checked) {
                            const newSelected = [...selectedItems];
                            paginatedData.forEach((item) => {
                              const itemId = getItemId(item);
                              if (!isItemSelected(itemId)) {
                                newSelected.push({ id: itemId });
                              }
                            });
                            onSelectedItemsChange(newSelected);
                          } else {
                            const itemIds = paginatedData.map((item) =>
                              getItemId(item)
                            );
                            onSelectedItemsChange(
                              selectedItems.filter(
                                (item) => !itemIds.includes(item.id)
                              )
                            );
                          }
                        }}
                      />
                    </TableHead>
                    {columns.map((column) => (
                      <TableHead key={column.key} className={column.width}>
                        {column.header}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((item, index) => {
                    const itemId = getItemId(item);
                    const isSelected = isItemSelected(itemId);

                    return (
                      <TableRow key={itemId}>
                        <TableCell>
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleItemToggle(itemId)}
                          />
                        </TableCell>
                        {columns.map((column) => (
                          <TableCell key={column.key}>
                            {column.render
                              ? column.render(item, index)
                              : (item as any)[column.key]}
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Hiển thị</span>
                <select
                  value={effectiveItemsPerPage}
                  onChange={(e) => {
                    if (useExternalPagination && onPageSizeChange) {
                      onPageSizeChange(Number(e.target.value));
                    } else {
                      setInternalItemsPerPage(Number(e.target.value));
                    }
                    if (useExternalPagination && onPageChange) {
                      onPageChange(1);
                    } else {
                      setInternalCurrentPage(1);
                    }
                  }}
                  className="border rounded px-2 py-1 text-sm"
                >
                  {itemsPerPageOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}/trang
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newPage = Math.max(1, effectiveCurrentPage - 1);
                    if (useExternalPagination && onPageChange) {
                      onPageChange(newPage);
                    } else {
                      setInternalCurrentPage(newPage);
                    }
                  }}
                  disabled={effectiveCurrentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>

                <Button
                  key={effectiveCurrentPage}
                  variant={
                    effectiveCurrentPage === effectiveCurrentPage
                      ? "default"
                      : "outline"
                  }
                  size="sm"
                  onClick={() => {
                    if (useExternalPagination && onPageChange) {
                      onPageChange(effectiveCurrentPage);
                    } else {
                      setInternalCurrentPage(effectiveCurrentPage);
                    }
                  }}
                  className="w-8 h-8 p-0"
                >
                  {effectiveCurrentPage}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newPage = Math.min(
                      totalPages,
                      effectiveCurrentPage + 1
                    );
                    if (useExternalPagination && onPageChange) {
                      onPageChange(newPage);
                    } else {
                      setInternalCurrentPage(newPage);
                    }
                  }}
                  disabled={effectiveCurrentPage === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              <div className="text-sm text-gray-600">
                Từ {(effectiveCurrentPage - 1) * effectiveItemsPerPage + 1} đến{" "}
                {Math.min(
                  effectiveCurrentPage * effectiveItemsPerPage,
                  useExternalPagination ? total : filteredData.length
                )}{" "}
                trên tổng {useExternalPagination ? total : filteredData.length}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={onClose}>
                Huỷ
              </Button>
              <Button
                onClick={() => onConfirm(selectedItems)}
                disabled={loading || selectedItems.length === 0}
              >
                Xác nhận
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
