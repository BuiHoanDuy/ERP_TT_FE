"use client";

import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProductCategory } from "@/types/product-category";
import { useEffect, useRef, useState } from "react";
import { Button } from "./button";
import { IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface CategoryPopupProps {
  categories: ProductCategory[];
  onClose: () => void;
  className?: string;
}

export function CategoryPopup({
  categories,
  onClose,
  className,
}: CategoryPopupProps) {
  const [filter, setFilter] = useState("");
  const [filteredCategories, setFilteredCategories] = useState(categories);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const filtered = categories.filter(
      (cat) =>
        cat.code.toLowerCase().includes(filter.toLowerCase()) ||
        cat.name.toLowerCase().includes(filter.toLowerCase())
    );
    setFilteredCategories(filtered);
  }, [categories, filter]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={popupRef}
      className={cn(
        "absolute z-50 bg-background border rounded-md shadow-lg p-4 w-[600px]",
        className
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="text-lg font-semibold">Categories</div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <IconX className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center space-x-2 mb-4">
        <Input
          placeholder="Search by code or name..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="flex-1"
        />
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Code</TableHead>
              <TableHead>Name</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCategories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-medium">{category.code}</TableCell>
                <TableCell>{category.name}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
