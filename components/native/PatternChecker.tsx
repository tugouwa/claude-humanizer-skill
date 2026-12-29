"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SAMPLE_TEXT, checkDraft, type PatternMeta, type PatternReport } from "@/lib/checker";
import type { UiStrings } from "@/lib/ui-strings";

const MIN_WORDS = 12;

type Props = {
  strings: UiStrings;
  patternMeta: Record<string, PatternMeta>;
  pricingHref: string;
};

type Segment = { text: string; flagIds: string[] };

function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_m, key: string) => String(values[key] ?? ""));
}

function markSegments(text: string, flags: PatternReport["flags"]): Segment[] {
  const spans = [...flags].sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: { start: number; end: number; ids: string[] }[] = [];
  for (const f of spans) {
    const last = merged[merged.length - 1];
    if (last && f.start <= last.end) {
      last.end = Math.max(last.end, f.end);
      if (!last.ids.includes(f.pattern)) last.ids.push(f.pattern);
    } else {
      merged.push({ start: f.start, end: f.end, ids: [f.pattern] });
    }
  }
  const out: Segment[] = [];
  let cursor = 0;
  for (const m of merged) {
    if (m.start > cursor) out.push({ text: text.slice(cursor, m.start), flagIds: [] });
    out.push({ text: text.slice(m.start, m.end), flagIds: m.ids });
    cursor = m.end;
  }
  if (cursor < text.length) out.push({ text: text.slice(cursor), flagIds: [] });
  return out;
}

