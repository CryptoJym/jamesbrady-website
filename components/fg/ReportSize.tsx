"use client";

import { useState } from "react";
import reports from "./ResponseSizes.json";
import s from "./ReportSize.module.css";

const labels = ["Large text with image", "Large text only", "Short text", "One character", "One character with image", "Medium text with image"];
const number = (n: number) => n.toLocaleString("en-US");

function Total({ title, total, max, requests }: { title: string; total: number; max: number; requests: number }) {
  return (
    <div className={s.total}>
      <div className={s.row}>
        <span>{title} · {requests} {requests === 1 ? "request" : "requests"}</span>
        <b>{number(total)} bytes</b>
      </div>
      <div className={s.track} aria-hidden="true">
        <div style={{ width: (100 * total) / max + "%" }} />
      </div>
    </div>
  );
}

export function ReportSize() {
  const [index, setIndex] = useState(0);
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [compressed, setCompressed] = useState(false);
  const r = reports[index];
  const unit = compressed ? 1 : 0;
  const before = r.old[unit];
  const after = r.summary[unit] + (a ? r.a[unit] : 0) + (b ? r.b[unit] : 0);
  const max = Math.max(before, after);
  const example = (small: boolean) => {
    setIndex(small ? 3 : 0);
    setA(small);
    setB(small);
    setCompressed(small);
  };
  return (
    <section id="report-size" className={s.panel} aria-labelledby="size-title">
      <p className={s.label}>New Reward · Six synthetic reports</p>
      <h2 className="fg-h2" id="size-title">Four million bytes to check one score?</h2>
      <p className={s.intro}>
        I wanted to know what we sent a reader who just checked the score. The old reply included a screen
        capture and both source files. We kept the list of sources and sent the files when someone opened them.
      </p>
      <label className={s.input}>
        Choose a report
        <select value={index} onChange={e => setIndex(Number(e.target.value))}>
          {reports.map((item, i) => <option key={item.case} value={i}>{item.case} · {labels[i]}</option>)}
        </select>
      </label>
      <p className={s.caption}>
        {number(r.text)} {r.text === 1 ? "character" : "characters"} of sample text ·{" "}
        {r.image ? number(r.image) + " characters in a placeholder image" : "No screen capture"}
      </p>
      <fieldset className={s.controls}>
        <legend>What did the reader open?</legend>
        <label><input type="checkbox" checked={a} onChange={e => setA(e.target.checked)} />The source text</label>
        <label><input type="checkbox" checked={b} onChange={e => setB(e.target.checked)} />A short link</label>
      </fieldset>
      <label className={s.gzip}>
        <input type="checkbox" checked={compressed} onChange={e => setCompressed(e.target.checked)} />
        Compare compressed sizes
      </label>
      <div className={s.totals} role="status" aria-live="polite" aria-atomic="true">
        <Total title="Together" total={before} max={max} requests={1} />
        <Total title="On demand" total={after} max={max} requests={1 + Number(a) + Number(b)} />
        <p className={s.result}>Sending files on demand took <b>{number(Math.abs(before - after))} {before > after ? "fewer" : "more"} bytes</b>.</p>
      </div>
      <p className={s.caption}>
        {compressed
          ? "We compressed each response separately with gzip. The test uses repeated characters that compress especially well."
          : "Uncompressed response bodies only. The second design also omits the screen capture and internal fields. Both showed the same score."}
      </p>
      <div className={s.buttons}>
        <button type="button" onClick={() => example(true)}>Show me where it cost more</button>
        <button type="button" onClick={() => example(false)}>Reset</button>
      </div>
      <details>
        <summary>How we checked the replies</summary>
        <p>
          On December 26, 2026, we ran the original code, the November 1 change and a December 25 revision
          twice each. We used a local server and a simulated database. All 84 reads matched the requested
          fields. Reversing which source we opened first made no difference to the totals.
        </p>
        <p>
          The later versions read the stored draft again for each open source. We counted one read per
          request. We left 36 attempts to export an unapproved draft out of the totals. All 36 were refused.
          No customers, network headers, load times or costs were measured.
        </p>
        <p>
          With both sources open, the second design used fewer bytes on all six reports. When we tried gzip
          offline, it used more on two. Each bar starts at zero. The longer bar fills the line.
        </p>
      </details>
      <p className={s.download}>
        <a href="/report-size/James-Brady-Report-Size.zip" download>Get the data and Python check</a>{" "}
        <a href="/report-size/responses.csv" download>120 responses (CSV)</a>
      </p>
    </section>
  );
}
