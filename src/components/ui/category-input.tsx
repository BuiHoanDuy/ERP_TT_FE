"use client";

import { ProductCategory } from "@/types/product-category";
import { useRef, useState } from "react";
import { Input } from "./input";
import { CategoryPopup } from "./category-popup";

interface CategoryInputProps {
  categories: ProductCategory[];
  placeholder?: string;
  className?: string;
}

export function CategoryInput({
  categories,
  placeholder = "Click to view categories...",
  className,
}: CategoryInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} className="relative">
      <Input
        readOnly
        placeholder={placeholder}
        onClick={() => setIsOpen(true)}
        className={className}
      />
      {isOpen && (
        <CategoryPopup
          categories={categories}
          onClose={() => setIsOpen(false)}
          className="mt-2"
        />
      )}
    </div>
  );
}
