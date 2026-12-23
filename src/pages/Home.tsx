import { Link } from "react-router-dom";

const sectionClass = "space-y-3";
const headingClass = "text-xl font-semibold";
const codeBlockClass =
  "overflow-x-auto rounded-lg border bg-gray-50 p-4 font-mono text-sm leading-relaxed";
const inlineCodeClass = "rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl space-y-10 p-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold">Frequency Sound Generator</h1>
        <p className="text-gray-700">
          A browser synthesizer that plays a tone through your speakers when you press a key.
          Which key plays which frequency is set by a plain text dictionary that you can edit at any time.
        </p>
        <Link
          to="/synth"
          className="inline-block rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Open the Synth
        </Link>
      </header>

      <section className={sectionClass}>
        <h2 className={headingClass}>Quick start</h2>
        <ol className="list-decimal space-y-2 pl-6 text-gray-700">
          <li>Open the <strong>Synth</strong> page from the navigation bar.</li>
          <li>Click anywhere on the page once. Browsers only allow sound after a user action.</li>
          <li>Press a mapped key, for example <kbd className={inlineCodeClass}>a</kbd>, to hear its tone.
            Press several keys together to play chords.</li>
          <li>The highlighted tile shows which key is sounding. Release the key to stop the note.</li>
        </ol>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Key mapping</h2>
        <p className="text-gray-700">
          The mapping is a flat dictionary of <em>key → frequency in Hz</em>. It is stored in
          <span className={inlineCodeClass}> public/keymap.txt</span> and loaded when the Synth page opens.
          The same text can also be edited directly in the text box on the Synth page.
        </p>

        <h3 className="font-medium">Format</h3>
        <ul className="list-disc space-y-1 pl-6 text-gray-700">
          <li>One entry per line, written as <span className={inlineCodeClass}>key: frequency</span>. <span className={inlineCodeClass}>=</span> also works.</li>
          <li>Frequencies are in hertz and must be between 1 and 20000.</li>
          <li>Keys are case-insensitive. Use <span className={inlineCodeClass}>space</span> for the space bar.</li>
          <li>Lines starting with <span className={inlineCodeClass}>#</span> are comments. A <span className={inlineCodeClass}># note</span> after an entry is also ignored.</li>
          <li>JSON-style input works too, for example <span className={inlineCodeClass}>{'{ "k": 523.25, "l": 587.33 }'}</span>.</li>
        </ul>

        <pre className={codeBlockClass}>{`# comments start with #
a: 261.63   # C4
s: 293.66   # D4
h: 440      # A4
space: 220
;: 659.25`}</pre>

        <h3 className="font-medium">Editing the mapping</h3>
        <ol className="list-decimal space-y-1 pl-6 text-gray-700">
          <li>Change the text in the box on the Synth page and click <strong>Apply</strong>, or</li>
          <li>edit <span className={inlineCodeClass}>public/keymap.txt</span> and click <strong>Reload file</strong>.</li>
        </ol>
        <p className="text-gray-700">
          Any error, such as an unreadable line or an out-of-range frequency, is listed under the box with its line number.
          Valid entries still apply, so you can fix the rest without losing the working keys.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Finding frequencies</h2>
        <p className="text-gray-700">
          Equal temperament uses A4 = 440 Hz. For a note <em>n</em> semitones away from A4 the frequency is:
        </p>
        <pre className={codeBlockClass}>f = 440 × 2<sup>n / 12</sup></pre>
        <p className="text-gray-700">
          For example, C4 is 9 semitones below A4, which gives 261.63 Hz. The default
          <span className={inlineCodeClass}> keymap.txt</span> is one octave of these notes, C4 to E5, on the home row.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Controls</h2>
        <ul className="list-disc space-y-1 pl-6 text-gray-700">
          <li><strong>Waveform</strong> selects sine, triangle, square, or sawtooth. Square and sawtooth are brighter; sine is the purest tone.</li>
          <li><strong>Key tiles</strong> list every mapped key, sorted from lowest to highest frequency.</li>
          <li>Notes stop automatically if the window loses focus, so no sound gets stuck.</li>
        </ul>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Troubleshooting</h2>
        <ul className="list-disc space-y-2 pl-6 text-gray-700">
          <li><strong>No sound:</strong> click the page once, then check the system volume and output device.</li>
          <li><strong>A key does nothing:</strong> make sure it is listed on the Synth page. Keys shown as errors were not applied.</li>
          <li><strong>Keys type into a text box instead of playing:</strong> click outside the text box first. Key presses are ignored while a text field has focus.</li>
        </ul>
      </section>
    </main>
  );
}
