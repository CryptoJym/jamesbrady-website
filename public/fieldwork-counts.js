// Counts actions on published fieldwork. No cookies, client IDs or cross-visit state.
(() => {
  "use strict";
  const catalog = {"paths":{"/fieldwork/what-changed-in-the-score":"visibility","/fieldwork/the-source-behind-a-score":"portal","/fieldwork/seven-buyers-questions":"scan","/fieldwork/three-kinds-of-report":"reports","/fieldwork/the-twenty-sites":"network","/fieldwork/who-checked-the-draft":"journal","/fieldwork/ready-for-what":"readiness","/fieldwork/without-the-tuning-fork":"seopr","/fieldwork/the-first-question":"advisor","/fieldwork/start-with-one-job":"guest","/fieldwork/the-restart-test":"guide198","/fieldwork/before-the-microphone":"podcast","/fieldwork/on-both-sides-of-the-mic":"studio","/fieldwork/correct-the-interviewer":"intern","/fieldwork/from-a-brief-to-a-task":"taskmaster","/fieldwork/choose-a-first-book":"volumes","/fieldwork/two-score-sheets":"workshop","/fieldwork/watch-the-last-second":"walkthrough","/fieldwork/one-block-goes-dark":"city","/fieldwork/the-last-promise":"crm-talk","/fieldwork/two-files":"task-talk","/fieldwork":"james-index","/ask-the-room.html":"room","/work/workgrade":"hotel","/contact":"james-contact"},"publisher":"james","host":"www.jamesbrady.org","hosts":["www.jamesbrady.org","www.utlyze.com"],"referrers":{"linkedin.com":"linkedin","youtube.com":"youtube","youtu.be":"youtube","github.com":"github","huggingface.co":"huggingface","t.co":"x","x.com":"x","twitter.com":"x","bsky.app":"bluesky","threads.com":"threads","threads.net":"threads","facebook.com":"facebook","instagram.com":"instagram","google.com":"search","bing.com":"search","duckduckgo.com":"search","utlyze.com":"utlyze","jamesbrady.org":"james","dev.to":"dev","reddit.com":"reddit","utahbusiness.com":"utahbusiness","techbuzz.news":"techbuzz","siliconslopes.com":"siliconslopes","aicamp.ai":"aicamp","tiktok.com":"tiktok","newreward.com":"newreward","ofone.ai":"ofone"},"sources":["direct","james","utlyze","email","rss","news","search","other","linkedin","linkedin-james","linkedin-utlyze","github","youtube","youtube-utlyze","youtube-labs","huggingface","instagram","facebook","threads","tiktok","dev","bluesky","reddit","x","mastodon","workgrade","newreward","ofone","podcast","speaker","press","print","utahjs","slcai","radio","techbuzz","utia","water","utah-news","ops","slopes","aicamp","tinker","lehi","loc","agnt","infoq","finops","qa","siliconslopes","utahbusiness","wcp","aicamp-slc","softwareengineeringradio"],"content":["lost","review","wake","resume","collide","replyclock","intro","checkwork","copy","relay","census","storage","boot","memorycost","empty","adjudicate","map","adapter","glove","order","tables","manual","history","grading","visibility","portal","scan","reports","network","journal","readiness","seopr","advisor","water90","waterreturn","waterbill","guest","guide198","podcast","studio","intern","taskmaster","volumes","workshop","walkthrough","city","crm-talk","task-talk","james-index","utlyze-index","voice","measured","cost","publishing","print","room","hotel","retry","ready","dealer","james-contact","utlyze-contact","home","index","work","notes","guide","card","lesson","library","directory","audit","account","profile","launch","replay","device","short","agent","alarms","proof","rss","search","talk","lab","class","invite","migration","news","queue","monitor","browser","usage","shift","host","article","dept","leader","unknown","published","studio-use","finding","lunch","slides","cards","group","audio"],"actions":["visit","source","also","topic","related","invite","contact","reveal","copy","print","next","back","download","play","share","rss","select","practice","correction","arrive","form"],"taggedOnly":["hotel","retry","ready","dealer","james-contact","utlyze-contact"],"destinations":["/ask-the-room.html","/contact","/fieldwork","/fieldwork/before-the-microphone","/fieldwork/choose-a-first-book","/fieldwork/correct-the-interviewer","/fieldwork/from-a-brief-to-a-task","/fieldwork/on-both-sides-of-the-mic","/fieldwork/one-block-goes-dark","/fieldwork/ready-for-what","/fieldwork/seven-buyers-questions","/fieldwork/start-with-one-job","/fieldwork/the-first-question","/fieldwork/the-last-promise","/fieldwork/the-restart-test","/fieldwork/the-source-behind-a-score","/fieldwork/the-twenty-sites","/fieldwork/three-kinds-of-report","/fieldwork/two-files","/fieldwork/two-score-sheets","/fieldwork/watch-the-last-second","/fieldwork/what-changed-in-the-score","/fieldwork/who-checked-the-draft","/fieldwork/without-the-tuning-fork","/labs/field/a-year-away","/labs/field/before-the-job","/labs/field/below-the-table","/labs/field/counting-the-receipts","/labs/field/four-lost-notes","/labs/field/one-point","/labs/field/the-design-relay","/labs/field/the-empty-check","/labs/field/the-founders-desk","/labs/field/the-glove-signal","/labs/field/the-handbook","/labs/field/the-health-check","/labs/field/the-history-file","/labs/field/the-last-finished-step","/labs/field/the-losing-worker","/labs/field/the-map-that-still-failed","/labs/field/the-missing-disk-row","/labs/field/the-review-pile","/labs/field/the-same-customers","/labs/field/the-smaller-model","/labs/field/the-upgrade","/labs/field/the-wrong-model","/labs/field/waiting-for-a-copy","/labs/field/what-the-office-billed","/labs/field/which-alarms","/labs/field/who-got-the-reply","/labs/field/who-was-building","/labs/fieldwork","/labs/interrupt","/labs/measured","/labs/one-change","/labs/publishing","/labs/workshop","/notes/agent-queue","/notes/user-lab-browser-tests","/proof/nevada-water-filtration-2026","/work/workgrade"]};
  const page = catalog.paths[location.pathname];
  if (!page || !Object.hasOwn(catalog.paths,location.pathname)) return;
  const url = new URL(location.href);
  const q = url.searchParams;
  const tagged = q.get("utm_campaign")==="fieldwork";
  if (catalog.taggedOnly.includes(page) && !tagged) return;
  const key="fw:" + location.pathname;
  if(document[key])return;
  document[key]=true;
  const localQA = q.has("qa") || location.hostname!==catalog.host;
  const allowed = (token,list) => typeof token==="string" && list.includes(token.toLowerCase())?token.toLowerCase():null;
  const ref = () => {
    if (!document.referrer) return "direct";
    let host;
    try{host=new URL(document.referrer).hostname;}catch{return "other";}
    for (const [name,via] of Object.entries(catalog.referrers)) {
      if(host===name || host.endsWith("."+name))return via;
    }
    return "other";
  };
  const via = allowed(q.get("utm_source"),catalog.sources)||ref();
  const entry = allowed(q.get("utm_content"),catalog.content)||page;
  const denied = () => {
    if (localQA || navigator.webdriver || navigator.globalPrivacyControl ||
        navigator.doNotTrack==="1" || window.doNotTrack==="1" ||
        /preview|spider|crawler|bot\b|headless|lighthouse/i.test(navigator.userAgent))return true;
    try { return localStorage.getItem("utlyze_analytics_consent")==="denied"; }
    catch { return true; }
  };
  let active = false;
  const seen = new Set();
  function count(what) {
    if(!active || denied() || seen.has(what) || !catalog.actions.includes(what) ||
       location.pathname!==url.pathname)return;
    seen.add(what);
    try{
      void fetch("https://api.utlyze.com/api/funnel/fieldwork",{
        method:"POST", credentials:"omit", referrerPolicy:"no-referrer", keepalive:true,
        body:[page,via,entry,what].join("|"),
      }).catch(()=>{});
    }catch{}
  }
  const begin=()=>{
    if (active || document.prerendering || document.visibilityState!=="visible") return;
    active=true;
    count(page.endsWith("-contact")?"arrive":"visit");
  };
  document.addEventListener("visibilitychange",begin);
  document.addEventListener("prerenderingchange",begin);
  begin();
  // Carry a short public source code only to the next relevant page. Never copy
  // query strings, search terms, fragment values or browser identifiers.
  function markLink(a) {
    if(denied()||localQA||!a||!a.getAttribute("href")||a.getAttribute("href").startsWith("#"))return;
    let dest;
    try{dest=new URL(a.href);}catch{return;}
    if(dest.protocol!=="https:"||!catalog.hosts.includes(dest.hostname)||
       !catalog.destinations.includes(dest.pathname)||dest.searchParams.has("utm_source"))return;
    dest.searchParams.set("utm_source",via==="direct"?catalog.publisher:via);
    dest.searchParams.set("utm_campaign","fieldwork");
    dest.searchParams.set("utm_content",entry);
    a.href=dest.href;
  }
  document.addEventListener("click",e=>{
    if(!e.isTrusted || !(e.target instanceof Element) || location.pathname!==url.pathname)return;
    const a=e.target.closest("a[href]");
    const attr=e.target.closest("[data-fw]")?.dataset.fw;
    if(attr && attr!=="copy" && attr!=="reveal")count(attr);
    if (a) {
      if (a.href.startsWith("mailto:") || a.href.startsWith("tel:"))count("contact");
      else if(a.hasAttribute("download") || /\.(pdf|zip|csv)($|[?#])/i.test(a.href))count("download");
      else if(!attr && a.origin!==location.origin && /^https?:$/.test(a.protocol))count("source");
      markLink(a);
    }
    if(e.target.closest("button[data-vote],button[data-case],button[data-mode],button[data-edit],button[data-try],.choices button,#host,#quiz-btn,#choices button,#tracks button,.answers button"))count("practice");
  },true);
  document.addEventListener("toggle",e=>{
    if(e.target instanceof HTMLDetailsElement && e.target.open && e.target.matches("[data-fw=reveal]")) count("reveal");
  },true);
  document.addEventListener("fieldwork:form",()=>{if(page.endsWith("-contact"))count("form");});
  document.addEventListener("fieldwork:copied",()=>count("copy"));
  document.addEventListener("play",e=>{if(e.target instanceof HTMLMediaElement)count("play");},true);
})();
