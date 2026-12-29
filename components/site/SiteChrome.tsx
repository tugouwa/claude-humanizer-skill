"use client";

import { usePathname } from "next/navigation";
import { siteConfig, type SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { HeaderDrawer } from "@/components/site/HeaderDrawer";

const CTA_HREF = "/#tool";

function Brand({ config }: { config: SiteConfig }) {
  return (
    <a className="ss-brand" href="/">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {config.brandLogo ? <img src={config.brandLogo} width={26} height={26} alt="" /> : null}
      <span className="ss-brand-name">{config.brandName}</span>
    </a>
  );
}

export function SiteHeader({
  config = siteConfig,
  locales,
  currentLocale,
  currentPath,
}: { config?: SiteConfig; locales?: unknown[]; currentLocale?: string; currentPath?: string } = {}) {
  const route = usePathname() ?? currentPath ?? "/";
  void locales;
  void currentLocale;
  const strings = uiStringsFor("en");
  const nav = config.nav ?? [];
  return (
    <header className="ss-header">
      <div className="ss-header-row">
        <Brand config={config} />
        <nav className="ss-nav" aria-label="Main">
          {nav.map((item) => (
            <a key={item.href} href={item.href} aria-current={route === item.href ? "page" : undefined}>
              {item.label}
            </a>
          ))}
          <a className="ss-cta" href={CTA_HREF}>
            {strings.chrome.headerCta}
          </a>
        </nav>
        <div className="ss-header-end">
          {/* No account area: this launch sells nothing and has no sign-in,
              so the header ends in the phone menu. */}
          <HeaderDrawer
            items={nav}
            cta={{ label: strings.chrome.headerCta, href: CTA_HREF }}
            labels={{ open: strings.menuOpen, close: strings.menuClose }}
            currentPath={route}
          />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ config = siteConfig }: { config?: SiteConfig } = {}) {
  const strings = uiStringsFor("en");
  return (
    <footer className="ss-footer">
      <div className="ss-footer-inner">
        <div>
          <Brand config={config} />
          {config.footerNote ? <p className="ss-footer-about">{config.footerNote}</p> : null}
        </div>
        {(config.footerGroups ?? []).map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="ss-footer-note">
        <a href="https://shipsite.ai" rel="noreferrer noopener">
          {strings.chrome.shipsite}
        </a>
      </p>
    </footer>
  );
}
