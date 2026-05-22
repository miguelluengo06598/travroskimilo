"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { BACKGROUNDS } from "@/lib/types";

interface BackgroundSelectorProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function BackgroundSelector({ selectedId, onSelect }: BackgroundSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {BACKGROUNDS.map((bg) => {
        const isSelected = selectedId === bg.id;
        return (
          <motion.button
            key={bg.id}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onSelect(bg.id)}
            className={`relative flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition-all ${
              isSelected
                ? "border-blue-500 shadow-md shadow-blue-500/10"
                : "border-transparent hover:border-gray-200"
            }`}
          >
            <div
              className="h-14 w-full rounded-xl shadow-inner"
              style={{ background: bg.style }}
            />
            <span className="text-[11px] font-medium text-gray-600">{bg.name}</span>
            {isSelected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm"
              >
                <Check size={10} strokeWidth={3} />
              </motion.div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
