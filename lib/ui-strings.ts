// lib/ui-strings.ts — every word the site's own code writes for a visitor.
// Approved page copy lives in content/*.json; this file holds the tool's
// states, the chrome's labels and the contact form's feedback. Pages pass one
// object (uiStringsFor(language)) to their client components as props.

export type UiStrings = {
  skip: string;
  menuOpen: string;
  menuClose: string;
  faqTitle: string;
  tableLastChecked: string;
  chrome: { headerCta: string; shipsite: string };
  tool: {
    toolLabel: string;
    progressLabel: string;
    draftLabel: string;
    draftHint: string;
    placeholder: string;
    wordCount: string;
    loadSample: string;
    sampleLoaded: string;
    undoSample: string;
    checkReady: string;
    checkNotReady: string;
    working: string;
    staleNote: string;
    emptyError: string;
    tooShortError: string;
    resultTitle: string;
    statFlags: string;
    statPatterns: string;
    statDensity: string;
    verdictClean: string;
    verdictLight: string;
    verdictHeavy: string;
    suggestionsTitle: string;
    copyFix: string;
    copied: string;
    moreFlags: string;
    moreOptions: string;
    voiceLabel: string;
    voiceHint: string;
    voicePlaceholder: string;
    voiceApplied: string;
    privacyLine: string;
    nextStep: string;
    pricingLead: string;
    pricingLink: string;
    announcement: string;
    noneFound: string;
  };
  contact: {
    nameLabel: string;
    emailLabel: string;
    messageLabel: string;
    send: string;
    sending: string;
    sent: string;
    failed: string;
    invalidEmail: string;
    tooShort: string;
  };
  plans: {
    monthly: string;
    yearly: string;
    billingAria: string;
    recommended: string;
    closed: string;
    soon: string;
    lastChecked: string;
  };
};

const EN: UiStrings = {
  skip: "Skip to content",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  faqTitle: "Common questions",
  tableLastChecked: "Pattern list last checked {date}.",
  chrome: {
    headerCta: "Check your draft",
    shipsite: "Made with ShipSite.ai",
  },
  tool: {
    toolLabel: "Writing-pattern checker",
    progressLabel: "Scanning 26 patterns…",
    draftLabel: "Paste your draft",
    draftHint: "A paragraph from Claude or your editor is enough. Nothing is uploaded.",
    placeholder: "Paste the text Claude wrote. Nothing leaves your browser.",
    wordCount: "{n} words",
    loadSample: "Load a sample",
    sampleLoaded: "Sample loaded — a made-up passage in full Claude register.",
    undoSample: "Back to your draft",
    checkReady: "Check text",
    checkNotReady: "Paste your draft first",
    working: "Reading your draft…",
    staleNote: "The draft changed — run the check again to refresh the markup.",
    emptyError: "The box is empty — paste your draft first.",
    tooShortError: "Add a bit more text — a sentence or two is enough to read the rhythm.",
    resultTitle: "Marked-up draft",
    statFlags: "Flags",
    statPatterns: "Patterns",
    statDensity: "Per 100 words",
    verdictClean: "Reads human",
    verdictLight: "Lightly flagged",
    verdictHeavy: "Heavy AI tells",
    suggestionsTitle: "Suggestions",
    copyFix: "Copy",
    copied: "Copied",
    moreFlags: "+{n} more flags — fix these first, then re-check.",
    moreOptions: "More options",
    voiceLabel: "Match my writing style (optional)",
    voiceHint: "Paste a few sentences written the way you actually write — the rhythm check calibrates against your own rhythm.",
    voicePlaceholder: "Paste 200–500 words you wrote yourself.",
    voiceApplied: "Rhythm check calibrated to your voice sample.",
    privacyLine: "The check runs on your device — nothing is uploaded.",
    nextStep: "Work through the fixes top to bottom, then paste your edited paragraph back in and run the check again.",
    pricingLead: "Want the whole passage rewritten in one pass?",
    pricingLink: "See the Pro and Studio plans",
    announcement: "{n} flags from {m} patterns — {per100} flags per 100 words.",
    noneFound: "No pattern hit its threshold — this passage reads human.",
  },
  contact: {
    nameLabel: "Your name (optional)",
    emailLabel: "Your email",
    messageLabel: "Your message",
    send: "Send message",
    sending: "Sending…",
    sent: "Message sent. We usually reply within a few business days.",
    failed: "The message could not be sent. Please try again in a moment.",
    invalidEmail: "Enter a valid email so we can reply.",
    tooShort: "Tell us a little more so we can help.",
  },
  plans: {
    monthly: "Monthly",
    yearly: "Yearly",
    billingAria: "Billing period",
    recommended: "Recommended",
    closed: "Payments aren't open yet.",
    soon: "Not open for purchase yet.",
    lastChecked: "Plan facts last checked {date}.",
  },
};

export function uiStringsFor(language: string): UiStrings {
  void language;
  return EN;
}
