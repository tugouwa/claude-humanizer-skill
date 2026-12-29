// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
//
// The first string below is the design stage's recipe, verbatim. The template
// literal after it is the engineer's addition: layout rhythm, chrome pieces,
// the tool's result internals, sections, pricing, legal, contact, drawer.
export const recipeStyles: string = ":root{--background:#eef1ec;--surface:#ffffff;--text:#1c2422;--muted:#4c5a55;--accent:#b8273c;--accent-deep:#a11f33;--accent-press:#931b2e;--on-accent:#ffffff;--secondary:#e9a13b;--mark:#f6cf7a;--radius:14px;--radius-control:10px}\nbody{margin:0;background:var(--background);color:var(--text);font-family:\"Public Sans\",-apple-system,\"Segoe UI\",sans-serif;font-size:16px;line-height:1.6}\nh1,h2,h3{font-family:\"Literata\",Georgia,serif;font-weight:700;letter-spacing:-0.01em;line-height:1.15;text-wrap:balance;margin:0}\na{color:var(--accent);text-decoration:underline;text-underline-offset:2px}\na:hover{color:var(--accent-deep)}\n \n.ss-header{background:var(--surface)}\n.ss-nav a{color:var(--text);text-decoration:none;font-weight:600;font-size:16px}\n.ss-nav a:hover{color:var(--accent-deep);text-decoration:underline}\n.ss-nav .ss-cta{background:var(--accent);color:var(--on-accent);border-radius:var(--radius-control);padding:10px 18px;min-height:44px;display:inline-flex;align-items:center}\n.ss-nav .ss-cta:hover{background:var(--accent-deep)}\n.ss-menu-btn{display:none;background:var(--surface);border:1.5px solid var(--muted);border-radius:var(--radius-control);min-height:44px;min-width:44px;padding:0 12px;font:inherit;font-weight:600;cursor:pointer}\n@media(max-width:900px){.ss-nav a:not(.ss-cta){display:none}.ss-menu-btn{display:inline-flex}.ss-header-row{gap:14px}}\n.ss-menu-btn:hover{background:var(--background)}\n.ss-menu-btn:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}\n \n.ss-tool{background:var(--surface);border:1.5px solid var(--muted);border-radius:var(--radius);padding:20px}\ntextarea.ss-input,input.ss-input,select.ss-input{width:100%;background:#fff;border:1.5px solid var(--muted);border-radius:var(--radius-control);color:var(--text);font:inherit;padding:10px 14px;min-height:44px}\ntextarea.ss-input{min-height:180px;resize:vertical;line-height:1.5}\ntextarea.ss-input:hover,input.ss-input:hover,select.ss-input:hover{border-color:var(--text)}\ntextarea.ss-input:focus,input.ss-input:focus,select.ss-input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px rgba(184,39,60,.18)}\nselect.ss-input{appearance:none;padding-right:36px;position:relative}\nselect.ss-input::after{content:\"\";position:absolute;right:16px;top:50%;width:8px;height:8px;border-right:2px solid var(--text);border-bottom:2px solid var(--text);transform:translateY(-70%) rotate(45deg);pointer-events:none}\nbutton.ss-primary{background:var(--accent);color:var(--on-accent);border:none;border-radius:var(--radius-control);font:inherit;font-weight:600;font-size:16px;min-height:48px;padding:12px 28px;cursor:pointer}\nbutton.ss-primary:hover{background:var(--accent-deep)}\nbutton.ss-primary:active{background:var(--accent-press);box-shadow:inset 0 2px 4px rgba(0,0,0,.25)}\nbutton.ss-primary[aria-disabled=\"true\"]{opacity:.45;cursor:not-allowed}\n.ss-link{background:none;border:none;color:var(--accent);text-decoration:underline;cursor:pointer;font:inherit;font-weight:600;padding:8px 2px;min-height:24px}\n.ss-link:hover{color:var(--accent-deep);text-decoration-thickness:2px}\n.ss-link:active{color:var(--accent-press);background:var(--background)}\n.ss-tool-more summary{font-weight:600;cursor:pointer;color:var(--muted);min-height:44px;display:flex;align-items:center}\n.ss-tool-more summary:hover{color:var(--text)}\n \n.mark{background:var(--mark);border-radius:2px;padding:0 3px;box-decoration-break:clone;-webkit-box-decoration-break:clone}\n.margin-chip{background:var(--accent);color:var(--on-accent);font-size:13px;font-weight:600;border-radius:4px 4px 4px 0;padding:2px 8px}\n \nol.steps{list-style:none;margin:0;padding:0}\nol.steps li{counter-increment:step;padding:14px 0;display:flex;gap:14px}\nol.steps li::before{content:counter(step);font-family:\"Literata\",Georgia,serif;font-weight:700;color:var(--accent);font-size:18px;min-width:20px}\n.ss-pattern-list{list-style:none;margin:14px 0 0;padding:0}\n.ss-pattern-list li{padding:12px 0;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}\n.ss-alert{background:var(--surface);border-left:4px solid var(--secondary);border-radius:0 var(--radius) var(--radius) 0;padding:14px 18px;font-size:15px}\nbutton.ss-primary, .ss-closing{transition:background .18s cubic-bezier(0.3,0,0.2,1)}\n@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}html{scroll-behavior:auto}}" +
  `
*{box-sizing:border-box}
html{scroll-behavior:smooth}
p{margin:0 0 1em}
ul,ol{margin:0 0 1em;padding-left:1.4em}
li{margin:0 0 6px}
img{max-width:100%}
.ss-header-row{max-width:1140px;margin:0 auto;padding:14px 24px;display:flex;align-items:center;gap:28px}
.ss-brand{display:flex;align-items:center;gap:10px;font-weight:600;text-decoration:none;color:var(--text)}
.ss-brand svg{display:block}
.ss-brand-name{font-size:16px}
.ss-nav{margin-left:auto;display:flex;gap:24px;align-items:center;flex-wrap:wrap}
.ss-header-end{margin-left:12px;display:flex;align-items:center;gap:12px}
.ss-cta{background:var(--accent);color:var(--on-accent);border-radius:var(--radius-control);padding:10px 18px;min-height:44px;display:inline-flex;align-items:center;text-decoration:none}
.ss-cta:hover{background:var(--accent-deep);color:var(--on-accent);text-decoration:none}
.ss-cta:active{background:var(--accent-press)}
.ss-menu-btn{display:none;background:var(--surface);border:1.5px solid var(--muted);border-radius:var(--radius-control);width:44px;height:44px;padding:0;align-items:center;justify-content:center;cursor:pointer;color:var(--text)}
.ss-menu-btn:hover{border-color:var(--text);background:var(--background)}
.ss-menu-btn:active{background:#e2e7e2;border-color:var(--text)}
.ss-menu-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media(max-width:900px){.ss-nav{display:none}.ss-menu-btn{display:inline-flex}.ss-header-end{margin-left:auto}}
.ss-hero{max-width:1140px;margin:0 auto;padding:26px 24px 0}
.ss-hero-head h1{font-size:clamp(28px,3.4vw,40px)}
.ss-hero-tool{margin-top:18px;display:flex;justify-content:center}
.ss-hero-tool .ss-tool{width:100%;max-width:840px}
.ss-hero-intro{max-width:760px;color:var(--muted);margin:18px 0 0}
.ss-section{max-width:1140px;margin:0 auto;padding:52px 24px 0}
.ss-section h2{font-size:clamp(22px,2.6vw,30px);margin:0 0 16px}
.ss-section h3{font-size:17px;margin:0 0 6px}
.ss-lede{color:var(--muted);max-width:760px}
.ss-label-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ss-cols{display:grid;grid-template-columns:7fr 5fr;gap:40px;align-items:start}
.ss-media{margin:0}
.ss-media img{width:100%;height:auto;border-radius:var(--radius);display:block;filter:saturate(.9)}
.ss-media figcaption{color:var(--muted);font-size:13px;margin-top:8px;max-width:46ch}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}
.card{background:var(--surface);border-top:4px solid var(--secondary);border-radius:0 0 var(--radius) var(--radius);padding:16px 18px}
.card h3{font-size:16px;margin:0 0 6px}
.card p{margin:0;color:var(--muted);font-size:14px}
.ss-table-wrap{margin-top:16px}
table.ss-table{width:100%;border-collapse:collapse;background:var(--surface)}
.ss-table th{text-align:left;padding:10px 14px;background:var(--background);font-size:13px;color:var(--muted);border-bottom:2px solid var(--text)}
.ss-table td{text-align:left;padding:10px 14px;font-size:15px;border-bottom:1px solid #e2e7e2;vertical-align:top}
.ss-table tbody tr:last-child td{border-bottom:none}
.ss-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
.ss-items{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin-top:16px}
.ss-item{background:var(--surface);border-radius:var(--radius);padding:16px 18px}
.ss-item p{margin:0;color:var(--muted);font-size:15px}
.ss-example-pair{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
.ss-example-label{font-size:13px;font-weight:700;color:var(--muted);margin:0 0 6px}
.ss-actions-band{background:var(--surface);border-radius:var(--radius);padding:28px 24px}
.ss-closing{display:inline-block;background:var(--accent);color:var(--on-accent);text-decoration:none;border-radius:var(--radius-control);font-weight:600;font-size:16px;min-height:48px;padding:12px 28px}
.ss-closing:hover{background:var(--accent-deep);color:var(--on-accent)}
.ss-closing:active{background:var(--accent-press)}
.ss-faq{max-width:820px;margin-top:8px}
.ss-faq details{padding:10px 0}
.ss-faq summary{cursor:pointer;font-weight:600;font-size:16px;min-height:44px;display:flex;align-items:center;gap:10px;list-style:none}
.ss-faq summary::-webkit-details-marker{display:none}
.ss-faq summary::after{content:"+";margin-left:auto;color:var(--muted);font-size:20px;font-weight:400}
.ss-faq details[open] summary::after{content:"–"}
.ss-faq details p{margin:8px 0 0;color:var(--muted);max-width:70ch}
.ss-prose{max-width:760px}
.ss-prose h2{font-size:clamp(22px,2.6vw,28px);margin:26px 0 12px}
.ss-prose h2:first-child{margin-top:0}
.ss-prose ul{margin:0 0 14px;padding-left:22px}
.ss-meta{color:var(--muted);font-size:14px;margin:0 0 18px}
.ss-page-head{max-width:1140px;margin:0 auto;padding:40px 24px 0}
.ss-page-head h1{font-size:clamp(28px,3.4vw,38px)}
.ss-page-head .ss-lede{margin-top:10px}
.ss-page-body{max-width:1140px;margin:0 auto;padding:28px 24px 0}
.ss-toggle{display:inline-flex;background:var(--background);border:1.5px solid var(--muted);border-radius:999px;padding:4px;gap:4px}
.ss-toggle button{border:none;background:transparent;border-radius:999px;padding:10px 20px;min-height:44px;font:inherit;font-weight:600;cursor:pointer;color:var(--muted)}
.ss-toggle button[aria-pressed="true"]{background:var(--accent);color:var(--on-accent)}
.ss-toggle button:hover:not([aria-pressed="true"]){color:var(--text)}
.ss-plans{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;align-items:stretch;margin-top:20px}
.ss-plan{background:var(--surface);border:1.5px solid var(--muted);border-radius:var(--radius);padding:22px;display:flex;flex-direction:column;gap:4px;position:relative}
.ss-plan--hot{border:2px solid var(--accent)}
.ss-plan-badge{position:absolute;top:-13px;left:22px;background:var(--accent);color:var(--on-accent);font-size:13px;font-weight:600;padding:3px 10px;border-radius:4px}
.ss-plan h3{font-size:19px;margin:0 0 2px}
.ss-price{font-family:"Literata",Georgia,serif;font-size:38px;font-weight:700;line-height:1.1}
.ss-price .ss-price-per{font-size:15px;font-family:"Public Sans",-apple-system,"Segoe UI",sans-serif;font-weight:400;color:var(--muted)}
.ss-price-was{color:var(--muted);text-decoration:line-through;font-size:15px}
.ss-plan ul{list-style:none;margin:12px 0 0;padding:0;font-size:15px;flex:1}
.ss-plan ul li{padding:6px 0;display:flex;gap:8px;margin:0}
.ss-plan ul li::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--secondary);margin-top:9px;flex:none}
.ss-plan .ss-cta,.ss-plan button.ss-primary{width:100%;justify-content:center;margin-top:16px}
.ss-coming{font-size:14px;color:var(--muted);background:var(--background);border-radius:var(--radius-control);padding:12px 14px;margin-top:16px;text-align:center}
.ss-trust{margin-top:14px;color:var(--muted);font-size:14px;max-width:70ch}
.ss-form{max-width:640px;background:var(--surface);border:1.5px solid var(--muted);border-radius:var(--radius);padding:24px;display:grid;gap:14px}
.ss-form .ss-field{display:grid;gap:6px}
.ss-status{font-size:15px;min-height:22px;margin:0}
.ss-status[data-ok="true"]{font-weight:600}
.ss-status[data-ok="false"]{color:var(--accent-deep)}
.ss-aside{background:var(--surface);border-radius:var(--radius);padding:18px 20px;font-size:15px}
.ss-aside h3{margin:0 0 8px;font-size:16px}
.ss-aside p{margin:0 0 8px;color:var(--muted);font-size:14px}
.ss-aside p:last-child{margin-bottom:0}
.ss-footer{background:var(--surface);margin-top:64px}
.ss-footer-inner{max-width:1140px;margin:0 auto;padding:36px 24px 8px;display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:32px}
.ss-footer h3{font-size:15px;margin:0 0 10px}
.ss-footer ul{list-style:none;margin:0;padding:0}
.ss-footer li{margin:8px 0}
.ss-footer a{color:var(--text);text-decoration:none;font-size:14px}
.ss-footer a:hover{color:var(--accent-deep);text-decoration:underline}
.ss-footer-about{color:var(--muted);font-size:14px;max-width:340px;margin:10px 0 0}
.ss-footer-note{max-width:1140px;margin:0 auto;padding:8px 24px 28px;color:var(--muted);font-size:13px}
.ss-footer-note a{color:var(--muted);text-decoration:underline}
.ss-drawer{position:fixed;inset:0;z-index:50;background:rgba(28,36,34,.5)}
.ss-drawer[hidden]{display:none}
.ss-drawer-panel{position:absolute;top:0;right:0;bottom:0;width:min(340px,88vw);background:var(--surface);padding:18px;overflow:auto;box-shadow:-8px 0 24px rgba(0,0,0,.18);display:flex;flex-direction:column;gap:8px}
.ss-drawer-top{display:flex;justify-content:flex-end;margin-bottom:8px}
.ss-drawer-panel nav{display:flex;flex-direction:column}
.ss-drawer-panel nav a{padding:13px 10px;font-weight:600;font-size:17px;color:var(--text);text-decoration:none;border-radius:8px}
.ss-drawer-panel nav a:hover{background:var(--background);color:var(--accent-deep);text-decoration:none}
.ss-drawer-panel nav a.ss-cta{margin-top:8px;justify-content:center}
.ss-drawer-panel nav a.ss-cta:hover{background:var(--accent-deep);color:var(--on-accent)}
button.ss-secondary{background:var(--surface);border:1.5px solid var(--muted);border-radius:var(--radius-control);font:inherit;font-weight:600;font-size:15px;min-height:44px;padding:10px 18px;cursor:pointer;color:var(--text)}
button.ss-secondary:hover{border-color:var(--text);background:var(--background)}
button.ss-secondary:active{background:#e2e7e2;border-color:var(--text)}
button.ss-secondary,button.ss-primary{transition:background .18s cubic-bezier(0.3,0,0.2,1),border-color .18s cubic-bezier(0.3,0,0.2,1)}
.ss-tool-part{margin-bottom:16px}
.ss-field-label{display:block;font-weight:600;font-size:15px;margin:0 0 6px}
.ss-field-hint{color:var(--muted);font-size:13px;margin:6px 0 0}
.ss-count{color:var(--muted);font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
.ss-tool-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.ss-actions-row{margin-left:auto;display:flex;align-items:center;gap:12px}
.ss-error{background:var(--surface);border-left:4px solid var(--accent);border-radius:0 var(--radius-control) var(--radius-control) 0;padding:10px 14px;font-size:14px;margin:10px 0 0;color:var(--accent-deep)}
.ss-progress{background:var(--background);border-radius:var(--radius-control);padding:12px 16px;font-size:14px;margin:12px 0 0}
.ss-progressbar{height:8px;background:#e3e8e3;border-radius:4px;margin-top:8px;overflow:hidden}
.ss-progressbar i{display:block;height:100%;width:0%;background:var(--accent);border-radius:4px;transition:width .35s ease}
.ss-result-title{font-family:"Literata",Georgia,serif;font-size:17px;margin:16px 0 8px}
.ss-stat-strip{display:flex;gap:12px;flex-wrap:wrap;margin:0 0 12px}
.ss-stat{background:var(--background);border-radius:var(--radius-control);padding:10px 16px;min-width:120px}
.ss-stat b{display:block;font-size:22px;font-family:"Literata",Georgia,serif}
.ss-stat span{color:var(--muted);font-size:13px}
.ss-verdict{display:inline-block;border-radius:999px;padding:3px 12px;font-size:13px;font-weight:600;background:#e3e8e3;color:var(--text)}
.ss-verdict--light{background:var(--mark);color:var(--text)}
.ss-verdict--heavy{background:var(--accent);color:var(--on-accent)}
.ss-highlighted{border:1.5px solid var(--muted);border-radius:var(--radius-control);padding:14px 16px;font-size:15px;line-height:1.9;max-height:240px;overflow:auto;white-space:pre-wrap;word-break:break-word;background:#fff}
.ss-highlighted mark{background:var(--mark);border-radius:2px;padding:0 3px;color:var(--text);box-decoration-break:clone;-webkit-box-decoration-break:clone}
.ss-sugg{list-style:none;margin:8px 0 0;padding:0}
.ss-sugg li{background:var(--background);border-radius:var(--radius-control);padding:12px 14px;margin:10px 0 0;display:flex;gap:10px;align-items:flex-start}
.ss-sugg .ss-sugg-body{flex:1;min-width:0}
.ss-sugg .margin-chip{flex:none;margin-top:1px}
.suggestion{color:var(--text);font-size:14px;margin:6px 0 0}
.suggestion q{color:var(--muted)}
.ss-sugg-copy{flex:none}
.ss-hint{color:var(--muted);font-size:14px;margin:12px 0 0}
.ss-result[data-state="empty"]{display:none}
ol.steps{counter-reset:step}
.ss-items>.ss-item:last-child:nth-child(odd){grid-column:1/-1}
.ss-media img{aspect-ratio:640/427;object-fit:cover;object-position:center 42%;border-top:4px solid var(--secondary)}
.ss-result{margin-top:14px}
.ss-hero-ctas{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:20px}
a.ss-secondary{display:inline-flex;align-items:center;background:var(--surface);border:1.5px solid var(--muted);border-radius:var(--radius-control);font-weight:600;font-size:15px;min-height:44px;padding:10px 18px;color:var(--text);text-decoration:none;cursor:pointer}
a.ss-secondary:hover{border-color:var(--text);color:var(--accent-deep)}
a.ss-secondary:active{background:#e2e7e2;border-color:var(--text)}
a.ss-secondary[aria-disabled="true"],a.ss-secondary[aria-disabled="true"]:hover,a.ss-secondary[aria-disabled="true"]:active{background:var(--background);border-color:var(--muted);color:var(--muted);cursor:not-allowed}
.ss-plan-note{color:var(--muted);font-size:14px;margin:0}
.ss-plan-renew{color:var(--muted);font-size:14px;margin:0}
.ss-price-per{margin-left:4px}
.ss-plans-block{margin-top:20px}
.ss-form input,.ss-form textarea{display:block;width:100%;font:inherit;font-size:15px;color:var(--text);background:#fff;border:1.5px solid var(--muted);border-radius:var(--radius-control);padding:10px 12px;min-height:44px}
.ss-form textarea{min-height:150px;resize:vertical}
.ss-form input::placeholder,.ss-form textarea::placeholder{color:var(--muted)}
.ss-form input:focus-visible,.ss-form textarea:focus-visible{border-color:var(--accent);outline:2px solid var(--accent);outline-offset:1px}
.ss-aside-item{margin-top:14px}
.ss-aside-item h3{margin:0 0 4px;font-size:15px}
.ss-aside-item p{margin:0}
.ss-cols--contact{grid-template-columns:7fr 5fr;align-items:start}
.ss-cols--contact .ss-aside-sticky{position:sticky;top:24px}
@media(max-width:900px){.ss-cols,.ss-cols.steps-col{grid-template-columns:1fr}.cards{grid-template-columns:1fr}.ss-example-pair{grid-template-columns:1fr}.ss-items{grid-template-columns:1fr}.ss-plans{grid-template-columns:1fr}.ss-footer-inner{grid-template-columns:1fr 1fr}.ss-section{padding-top:40px}.ss-hero{padding-top:18px}}
@media(max-width:640px){.ss-footer-inner{grid-template-columns:1fr}.ss-header-row{padding:12px 16px}.ss-hero,.ss-section,.ss-page-head,.ss-page-body{padding-left:16px;padding-right:16px}.ss-footer-inner{padding-left:16px;padding-right:16px}.ss-footer-note{padding-left:16px;padding-right:16px}.ss-tool{padding:16px}.ss-stat{min-width:104px}}
`;
