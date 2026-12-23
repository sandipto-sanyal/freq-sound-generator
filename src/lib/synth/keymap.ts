// Parses a flat text dictionary of keys to frequencies (Hz).
//
// Accepted format (one entry per line, or separated by commas):
//   # comment lines start with '#'
//   a: 440
//   s = 493.88
//   "space": 261.63
//   { "k": 523.25, "l": 587.33 }        <- braces are ignored, so JSON-like text works too
//
// Keys are matched case-insensitively against KeyboardEvent.key, e.g. "a", ";", "1", "space".

export type KeyMap = Record<string, number>;

export type ParseResult = {
  map: KeyMap;
  errors: string[];
};

const MIN_HZ = 1;
const MAX_HZ = 20000;

export function parseKeyMap(text: string): ParseResult {
  const map: KeyMap = {};
  const errors: string[] = [];

  text.split(/\r?\n/).forEach((rawLine, lineIndex) => {
    const lineNumber = lineIndex + 1;

    // Whole-line comments start with '#'; trailing "  # note" comments are stripped.
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) return;
    const content = line.replace(/\s+#.*$/, "").replace(/[{}]/g, " ");

    // Commas separate entries on the same line, e.g. { "a": 440, "s": 493.88 }.
    for (const raw of content.split(",")) {
      const entry = raw.trim();
      if (!entry) continue;

      const match = entry.match(/^["']?(.+?)["']?\s*[:=]\s*([0-9]*\.?[0-9]+)\s*(?:hz)?$/i);
      if (!match) {
        errors.push(`Line ${lineNumber}: could not read "${entry}"`);
        continue;
      }

      const key = match[1].trim().toLowerCase();
      const frequency = Number(match[2]);

      if (!key) {
        errors.push(`Line ${lineNumber}: missing key`);
        continue;
      }
      if (!(frequency >= MIN_HZ && frequency <= MAX_HZ)) {
        errors.push(`Line ${lineNumber}: frequency for "${key}" must be between ${MIN_HZ} and ${MAX_HZ} Hz`);
        continue;
      }

      map[key] = frequency;
    }
  });

  return { map, errors };
}

// Normalises a keyboard event key into the form used in the mapping.
export function normalizeKey(key: string): string {
  return key === " " ? "space" : key.toLowerCase();
}
