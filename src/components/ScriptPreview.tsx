"use client";

import { motion } from "framer-motion";
import { Play, Pause, Volume2, Heart, MessageCircle, Share2 } from "lucide-react";
import { useCharacterStore } from "@/stores/useCharacterStore";
import { BACKGROUNDS, PLATFORMS, Platform, ScriptFormData } from "@/lib/types";
import { useState } from "react";

interface ScriptPreviewProps {
  script: ScriptFormData;
}

export default function ScriptPreview({ script }: ScriptPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const { characters } = useCharacterStore();

  const bg = BACKGROUNDS.find((b) => b.id === script.backgroundId) || BACKGROUNDS[0];
  const platform = PLATFORMS.find((p) => p.id === script.platform) || PLATFORMS[0];
  const character = characters.find((c) => c.id === script.characterId);

  const aspectClass =
    platform.id === "facebook" ? "aspect-[4/5]" : "aspect-[9/16]";

  // Parse script content into segments for nicer display
  const segments = script.content
    .split(/\n{2,}/)
    .filter(Boolean)
    .slice(0, 6);

  return (
    <div className="flex flex-col items-center">
      {/* Phone Frame */}
      <div className="relative rounded-[2.5rem] border-[6px] border-gray-800 bg-gray-800 p-2 shadow-2xl shadow-gray-900/30">
        {/* Notch */}
        <div className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-b-xl bg-gray-800" />

        {/* Screen */}
        <div
          className={`relative overflow-hidden rounded-[2rem] ${aspectClass} w-56 sm:w-64 bg-white`}
        >
          {/* Background */}
          <div
            className="absolute inset-0"
            style={{ background: bg.style }}
          />

          {/* Platform header */}
          <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between px-3 pt-7">
            <span className="rounded-md bg-black/20 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-md">
              {platform.label}
            </span>
            <div className="flex gap-1">
              <div className="h-1.5 w-1.5 rounded-full bg-white/80" />
              <div className="h-1.5 w-1.5 rounded-full bg-white/80" />
              <div className="h-1.5 w-1.5 rounded-full bg-white/80" />
            </div>
          </div>

          {/* Content */}
          <div className="relative flex h-full flex-col justify-between px-3 pb-4 pt-14">
            <div className="space-y-2 overflow-hidden">
              {character && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/30 text-[9px] font-bold text-white backdrop-blur-sm">
                    {character.nombre.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-[10px] font-semibold text-white/90 drop-shadow">
                    @{character.apodo || character.nombre.replace(/\s/g, "")}
                  </span>
                </motion.div>
              )}

              {script.title && (
                <motion.h4
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs font-bold leading-tight drop-shadow-sm"
                  style={{ color: bg.textColor }}
                >
                  {script.title}
                </motion.h4>
              )}

              <div className="space-y-1.5">
                {segments.map((seg, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="text-[10px] leading-snug drop-shadow-sm"
                    style={{ color: bg.textColor }}
                  >
                    {seg.length > 80 ? seg.slice(0, 80) + "…" : seg}
                  </motion.p>
                ))}
              </div>

              {script.music && (
                <div className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-1 backdrop-blur-md">
                  <Volume2 size={9} className="text-white" />
                  <span className="text-[9px] text-white">{script.music}</span>
                </div>
              )}
            </div>

            {/* Bottom UI mock */}
            <div className="flex items-end justify-between">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1 text-white drop-shadow">
                  <Heart size={14} fill="white" />
                  <span className="text-[9px] font-semibold">12.4k</span>
                </div>
                <div className="flex items-center gap-1 text-white drop-shadow">
                  <MessageCircle size={14} />
                  <span className="text-[9px] font-semibold">482</span>
                </div>
                <div className="flex items-center gap-1 text-white drop-shadow">
                  <Share2 size={14} />
                  <span className="text-[9px] font-semibold">Share</span>
                </div>
              </div>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-transform hover:scale-110"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Home indicator */}
        <div className="mx-auto mt-2 h-1 w-20 rounded-full bg-gray-600" />
      </div>

      {/* Meta info below phone */}
      <div className="mt-4 text-center">
        <p className="text-xs font-medium text-gray-500">
          {platform.label} · {platform.ratio}
        </p>
        {script.duration && (
          <p className="text-[11px] text-gray-400">Duración estimada: {script.duration}</p>
        )}
      </div>
    </div>
  );
}
