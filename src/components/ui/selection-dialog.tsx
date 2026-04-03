"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { useState } from "react";

interface SelectionDialogProps<T extends { id: string; name: string }> {
  title: string;
  description: string;
  items: T[];
  selectedId?: string;
  onSelect: (item: T) => void;
  onAdd?: (name: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  trigger?: React.ReactNode;
}

export function SelectionDialog<T extends { id: string; name: string }>({
  title,
  description,
  items,
  selectedId,
  onSelect,
  onAdd,
  onDelete,
  trigger,
}: SelectionDialogProps<T>) {
  const [newItemName, setNewItemName] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleAdd = async () => {
    if (!newItemName || !onAdd) return;
    try {
      setIsAdding(true);
      await onAdd(newItemName);
      setNewItemName("");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!onDelete) return;
    try {
      setIsDeleting(true);
      await onDelete(id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || <Button variant="outline">Chọn</Button>}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {onAdd && (
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Nhập tên"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
            />
            <Button
              onClick={handleAdd}
              disabled={isAdding || !newItemName}
              className="shrink-0"
            >
              <IconPlus className="h-4 w-4 mr-2" />
              Thêm mới
            </Button>
          </div>
        )}

        <div className="max-h-[400px] overflow-y-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                {onDelete && (
                  <TableHead className="w-[100px]">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow
                  key={item.id}
                  className={selectedId === item.id ? "bg-muted" : undefined}
                >
                  <TableCell>{item.id}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      className="p-0 h-auto font-normal"
                      onClick={() => onSelect(item)}
                    >
                      {item.name}
                    </Button>
                  </TableCell>
                  {onDelete && (
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        disabled={isDeleting}
                      >
                        <IconTrash className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
