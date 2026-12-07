import { app } from "../../../scripts/app.js";

const modes = ["single","multi","random_single","random_multi","random_range","free_text"];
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
    let config, rawMode=false;
    const originalType=raw.type, originalCompute=raw.computeSize;
    function hideRaw(hide){
        raw.type=hide?"hidden":originalType;
        raw.hidden=hide;
        raw.computeSize=hide?()=>[0,-4]:originalCompute;
        if(raw.element)raw.element.style.display=hide?"none":"";
    }
    function load(){config=JSON.parse(raw.value);if(config.version!==1||!Array.isArray(config.groups))throw Error("Invalid configuration");}
    function save(){raw.value=JSON.stringify(config);raw.callback?.(raw.value);node.setDirtyCanvas(true,true);}
    function button(p,t,fn,title=t){const b=el("button",p,t);b.type="button";b.title=title;b.onclick=fn;return b;}
    function field(p,value,fn,tag="input",type="text"){
        const e=el(tag,p);if(tag==="input")e.type=type;
        if(type==="checkbox"){e.checked=value;e.onchange=()=>fn(e.checked);}
        else{e.value=value??"";e.oninput=()=>fn(type==="number"?Math.max(0,Math.floor(Number(e.value)||0)):e.value);}
        return e;
    }
    function move(a,i,d){if(i+d<0||i+d>=a.length)return;[a[i],a[i+d]]=[a[i+d],a[i]];refresh();}
    function refresh(){save();render();}
    function render(){
        root.replaceChildren();
        const toolbar=el("div",root);toolbar.className="pt-row";
        button(toolbar,rawMode?"Visual editor":"JSON",()=>{if(rawMode){try{load();}catch(e){alert(e.message);return;}}rawMode=!rawMode;hideRaw(!rawMode);render();});
        if(rawMode)return;
        button(toolbar,"+ Group",()=>{config.groups.push(group());refresh();});
        const settings=el("div",root);settings.className="pt-row";
        el("span",settings,"Separator");field(settings,config.separator??", ",v=>{config.separator=v;save();});
        for(const [key,label,def] of [["trim","Trim",true],["deduplicate","Dedup",false]]){
            const l=el("label",settings);field(l,config[key]??def,v=>{config[key]=v;save();},"input","checkbox");l.append(label);
        }
        config.groups.forEach((g,i)=>{
            const box=el("section",root), head=el("div",box);head.className="pt-row";
            button(head,collapsed.has(g.id)?"▸":"▾",()=>{collapsed.has(g.id)?collapsed.delete(g.id):collapsed.add(g.id);render();});
            field(head,g.enabled!==false,v=>{g.enabled=v;refresh();},"input","checkbox");
            field(head,g.name??g.id,v=>{g.name=v;save();});
            const select=el("select",head);for(const m of modes){const o=el("option",select,m);o.value=m;}select.value=g.mode??"multi";
            select.onchange=()=>{g.mode=select.value;if(g.mode==="single"){let found=false;for(const v of g.variants??[]){v.selected=v.selected!==false&&!found;if(v.selected)found=true;}}refresh();};
            el("span",head,String((g.variants??[]).filter(v=>v.selected!==false).length));
            if(collapsed.has(g.id))return;
            const actions=el("div",box);actions.className="pt-row";
            button(actions,"↑",()=>move(config.groups,i,-1));button(actions,"↓",()=>move(config.groups,i,1));
            button(actions,"Copy group",()=>{const copy=JSON.parse(JSON.stringify(g));copy.id=uid();copy.name=(g.name??"Group")+" copy";for(const v of copy.variants??[])v.id=uid();config.groups.splice(i+1,0,copy);refresh();});
            button(actions,"Delete group",()=>{if(confirm("Delete group?")){config.groups.splice(i,1);refresh();}});
            if(g.mode==="random_multi"||g.mode==="random_range"){
                for(const key of g.mode==="random_multi"?["count"]:["min","max"]){el("span",actions,key);field(actions,g[key]??1,v=>{g[key]=v;if(key==="min"&&v>(g.max??1))g.max=v;if(key==="max"&&v<(g.min??1))g.min=v;save();},"input","number").onchange=()=>render();}
            }
            if(g.mode==="free_text"){
                field(box,g.positive,v=>{g.positive=v;save();},"textarea").placeholder="Positive";
                field(box,g.negative,v=>{g.negative=v;save();},"textarea").placeholder="Negative";return;
            }
            g.variants??=[];
            g.variants.forEach((v,j)=>{
                const row=el("div",box);row.className="pt-row";
                field(row,v.selected!==false,on=>{if(on&&g.mode==="single")for(const other of g.variants)other.selected=false;v.selected=on;refresh();},"input","checkbox");
                field(row,v.positive,t=>{v.positive=t;save();},"textarea").placeholder="Positive";
                const neg=button(row,"−",()=>{negatives.has(v.id)?negatives.delete(v.id):negatives.add(v.id);render();},"Negative prompt");
                neg.classList.toggle("pt-filled",!!v.negative);
                button(row,"↑",()=>move(g.variants,j,-1));button(row,"↓",()=>move(g.variants,j,1));
                button(row,"⧉",()=>{const copy={...v,id:uid()};if(g.mode==="single")copy.selected=false;g.variants.splice(j+1,0,copy);refresh();},"Copy variant");
                button(row,"×",()=>{g.variants.splice(j,1);refresh();},"Delete variant");
                if(negatives.has(v.id))field(box,v.negative,t=>{v.negative=t;neg.classList.toggle("pt-filled",!!t);save();},"textarea").placeholder="Negative";
            });
            button(box,"+ Variant",()=>{const v=variant();if(g.mode==="single"&&g.variants.some(x=>x.selected!==false))v.selected=false;g.variants.push(v);refresh();});
        });
    }
    node.addDOMWidget("prompt_editor","pt-editor",root,{serialize:false,hideOnZoom:true});
    function restore(){try{load();hideRaw(true);rawMode=false;render();}catch(e){rawMode=true;hideRaw(false);render();console.warn("[PromptToolkit]",e);}}
    const previous=node.onConfigure;
    node.onConfigure=function(...args){const result=previous?.apply(this,args);queueMicrotask(restore);return result;};
    queueMicrotask(()=>{restore();node.setSize([Math.max(node.size[0],560),Math.max(node.size[1],420)]);});
 }
});
