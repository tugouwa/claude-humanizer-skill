import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { LegalDoc, type LegalContent } from "./LegalDoc";

export default function PrivacyPage({ content }: { content: LegalContent }) {
  const strings = uiStringsFor("en");
  return (
    <>
      <a className="ss-skip" href="#main">
        {strings.skip}
      </a>
      <SiteHeader />
      <main id="main">
        <LegalDoc content={content} />
      </main>
      <SiteFooter />
    </>
  );
}
