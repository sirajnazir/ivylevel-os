import { screen } from "./rules.js";

// Exact phrases from separate, non-duplicate notes. Frequency is a lead for an
// interview, never proof of demand, unique customers or payment.
export function readNotes(value="") {
  if (typeof value !== "string" || value.length>4000) throw Error("Keep research notes under 4,000 characters.");
  if (screen(value).some(flag=>flag.includes("contact"))) throw Error("Remove contact details and links from research notes.");
  const rows=value.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  if (rows.length>20 || rows.some(line=>line.length>240)) throw Error("Use up to 20 short observations, 240 characters each.");
  return rows;
}

const stop = new Set(("the this that with from into have having can cannot could would should really just also and but " +
  "they there their what where how when who why for our are has had was were his her she not does did getting get asked ask want " +
  "said need needs some many more most very paying paid people about too all use one some help like than after before every").split(" "));

export function analyzeNotes(value) {
  const rows=readNotes(value);
  const seen=new Set();
  const candidates=new Map();
  rows.forEach((text,index)=>{
    const words=text.toLowerCase().match(/[\p{L}][\p{L}'’-]*/gu) || [];
    const key=words.join(" ");
    if (!key || seen.has(key)) return;
    seen.add(key);
    for (let i=0;i<words.length;i++) {
      for (let length=1;length<=3 && i+length<=words.length;length++) {
        const chunk=words.slice(i,i+length);
        if (chunk.some(word=>word.length<3 || stop.has(word))) break;
        const phrase=chunk.join(" ");
        if (!candidates.has(phrase)) candidates.set(phrase,new Set());
        candidates.get(phrase).add(index+1);
      }
    }
  });
  const ranked=[...candidates].filter(([,ids])=>ids.size>1)
    .sort(([a,x],[b,y])=>y.size-x.size || b.split(" ").length-a.split(" ").length || b.length-a.length);
  const themes=[];
  for (const [phrase,ids] of ranked) {
    if (themes.some(t=>t.phrase.includes(phrase) || phrase.includes(t.phrase))) continue;
    themes.push({phrase,notes:[...ids]});
    if (themes.length===3) break;
  }
  return { count:rows.length, distinct:seen.size, themes, rows };
}
