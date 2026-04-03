"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePosBreadcrumbs } from "./use-pos-breadcrumbs";

export default function PosBreadcrumbs() {
  const breadcrumbs = usePosBreadcrumbs();

  return (
    <nav className="flex items-center space-x-1 text-sm text-muted-foreground">
      {breadcrumbs.map((item, index) => (
        <React.Fragment key={item.href}>
          {index === 0 ? (
            <Link
              href={item.href || ""}
              className={`flex items-center hover:text-foreground transition-colors ${
                item.active ? "text-foreground font-medium" : ""
              }`}
            >
              <Home className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              href={item.href || ""}
              className={`hover:text-foreground transition-colors ${
                item.active ? "text-foreground font-medium" : ""
              }`}
            >
              {item.label}
            </Link>
          )}
          {index < breadcrumbs.length - 1 && (
            <ChevronRight className="h-4 w-4" />
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
