import { Clock, CheckCircle2, Video } from "lucide-react";
import { ScriptStatus } from "./types";

export const STATUS_CONFIG: Record<
  ScriptStatus,
  { label: string; icon: typeof Clock; color: string; bg: string }
> = {
  draft: {
    label: "Borrador",
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-200",
  },
  ready: {
    label: "Listo para grabar",
    icon: CheckCircle2,
    color: "text-emerald-600",
    bg: "bg-emerald-50 border-emerald-200",
  },
  recorded: {
    label: "Grabado",
    icon: Video,
    color: "text-blue-600",
    bg: "bg-blue-50 border-blue-200",
  },
};
