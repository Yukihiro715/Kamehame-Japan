"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { Search, ArrowDown, X } from "lucide-react";
import type { labels } from "@/lib/journal-discovery";
import styles from "./journal-ui.module.css";

type Copy = (typeof labels)["en"];
type Card = {slug:string;name:string;title:string;href:string;image:string;date:string;time:string;tags:string[];rank:number;keywords:string};
function normalize(s: string) {
  return s.normalize("NFKC").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").normalize("NFC").replace(/[’']/g,"");
}
export function JournalBrowser({cards,ui}:{cards:Card[];ui:Copy}) {
  const [mode,setMode] = useState("all");
  const [query,setQuery] = useState("");
  const [topic,setTopic] = useState("");
  const [open,setOpen] = useState(false);
  const [active,setActive] = useState(-1);
  const listId = useId();
  const topics = [...new Set(cards.map(c=>c.tags[0]))];
  const words = normalize(query.trim()).split(/\s+/);
  const results = cards.filter((card,index)=>{
    if(mode==="latest" && index>=5 || mode==="popular" && !card.rank) return false;
    if(topic && card.tags[0]!==topic) return false;
    const haystack = normalize([card.title,card.name,...card.tags,card.keywords].join(" "));
    return words.every(w=>haystack.includes(w));
  });
  if(mode==="popular") results.sort((a,b)=>a.rank-b.rank);
  const matches = (s:string) => words.every(w=>normalize(s).includes(w));
  const tags = [...new Set(results.flatMap(c=>c.tags))].filter(matches).slice(0,2);
  const names = [...results].sort((a,b)=>Number(matches(b.name))-Number(matches(a.name))).map(c=>c.name);
  const options = open && query.trim() ? [...new Set([...tags,...names])].slice(0,5) : [];
  const expanded = options.length>0;
  const close = () => {setOpen(false);setActive(-1)};
  const choose = (value:string) => {
    setQuery(value);
    close();
    document.getElementById(listId+"-input")?.blur();
  };
  const reset = () => {setMode("all");setQuery("");setTopic("")};
  return <div className={styles.browser}>
    <div className={styles.search}>
      <Search size={19} aria-hidden="true"/>
      <input id={listId+"-input"} role="combobox" autoComplete="off" aria-autocomplete="list"
        aria-expanded={expanded} aria-controls={expanded?listId:undefined}
        aria-activedescendant={options[active]?listId+"-"+active:undefined}
        aria-label={ui.search} placeholder={ui.placeholder} value={query} enterKeyHint="search"
        onFocus={()=>setOpen(true)} onBlur={close}
        onChange={e=>{setQuery(e.target.value);setActive(-1);setOpen(true)}}
        onKeyDown={e=>{
          if(e.nativeEvent.isComposing || e.keyCode===229) return;
          if(e.key==="Escape") close();
          if(e.key==="Enter") {e.preventDefault();choose(options[active]??query)}
          if(expanded && (e.key==="ArrowDown" || e.key==="ArrowUp")){
            e.preventDefault();
            const next=e.key==="ArrowDown"?(active+1)%options.length:active<=0?options.length-1:active-1;
            setActive(next);
            document.getElementById(listId+"-"+next)?.scrollIntoView({block:"nearest"});
          }
        }}/>
      {expanded && <div className={styles.suggestions} id={listId} role="listbox" aria-label={ui.search}
        onMouseDown={e=>e.preventDefault()}>
        {options.map((value,i)=><div key={value} id={listId+"-"+i} role="option"
          aria-selected={active===i} onClick={()=>choose(value)}>
          <Search size={15} aria-hidden="true"/>{value}
        </div>)}
      </div>}
      {query && <button type="button" aria-label={ui.reset} onClick={()=>setQuery("")}><X size={18}/></button>}
    </div>
    <div className={styles.tabs} role="group" aria-label={ui.browse}>
      {(["all","latest","popular"] as const).map(k=><button key={k} type="button" aria-pressed={mode===k} onClick={e=>{
        setMode(k);
        const button=e.currentTarget;
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
          button.animate([{backgroundColor:"var(--rice)"},{backgroundColor:"transparent"}],{duration:300});
        }
      }}>{ui[k]}</button>)}
    </div>
    <div className={styles.filters} role="group" aria-label={ui.topics}>
      {["",...topics].map(k=><button type="button" key={k} aria-pressed={topic===k} onClick={()=>setTopic(k===topic?"":k)}>{k||ui.any}</button>)}
    </div>
    <div className={styles.count} role="status">
      <span>{results.length ? results.length+" "+(results.length===1 && ui.count==="articles"?"article":results.length===1 && ui.count==="artículos"?"artículo":ui.count) : ui.empty}</span>
      {(topic||query||mode!=="all") && <button type="button" onClick={reset}>{ui.reset}</button>}
    </div>
    <div className={styles.grid}>
      {results.map((c,i)=><Link className={styles.card} href={c.href} key={c.slug} title={c.title}>
        <div className={styles.cover}>
          <img loading={i<4?"eager":"lazy"} src={c.image} alt="" />
          {mode==="popular" && <b className={styles.rank}>#{c.rank}</b>}
        </div>
        <div className={styles.info}>
          <small>{c.tags.join(" · ")}</small>
          <h2>{c.name}</h2>
          <div className={styles.date}>{c.date}<span>{c.time}</span></div>
        </div>
      </Link>)}
    </div>
  </div>
}

export function Contents({items,label,hint}:{items:{id:string;title:string}[];label:string;hint:string}) {
  const [current,setCurrent] = useState("");
  return <nav className={styles.toc} id="contents" aria-label={label} tabIndex={-1}>
    <strong>{label}</strong><small>{hint}</small>
    <ol>{items.map((h,i)=><li key={h.id}><a href={"#"+h.id} aria-current={current===h.id?"location":undefined}
      onClick={e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0) return;
        const el=document.getElementById(h.id);
        if(!el)return;
        e.preventDefault();
        setCurrent(h.id);
        if(location.hash!=="#"+h.id) history.pushState(history.state,"","#"+h.id);
        el.focus({preventScroll:true});
        el.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
      }}><span>{String(i+1).padStart(2,"0")}</span>{h.title}<ArrowDown size={17} aria-hidden="true"/></a></li>)}</ol>
  </nav>
}