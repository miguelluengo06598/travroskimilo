"use client";

import { motion } from "framer-motion";
import { Pencil, Trash2, User, Tag, Sparkles, Calendar } from "lucide-react";
import { Character } from "@/lib/types";
import { useCharacterStore } from "@/stores/useCharacterStore";

interface CharacterCardProps {
  character: Character;
  index: number;
}

export default function CharacterCard({ character, index }: CharacterCardProps) {
  const { openEditModal, deleteCharacter } = useCharacterStore();

  const handleDelete = () => {
    if (typeof window !== "undefined") {
      const ok = window.confirm(`¿Eliminar a "${character.nombre}" permanentemente?`);
      if (ok) {
        deleteCharacter(character.id);
      }
    }
  };

  const initials = character.nombre
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const avatarGradient = [
    "from-blue-400 to-blue-600",
    "from-emerald-400 to-emerald-600",
    "from-violet-400 to-violet-600",
    "from-amber-400 to-amber-600",
    "from-rose-400 to-rose-600",
    "from-cyan-400 to-cyan-600",
  ][index % 6];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 12 }}
      transition={{ type: "spring" as const, stiffness: 300, damping: 24, delay: index * 0.04 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/60 bg-white/70 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-lg hover:shadow-blue-900/5"
    >
      {/* Gradient top accent */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${avatarGradient}`} />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${avatarGradient} text-lg font-bold text-white shadow-md`}
            >
              {initials || <User size={20} />}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-gray-900">{character.nombre}</h3>
              <p className="truncate text-xs text-gray-500">
                {character.apodo || character.arquetipo || character.ocupacion || "Sin rol definido"}
              </p>
            </div>
          </div>
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              onClick={() => openEditModal(character)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
              title="Editar"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={handleDelete}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
              title="Eliminar"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {character.arquetipo && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Sparkles size={13} className="shrink-0 text-blue-500" />
              <span className="truncate">{character.arquetipo}</span>
            </div>
          )}
          {character.ocupacion && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <User size={13} className="shrink-0 text-emerald-500" />
              <span className="truncate">{character.ocupacion}</span>
            </div>
          )}
          {character.edad !== null && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Calendar size={13} className="shrink-0 text-violet-500" />
              <span>{character.edad} años</span>
            </div>
          )}
        </div>

        {character.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {character.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600"
              >
                <Tag size={9} />
                {tag}
              </span>
            ))}
            {character.tags.length > 4 && (
              <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                +{character.tags.length - 4}
              </span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
