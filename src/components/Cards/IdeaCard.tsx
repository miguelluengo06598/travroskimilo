"use client";

import { motion } from "framer-motion";
import { Pencil, Copy, Trash2, Lightbulb, Users } from "lucide-react";
import { Idea, CATEGORY_COLORS } from "@/lib/types";

interface IdeaCardProps {
  idea: Idea;
  index: number;
  onEdit: (idea: Idea) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function IdeaCard({
  idea,
  index,
  onEdit,
  onDuplicate,
  onDelete,
}: IdeaCardProps) {
  const colors = CATEGORY_COLORS[idea.category];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 14, scale: 0.98 }}
      transition={{
        type: "spring" as const,
        stiffness: 300,
        damping: 24,
        delay: index * 0.03,
      }}
      whileHover={{ scale: 1.015, transition: { duration: 0.2 } }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-md"
    >
      {/* Top row: category + actions */}
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold ${colors.bg} ${colors.text} ${colors.border}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
          {idea.category.charAt(0).toUpperCase() + idea.category.slice(1)}
        </span>
        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onEdit(idea)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
            aria-label="Editar idea"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDuplicate(idea.id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            aria-label="Duplicar idea"
          >
            <Copy size={14} />
          </button>
          <button
            onClick={() => onDelete(idea.id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
            aria-label="Eliminar idea"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Concept */}
      <p className="mt-3 text-sm font-semibold leading-snug text-gray-900 line-clamp-2">
        {idea.concept}
      </p>

      {/* Hook */}
      {idea.hook && (
        <p className="mt-2 text-xs italic leading-relaxed text-gray-500 line-clamp-2">
          "{idea.hook}"
        </p>
      )}

      {/* Meta */}
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3">
        {idea.characters && (
          <span className="flex items-center gap-1 text-[11px] text-gray-500">
            <Users size={11} />
            {idea.characters}
          </span>
        )}
        {idea.reference && (
          <span className="flex items-center gap-1 text-[11px] text-gray-500">
            <Lightbulb size={11} />
            Ref
          </span>
        )}
        <span className="ml-auto text-[10px] text-gray-400">
          {new Date(idea.createdAt).toLocaleDateString("es-ES", {
            day: "numeric",
            month: "short",
          })}
        </span>
      </div>
    </motion.div>
  );
}
