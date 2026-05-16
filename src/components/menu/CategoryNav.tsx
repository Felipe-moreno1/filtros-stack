"use client";

import { motion } from "framer-motion";
import type { Category } from "@/types/menu";

type Props = {
  categories: Category[];
  activeId: string;
  primaryColor: string;
  onSelect: (id: string) => void;
};

export function CategoryNav({ categories, activeId, primaryColor, onSelect }: Props) {
  return (
    <nav
      className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md"
      aria-label="Categorías del menú"
    >
      <div className="mx-auto flex max-w-3xl gap-1 overflow-x-auto px-3 py-2.5 scrollbar-none">
        {categories.map((cat) => {
          const isActive = cat.id === activeId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className="relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                color: isActive ? primaryColor : undefined,
                outlineColor: primaryColor,
              }}
              aria-current={isActive ? "true" : undefined}
            >
              {isActive && (
                <motion.span
                  layoutId="active-tab"
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: `${primaryColor}18` }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{cat.name}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
