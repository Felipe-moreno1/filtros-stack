"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { Tenant } from "@/types/menu";

type Props = {
  tenant: Tenant;
};

export function MenuHeader({ tenant }: Props) {
  const fallbackBg = `linear-gradient(135deg, ${tenant.primary_color} 0%, ${tenant.accent_color} 100%)`;

  return (
    <header className="relative overflow-hidden">
      <div className="absolute inset-0" aria-hidden>
        {tenant.banner_url ? (
          <Image
            src={tenant.banner_url}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        ) : (
          <div className="h-full w-full" style={{ background: fallbackBg }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto flex max-w-3xl flex-col items-center px-4 pb-10 pt-16 text-center text-white sm:pt-20"
      >
        {tenant.logo_url ? (
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative mb-4 h-20 w-20 overflow-hidden rounded-2xl border-2 border-white/25 shadow-xl sm:h-24 sm:w-24"
          >
            <Image src={tenant.logo_url} alt="" fill className="object-cover" sizes="96px" />
          </motion.div>
        ) : (
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/25 bg-white/10 text-3xl font-bold backdrop-blur">
            {tenant.name.charAt(0)}
          </div>
        )}

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{tenant.name}</h1>
        {tenant.tagline && (
          <p className="mt-2 max-w-md text-sm text-white/90 sm:text-base">{tenant.tagline}</p>
        )}
      </motion.div>
    </header>
  );
}
