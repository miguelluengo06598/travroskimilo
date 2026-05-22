"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Sparkles, User, Eye, Brain, Mic, BookOpen, Cpu, AlertCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Character, CharacterFormData, DEFAULT_CHARACTER } from "@/lib/types";
import { useCharacterStore } from "@/stores/useCharacterStore";

type TabKey = "identidad" | "apariencia" | "personalidad" | "voz" | "background" | "ia";

const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: "identidad", label: "Identidad", icon: User },
  { key: "apariencia", label: "Apariencia", icon: Eye },
  { key: "personalidad", label: "Personalidad", icon: Brain },
  { key: "voz", label: "Voz", icon: Mic },
  { key: "background", label: "Background", icon: BookOpen },
  { key: "ia", label: "IA Config", icon: Cpu },
];

function isValidCharacter(data: CharacterFormData): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data.nombre.trim()) errors.push("El nombre es obligatorio");
  if (data.edad !== null && (data.edad < 0 || data.edad > 999)) errors.push("Edad inválida");
  if (data.temperatura < 0 || data.temperatura > 2) errors.push("Temperatura debe estar entre 0 y 2");
  return { ok: errors.length === 0, errors };
}

export default function CharacterModal() {
  const { modalOpen, modalMode, selectedCharacter, closeModal, createCharacter, updateCharacter } =
    useCharacterStore();

  const [activeTab, setActiveTab] = useState<TabKey>("identidad");
  const [form, setForm] = useState<CharacterFormData>(DEFAULT_CHARACTER);
  const [errors, setErrors] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [dirty, setDirty] = useState(false);

  // Autofill when editing
  useEffect(() => {
    if (modalMode === "edit" && selectedCharacter) {
      const { id, createdAt, updatedAt, ...rest } = selectedCharacter;
      setForm(rest);
    } else {
      setForm(DEFAULT_CHARACTER);
    }
    setErrors([]);
    setDirty(false);
    setActiveTab("identidad");
  }, [modalMode, selectedCharacter, modalOpen]);

  // Autosave draft to localStorage every 2s
  useEffect(() => {
    if (!modalOpen) return;
    const timer = setInterval(() => {
      if (dirty) {
        localStorage.setItem("virtual-ia-character-draft", JSON.stringify(form));
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [modalOpen, form, dirty]);

  // Restore draft on create
  useEffect(() => {
    if (modalMode === "create" && modalOpen) {
      const draft = localStorage.getItem("virtual-ia-character-draft");
      if (draft) {
        try {
          setForm((prev) => ({ ...prev, ...JSON.parse(draft) }));
        } catch {
          // ignore
        }
      }
    }
  }, [modalMode, modalOpen]);

  const updateField = <K extends keyof CharacterFormData>(
    field: K,
    value: CharacterFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setDirty(true);
    if (errors.length) setErrors([]);
  };

  const handleSubmit = () => {
    const validation = isValidCharacter(form);
    if (!validation.ok) {
      setErrors(validation.errors);
      toast.error("Revisa los campos obligatorios", { icon: <AlertCircle size={16} /> });
      return;
    }

    if (modalMode === "create") {
      createCharacter(form);
      toast.success(`¡${form.nombre} creado con éxito! 🎉`, { icon: <Sparkles size={16} /> });
    } else if (selectedCharacter) {
      updateCharacter(selectedCharacter.id, form);
      toast.success(`¡${form.nombre} actualizado! ✏️`);
    }

    localStorage.removeItem("virtual-ia-character-draft");
    closeModal();
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if (form.tags.includes(t)) {
      setTagInput("");
      return;
    }
    updateField("tags", [...form.tags, t]);
    setTagInput("");
  };

  const removeTag = (t: string) => {
    updateField(
      "tags",
      form.tags.filter((x) => x !== t)
    );
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const panelVariants = {
    hidden: { opacity: 0, scale: 0.96, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: "spring" as const, stiffness: 350, damping: 30 },
    },
    exit: { opacity: 0, scale: 0.96, y: 20, transition: { duration: 0.2 } },
  };

  const fieldGroup = "space-y-5";
  const labelBase = "block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5";
  const inputBase =
    "w-full rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10";
  const textareaBase =
    inputBase + " min-h-[80px] resize-y";

  return (
    <AnimatePresence>
      {modalOpen && (
        <motion.div
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          <motion.div
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/60 bg-white/95 shadow-2xl backdrop-blur-xl"
            style={{ maxHeight: "92vh" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {modalMode === "create" ? "Nuevo Personaje" : "Editar Personaje"}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {dirty ? "Borrador guardado automáticamente" : "Completa los campos para tu personaje"}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                <X size={18} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 overflow-x-auto border-b border-gray-100 px-6 py-3 scrollbar-hide">
              {tabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                      active
                        ? "bg-blue-50 text-blue-700 shadow-sm"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <tab.icon size={15} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Errors */}
            <AnimatePresence>
              {errors.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-b border-red-100 bg-red-50 px-6"
                >
                  <div className="py-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-red-700">
                      <AlertCircle size={15} />
                      Corrige los siguientes errores:
                    </div>
                    <ul className="mt-1.5 list-inside list-disc text-xs text-red-600">
                      {errors.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <AnimatePresence mode="wait">
                {activeTab === "identidad" && (
                  <motion.div
                    key="identidad"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                    className={fieldGroup}
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelBase}>Nombre completo *</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: Oscar, oso ejecutivo de Wall Street..."
                          value={form.nombre}
                          onChange={(e) => updateField("nombre", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Apodo</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: El Jefe, Oso Polar..."
                          value={form.apodo}
                          onChange={(e) => updateField("apodo", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Edad</label>
                        <input
                          type="number"
                          className={inputBase}
                          placeholder="Ej: 34"
                          value={form.edad ?? ""}
                          onChange={(e) => updateField("edad", e.target.value ? Number(e.target.value) : null)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Género</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: Masculino, Femenino, No binario..."
                          value={form.genero}
                          onChange={(e) => updateField("genero", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Ocupación</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: CEO, Chef, Detective..."
                          value={form.ocupacion}
                          onChange={(e) => updateField("ocupacion", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Nacionalidad / Origen</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: Argentino, Marte, Ciudad Gótica..."
                          value={form.nacionalidad}
                          onChange={(e) => updateField("nacionalidad", e.target.value)}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "apariencia" && (
                  <motion.div
                    key="apariencia"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                    className={fieldGroup}
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelBase}>Altura</label>
                        <input
                          className={inputBase}
                          placeholder={`Ej: 1.75m, 5'9"`}
                          value={form.altura}
                          onChange={(e) => updateField("altura", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Peso / Complexión</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: 80kg, atlético, delgado..."
                          value={form.peso}
                          onChange={(e) => updateField("peso", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Color de ojos</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: Azul hielo, miel, verde esmeralda..."
                          value={form.colorOjos}
                          onChange={(e) => updateField("colorOjos", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Color de cabello</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: Rubio cenizo, negro azabache..."
                          value={form.colorCabello}
                          onChange={(e) => updateField("colorCabello", e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelBase}>Rasgos distintivos</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Cicatriz en la ceja, tatuaje tribal, siempre lleva gafas de sol..."
                          value={form.rasgosDistintivos}
                          onChange={(e) => updateField("rasgosDistintivos", e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelBase}>Estilo de vestimenta</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Trajes a medida italiano, ropa vintage de los 80..."
                          value={form.estiloVestimenta}
                          onChange={(e) => updateField("estiloVestimenta", e.target.value)}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "personalidad" && (
                  <motion.div
                    key="personalidad"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                    className={fieldGroup}
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className={labelBase}>Arquetipo / Rol</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: El Mentor, El Bufón, El Antihéroe..."
                          value={form.arquetipo}
                          onChange={(e) => updateField("arquetipo", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Fortalezas</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Persistente, carismático, estratega nato..."
                          value={form.fortalezas}
                          onChange={(e) => updateField("fortalezas", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Debilidades</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Impulsivo, desconfiado, adicto al trabajo..."
                          value={form.debilidades}
                          onChange={(e) => updateField("debilidades", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Miedos</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: A quedarse solo, al fracaso, a las alturas..."
                          value={form.miedos}
                          onChange={(e) => updateField("miedos", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Motivaciones</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Proteger a su familia, demostrar su valía..."
                          value={form.motivaciones}
                          onChange={(e) => updateField("motivaciones", e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelBase}>Metas a largo plazo</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Convertirse en el mejor de su campo, encontrar la paz interior..."
                          value={form.metas}
                          onChange={(e) => updateField("metas", e.target.value)}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "voz" && (
                  <motion.div
                    key="voz"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                    className={fieldGroup}
                  >
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelBase}>Tono de voz</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: Grave y pausado, agudo y nervioso..."
                          value={form.tonoVoz}
                          onChange={(e) => updateField("tonoVoz", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Estilo de habla</label>
                        <input
                          className={inputBase}
                          placeholder="Ej: Formal, slang callejero, sarcástico..."
                          value={form.estiloHabla}
                          onChange={(e) => updateField("estiloHabla", e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelBase}>Frases típicas</label>
                        <textarea
                          className={textareaBase}
                          placeholder={`Ej: "Eso no se hace, socio" / "La paciencia es una virtud que no tengo"`}
                          value={form.frasesTipicas}
                          onChange={(e) => updateField("frasesTipicas", e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelBase}>Lenguaje corporal</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Cruza los brazos al defenderse, camina rápido cuando está nervioso..."
                          value={form.lenguajeCorporal}
                          onChange={(e) => updateField("lenguajeCorporal", e.target.value)}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "background" && (
                  <motion.div
                    key="background"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                    className={fieldGroup}
                  >
                    <div className="grid grid-cols-1 gap-5">
                      <div>
                        <label className={labelBase}>Historia breve</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Creció en un barrio humilde, logró escalar socialmente a base de esfuerzo..."
                          value={form.historiaBreve}
                          onChange={(e) => updateField("historiaBreve", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Familia</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Madre estricta, hermano mayor rival, sin contacto con el padre..."
                          value={form.familia}
                          onChange={(e) => updateField("familia", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Educación / Formación</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Autodidacta, doctorado en MIT, escuela de la vida..."
                          value={form.educacion}
                          onChange={(e) => updateField("educacion", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Conflictos internos</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Lucha entre ambición y lealtad, miedo a no ser suficiente..."
                          value={form.conflictosInternos}
                          onChange={(e) => updateField("conflictosInternos", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Conflictos externos</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Enemistad con un ex socio, deuda con la mafia..."
                          value={form.conflictosExternos}
                          onChange={(e) => updateField("conflictosExternos", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Relaciones clave</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Mejor amigo: Leo (el hacker). Rival: Don Vargas..."
                          value={form.relacionesClave}
                          onChange={(e) => updateField("relacionesClave", e.target.value)}
                        />
                      </div>
                      <div>
                        <label className={labelBase}>Mundo / Entorno</label>
                        <textarea
                          className={textareaBase}
                          placeholder="Ej: Nueva York 2045, un pueblo medieval fantástico..."
                          value={form.mundoEntorno}
                          onChange={(e) => updateField("mundoEntorno", e.target.value)}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "ia" && (
                  <motion.div
                    key="ia"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                    className={fieldGroup}
                  >
                    <div className="grid grid-cols-1 gap-5">
                      <div>
                        <label className={labelBase}>Instrucciones de sistema (System Prompt)</label>
                        <textarea
                          className={textareaBase + " min-h-[120px] font-mono text-xs"}
                          placeholder={`Ej: Eres un asesor financiero conservador. Usa datos reales siempre que sea posible. No des consejos especulativos.`}
                          value={form.instruccionesSistema}
                          onChange={(e) => updateField("instruccionesSistema", e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label className={labelBase}>Temperatura: {form.temperatura}</label>
                          <input
                            type="range"
                            min={0}
                            max={2}
                            step={0.1}
                            value={form.temperatura}
                            onChange={(e) => updateField("temperatura", Number(e.target.value))}
                            className="w-full accent-blue-600"
                          />
                          <div className="mt-1 flex justify-between text-[10px] text-gray-400">
                            <span>Preciso</span>
                            <span>Creativo</span>
                          </div>
                        </div>
                        <div>
                          <label className={labelBase}>Modelo preferido</label>
                          <select
                            className={inputBase}
                            value={form.modeloPreferido}
                            onChange={(e) => updateField("modeloPreferido", e.target.value)}
                          >
                            <option value="gpt-4o">GPT-4o</option>
                            <option value="gpt-4o-mini">GPT-4o Mini</option>
                            <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                            <option value="gemini-1-5-pro">Gemini 1.5 Pro</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className={labelBase}>Tags</label>
                        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-gray-50/80 px-3 py-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/10">
                          {form.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700"
                            >
                              {tag}
                              <button
                                onClick={() => removeTag(tag)}
                                className="rounded-full hover:bg-blue-200"
                              >
                                <X size={12} />
                              </button>
                            </span>
                          ))}
                          <input
                            className="min-w-[80px] flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-gray-400"
                            placeholder="Añade tag + Enter"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addTag();
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
              <button
                onClick={closeModal}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                Cancelar
              </button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-colors hover:bg-blue-700"
              >
                <Save size={16} />
                {modalMode === "create" ? "Crear personaje" : "Guardar cambios"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
