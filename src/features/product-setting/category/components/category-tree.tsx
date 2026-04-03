"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  IconChevronDown,
  IconChevronRight,
  IconLoader2,
  IconPlus,
  IconSearch,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react";
import { CategoryTreeNode } from "@/utils/category-tree";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import { AlertModal } from "@/components/modal/alert-modal";
import { useGetCategoryByIdQuery } from "@/store/features/category/categoryApi";
import { categoryFormSchema } from "@/utils/validation";
import z from "zod";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";
interface CategoryTreeProps {
  categories: CategoryTreeNode[];
  onAdd?: (parent?: CategoryTreeNode) => void;
  onEdit?: (
    category: CategoryTreeNode,
    values: Partial<CategoryTreeNode>
  ) => Promise<void> | void;
  onDelete?: (category: CategoryTreeNode) => Promise<void> | void;
  isLoading?: boolean;
  onDataChange?: () => void;
}

export const CategoryTree: React.FC<CategoryTreeProps> = ({
  categories,
  onAdd,
  onEdit,
  onDelete,
  isLoading = false,
  onDataChange,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<CategoryTreeNode | undefined>();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<CategoryTreeNode>>({});
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<
    CategoryTreeNode | undefined
  >();
  const [errors, setErrors] = useState<{ Code?: string; Name?: string }>({});

  const { data: parentCategory, isLoading: isLoadingParent } =
    useGetCategoryByIdQuery(selected?.ParentId || "", {
      skip: !selected?.ParentId,
    });

  const toggle = (id: string) => setExpanded((p) => ({ ...p, [id]: !p[id] }));

  const match = (node: CategoryTreeNode, term: string) => {
    const t = term.toLowerCase();
    return (
      (node.Name || "").toLowerCase().includes(t) ||
      (node.Code || "").toLowerCase().includes(t)
    );
  };

  const filterTree = (list: CategoryTreeNode[]): CategoryTreeNode[] => {
    if (!searchTerm.trim()) return list;
    const term = searchTerm.trim().toLowerCase();
    const dfs = (n: CategoryTreeNode): CategoryTreeNode | null => {
      const children = (n.children || [])
        .map(dfs)
        .filter(Boolean) as CategoryTreeNode[];
      if (match(n, term) || children.length) return { ...n, children };
      return null;
    };
    return list.map(dfs).filter(Boolean) as CategoryTreeNode[];
  };

  const handleDeleteClick = (category: CategoryTreeNode) => {
    setCategoryToDelete(category);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
    setCategoryToDelete(undefined);
  };

  const validateForm = () => {
    try {
      const formData = {
        Code: draft.Code ?? selected?.Code ?? "",
        Name: draft.Name ?? selected?.Name ?? "",
        Description: draft.Description ?? selected?.Description ?? "",
        Note: draft.Note ?? selected?.Note ?? "",
        Status: draft.Status ?? selected?.Status ?? "ACT",
      };

      categoryFormSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: { Code?: string; Name?: string } = {};
        error.errors.forEach((err) => {
          if (err.path[0] === "Code") {
            newErrors.Code = err.message;
          }
          if (err.path[0] === "Name") {
            newErrors.Name = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleDeleteConfirm = async () => {
    if (categoryToDelete && onDelete) {
      await onDelete(categoryToDelete);
      setIsDeleteDialogOpen(false);
      setCategoryToDelete(undefined);
    }
  };

  const renderNode = (n: CategoryTreeNode, level = 0) => {
    const hasChildren = n.children && n.children.length > 0;
    const isOpen = !!expanded[n.Id];
    return (
      <div key={n.Id} className="px-2">
        <div
          className={`flex items-center gap-2 py-1.5 ${selected?.Id === n.Id ? "bg-accent" : ""}`}
        >
          <div className="w-4">
            {hasChildren ? (
              <button
                onClick={() => toggle(n.Id)}
                className="p-0.5 hover:bg-muted rounded cursor-pointer"
              >
                {isOpen ? (
                  <IconChevronDown size={16} />
                ) : (
                  <IconChevronRight size={16} />
                )}
              </button>
            ) : null}
          </div>
          <div className="flex-1 flex items-center gap-2">
            <button
              className="text-left flex-1 cursor-pointer"
              onClick={() => setSelected(n)}
            >
              <div className="flex items-center gap-2">
                <div className="font-medium text-sm">{n.Name}</div>
                <div
                  className={`w-2 h-2 rounded-full ${
                    n.Status === "ACT" ? "bg-green-500" : "bg-red-500"
                  }`}
                  title={
                    n.Status === "ACT" ? "Đang hoạt động" : "Ngưng hoạt động"
                  }
                />
              </div>
              <div className="text-xs text-muted-foreground">{n.Code}</div>
            </button>
          </div>
        </div>
        {hasChildren && isOpen && (
          <div className="ml-4 border-l pl-2">
            {n.children!.map((c) => renderNode(c, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-12">
      <div className="col-span-4 border-r p-3">
        <div className="flex items-center gap-2 mb-3">
          <IconSearch size={16} />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm"
          />
        </div>
        <div className="max-h-[520px] overflow-auto">
          {isLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground p-4">
              <IconLoader2 className="animate-spin" /> Đang tải...
            </div>
          ) : (
            (filterTree(categories) || []).map((n) => renderNode(n))
          )}
        </div>
      </div>
      <div className="col-span-8 p-4">
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold truncate">
                Thông tin &quot;{selected.Name}&quot;
              </h3>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsEditing(true)}
                  className="cursor-pointer"
                >
                  <IconPencil size={16} /> Chỉnh sửa
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onAdd?.(selected)}
                  className="cursor-pointer"
                  disabled={selected.Status === "INA"}
                >
                  <IconPlus size={16} /> Thêm ngành hàng con
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDeleteClick(selected)}
                  className="cursor-pointer"
                >
                  <IconTrash size={16} /> Xóa
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm">Mã ngành hàng</label>
                {isEditing && <span className="text-red-500"> * </span>}
                <Input
                  value={
                    isEditing ? (draft.Code ?? selected.Code) : selected.Code
                  }
                  readOnly={!isEditing}
                  disabled={!isEditing}
                  onChange={(e) => setDraft({ ...draft, Code: e.target.value })}
                  className={`mt-1 ${errors.Code ? "border-red-500" : ""}`}
                  maxLength={50}
                />
                {errors.Code && (
                  <p className="text-red-500 text-xs mt-1">{errors.Code}</p>
                )}
              </div>
              <div>
                <label className="text-sm">Tên ngành hàng</label>
                {isEditing && <span className="text-red-500"> * </span>}
                <Input
                  value={
                    isEditing ? (draft.Name ?? selected.Name) : selected.Name
                  }
                  readOnly={!isEditing}
                  disabled={!isEditing}
                  onChange={(e) => setDraft({ ...draft, Name: e.target.value })}
                  className={`mt-1 ${errors.Name ? "border-red-500" : ""}`}
                  maxLength={255}
                />
                {errors.Name && (
                  <p className="text-red-500 text-xs mt-1">{errors.Name}</p>
                )}
              </div>
              <div>
                <label className="text-sm">Ngành hàng cha</label>
                <Input
                  value={
                    selected.ParentId
                      ? isLoadingParent
                        ? "Đang tải..."
                        : parentCategory?.name || selected.ParentId
                      : "Không có"
                  }
                  readOnly
                  disabled
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm flex items-center gap-1">
                  Trạng thái
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="w-4 h-4 text-blue-700 hover:text-gray-700 cursor-pointer" />
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      sideOffset={6}
                      className="max-w-xs bg-blue-100 text-gray-800 "
                    >
                      <div className="space-y-2">
                        <p className="font-semibold text-sm">
                          ⚠️ Cảnh báo quan trọng:
                        </p>
                        <ul className="text-xs space-y-1">
                          <p className="text-xs">
                            <span style={{ width: "100%", display: "block" }}>
                              Trạng thái này ảnh hưởng đến việc sử dụng ngành
                              hàng trong hệ thống.
                            </span>
                            <br />
                            Khi tắt trạng hoạt động của ngành hàng cha thì tất
                            cả các ngành hàng con sẽ bị ảnh hưởng theo.
                          </p>
                          <li>
                            <strong>Đang hoạt động:</strong> Ngành hàng có thể
                            sử dụng
                            <br />
                          </li>
                          <li>
                            <strong>Ngưng hoạt động:</strong>
                            <span
                              style={{ width: "100%", display: "inline-block" }}
                            >
                              Ngành hàng tạm thời không sử dụng
                            </span>
                          </li>
                        </ul>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </label>
                <Select
                  value={
                    isEditing
                      ? (draft.Status ?? selected.Status)
                      : selected.Status
                  }
                  disabled={!isEditing}
                  onValueChange={(v) => setDraft({ ...draft, Status: v })}
                >
                  <SelectTrigger className="mt-1 mt-2 p-5 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACT">Đang hoạt động</SelectItem>
                    <SelectItem value="INA">Ngưng hoạt động</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <label className="text-sm">Mô tả</label>
                <Textarea
                  value={
                    isEditing
                      ? (draft.Description ?? selected.Description ?? "")
                      : selected.Description || ""
                  }
                  readOnly={!isEditing}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setDraft({ ...draft, Description: e.target.value })
                  }
                  className="mt-1 resize-none"
                  rows={3}
                  maxLength={500}
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm">Ghi chú</label>
                <Textarea
                  value={
                    isEditing
                      ? (draft.Note ?? selected.Note ?? "")
                      : selected.Note || ""
                  }
                  readOnly={!isEditing}
                  disabled={!isEditing}
                  onChange={(e) => setDraft({ ...draft, Note: e.target.value })}
                  className="mt-1 resize-none"
                  rows={3}
                  maxLength={500}
                />
              </div>
              <div>
                <label className="text-sm">Ngày tạo</label>
                <Input
                  value={
                    selected.CreatedOn ? formatDate(selected.CreatedOn) : ""
                  }
                  readOnly
                  disabled
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm">Ngày chỉnh sửa</label>
                <Input
                  value={
                    selected.ModifiedOn ? formatDate(selected.ModifiedOn) : ""
                  }
                  readOnly
                  disabled
                  className="mt-1"
                />
              </div>
            </div>

            {isEditing && (
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    setDraft({});
                    setErrors({});
                  }}
                  className="cursor-pointer"
                >
                  Hủy
                </Button>
                <Button
                  onClick={async () => {
                    if (!validateForm()) {
                      return;
                    }

                    await onEdit?.(selected, draft);
                    if (selected) {
                      setSelected({
                        ...selected,
                        Code: draft.Code ?? selected.Code,
                        Name: draft.Name ?? selected.Name,
                        Description: draft.Description ?? selected.Description,
                        Note: draft.Note ?? selected.Note,
                        Status: draft.Status ?? selected.Status,
                      });
                    }
                    setIsEditing(false);
                    setDraft({});
                    setErrors({});
                    onDataChange?.();
                  }}
                  className="cursor-pointer"
                >
                  Lưu
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">
            Chọn một ngành hàng ở cây bên trái để xem thông tin
          </div>
        )}
      </div>

      <AlertModal
        title="Xác nhận xóa ngành hàng"
        description={
          <>
            Bạn có chắc chắn muốn xóa ngành hàng{" "}
            <span
              className="font-semibold max-w-[200px] inline-block align-bottom truncate"
              title={categoryToDelete?.Name}
            >
              {categoryToDelete?.Name}
            </span>{" "}
            ? Hành động này không thể hoàn tác.
          </>
        }
        isOpen={isDeleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        loading={false}
      />
    </div>
  );
};
