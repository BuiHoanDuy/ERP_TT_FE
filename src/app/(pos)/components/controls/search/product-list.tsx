import React from "react";
import { CommandGroup } from "@/components/ui/command";
import ProductSearchItem from "./product-search-item";
import { SearchProduct } from "@/app/(pos)/types";

interface ProductListProps {
  products: SearchProduct[];
  onSelect: (product: SearchProduct) => void;
}

export default function ProductList({ products, onSelect }: ProductListProps) {
  return (
    <CommandGroup heading="Gợi ý nhanh">
      {products.map((product) => (
        <ProductSearchItem
          key={product.productCode}
          product={product}
          onSelect={onSelect}
        />
      ))}
    </CommandGroup>
  );
}
