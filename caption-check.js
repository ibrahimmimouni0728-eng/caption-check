/* Caption Check: local SRT validation, with no external dependencies. */
(function (root) {
  "use strict";
  const timing = /^(\d{2,}):([0-5]\d):([0-5]\d),(\d{3})[ \t]+-->[ \t]+(\d{2,}):([0-5]\d):([0-5]\d),(\d{3})(?:[ \t]+X1:\d+[ \t]+X2:\d+[ \t]+Y1:\d+[ \t]+Y2:\d+)?[ \t]*$/;
  function milliseconds(parts) {
    const [h,m,s,ms]=parts.map(Number);
    return ((h*60+m)*60+s)*1000+ms;
  }
  function inspect(input, { maxCps=20, maxColumns=42 } = {}) {
    const lines = input.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
    const groups = []; let group = [];
    for (const [i,line] of lines.entries()) {
      if (line.trim()) group.push({line, row:i+1});
      else if (group.length) { groups.push(group); group=[]; }
    }
    if (group.length) groups.push(group);
    const issues = [];
    const add=(level,row,message)=>issues.push({level,row,message});
    let lastStart=-1, furthestEnd=-1, furthestCue=0;
    if (!groups.length) add("error",1,"No subtitles found.");
    groups.forEach((g,i)=>{
      const [index, time, ...body]=g;
      if (!/^\d+$/.test(index.line.trim()) || Number(index.line)!==i+1)
        add("warning",index.row,"Expected cue number "+(i+1)+".");
      if (!body.length) add("error",time?.row??index.row,"Cue text is missing.");
      const match=time?.line.match(timing);
      if (!match) { add("error",time?.row??index.row,"Expected HH:MM:SS,mmm --> HH:MM:SS,mmm."); return; }
      const start=milliseconds(match.slice(1,5)), end=milliseconds(match.slice(5,9));
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end<=start) {
        add("error",time.row,"End must be after start, with valid timestamps."); return;
      }
      if (start<lastStart) add("error",time.row,"Cue starts before the previous valid cue.");
      if (start<furthestEnd) add("warning",time.row,"Overlaps earlier cue "+furthestCue+".");
      lastStart=start;
      if (end>furthestEnd) { furthestEnd=end; furthestCue=i+1; }
      const counts=body.map(({line,row})=>{
        const plain=line.replace(/<\/?(?:b|i|u|s|font)(?:\s+[^>]*)?>/gi,"").trim();
        const n=[...plain].length;
        if(n>maxColumns) add("warning",row,n+" characters on this line (limit "+maxColumns+").");
        return n;
      });
      const cps=(counts.reduce((a,b)=>a+b,0)+Math.max(0,body.length-1))*1000/(end-start);
      if(cps>maxCps) add("warning",time.row,cps.toFixed(1)+" characters/sec (limit "+maxCps+").");
    });
    return { cues:groups.length, issues };
  }
  if (typeof module!=="undefined" && module.exports) module.exports={inspect};
  else root.CaptionCheck={inspect};
})(typeof globalThis!=="undefined" ? globalThis : this);

