(() => {
  "use strict";
  const root=document.querySelector(".fw");
  if(!root || root.dataset.ready) return;
  root.dataset.ready="yes";
  const get=(s)=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
  const copy=get("[data-fw=copy]");
  if(copy && navigator.clipboard?.writeText){
    copy.hidden=false;
    copy.addEventListener("click",async () => {
      const url=document.querySelector("link[rel=canonical]")?.href || location.origin+location.pathname;
      const note=get(".notice");
      try{
        await navigator.clipboard.writeText(url);
        document.dispatchEvent(new Event("fieldwork:copied"));
        note.textContent="Link copied";
      }catch{
        note.textContent="Copy the address in the browser.";
      }
    });
  }
  const input=get("input[type=search]");
  if(!input)return;
  let group="all";
  const items=all(".entry"), sections=all("section[data-group]"), filters=all("button[data-group]");
  const count=get(".count span");
  const reset=get(".count button");
  const clean=s=>s.toLocaleLowerCase("en-US").replace(/[^a-z0-9$%]+/g," ").trim();
  const corpus=items.map(el=>clean(el.textContent+" "+el.dataset.match));
  function refresh(){
    const words=clean(input.value).split(" ").filter(Boolean);
    let n=0;
    items.forEach((item,i)=>{
      const hit=words.every(w=>corpus[i].includes(w));
      const on=group==="all" || group===item.closest("section").dataset.group;
      item.hidden=!(on && hit);
      if(!item.hidden)n++;
    });
    sections.forEach(el=>{el.hidden=!el.querySelector(".entry:not([hidden])");});
    filters.forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.group===group)));
    count.textContent=n?(n+" of "+items.length+" questions"):"No questions match. Try a shorter word or a different topic.";
    reset.hidden=group==="all" && !input.value;
    get(".count").hidden=reset.hidden;
  }
  filters.forEach(el=>el.addEventListener("click",()=>{group=el.dataset.group;refresh();}));
  input.addEventListener("input",refresh);
  input.form.addEventListener("submit",e=>{e.preventDefault();refresh();});
  reset.addEventListener("click",()=>{group="all";input.value="";refresh();input.focus();});
  get(".pills[aria-label='Jump to a topic']").hidden=true;
  get(".tools").hidden=false;
  window.addEventListener("pageshow",refresh);
  refresh();
})();
