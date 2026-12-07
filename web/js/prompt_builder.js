import { app } from "../../../scripts/app.js";

const modes = ["single","multi","random_single","random_multi","random_range","free_text","external"];
const uid = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)+Math.random().toString(36).slice(2);
const variant = () => ({id:uid(),positive:"",negative:"",selected:true});
const group = () => ({id:uid(),name:"New group",enabled:true,mode:"multi",variants:[variant()]});
const el = (tag, parent, text) => {
    const e=document.createElement(tag);
    if(text!==undefined)e.textContent=text;
    if(parent)parent.append(e);
    return e;
};
const css=document.createElement("link");
css.rel="stylesheet";
css.href=new URL("../css/prompt_builder.css",import.meta.url).href;
document.head.append(css);

app.registerExtension({
 name:"PromptToolkit.BuilderUI",
 nodeCreated(node) {
    if(node.comfyClass!=="PromptToolkitPromptBuilder")return;
    const raw=node.widgets?.find(w=>w.name==="config");
    if(!raw || !node.addDOMWidget)return;
    const root=el("div");root.className="pt-builder";
    const collapsed=new Set(), negatives=new Set();
    let config, rawMode=false, last=null, preview=false, tab=0;
    const tabs=["Positive","Negative","Debug"];
    function paintResult(){const selected=new Map((last?.debug?.groups??[]).map(g=>[g.id,new Set(g.selected.map(v=>v.id))]));for(const e of root.querySelectorAll("[data-pt-result]")){const [g,v]=JSON.parse(e.dataset.ptResult);e.classList.toggle("pt-used",selected.get(g)?.has(v)??false);}const out=root.querySelector(".pt-preview-output");if(out)out.value=last?.values[tab]??"No execution yet";const status=root.querySelector(".pt-preview-status");if(status)status.textContent=last?"Last execution (may differ from current settings)":"No execution yet";}
    const executed=node.onExecuted;node.onExecuted=function(message){const result=executed?.apply(this,arguments);const values=message?.prompt_toolkit;if(Array.isArray(values)&&values.length===3){try{last={values,debug:JSON.parse(values[2])};paintResult();}catch(e){console.warn("[PromptToolkit]",e);}}return result;};
    const heights=new Map();
    let scrollTop=0;
    let observer;
    function persistUI(){node.properties??={};node.properties.promptToolkitUI={collapsed:[...collapsed],negatives:[...negatives],heights:Object.fromEntries(heights)};}
    function capture(){for(const e of root.querySelectorAll("textarea[data-pt-key]")){if(e.offsetHeight)heights.set(e.dataset.ptKey,e.offsetHeight);}persistUI();}
    function area(p,value,fn,key,negative=false){const e=field(p,value,fn,"textarea");e.dataset.ptKey=key;e.placeholder=negative?"Negative":"Positive";if(negative)e.classList.add("pt-negative");const h=heights.get(key);if(h)e.style.height=h+"px";else {e.style.height="28px";e.style.height=Math.min(240,Math.max(28,e.scrollHeight+2))+"px";}observer?.observe(e);return e;}
    function validate(c){if(!c||c.version!==1||!Array.isArray(c.groups))throw Error("Invalid configuration");if(c.base_seed!==undefined&&(!Number.isSafeInteger(c.base_seed)||c.base_seed<0))throw Error("Invalid base_seed");if(c.separator!==undefined&&typeof c.separator!=="string")throw Error("Invalid separator");for(const k of ["trim","deduplicate"])if(c[k]!==undefined&&typeof c[k]!=="boolean")throw Error("Invalid "+k);const ids=new Set();for(const g of c.groups){if(!g||typeof g.id!=="string"||!g.id||ids.has(g.id)||!modes.includes(g.mode??"multi")||!Array.isArray(g.variants??[]))throw Error("Invalid group");ids.add(g.id);for(const k of ["positive","negative","name"])if(g[k]!==undefined&&typeof g[k]!=="string")throw Error("Invalid group "+k);for(const k of ["count","min","max"])if(g[k]!==undefined&&(!Number.isSafeInteger(g[k])||g[k]<0))throw Error("Invalid "+k);if(g.mode==="random_range"&&(g.min??1)>(g.max??1))throw Error("Invalid random range");if(g.change_every!==undefined&&(!Number.isSafeInteger(g.change_every)||g.change_every<0))throw Error("Invalid change_every");const vs=new Set();for(const v of g.variants??[]){if(!v||typeof v.id!=="string"||!v.id||vs.has(v.id))throw Error("Invalid variant");vs.add(v.id);for(const k of ["positive","negative"])if(v[k]!==undefined&&typeof v[k]!=="string")throw Error("Invalid prompt");}}return c;}
    function filename(title){let name=String(title||"prompt-builder").replace(/[<>:"/\\|?*\x00-\x1f]/g,"_").trim().replace(/[. ]+$/g,"");if(/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(name))name="_"+name;return name||"prompt-builder";}
    function importJSON(){const input=el("input");input.type="file";input.accept=".json,application/json";input.onchange=async()=>{try{const f=input.files[0];if(!f)return;const data=JSON.parse(await f.text());if(data?.kind==="prompt_toolkit_group"){const next=validate({version:data.version,groups:[data.group]}).groups[0];next.id=uid();for(const v of next.variants??[])v.id=uid();config.groups.push(next);refresh();return;}const next=validate(data);const links=linkedRemoved(next);if(!confirm("Replace current configuration?"+(links?" This will disconnect "+links+" external link(s).":"")))return;capture();config=next;last=null;node.title=f.name.replace(/\.json$/i,"")||"Prompt Builder";collapsed.clear();negatives.clear();heights.clear();root.replaceChildren();refresh();}catch(e){alert(e.message);}};input.click();}
    function downloadJSON(data,title){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=el("a");a.href=url;a.download=filename(title)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    function exportJSON(){downloadJSON(config,node.title);}
    function exportGroup(g){downloadJSON({version:1,kind:"prompt_toolkit_group",group:g},g.name??g.id);}
    observer=new ResizeObserver(items=>{for(const {target:e} of items){if(e.isConnected&&e.offsetHeight)heights.set(e.dataset.ptKey,e.offsetHeight);}persistUI();});
    const originalType=raw.type, originalCompute=raw.computeSize;
    function hideRaw(hide){
        raw.type=hide?"hidden":originalType;
        raw.hidden=hide;
        if(hide)removeConfigInput();
        raw.computeSize=hide?()=>[0,-4]:originalCompute;
        if(raw.element)raw.element.style.display=hide?"none":"";
    }
    function load(){config=validate(JSON.parse(raw.value));}
    function externalKey(g,side){return "pt_ext_"+Array.from(new TextEncoder().encode(g.id),b=>b.toString(16).padStart(2,"0")).join("")+"_"+side;}
    function desiredInputs(c){const desired=new Map();for(const g of c.groups){if(g.mode==="external")for(const side of ["positive","negative"])desired.set(externalKey(g,side),(g.name??g.id)+" ("+side+")");}return desired;}
    function linkedRemoved(c){const desired=desiredInputs(c);return (node.inputs??[]).filter(s=>s.name.startsWith("pt_ext_")&&!desired.has(s.name)&&s.link!=null).length;}
    function removeConfigInput(){for(let i=(node.inputs??[]).length-1;i>=0;i--){if(node.inputs[i].name==="config")node.removeInput(i);}}
    const connectInput=node.onConnectInput;node.onConnectInput=function(slot,...args){if(node.inputs?.[slot]?.name==="config")return false;return connectInput?.call(this,slot,...args);};
    function syncExternalInputs(){removeConfigInput();const desired=desiredInputs(config);let added=false;for(let i=(node.inputs??[]).length-1;i>=0;i--){const s=node.inputs[i];if(s.name.startsWith("pt_ext_")&&!desired.has(s.name))node.removeInput(i);}
        for(const [name,label] of desired){let slot=node.inputs?.find(s=>s.name===name);if(!slot){node.addInput(name,"STRING");slot=node.inputs.find(s=>s.name===name);added=true;}slot.label=label;}
        if(added){const size=node.computeSize();node.setSize([Math.max(node.size[0],size[0]),Math.max(node.size[1],size[1])]);}node.setDirtyCanvas(true,true);}
    function paintConnections(){for(const e of root.querySelectorAll("[data-pt-input]")){const slot=node.inputs?.find(s=>s.name===e.dataset.ptInput);e.textContent=slot?.link!=null?"Connected":"Not connected";e.classList.toggle("pt-connected",slot?.link!=null);}}
    const connections=node.onConnectionsChange;node.onConnectionsChange=function(...args){const result=connections?.apply(this,args);queueMicrotask(paintConnections);return result;};
    function save(){syncExternalInputs();raw.value=JSON.stringify(config);raw.callback?.(raw.value);node.setDirtyCanvas(true,true);}
    function button(p,t,fn,title=t){const b=el("button",p,t);b.type="button";b.title=title;b.onclick=fn;return b;}
    function field(p,value,fn,tag="input",type="text"){
        const e=el(tag,p);if(tag==="input")e.type=type;
        if(type==="checkbox"){e.checked=value;e.onchange=()=>fn(e.checked);}
        else{e.value=value??"";e.oninput=()=>fn(type==="number"?Math.max(0,Math.floor(Number(e.value)||0)):e.value);}
        return e;
    }
    function move(a,i,d){if(i+d<0||i+d>=a.length)return;[a[i],a[i+d]]=[a[i+d],a[i]];refresh();}
    function refresh(){save();render();const gids=new Set(config.groups.map(g=>g.id)),vids=new Set(config.groups.flatMap(g=>(g.variants??[]).map(v=>v.id)));for(const id of collapsed)if(!gids.has(id))collapsed.delete(id);for(const id of negatives)if(!vids.has(id))negatives.delete(id);for(const key of heights.keys()){try{const [gid,vid]=JSON.parse(key);if(!gids.has(gid)||(vid!=="free"&&!config.groups.find(g=>g.id===gid)?.variants?.some(v=>v.id===vid)))heights.delete(key);}catch{heights.delete(key);}}persistUI();}
    function render(){
        capture();observer.disconnect();
        const oldBody=root.querySelector(".pt-body");if(oldBody)scrollTop=oldBody.scrollTop;
        root.replaceChildren();
        const fixed=el("div",root);fixed.className="pt-fixed";
        const toolbar=el("div",fixed);toolbar.className="pt-row";
        button(toolbar,rawMode?"Visual editor":"JSON",()=>{if(rawMode){try{const next=validate(JSON.parse(raw.value));const links=linkedRemoved(next);if(links&&!confirm("Remove "+links+" external link(s)?"))return;config=next;syncExternalInputs();}catch(e){alert(e.message);return;}}rawMode=!rawMode;hideRaw(!rawMode);render();});
        if(rawMode)return;
        button(toolbar,"Import",importJSON);button(toolbar,"Export",exportJSON);
        button(toolbar,"+ Group",()=>{config.groups.push(group());refresh();});
        button(toolbar,"Preview",()=>{preview=!preview;render();});
        if(preview){const panel=el("div",fixed);panel.className="pt-preview";const bar=el("div",panel);bar.className="pt-row";for(let i=0;i<tabs.length;i++){const b=button(bar,tabs[i],()=>{tab=i;render();});b.classList.toggle("pt-active",i===tab);}button(bar,"Copy",async()=>{if(!last)return;try{await navigator.clipboard.writeText(last.values[tab]);}catch(e){const out=panel.querySelector("textarea");out.focus();out.select();if(!document.execCommand?.("copy"))alert("Clipboard unavailable. Press Ctrl+C to copy the selected text.");}});const status=el("div",panel);status.className="pt-preview-status";const out=el("textarea",panel);out.className="pt-preview-output";out.readOnly=true;}
        const settings=el("div",fixed);settings.className="pt-row";
        el("span",settings,"Separator");field(settings,config.separator??", ",v=>{config.separator=v;save();});
        for(const [key,label,def] of [["trim","Trim",true],["deduplicate","Dedup",false]]){
            const l=el("label",settings);field(l,config[key]??def,v=>{config[key]=v;save();},"input","checkbox");l.append(label);
        }
        const seedRow=el("div",fixed);seedRow.className="pt-row";
        el("span",seedRow,"Base seed");
        const base=field(seedRow,config.base_seed??0,v=>{config.base_seed=Math.min(Number.MAX_SAFE_INTEGER,v);save();},"input","number");
        base.min="0";base.max=String(Number.MAX_SAFE_INTEGER);base.style.maxWidth="none";base.title="Stable seed for change_every 0 or >1";
        const body=el("div",root);body.className="pt-body";
        config.groups.forEach((g,i)=>{
            const box=el("section",body), head=el("div",box);head.className="pt-row";
            button(head,collapsed.has(g.id)?"▸":"▾",()=>{collapsed.has(g.id)?collapsed.delete(g.id):collapsed.add(g.id);render();});
            field(head,g.enabled!==false,v=>{g.enabled=v;refresh();},"input","checkbox");
            field(head,g.name??g.id,v=>{g.name=v;save();});
            const select=el("select",head);for(const m of modes){const o=el("option",select,m);o.value=m;}select.value=g.mode??"multi";
            select.onchange=()=>{if(g.mode==="external"&&select.value!=="external"){const links=(node.inputs??[]).filter(s=>["positive","negative"].some(side=>s.name===externalKey(g,side))&&s.link!=null).length;if(links&&!confirm("Change group mode? This will remove 2 inputs and disconnect "+links+" link(s).")){select.value=g.mode;return;}}g.mode=select.value;if(g.mode==="single"){let found=false;for(const v of g.variants??[]){v.selected=v.selected!==false&&!found;if(v.selected)found=true;}}refresh();};
            el("span",head,String((g.variants??[]).filter(v=>v.selected!==false).length));
            if(collapsed.has(g.id))return;
            const actions=el("div",box);actions.className="pt-row";
            button(actions,"↑",()=>move(config.groups,i,-1));button(actions,"↓",()=>move(config.groups,i,1));
            button(actions,"Copy group",()=>{const copy=JSON.parse(JSON.stringify(g));copy.id=uid();copy.name=(g.name??"Group")+" copy";for(const v of copy.variants??[])v.id=uid();config.groups.splice(i+1,0,copy);refresh();});
            button(actions,"Export group",()=>exportGroup(g));
            button(actions,"Delete group",()=>{if(confirm("Delete group?")){config.groups.splice(i,1);refresh();}});
            if(g.mode?.startsWith("random_")){
                const interval=el("div",box);interval.className="pt-row";
                el("span",interval,"Change every");
                const every=field(interval,g.change_every??1,v=>{g.change_every=Math.min(Number.MAX_SAFE_INTEGER,v);save();},"input","number");
                every.min="0";every.title="0 = fixed, 1 = current seed, >1 = generation_index interval";
                el("span",interval,"0 = fixed");
            }
            if(g.mode==="random_multi"||g.mode==="random_range"){
                for(const key of g.mode==="random_multi"?["count"]:["min","max"]){el("span",actions,key);field(actions,g[key]??1,v=>{g[key]=v;if(key==="min"&&v>(g.max??1))g.max=v;if(key==="max"&&v<(g.min??1))g.min=v;save();},"input","number").onchange=()=>render();}
            }
            if(g.mode==="external"){for(const side of ["positive","negative"]){const line=el("div",box);line.className="pt-row";el("span",line,side==="positive"?"Positive input":"Negative input");const status=el("span",line);status.dataset.ptInput=externalKey(g,side);}return;}
            if(g.mode==="free_text"){
                area(box,g.positive,v=>{g.positive=v;save();},JSON.stringify([g.id,"free","positive"])).dataset.ptResult=JSON.stringify([g.id,"free_text"]);
                area(box,g.negative,v=>{g.negative=v;save();},JSON.stringify([g.id,"free","negative"]),true);return;
            }
            g.variants??=[];
            g.variants.forEach((v,j)=>{
                const row=el("div",box);row.className="pt-row";
                field(row,v.selected!==false,on=>{if(on&&g.mode==="single")for(const other of g.variants)other.selected=false;v.selected=on;refresh();},"input","checkbox");
                area(row,v.positive,t=>{v.positive=t;save();},JSON.stringify([g.id,v.id,"positive"])).dataset.ptResult=JSON.stringify([g.id,v.id]);
                const neg=button(row,"−",()=>{negatives.has(v.id)?negatives.delete(v.id):negatives.add(v.id);render();},"Negative prompt");
                neg.classList.toggle("pt-filled",!!v.negative);
                button(row,"↑",()=>move(g.variants,j,-1));button(row,"↓",()=>move(g.variants,j,1));
                button(row,"⧉",()=>{const copy={...v,id:uid()};if(g.mode==="single")copy.selected=false;g.variants.splice(j+1,0,copy);refresh();},"Copy variant");
                button(row,"×",()=>{g.variants.splice(j,1);refresh();},"Delete variant");
                if(negatives.has(v.id))area(box,v.negative,t=>{v.negative=t;neg.classList.toggle("pt-filled",!!t);save();},JSON.stringify([g.id,v.id,"negative"]),true);
            });
            button(box,"+ Variant",()=>{const v=variant();if(g.mode==="single"&&g.variants.some(x=>x.selected!==false))v.selected=false;g.variants.push(v);refresh();});
        });
        body.scrollTop=scrollTop;persistUI();paintResult();paintConnections();
    }
    node.addDOMWidget("prompt_editor","pt-editor",root,{serialize:false,hideOnZoom:true});
    function restore(){try{const ui=node.properties?.promptToolkitUI??{};collapsed.clear();negatives.clear();heights.clear();for(const id of ui.collapsed??[])collapsed.add(id);for(const id of ui.negatives??[])negatives.add(id);for(const [key,h] of Object.entries(ui.heights??{}))if(Number.isFinite(h)&&h>=28)heights.set(key,h);root.replaceChildren();load();syncExternalInputs();hideRaw(true);rawMode=false;render();}catch(e){rawMode=true;hideRaw(false);render();console.warn("[PromptToolkit]",e);}}
    const removed=node.onRemoved;node.onRemoved=function(...args){observer.disconnect();return removed?.apply(this,args);};
    const previous=node.onConfigure;
    node.onConfigure=function(...args){const result=previous?.apply(this,args);queueMicrotask(restore);return result;};
    queueMicrotask(()=>{restore();node.setSize([Math.max(node.size[0],560),Math.max(node.size[1],420)]);});
 }
});
