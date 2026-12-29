// The 26-pattern engine. Pure, synchronous, browser-side: it reads the draft
// the visitor pasted and returns flags with character offsets, so the page can
// highlight the exact phrases. No imports beyond this file — the free check
// never touches the network. Pattern names and fixes for the ten first-tier
// patterns arrive from the page (built from the approved table in
// content/home.json) so the tool and the page always say the same thing.

export type PatternFlag = {
  id: string;
  pattern: string;
  phrase: string;
  start: number;
  end: number;
  fix: string;
};

export type PatternReport = {
  words: number;
  flags: PatternFlag[];
  patternsHit: number;
  per100: number;
  verdict: "clean" | "light" | "heavy";
  voiceApplied: boolean;
};

export type PatternMeta = { name: string; fix: string };

type Span = { start: number; end: number; text: string };
type Para = {
  start: number;
  end: number;
  text: string;
  sentences: Span[];
  words: number;
  wordLens: number[];
};

// ---- text helpers ---------------------------------------------------------

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function sentencesOf(base: number, text: string): Span[] {
  const spans: Span[] = [];
  const re = /[^.!?\n]+[.!?]+(?=\s|$)|[^.!?\n]+$|[^.!?\n]+(?=\n)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const raw = m[0];
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const abs = base + m.index + (raw.length - raw.trimStart().length);
    spans.push({ start: abs, end: abs + trimmed.length, text: trimmed });
  }
  return spans;
}

function paragraphsOf(draft: string): Para[] {
  const out: Para[] = [];
  let cursor = 0;
  while (cursor < draft.length) {
    while (cursor < draft.length && /\s/.test(draft[cursor])) cursor++;
    if (cursor >= draft.length) break;
    const start = cursor;
    let end = draft.indexOf("\n\n", start);
    if (end === -1) end = draft.length;
    let e = end;
    while (e > start && /\s/.test(draft[e - 1])) e--;
    const text = draft.slice(start, e);
    const sentences = sentencesOf(start, text);
    const wordLens = sentences.map((s) => countWords(s.text));
    out.push({
      start,
      end: e,
      text,
      sentences,
      words: countWords(text),
      wordLens,
    });
    cursor = end;
  }
  return out;
}

function wordsOf(text: string): string[] {
  return text.toLowerCase().split(/\s+/).filter(Boolean);
}

// ---- the sample -----------------------------------------------------------

export const SAMPLE_TEXT =
  "In today's rapidly evolving landscape, content is king. Furthermore, it's not just about the information you present; it's about how you present it. Utilizing cutting-edge tools can significantly enhance your productivity. In conclusion, embracing these strategies will unlock new levels of efficiency.";

// ---- pattern definitions --------------------------------------------------

type PatternDef = {
  id: string;
  builtin: PatternMeta;
  run: (draft: string, paras: Para[], voice: Para[]) => PatternFlag[];
};

function find(
  draft: string,
  re: RegExp,
  id: string,
  meta: PatternMeta,
  perParaMin = 1,
  window: "para" | "all" = "all"
): PatternFlag[] {
  const flags: PatternFlag[] = [];
  if (window === "all") {
    let m: RegExpExecArray | null;
    const r = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    while ((m = r.exec(draft))) {
      const raw = m[0];
      if (!raw.trim()) continue;
      flags.push({ id, pattern: meta.name, phrase: raw, start: m.index, end: m.index + raw.length, fix: meta.fix });
      if (flags.length >= 80) break;
    }
    return flags;
  }
  for (const para of paragraphsOf(draft)) {
    let hits = 0;
    let m: RegExpExecArray | null;
    const r = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    while ((m = r.exec(para.text))) {
      hits++;
      if (hits < perParaMin) continue;
      const raw = m[0];
      flags.push({
        id,
        pattern: meta.name,
        phrase: raw,
        start: para.start + m.index,
        end: para.start + m.index + raw.length,
        fix: meta.fix,
      });
      if (flags.length >= 80) return flags;
    }
  }
  return flags;
}