export function PatternChecker({ strings, patternMeta, pricingHref }: Props) {
  const [draft, setDraft] = useState("");
  const [voice, setVoice] = useState("");
  const [report, setReport] = useState<PatternReport | null>(null);
  const [checkedDraft, setCheckedDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const [isSample, setIsSample] = useState(false);
  const savedDraft = useRef<string | null>(null);
  const timers = useRef<number[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const words = useMemo(
    () => (draft.trim() ? draft.trim().split(/\s+/).filter(Boolean).length : 0),
    [draft],
  );
  const ready = words >= MIN_WORDS;
  const state = busy ? "working" : error ? "error" : report ? "success" : "empty";
  const stale = report != null && checkedDraft !== draft.trim();

  function runCheck(textArg?: string) {
    if (busy) return;
    const text = (textArg ?? draft).trim();
    if (!text) {
      setError(strings.tool.emptyError);
      setReport(null);
      return;
    }
    if (text.split(/\s+/).filter(Boolean).length < MIN_WORDS) {
      setError(strings.tool.tooShortError);
      return;
    }
    setError(null);
    setProgress(0);
    const compute = () => {
      const r = checkDraft(text, voice, patternMeta);
      setReport(r);
      setCheckedDraft(text);
      setBusy(false);
      setProgress(100);
      if (!reduced.current) {
        resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    };
    if (reduced.current) {
      compute();
      return;
    }
    setBusy(true);
    const step = (ms: number, value: number) => window.setTimeout(() => setProgress(value), ms);
    timers.current = [step(120, 30), step(320, 62), step(520, 86), window.setTimeout(compute, 660)];
  }

  // Loading the sample fills the field AND runs the check, so the visitor sees
  // a working result, not just a filled box; "Undo" restores their own draft.
  function loadSample() {
    if (busy) return;
    if (draft.trim()) savedDraft.current = draft;
    setDraft(SAMPLE_TEXT);
    setIsSample(true);
    setReport(null);
    setError(null);
    runCheck(SAMPLE_TEXT);
  }

  function undoSample() {
    if (busy) return;
    setDraft(savedDraft.current ?? "");
    savedDraft.current = null;
    setIsSample(false);
    setReport(null);
    setError(null);
  }

  async function copyFix(i: number, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      /* clipboard unavailable — the fix text stays visible */
    }
  }

  const segments = report ? markSegments(checkedDraft, report.flags) : [];
  const per100 = report ? Math.round(report.per100 * 10) / 10 : 0;
  const verdictLabel =
    report?.verdict === "heavy"
      ? strings.tool.verdictHeavy
      : report?.verdict === "light"
        ? strings.tool.verdictLight
        : strings.tool.verdictClean;

  return (
      <section
        id="tool"
        className="ss-tool"
        aria-label={strings.tool.toolLabel}
        data-capability="pattern-checker"
      data-operation="check"
      data-state={state}
      aria-busy={busy}
      data-error={error ? (draft.trim() ? "too_short" : "empty_draft") : undefined}
    >
      <div className="ss-tool-part">
        <div className="ss-label-row">
          <label className="ss-field-label" htmlFor="draft">
            {strings.tool.draftLabel}
          </label>
          {isSample ? (
            <button type="button" className="ss-link" onClick={undoSample}>
              {strings.tool.undoSample}
            </button>
          ) : (
            <button type="button" className="ss-link" onClick={loadSample} data-shipsite-sample>
              {strings.tool.loadSample}
            </button>
          )}
        </div>
        <textarea
          id="draft"
          className="ss-input"
          ref={taRef}
          data-tool-input="draft"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={strings.tool.placeholder}
          rows={6}
          spellCheck={false}
        />
        <p className="ss-field-hint">{strings.tool.draftHint}</p>
      </div>

      <div className="ss-tool-row">
        <span className="ss-count">{fmt(strings.tool.wordCount, { n: words })}</span>
        <div className="ss-actions-row">
          <button
            type="button"
            className="ss-primary"
            data-jtbd-action="check"
            aria-disabled={!ready || busy}
            onClick={() => {
              if (busy) return;
              if (!ready) {
                taRef.current?.focus();
                setError(draft.trim() ? strings.tool.tooShortError : strings.tool.emptyError);
                return;
              }
              runCheck();
            }}
          >
            {busy ? strings.tool.working : ready ? strings.tool.checkReady : strings.tool.checkNotReady}
          </button>
        </div>
      </div>

      {error && (
        <p className="ss-error" role="alert">
          {error}
        </p>
      )}
      {isSample && !report && (
        <p className="ss-field-hint" data-shipsite-sample>
          {strings.tool.sampleLoaded}
        </p>
      )}

      <details className="ss-tool-more">
        <summary>{strings.tool.moreOptions}</summary>
        <label className="ss-field-label" htmlFor="voice">
          {strings.tool.voiceLabel}
        </label>
        <textarea
          id="voice"
          className="ss-input"
          data-tool-input="voice_match"
          value={voice}
          onChange={(e) => setVoice(e.target.value)}
          placeholder={strings.tool.voicePlaceholder}
          rows={3}
        />
        <p className="ss-field-hint">{strings.tool.voiceHint}</p>
      </details>

      {busy && (
        <div className="ss-progress" role="status">
          <span>{strings.tool.progressLabel}</span>
          <div
            className="ss-progressbar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.max(6, progress)}
          >
            <i style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
      {!busy && report && (
        <div
          className="ss-result"
          ref={resultRef}
          data-tool-output=""
          data-state="success"
          data-shipsite-sample={isSample ? "" : undefined}
        >
          <h3 className="ss-result-title">{strings.tool.resultTitle}</h3>
          <div className="ss-stat-strip">
            <div className="ss-stat">
              <b>{report.flags.length}</b>
              <span>{strings.tool.statFlags}</span>
            </div>
            <div className="ss-stat">
              <b>{report.patternsHit}</b>
              <span>{strings.tool.statPatterns}</span>
            </div>
            <div className="ss-stat">
              <b>{per100}</b>
              <span>{strings.tool.statDensity}</span>
            </div>
            <div className="ss-stat">
              <span
                className={
                  "ss-verdict" +
                  (report.verdict === "heavy" ? " ss-verdict--heavy" : report.verdict === "light" ? " ss-verdict--light" : "")
                }
              >
                {verdictLabel}
              </span>
            </div>
          </div>
          <p className="ss-hint" aria-live="polite">
            {report.flags.length === 0
              ? strings.tool.noneFound
              : fmt(strings.tool.announcement, { n: report.flags.length, m: report.patternsHit, per100 })}
          </p>
          <div className="ss-highlighted" role="group" aria-label={strings.tool.resultTitle}>
            {segments.map((seg, i) =>
              seg.flagIds.length ? (
                <mark key={i} title={seg.flagIds.join(", ")}>
                  {seg.text}
                </mark>
              ) : (
                <span key={i}>{seg.text}</span>
              ),
            )}
          </div>
          <h3 className="ss-result-title">{strings.tool.suggestionsTitle}</h3>
          <ul className="ss-sugg">
            {report.flags.slice(0, 12).map((f, i) => (
              <li key={i}>
                <div className="ss-sugg-body">
                  <span className="margin-chip">{f.pattern}</span>
                  <p className="suggestion">
                    <q>{f.phrase}</q> — {f.fix}
                  </p>
                </div>
                <button type="button" className="ss-link ss-sugg-copy" onClick={() => copyFix(i, f.fix)}>
                  {copied === i ? strings.tool.copied : strings.tool.copyFix}
                </button>
              </li>
            ))}
          </ul>
          {report.flags.length > 12 && (
            <p className="ss-hint">{fmt(strings.tool.moreFlags, { n: report.flags.length - 12 })}</p>
          )}
          {report.voiceApplied && <p className="ss-field-hint">{strings.tool.voiceApplied}</p>}
          {stale && <p className="ss-hint">{strings.tool.staleNote}</p>}
          <p className="ss-field-hint">{strings.tool.privacyLine}</p>
          <p className="ss-hint">
            {strings.tool.nextStep} {strings.tool.pricingLead}{" "}
            <a href={pricingHref}>{strings.tool.pricingLink}</a>
          </p>
        </div>
      )}
    </section>
  );
}

export default PatternChecker;
