"use client";

import { useState } from "react";

import { BuiltLabel } from "@/components/fg/Built";
import type { Built, BuiltKind } from "@/content/built";

type SectionGroup = {
  kind: BuiltKind;
  label: string;
  note: string;
  items: Built[];
  liveCount: number;
};

type Props = {
  groups: SectionGroup[];
  totalCount: number;
};

export default function WorkExplorer({ groups, totalCount }: Props) {
  const [selected, setSelected] = useState<"all" | BuiltKind>("all");

  const visibleGroups = selected === "all" ? groups : groups.filter((g) => g.kind === selected);
  const shownCount = visibleGroups.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <section aria-labelledby="catalogue-heading">
      <div className="fga-filter-bar">
        <div>
          <h2 className="fg-h2" id="catalogue-heading">
            Complete work record.
          </h2>
          <p className="fga-filter-count" aria-live="polite">
            Showing {shownCount} of {totalCount} tracked builds
          </p>
        </div>

        <div className="fga-segments" role="tablist" aria-label="Filter work by category">
          <button
            type="button"
            role="tab"
            className="fga-segment"
            aria-selected={selected === "all"}
            onClick={() => setSelected("all")}
          >
            All ({totalCount})
          </button>
          {groups.map((g) => (
            <button
              key={g.kind}
              type="button"
              role="tab"
              className="fga-segment"
              aria-selected={selected === g.kind}
              onClick={() => setSelected(g.kind)}
            >
              {g.label} ({g.items.length})
            </button>
          ))}
        </div>
      </div>

      <div className="fga-tray">
        {visibleGroups.map((g) => (
          <section key={g.kind} className="fga-row" aria-labelledby={`k-${g.kind}`}>
            <div className="fga-row__side">
              <p className="fga-kick">
                {g.items.length} {g.items.length === 1 ? "piece" : "pieces"} · {g.liveCount} live
              </p>
              <h3 className="fga-row__h" id={`k-${g.kind}`}>
                {g.label}
              </h3>
              <p className="fg-muted fga-row__note">{g.note}</p>
            </div>
            <ul className="fga-labels">
              {g.items.map((b) => (
                <li key={b.id}>
                  <BuiltLabel b={b} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