const PATTERNS: PatternDef[] = [
  {
    id: "tell-then-show",
    builtin: {
      name: "Tell-then-show",
      fix: "Cut the announcement and let the example carry the point.",
    },
    run: (draft) => {
      const out: PatternFlag[] = [];
      for (const para of paragraphsOf(draft)) {
        for (const s of para.sentences) {
          if (
            /^(here'?s (?:why|the thing|the kicker)|that'?s (?:because|why)|this is where|the (?:lesson|takeaway|result|point)(?: is)|what this means is|in other words|which is why)\b/i.test(
              s.text
            )
          ) {
            out.push({ id: "tell-then-show", pattern: "", phrase: s.text.slice(0, 60), start: s.start, end: s.end, fix: "" });
            if (out.length >= 80) return out;
          }
        }
      }
      return out;
    },
  },
  {
    id: "rule-of-three",
    builtin: { name: "Rule of three", fix: "Two of the three carry the meaning — drop one." },
    run: (draft) =>
      find(
        draft,
        /\b[\w'-]+(?:\s+[\w'-]+)?,\s+(?:the\s+)?[\w'-]+(?:\s+[\w'-]+)?,?\s+(?:and|or)\s+(?:the\s+)?[\w'-]+/gi,
        "rule-of-three",
        { name: "", fix: "" },
        2,
        "para"
      ),
  },
  {
    id: "em-dash",
    builtin: { name: "Em-dash chains", fix: "Split the sentence — a second dash usually means two sentences are waiting." },
    run: (draft) => {
      const out: PatternFlag[] = [];
      for (const para of paragraphsOf(draft)) {
        for (const s of para.sentences) {
          const dashes = s.text.match(/—/g);
          if (dashes && dashes.length >= 2) {
            out.push({ id: "em-dash", pattern: "", phrase: s.text.slice(0, 60), start: s.start, end: s.end, fix: "" });
            if (out.length >= 80) return out;
          }
        }
      }
      return out;
    },
  },
  {
    id: "not-x-but-y",
    builtin: { name: "Not X, but Y", fix: "State the real point plainly — drop the pivot." },
    run: (draft) => {
      const a = find(
        draft,
        /\bit'?s not (?:just|only|merely)\b[^.;!?]{3,60}|not (?:just|only|merely|simply) about [^.;!?]{3,60},?\s*(?:but|it'?s)\b|less about [^.;!?]{3,50},\s*more about\b/gi,
        "not-x-but-y",
        { name: "", fix: "" }
      );
      return a;
    },
  },
  {
    id: "closing-summary",
    builtin: { name: "Neat closing summary", fix: "Delete the wrap-up line — the paragraph already said it." },
    run: (draft) => {
      const out: PatternFlag[] = [];
      for (const para of paragraphsOf(draft)) {
        const last = para.sentences[para.sentences.length - 1];
        if (
          last &&
          /^(ultimately|in short|all told|at the end of the day|the bottom line(?: is)|to wrap (?:this )?up|long story short)\b/i.test(
            last.text.trim()
          )
        ) {
          out.push({ id: "closing-summary", pattern: "", phrase: last.text.slice(0, 60), start: last.start, end: last.end, fix: "" });
        }
      }
      return out;
    },
  },
  {
    id: "uniform-rhythm",
    builtin: { name: "Uniform sentence rhythm", fix: "Vary the lengths — one long sentence, some short ones." },
    run: (draft, paras, voice) => {
      const out: PatternFlag[] = [];
      let spread = 3;
      let voiceApplied = false;
      if (voice.length >= 2) {
        const spreads = voice
          .map((p) => (p.wordLens.length >= 3 ? Math.max(...p.wordLens) - Math.min(...p.wordLens) : 99))
          .filter((v) => v < 90)
          .sort((a, b) => a - b);
        if (spreads.length) {
          spread = Math.max(3, Math.round(spreads[Math.floor(spreads.length / 2)]) + 3);
          voiceApplied = true;
        }
      }
      for (const para of paras) {
        if (para.sentences.length >= 5) {
          const lo = Math.min(...para.wordLens);
          const hi = Math.max(...para.wordLens);
          if (hi - lo <= spread) {
            const s = para.sentences[0];
            out.push({ id: "uniform-rhythm", pattern: "", phrase: para.text.slice(0, 60), start: s.start, end: para.end, fix: "" });
            if (out.length >= 80) break;
          }
        }
      }
      return out.map((f) => ({ ...f, fix: voiceApplied ? f.fix : f.fix }));
    },
  },
  {
    id: "inflated-verbs",
    builtin: { name: "Inflated verbs", fix: "Swap in the plain verb — use, start, improve; say what actually happens." },
    run: (draft) =>
      find(
        draft,
        /\b(delv(?:e|ing|ed)(?: into)?|leverage[dsv]?|leveraging|harness(?:es|ed|ing)?|unpack(?:s|ed|ing)?|foster(?:s|ed|ing)?|cultivat\w+|bolster(?:s|ed|ing)?|amplif\w+|streamlin\w+|empower\w*|utiliz\w+|supercharg\w+|unlock\w*|unleash\w*|new levels of|next level|embark\w* on)\b/gi,
        "inflated-verbs",
        { name: "", fix: "" }
      ),
  },
  {
    id: "hollow-superlatives",
    builtin: { name: "Hollow superlatives", fix: "Name the concrete quality instead — fast in what way, strong at what." },
    run: (draft) =>
      find(
        draft,
        /\b(game-changing|cutting-edge|world-class|seamless(?:ly)?|robust|revolutionary|unparalleled|state-of-the-art|next-generation|best-in-class|unmatched|transformative|innovative)\b/gi,
        "hollow-superlatives",
        { name: "", fix: "" }
      ),
  },
  {
    id: "question-opener",
    builtin: { name: "Rhetorical question opener", fix: "Open with the answer, not the question." },
    run: (draft) => {
      const out: PatternFlag[] = [];
      for (const para of paragraphsOf(draft)) {
        const first = para.sentences[0];
        if (first && /^(ever wondered|have you ever|what if|why does|why do|looking to|want to know|curious about)\b/i.test(first.text.trim())) {
          out.push({ id: "question-opener", pattern: "", phrase: first.text.slice(0, 60), start: first.start, end: first.end, fix: "" });
        }
      }
      return out;
    },
  },
  {
    id: "parallel-headers",
    builtin: { name: "Perfectly parallel headers", fix: "Break the template — give each line its own shape." },
    run: (draft) => {
      const out: PatternFlag[] = [];
      const lines: Span[] = [];
      let cursor = 0;
      for (const line of draft.split(/\n/)) {
        const trimmed = line.trim();
        if (trimmed && trimmed.length < 80) {
          lines.push({ start: cursor + (line.length - line.trimStart().length), end: cursor + line.trimEnd().length, text: trimmed });
        }
        cursor += line.length + 1;
      }
      for (let i = 0; i + 2 < lines.length; i++) {
        const head = (t: string) => t.toLowerCase().split(/\s+/).slice(0, 2).join(" ");
        if (head(lines[i].text) && head(lines[i].text) === head(lines[i + 1].text) && head(lines[i].text) === head(lines[i + 2].text)) {
          out.push({
            id: "parallel-headers",
            pattern: "",
            phrase: lines[i].text.slice(0, 60),
            start: lines[i].start,
            end: lines[i + 2].end,
            fix: "",
          });
          i += 2;
          if (out.length >= 80) break;
        }
      }
      return out;
    },
  },
  {
    id: "importance-inflation",
    builtin: { name: "Importance inflation", fix: "Say what it did; let the reader decide what it means." },
    run: (draft) =>
      find(
        draft,
        /\b(stands? as a testament|serves? as a (?:testament|reminder)|plays? a (?:vital|significant|crucial|pivotal|key) (?:role|part)|underscor\w+ (?:its |the )?(?:importance|significance)|highlight\w+ (?:its |the )?(?:importance|significance)|reflects? broader|symboliz\w+|enduring legacy|rich history|pivotal moment|setting the stage|marked? a significant)\b/gi,
        "importance-inflation",
        { name: "Importance inflation", fix: "Say what it did; let the reader decide what it means." }
      ),
  },
  {
    id: "notability-claims",
    builtin: { name: "Notability claims", fix: "Cite the specific source or cut the claim." },
    run: (draft) =>
      find(
        draft,
        /\b(independent coverage|(?:local|regional|national) media outlets|written by a leading expert|renowned (?:expert|author|figure)|active social media presence|acclaimed|widely regarded)\b/gi,
        "notability-claims",
        { name: "Notability claims", fix: "Cite the specific source or cut the claim." }
      ),
  },
  {
    id: "ing-tails",
    builtin: { name: "-ing tail phrases", fix: "Make it its own sentence — or cut it; the tail adds fake depth." },
    run: (draft) =>
      find(
        draft,
        /,\s+(?:highlighting|underscoring|emphasizing|ensuring|reflecting|symbolizing|contributing to|cultivating|fostering|encompassing|showcasing|demonstrating|making it|creating a)\b[^.!?]{3,80}/gi,
        "ing-tails",
        { name: "-ing tail phrases", fix: "Make it its own sentence — or cut it; the tail adds fake depth." }
      ),
  },
  {
    id: "promotional-tone",
    builtin: { name: "Promotional tone", fix: "Write like a local describing it, not a brochure." },
    run: (draft) =>
      find(
        draft,
        /\b(boasts?|nestled|in the heart of|vibrant|breathtaking|stunning|must-visit|natural beauty|profound|hidden gem|renowned for)\b/gi,
        "promotional-tone",
        { name: "Promotional tone", fix: "Write like a local describing it, not a brochure." }
      ),
  },
  {
    id: "intensifier-opener",
    builtin: { name: "Intensifier opener", fix: "Start on the point — the connector adds no meaning." },
    run: (draft) => {
      const out: PatternFlag[] = [];
      for (const para of paragraphsOf(draft)) {
        for (const s of para.sentences) {
          if (/^(furthermore|moreover|additionally|importantly|notably|crucially|significantly|indeed),?\s/i.test(s.text.trim())) {
            out.push({ id: "intensifier-opener", pattern: "", phrase: s.text.slice(0, 40), start: s.start, end: s.end, fix: "" });
            if (out.length >= 80) return out;
          }
        }
      }
      return out;
    },
  },
  {
    id: "era-opener",
    builtin: { name: "Era opener", fix: "Start with the fact, not the epoch." },
    run: (draft) =>
      find(
        draft,
        /\b(in today'?s (?:fast-paced |rapidly evolving |modern |ever-changing |digital )?(?:world|landscape|era|age|society|market)|in an (?:era|age) of|in the age of|as we (?:move|venture) (?:further )?into the)\b/gi,
        "era-opener",
        { name: "Era opener", fix: "Start with the fact, not the epoch." }
      ),
  },
  {
    id: "vague-claim",
    builtin: { name: "Vague claim", fix: "Put the number in, or say why it can't be measured." },
    run: (draft) =>
      find(
        draft,
        /\b(significantly (?:improve[sd]?|enhance[sd]?|reduc\w+|increas\w+|boost\w*|streamlin\w+)|substantially (?:improve|reduc|increas|lower|higher)\w*|a wide range of|numerous|countless|it goes without saying)\b/gi,
        "vague-claim",
        { name: "Vague claim", fix: "Put the number in, or say why it can't be measured." }
      ),
  },
  {
    id: "deep-dive",
    builtin: { name: "Deep dive", fix: "Say what you will actually examine." },
    run: (draft) =>
      find(
        draft,
        /\b(deep[- ]dive|div(?:e|ing) (?:deeper |in )?into|let'?s dive in|take a closer look|drill down into)\b/gi,
        "deep-dive",
        { name: "Deep dive", fix: "Say what you will actually examine." }
      ),
  },
  {
    id: "navigate-complexities",
    builtin: { name: "Navigate the complexities", fix: "Name the two things that are actually hard." },
    run: (draft) =>
      find(
        draft,
        /\b(navigat\w+ the complexit\w+|navigat\w+ the (?:landscape|world|realm)|in the realm of|in the world of|the ever-evolving|ever-changing landscape)\b/gi,
        "navigate-complexities",
        { name: "Navigate the complexities", fix: "Name the two things that are actually hard." }
      ),
  },
  {
    id: "rich-tapestry",
    builtin: { name: "Rich tapestry", fix: "List the actual elements instead of the metaphor." },
    run: (draft) =>
      find(
        draft,
        /\b(rich tapestry|vibrant tapestry|colorful mosaic|a mosaic of|kaleidoscope of|symphony of|melting pot of)\b/gi,
        "rich-tapestry",
        { name: "Rich tapestry", fix: "List the actual elements instead of the metaphor." }
      ),
  },
  {
    id: "figurative-journey",
    builtin: { name: "Figurative journey", fix: "Bring it back to the concrete subject." },
    run: (draft) =>
      find(
        draft,
        /\b(journey (?:through|of|toward)|embark\w* on a journey|the path (?:to|toward)|road to success|steps? (?:of|in) the journey)\b/gi,
        "figurative-journey",
        { name: "Figurative journey", fix: "Bring it back to the concrete subject." }
      ),
  },
  {
    id: "in-conclusion",
    builtin: { name: "In conclusion", fix: "Just end — the last line is the conclusion." },
    run: (draft) =>
      find(
        draft,
        /\b(in conclusion|to sum up|to summarize|in closing|all in all)\b/gi,
        "in-conclusion",
        { name: "In conclusion", fix: "Just end — the last line is the conclusion." }
      ),
  },
  {
    id: "important-to-note",
    builtin: { name: "It's important to note", fix: "If it matters, just say the thing; if not, cut it." },
    run: (draft) =>
      find(
        draft,
        /\b(it'?s important to note|it is important to note|it'?s worth noting|it should be noted|please note that|keep in mind that)\b/gi,
        "important-to-note",
        { name: "It's important to note", fix: "If it matters, just say the thing; if not, cut it." }
      ),
  },
  {
    id: "one-line-closer",
    builtin: { name: "One-line closer", fix: "Fold the one-liner into its paragraph, or give it substance." },
    run: (draft) => {
      const out: PatternFlag[] = [];
      const paras = paragraphsOf(draft);
      for (let i = 1; i < paras.length; i++) {
        const p = paras[i];
        if (p.sentences.length === 1 && p.words <= 10 && paras[i - 1].sentences.length >= 2) {
          out.push({
            id: "one-line-closer",
            pattern: "",
            phrase: p.text.slice(0, 60),
            start: p.sentences[0].start,
            end: p.sentences[0].end,
            fix: "",
          });
        }
      }
      return out;
    },
  },
  {
    id: "sayings-that-sound-deep",
    builtin: { name: "Sayings that sound deep", fix: "Retire the proverb — say the specific truth instead." },
    run: (draft) =>
      find(
        draft,
        /\b(content is king|data is the new oil|the devil is in the details|change is the only constant|knowledge is power|time is money|less is more|it'?s not about the destination)\b/gi,
        "sayings-that-sound-deep",
        { name: "Sayings that sound deep", fix: "Retire the proverb — say the specific truth instead." }
      ),
  },
  {
    id: "staged-run-up",
    builtin: { name: "Staged run-up", fix: "Cut the stage directions and start on the content." },
    run: (draft) => {
      const out: PatternFlag[] = [];
      for (const para of paragraphsOf(draft)) {
        const first = para.sentences[0];
        if (first && /^(first(?:ly)?|second(?:ly)?|third(?:ly)?|to begin|let'?s (?:start|begin)|before we begin|first things first)\b/i.test(first.text.trim())) {
          out.push({ id: "staged-run-up", pattern: "", phrase: first.text.slice(0, 40), start: first.start, end: first.end, fix: "" });
        }
      }
      return out;
    },
  },
];

const FIRST_TIER = new Set([
  "tell-then-show",
  "rule-of-three",
  "em-dash",
  "not-x-but-y",
  "closing-summary",
  "uniform-rhythm",
  "inflated-verbs",
  "hollow-superlatives",
  "question-opener",
  "parallel-headers",
]);

export const PATTERN_IDS = PATTERNS.map((p) => p.id);
export const FIRST_TIER_IDS = [...FIRST_TIER];

// ---- the check ------------------------------------------------------------

export function checkDraft(draft: string, voiceText: string, meta: Record<string, PatternMeta>): PatternReport {
  const words = countWords(draft);
  const paras = paragraphsOf(draft);
  const voice = wordsOf(voiceText).length >= 30 ? paragraphsOf(voiceText) : [];
  const flags: PatternFlag[] = [];
  for (const def of PATTERNS) {
    const m = meta[def.id] ?? def.builtin;
    for (const f of def.run(draft, paras, voice)) {
      flags.push({ ...f, pattern: m.name, fix: m.fix });
    }
  }
  flags.sort((a, b) => a.start - b.start || a.end - b.end);
  const per100 = words > 0 ? (flags.length / words) * 100 : 0;
  const verdict: PatternReport["verdict"] =
    per100 < 1.5 && flags.length <= 2 ? "clean" : per100 < 6 ? "light" : "heavy";
  return {
    words,
    flags,
    patternsHit: new Set(flags.map((f) => f.id)).size,
    per100: Math.round(per100 * 10) / 10,
    verdict,
    voiceApplied: voice.length > 0,
  };
}
