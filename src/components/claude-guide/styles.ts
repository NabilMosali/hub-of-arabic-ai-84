export const shortcutStyles = `
.claude-shortcut { --cg-bg: 24 10% 10%; --cg-text: 60 9% 98%; --cg-border: 24 6% 26%; --cg-muted: 24 5% 64%; --cg-primary: 26 90% 37%; --cg-hover: 32 95% 44%; --cg-mark: 15 63% 60%; }
.claude-shortcut .cg-short-card { background:hsl(var(--cg-bg)); color:hsl(var(--cg-text)); border-color:hsl(var(--cg-border)); }
.claude-shortcut .cg-short-card:hover { border-color:hsl(var(--cg-mark)); }
.claude-shortcut .cg-short-tile { background:hsl(var(--cg-primary) / .16); color:hsl(var(--cg-mark)); }
.claude-shortcut .cg-short-badge { background:hsl(var(--cg-primary) / .18); color:hsl(var(--cg-mark)); border-color:hsl(var(--cg-border)); }
.claude-shortcut .cg-short-muted { color:hsl(var(--cg-muted)); }
.claude-shortcut .cg-short-cta { background:hsl(var(--cg-primary)); color:hsl(var(--cg-text)); }
.claude-shortcut a:hover .cg-short-cta { background:hsl(var(--cg-hover)); }
`;
export const guideStyles = `
.cg-page, .cg-overlay {
 --background:24 10% 10%; --foreground:60 9% 98%; --primary:26 90% 37%; --primary-foreground:0 0% 100%; --border:24 6% 26%; --input:24 6% 26%; --muted:24 6% 16%; --muted-foreground:24 5% 64%; --accent:24 6% 20%; --accent-foreground:60 9% 98%; --popover:24 10% 10%; --popover-foreground:60 9% 98%; --ring:32 95% 44%; --secondary:24 6% 16%; --secondary-foreground:60 9% 98%;
 --cg-hover:32 95% 44%; --cg-mark:15 63% 60%; --cg-terminal:24 10% 7%; --cg-success:152 40% 60%; --cg-error:5 70% 65%; --cg-warning:43 80% 60%;
 color:hsl(var(--foreground)); background:hsl(var(--background)); font-family:'Noto Sans Arabic','DM Sans',sans-serif; letter-spacing:0;
}
.cg-page { min-height:100vh; overflow-x:clip; line-height:1.85; }
.cg-page [dir="ltr"] { text-align:left; }
.cg-page *, .cg-overlay * { letter-spacing:0; }
.cg-page h1,.cg-page h2,.cg-page h3 { font-family:'Noto Naskh Arabic','Source Serif 4',serif; color:hsl(var(--foreground)); font-weight:600; }
.cg-page h1 { font-size:56px; line-height:1.35; margin:18px 0 22px; }
.cg-page h2 { font-size:36px; line-height:1.5; margin:0 0 10px; }
.cg-page h3 { font-size:25px; }
.cg-container { width:min(1120px,100% - 48px); margin-inline:auto; }
.cg-page section[id], .cg-page [id^=module-], .cg-page [id^=ref-] { scroll-margin-top:105px; }
.cg-page p { color:hsl(var(--muted-foreground)); }
.cg-topbar { position:sticky; top:0; z-index:30; background:hsl(var(--background)/.95); backdrop-filter:blur(14px); border-bottom:1px solid hsl(var(--border)); }
.cg-top-inner { min-height:78px; display:flex; align-items:center; justify-content:space-between; gap:24px; }
.cg-brand { display:flex; align-items:center; gap:10px; font-size:17px; font-weight:600; white-space:nowrap; }
.cg-mark { color:hsl(var(--cg-mark)); width:32px; height:32px; flex-shrink:0; }
.cg-nav,.cg-top-actions { display:flex; align-items:center; gap:26px; font-size:13px; }
.cg-page a { text-decoration:none; }
.cg-nav a,.cg-back { color:hsl(var(--muted-foreground)); }
.cg-page a:hover { color:hsl(var(--cg-mark)); }
.cg-page .cg-btn { border-radius:8px; font-family:inherit; min-height:44px; }
.cg-page .cg-primary:hover { background:hsl(var(--cg-hover)); color:hsl(var(--primary-foreground)); }
.cg-mobile { display:none; }
.cg-hero { padding:76px 0 70px; display:grid; grid-template-columns:1.08fr 1fr; gap:64px; align-items:center; }
.cg-eyebrow { color:hsl(var(--cg-mark)); font-size:13px; display:flex; align-items:center; gap:8px; }
.cg-hero p { font-size:16px; max-width:530px; line-height:2; }
.cg-hero-actions { display:flex; gap:12px; margin-top:30px; flex-wrap:wrap; }
.cg-terminal { background:hsl(var(--cg-terminal)); border:1px solid hsl(var(--border)); border-radius:12px; overflow:hidden; min-width:0; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; }
.cg-terminal-bar { display:flex; align-items:center; gap:7px; padding:15px 18px; border-bottom:1px solid hsl(var(--border)); }
.cg-terminal-bar span:last-child { color:hsl(var(--muted-foreground)); font-size:11px; margin-left:auto; }
.cg-dot { width:8px; height:8px; border-radius:50%; background:hsl(var(--cg-error)); }
.cg-dot:nth-child(2) { background:hsl(var(--cg-warning)); }.cg-dot:nth-child(3) { background:hsl(var(--cg-success)); }
.cg-terminal-body { padding:24px; height:295px; font-size:12px; line-height:1.9; white-space:pre-wrap; overflow-wrap:anywhere; overflow:auto; }
.cg-cursor { color:hsl(var(--cg-mark)); animation:cg-blink 1s steps(2,start) infinite; }
.cg-feature-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:20px; padding-bottom:68px; border-bottom:1px solid hsl(var(--border)); }
.cg-feature { border:1px solid hsl(var(--border)); border-radius:12px; padding:26px; background:hsl(var(--muted)/.24); }
.cg-feature>svg { color:hsl(var(--cg-mark)); width:24px; height:24px; margin-bottom:18px; }
.cg-feature p { font-size:13px; line-height:1.9; margin-top:9px; }
.cg-section { padding:64px 0; border-bottom:1px solid hsl(var(--border)); }
.cg-section-head { display:flex; justify-content:space-between; align-items:end; gap:20px; margin-bottom:28px; }
.cg-section-head p { font-size:14px; }
.cg-index-label { color:hsl(var(--cg-mark)); font:12px ui-monospace,monospace; }
.cg-module { border:1px solid hsl(var(--border)); border-radius:8px; margin-bottom:10px; padding:0 22px; }
.cg-module-trigger { gap:18px; text-align:right; min-height:78px; }
.cg-module-trigger:hover { text-decoration:none; color:hsl(var(--cg-mark)); }
.cg-module-number { font:24px 'Noto Naskh Arabic',serif; color:hsl(var(--cg-mark)); width:26px; flex-shrink:0; }
.cg-module-name { flex:1; font-size:16px; }
.cg-module-meta { display:flex; gap:16px; align-items:center; color:hsl(var(--muted-foreground)); font-size:11px; font-weight:400; }
.cg-level { border:1px solid hsl(var(--border)); border-radius:6px; padding:2px 9px; }
.cg-points { padding-inline-start:20px; list-style:disc; line-height:2.1; color:hsl(var(--muted-foreground)); margin:8px 0 20px; }
.cg-points li { margin-bottom:8px; }
.cg-code { background:hsl(var(--cg-terminal)); border:1px solid hsl(var(--border)); border-radius:12px; padding:16px; min-width:0; }
.cg-code-head { display:flex; align-items:center; justify-content:space-between; color:hsl(var(--muted-foreground)); font:12px ui-monospace,monospace; margin-bottom:12px; }
.cg-page pre { white-space:pre-wrap; overflow-wrap:anywhere; font:12px/1.9 ui-monospace,SFMono-Regular,Consolas,monospace; margin:0; }
.cg-note { font-size:12px; color:hsl(var(--muted-foreground)); margin-top:14px; }
.cg-chips { display:flex; flex-wrap:wrap; gap:8px; margin-top:18px; }
.cg-chips .cg-btn { font:12px ui-monospace,monospace; min-height:34px; }
.cg-input-row { display:flex; align-items:center; gap:10px; border-top:1px solid hsl(var(--border)); padding:12px 18px; }
.cg-page input,.cg-page textarea { background:hsl(var(--cg-terminal)); color:hsl(var(--foreground)); border:1px solid hsl(var(--border)); border-radius:8px; padding:10px 12px; width:100%; min-width:0; font-size:14px; }
.cg-page input::placeholder,.cg-page textarea::placeholder { color:hsl(var(--muted-foreground)); }
.cg-input-row input { border:0; padding:0; outline:none; border-radius:0; }
.cg-page :focus-visible,.cg-overlay :focus-visible { outline:2px solid hsl(var(--ring)); outline-offset:4px; }
.cg-split { display:grid; grid-template-columns:1fr 1fr; gap:30px; }
.cg-form label { display:block; font-size:13px; margin-bottom:18px; }
.cg-form label span { display:block; margin-bottom:7px; }
.cg-form textarea { min-height:100px; resize:vertical; }
.cg-quiz { max-width:760px; margin:auto; }
.cg-quiz-progress { display:flex; justify-content:space-between; font-size:12px; color:hsl(var(--muted-foreground)); margin-bottom:20px; }
.cg-quiz h3 { margin-bottom:20px; }
.cg-options { display:grid; gap:10px; }
.cg-options .cg-btn { justify-content:flex-start; text-align:right; height:auto; white-space:normal; padding:15px 18px; }
.cg-answer { padding:18px 0; font-size:14px; }
.cg-correct { color:hsl(var(--cg-success)); }.cg-incorrect { color:hsl(var(--cg-error)); }
.cg-options .cg-selected { border-color:hsl(var(--cg-mark)); background:hsl(var(--accent)); }
.cg-reference { display:grid; grid-template-columns:1fr 1fr; gap:0 24px; }
.cg-ref-row { display:flex; gap:20px; align-items:center; padding:18px 0; border-bottom:1px solid hsl(var(--border)); }
.cg-ref-row code { color:hsl(var(--cg-mark)); min-width:85px; font-size:13px; }
.cg-ref-row p { font-size:13px; }
.cg-footer { padding:34px 0; font-size:12px; }
.cg-footer-top { display:flex; justify-content:space-between; gap:15px; margin-bottom:20px; }
.cg-footer p { margin-top:8px; }
.cg-footer a { color:hsl(var(--cg-mark)); }
.cg-overlay { width:min(520px,calc(100% - 32px)); border-color:hsl(var(--border)); border-radius:12px; }
.cg-overlay [cmdk-root] { background:hsl(var(--background)); color:hsl(var(--foreground)); }
.cg-overlay [cmdk-input] { font-family:inherit; }
.cg-overlay [cmdk-item] { padding:14px; }
.cg-overlay [cmdk-group-heading] { color:hsl(var(--muted-foreground)); }
.cg-reveal { animation:cg-fade .65s ease both; }
@keyframes cg-blink { to { opacity:0; } } @keyframes cg-fade { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
@media (max-width:1000px) { .cg-hero { gap:32px; }.cg-page h1 { font-size:44px; }.cg-nav { gap:16px; }.cg-top-actions { gap:12px; }.cg-back { display:none; } }
@media (max-width:720px) { .cg-container { width:calc(100% - 32px); }.cg-top-inner { min-height:68px; gap:10px; }.cg-brand { font-size:14px; }.cg-nav { display:none; }.cg-mobile { display:inline-flex; }.cg-top-actions { gap:6px; }.cg-top-actions .cg-btn { padding-inline:10px; }.cg-hero { grid-template-columns:1fr; padding:44px 0 38px; gap:36px; }.cg-page h1 { font-size:39px; }.cg-page h2 { font-size:30px; }.cg-hero p { font-size:14px; }.cg-hero-actions { margin-top:22px; }.cg-feature-grid { grid-template-columns:1fr; gap:12px; padding-bottom:40px; }.cg-feature { padding:22px; }.cg-section { padding:42px 0; }.cg-section-head { align-items:start; flex-direction:column; gap:10px; }.cg-module { padding:0 14px; }.cg-module-trigger { gap:10px; flex-wrap:wrap; }.cg-module-name { font-size:14px; flex-basis:60%; }.cg-module-meta { margin-inline-start:36px; flex:1; gap:12px; }.cg-module-trigger>svg { position:absolute; inset-inline-end:14px; top:30px; }.cg-module-trigger { position:relative; padding-inline-end:24px; }.cg-split,.cg-reference { grid-template-columns:1fr; }.cg-terminal-body { padding:18px; height:270px; font-size:11px; }.cg-footer-top { flex-wrap:wrap; }.cg-reference .cg-ref-row { gap:12px; } }
@media (prefers-reduced-motion:reduce) { .cg-page *, .cg-overlay * { animation:none!important; transition:none!important; } }
`;
