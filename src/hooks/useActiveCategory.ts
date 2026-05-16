"use client";

import { useCallback, useEffect, useState } from "react";

export function useActiveCategory(categoryIds: string[]) {
  const [activeId, setActiveId] = useState(categoryIds[0] ?? "");

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(`category-${id}`);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top, behavior: "smooth" });
    setActiveId(id);
  }, []);

  useEffect(() => {
    if (!categoryIds.length) return;

    const observers: IntersectionObserver[] = [];

    categoryIds.forEach((id) => {
      const el = document.getElementById(`category-${id}`);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(id);
        },
        { rootMargin: "-100px 0px -60% 0px", threshold: 0.1 },
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [categoryIds]);

  return { activeId, scrollTo };
}
