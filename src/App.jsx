import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// React Animation Studio
// Single-file demo App (App.jsx) — drop into a Vite/CRA + Tailwind project.
// Features:
// - Upload or choose a "model" (image/SVG)
// - Create multiple animations (name, duration, transform presets)
// - Size constraints enforced (max width / height)
// - Preview and display animations on Home grid
// - Persist animations to localStorage

const DEFAULT_MODELS = [
  { id: "emoji-rocket", name: "Rocket", src: "data:image/svg+xml;utf8,\n<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><path fill='%23ff6b6b' d='M32 2s-8 8-10 12c-3 6 0 14 0 14s8 1 10-2 0-10 0-10 2-7 0-14C34 10 32 2 32 2z'/></svg>" },
  { id: "emoji-star", name: "Star", src: "data:image/svg+xml;utf8,\n<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path fill='%23ffd166' d='M12 .587l3.668 7.431L23.5 9.75l-5.666 5.524L19.336 24 12 19.897 4.664 24l1.502-8.726L.5 9.75l7.832-1.732z'/></svg>" }
];

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export default function App() {
  const [models, setModels] = useState(DEFAULT_MODELS);
  const [animations, setAnimations] = useState([]);
  const [form, setForm] = useState({
    name: "",
    modelId: DEFAULT_MODELS[0].id,
    duration: 2,
    easing: "easeInOut",
    transform: "float",
    width: 120,
    height: 120,
  });

  // load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("react-animation-studio.v1");
    if (saved) {
      const parsed = JSON.parse(saved);
      setAnimations(parsed.animations || []);
      if (parsed.models) setModels(parsed.models.concat(DEFAULT_MODELS));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "react-animation-studio.v1",
      JSON.stringify({ animations, models })
    );
  }, [animations, models]);

  const onUploadModel = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Please upload an image or SVG.");
    const reader = new FileReader();
    reader.onload = () => {
      const id = uid();
      const newModel = { id, name: file.name, src: reader.result };
      setModels((m) => [newModel, ...m]);
      setForm((f) => ({ ...f, modelId: id }));
    };
    reader.readAsDataURL(file);
  };

  const addAnimation = () => {
    // validate size constraints
    const maxW = 400;
    const maxH = 400;
    if (form.width > maxW || form.height > maxH) {
      return alert(`Size must be <= ${maxW} x ${maxH}px.`);
    }
    const newAnim = {
      id: uid(),
      name: form.name || `Anim ${animations.length + 1}`,
      modelId: form.modelId,
      duration: Number(form.duration),
      easing: form.easing,
      transform: form.transform,
      width: Number(form.width),
      height: Number(form.height),
      createdAt: Date.now(),
    };
    setAnimations((a) => [newAnim, ...a]);
    setForm((f) => ({ ...f, name: "", width: 120, height: 120 }));
  };

  const removeAnimation = (id) => setAnimations((a) => a.filter((x) => x.id !== id));

  const duplicate = (id) => {
    const found = animations.find((a) => a.id === id);
    if (!found) return;
    const copy = { ...found, id: uid(), name: found.name + " (copy)" };
    setAnimations((a) => [copy, ...a]);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">React Animation Studio</h1>
          <div className="text-sm text-slate-600">Create & preview animations — saves to localStorage</div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <section className="col-span-1 bg-white p-4 rounded-2xl shadow">
            <h2 className="font-semibold mb-2">New animation</h2>
            <label className="block text-xs text-slate-500 mb-1">Choose model (upload allowed)</label>
            <div className="flex gap-2 overflow-x-auto mb-3">
              {models.map((m) => (
                <button
                  key={m.id}
                  className={`p-1 rounded border ${form.modelId === m.id ? "ring-2 ring-offset-2" : ""}`}
                  onClick={() => setForm((f) => ({ ...f, modelId: m.id }))}
                >
                  <img src={m.src} alt={m.name} className="w-12 h-12 object-contain" />
                </button>
              ))}
              <label className="p-1 rounded border flex items-center justify-center cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={onUploadModel} />
                <span className="text-xs">Upload</span>
              </label>
            </div>

            <label className="block text-xs text-slate-500">Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full p-2 border rounded mb-2" placeholder="My floaty rocket" />

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-500">Width (px)</label>
                <input type="number" value={form.width} onChange={(e) => setForm({ ...form, width: Number(e.target.value) })} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="text-xs text-slate-500">Height (px)</label>
                <input type="number" value={form.height} onChange={(e) => setForm({ ...form, height: Number(e.target.value) })} className="w-full p-2 border rounded" />
              </div>
            </div>

            <label className="text-xs text-slate-500 mt-3">Duration (s)</label>
            <input type="number" value={form.duration} step="0.1" min="0.2" onChange={(e) => setForm({ ...form, duration: e.target.value })} className="w-full p-2 border rounded mb-2" />

            <label className="text-xs text-slate-500">Easing</label>
            <select value={form.easing} onChange={(e) => setForm({ ...form, easing: e.target.value })} className="w-full p-2 border rounded mb-2">
              <option value="linear">linear</option>
              <option value="easeIn">easeIn</option>
              <option value="easeOut">easeOut</option>
              <option value="easeInOut">easeInOut</option>
            </select>

            <label className="text-xs text-slate-500">Transform preset</label>
            <select value={form.transform} onChange={(e) => setForm({ ...form, transform: e.target.value })} className="w-full p-2 border rounded mb-3">
              <option value="float">Float (y oscillation)</option>
              <option value="spin">Spin</option>
              <option value="zoom">Zoom</option>
              <option value="path">Path (horizontal loop)</option>
            </select>

            <div className="flex gap-2">
              <button onClick={addAnimation} className="px-4 py-2 rounded bg-sky-600 text-white">Add</button>
              <button onClick={() => { setForm({ ...form, name: "", width: 120, height: 120 }); }} className="px-4 py-2 rounded border">Reset</button>
            </div>

            <div className="mt-4 text-xs text-slate-500">
              Size constraints: max 400 x 400 px. Use SVGs or transparent PNGs for best results.
            </div>
          </section>

          {/* Preview */}
          <section className="col-span-1 lg:col-span-2 bg-white p-4 rounded-2xl shadow">
            <h2 className="font-semibold mb-3">Home / Gallery</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <AnimatePresence>
                {animations.map((anim) => (
                  <AnimationCard
                    key={anim.id}
                    animation={anim}
                    model={models.find((m) => m.id === anim.modelId)}
                    onDelete={() => removeAnimation(anim.id)}
                    onDuplicate={() => duplicate(anim.id)}
                  />
                ))}
              </AnimatePresence>
              {animations.length === 0 && (
                <div className="text-slate-500 col-span-full">No animations yet — add one from the left panel.</div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function AnimationCard({ animation, model, onDelete, onDuplicate }) {
  const controls = useRef(null);
  if (!model) return null;

  const style = { width: animation.width + "px", height: animation.height + "px" };

  const variants = getVariants(animation.transform, animation.duration, animation.easing);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="bg-white p-3 rounded-lg border"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-medium">{animation.name}</div>
        <div className="text-xs text-slate-500">{animation.duration}s</div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-0" style={{ minWidth: animation.width }}>
          <motion.div
            style={style}
            variants={variants}
            animate="animate"
            initial="initial"
            transition={{ duration: animation.duration, repeat: Infinity, ease: animation.easing }}
            className="flex items-center justify-center"
          >
            <img src={model.src} alt={model.name} style={{ maxWidth: "100%", maxHeight: "100%" }} />
          </motion.div>
        </div>
        <div className="flex-1">
          <div className="text-xs text-slate-600 mb-2">Preset: {animation.transform}</div>
          <div className="flex gap-2">
            <button onClick={onDuplicate} className="px-3 py-1 rounded border text-xs">Duplicate</button>
            <button onClick={onDelete} className="px-3 py-1 rounded border text-xs">Delete</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function getVariants(transform, duration, easing) {
  switch (transform) {
    case "spin":
      return {
        initial: { rotate: 0 },
        animate: { rotate: 360 * (duration / Math.max(0.5, duration)) },
      };
    case "zoom":
      return {
        initial: { scale: 0.8 },
        animate: { scale: [0.9, 1.05, 0.95, 1], transition: { duration } },
      };
    case "path":
      return {
        initial: { x: -20 },
        animate: { x: [ -20, 20, -20 ], transition: { duration } },
      };
    case "float":
    default:
      return {
        initial: { y: 0 },
        animate: { y: [0, -12, 0], transition: { duration } },
      };
  }
}
