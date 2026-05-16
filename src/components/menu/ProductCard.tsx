"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { formatPrice, type MenuItem } from "@/types/menu";

type Props = {
  item: MenuItem;
  primaryColor: string;
  index: number;
  showPrices?: boolean;
  showAllergens?: boolean;
};

export function ProductCard({
  item,
  primaryColor,
  index,
  showPrices = true,
  showAllergens = true,
}: Props) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      className="group flex gap-3 rounded-2xl border border-zinc-100 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt=""
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="96px"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-2xl text-white"
            style={{ backgroundColor: primaryColor }}
            aria-hidden
          >
            {item.name.charAt(0)}
          </div>
        )}
        {item.is_featured && (
          <span className="absolute left-1 top-1 rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-950">
            Top
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          <h3 className="font-semibold text-zinc-900">{item.name}</h3>
          {item.description && (
            <p className="mt-1 line-clamp-2 text-sm text-zinc-500">{item.description}</p>
          )}
          {showAllergens && item.allergens && item.allergens.length > 0 && (
            <p className="mt-1 text-xs text-zinc-400">
              Alérgenos: {item.allergens.join(", ")}
            </p>
          )}
        </div>
        {showPrices && (
          <p className="mt-2 text-lg font-bold" style={{ color: primaryColor }}>
            {formatPrice(item.price_cents, item.currency)}
          </p>
        )}
      </div>
    </motion.article>
  );
}
