import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, RotateCw, Volume2 } from "lucide-react";
import { parseKeyMap, normalizeKey, type KeyMap } from "../lib/synth/keymap";
import { Synth, type Waveform } from "../lib/synth/synth";

const KEYMAP_URL = "/keymap.txt";
const WAVEFORMS: Waveform[] = ["sine", "triangle", "square", "sawtooth"];

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export default function SynthPage() {
  const [synth] = useState(() => new Synth());

  const [text, setText] = useState("");
  const [mapping, setMapping] = useState<KeyMap>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState("Loading mapping...");
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  const [waveform, setWaveform] = useState<Waveform>("triangle");

  // Keep the handlers reading the latest mapping without re-registering listeners.
  const mappingRef = useRef(mapping);
  useEffect(() => {
    mappingRef.current = mapping;
  }, [mapping]);

  const applyText = useCallback((source: string) => {
    const { map, errors: parseErrors } = parseKeyMap(source);
    setErrors(parseErrors);
    setMapping(map);
    const count = Object.keys(map).length;
    setStatus(
      parseErrors.length
        ? `Applied ${count} keys with ${parseErrors.length} error(s)`
        : `Applied ${count} keys`,
    );
    return map;
  }, []);

  const loadFromFile = useCallback(async () => {
    try {
      const res = await fetch(KEYMAP_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const source = await res.text();
      setText(source);
      applyText(source);
      setStatus((s) => `Loaded ${KEYMAP_URL}. ${s}`);
    } catch (err) {
      setStatus(`Could not load ${KEYMAP_URL}: ${(err as Error).message}`);
    }
  }, [applyText]);

  useEffect(() => {
    void loadFromFile();
  }, [loadFromFile]);

  // Keyboard handling: note on at keydown, note off at keyup.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target) || e.repeat) return;
      const key = normalizeKey(e.key);
      const frequency = mappingRef.current[key];
      if (frequency === undefined) return;

      e.preventDefault();
      synth.noteOn(key, frequency);
      setActiveKeys((prev) => new Set(prev).add(key));
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = normalizeKey(e.key);
      if (!(key in mappingRef.current)) return;
      synth.noteOff(key);
      setActiveKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    };

    // Releasing all notes if the window loses focus avoids notes getting stuck.
    const onBlur = () => {
      synth.stopAll();
      setActiveKeys(new Set());
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [synth]);

  useEffect(() => () => synth.dispose(), [synth]);

  const entries = useMemo(
    () => Object.entries(mapping).sort(([, a], [, b]) => a - b),
    [mapping],
  );

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <header className="flex items-center gap-3">
        <Keyboard className="h-6 w-6 text-blue-600" />
        <h1 className="text-2xl font-semibold">Synth</h1>
      </header>

      <p className="text-sm text-gray-600">
        Press a mapped key to play it. {status}
      </p>

      <section className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium">
          <Volume2 className="h-4 w-4" /> Waveform
          <select
            className="ml-2 rounded border px-2 py-1"
            value={waveform}
            onChange={(e) => {
              const next = e.target.value as Waveform;
              synth.setWaveform(next);
              setWaveform(next);
            }}
          >
            {WAVEFORMS.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="flex flex-wrap gap-2">
        {entries.length === 0 && (
          <span className="text-sm text-gray-500">No keys mapped yet.</span>
        )}
        {entries.map(([key, freq]) => {
          const active = activeKeys.has(key);
          return (
            <div
              key={key}
              className={`min-w-16 rounded-lg border px-3 py-2 text-center transition-colors ${
                active ? "border-blue-600 bg-blue-600 text-white" : "bg-white"
              }`}
            >
              <div className="font-mono text-lg font-semibold">{key}</div>
              <div className="text-xs opacity-80">{freq} Hz</div>
            </div>
          );
        })}
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Key mapping (flat dictionary)</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void loadFromFile()}
              className="flex items-center gap-1 rounded border px-3 py-1 text-sm hover:bg-gray-100"
            >
              <RotateCw className="h-4 w-4" /> Reload file
            </button>
            <button
              type="button"
              onClick={() => {
                applyText(text);
              }}
              className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
            >
              Apply
            </button>
          </div>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          rows={12}
          className="w-full rounded border p-3 font-mono text-sm"
        />
        {errors.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-sm text-red-600">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
