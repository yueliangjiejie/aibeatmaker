"use client";

import { useCallback } from "react";
import { PRESETS } from "../../lib/beat/presets";
import { formatMessage, type UiStrings } from "../../lib/ui-strings";

type PresetItem = { title: string; body: string };

/** The four starter drum patterns. One press loads the pattern, tempo, swing
 * and kit into the deck above. */
export default function PatternPresets({ items, strings: t }: { items: PresetItem[]; strings: UiStrings }) {
  const load = useCallback((id: string) => {
    window.dispatchEvent(new CustomEvent("beatmaker:load-preset", { detail: id }));
    document.getElementById("beatmaker-deck")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="pattern-cards">
      {PRESETS.map((preset, i) => {
        const item = items[i];
        if (!item) return null;
        return (
          <article className="pattern-card" key={preset.id}>
            <h3>{item.title}</h3>
            <p className="card-meta">
              {preset.bpm} BPM, swing {preset.swing}%
            </p>
            <p className="card-body">{item.body}</p>
            <div>
              <button
                type="button"
                className="btn btn-secondary btn-small"
                aria-label={formatMessage(t.presetAria, { name: preset.name })}
                onClick={() => load(preset.id)}
              >
                {t.presetLoad}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
