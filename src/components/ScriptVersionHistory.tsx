"use client";

import { motion, AnimatePresence } from "framer-motion";
import { History, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { ScriptVersion } from "@/lib/types";

interface ScriptVersionHistoryProps {
  versions: ScriptVersion[];
  onRestore: (versionId: string) => void;
}

export default function ScriptVersionHistory({
  versions,
  onRestore,
}: ScriptVersionHistoryProps) {
  const [open, setOpen] = useState(false);

  if (versions.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 shadow-sm transition-colors hover:border-blue-300 hover:text-blue-600"
      >
        <History size={13} />
        Historial ({versions.length})
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:h-auto sm:w-auto sm:bg-transparent sm:backdrop-blur-none"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ type: "spring" as const, stiffness: 400, damping: 28 }}
              className="fixed inset-x-4 top-20 z-40 rounded-2xl border border-gray-200/80 bg-white/95 p-4 shadow-xl backdrop-blur-xl sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-80 sm:min-w-0"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Últimas versiones
                </span>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="space-y-2">
                {versions.map((v, i) => (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50/80 p-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                      <span className="text-[10px] font-bold">v{versions.length - i}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-gray-800">{v.title}</p>
                      <p className="text-[10px] text-gray-500">
                        {new Date(v.createdAt).toLocaleString("es-ES", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        onRestore(v.id);
                        setOpen(false);
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                      title="Restaurar versión"
                    >
                      <RotateCcw size={14} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
