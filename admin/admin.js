/* MHD Group admin panel. A static page: it reads content.js from the GitHub repository,
   lets you edit every text, project, post, partner and photo, and commits the result back.
   Sign-in is a GitHub fine-grained token that stays in this browser. Add ?demo to the address to try it without saving. */
(function(){
"use strict";
const DEMO=new URLSearchParams(location.search).has("demo");
const DEF_REPO="davlasheri/mhd-group-website", FILE="content.js", HEAD="window.MHD_CONTENT=";
const $=s=>document.querySelector(s);
const ls={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
const S={token:"",repo:DEF_REPO,branch:"main",sha:"",C:null,dirty:false,images:[],shas:{},fresh:{},sec:"general",sel:null,grp:0,msg:"",msgKind:""};

/* ---------- tiny DOM helper ---------- */
function h(tag,attrs,...kids){
 const e=document.createElement(tag);
 for(const k in (attrs||{})){const v=attrs[k];if(v==null||v===false)continue;
  if(k.startsWith("on"))e[k]=v;else if(k==="class")e.className=v;else if(k==="value")e.value=v;else if(k==="text")e.textContent=v;else e.setAttribute(k,v===true?"":v);}
 kids.flat(9).forEach(c=>{if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));});
 return e;
}
const touch=()=>{S.dirty=true;S.msg="";paintStatus();};

/* ---------- GitHub ---------- */
const b64=s=>{const b=new TextEncoder().encode(s);let o="";for(let i=0;i<b.length;i+=0x8000)o+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(o);};
const unb64=c=>new TextDecoder().decode(Uint8Array.from(atob(c.replace(/\s/g,"")),ch=>ch.charCodeAt(0)));
async function gh(path,opt){
 const r=await fetch("https://api.github.com/repos/"+S.repo+path,{method:(opt&&opt.method)||"GET",cache:"no-store",
  headers:{Authorization:"Bearer "+S.token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},body:opt&&opt.body?JSON.stringify(opt.body):undefined});
 if(!r.ok){let m=r.status+"";try{m+=" "+(await r.json()).message;}catch(e){}const er=new Error(m);er.status=r.status;throw er;}
 return r.json();
}
function parseContent(txt){const i=txt.indexOf(HEAD),j=txt.lastIndexOf(";");if(i<0||j<i)throw new Error("content.js has an unexpected format");return JSON.parse(txt.slice(i+HEAD.length,j));}
function fileText(C){return "/* All site content. Edit it in the admin panel (admin/), which rewrites this file. Keep the first and last lines as they are. */\n"+HEAD+"\n"+JSON.stringify(C,(k,v)=>k==="_new"?undefined:v,1)+"\n;\n";}
async function loadAll(){
 if(DEMO){S.C=JSON.parse(JSON.stringify(window.MHD_CONTENT));const set=new Set();JSON.stringify(S.C,(k,v)=>{if(typeof v==="string"&&/^[a-z0-9-]+\d$|^(villa|office)-[a-z-]+$/.test(v))set.add(v);return v;});S.images=[...set].sort();return;}
 const info=await gh("");if(!(info.permissions&&info.permissions.push))throw new Error("This token cannot write to "+S.repo+". Give it Contents: Read and write.");
 const f=await gh("/contents/"+FILE+"?ref="+encodeURIComponent(S.branch));S.sha=f.sha;S.C=parseContent(unb64(f.content));
 const dir=await gh("/contents/img?ref="+encodeURIComponent(S.branch));
 S.images=[];S.shas={};dir.forEach(x=>{const m=/^(.+)\.jpg$/.exec(x.name);if(m){S.shas[m[1]]=x.sha;if(!/-mask$/.test(m[1]))S.images.push(m[1]);}});S.images.sort();
}
function problems(){
 const C=S.C,out=[],ids=new Set();
 C.projects.forEach(p=>{if(!p.id)out.push("A project has no id.");if(ids.has(p.id))out.push("Two projects share the id \""+p.id+"\".");ids.add(p.id);
  if(!p.cover)out.push("Project \""+(p.name.en||p.id)+"\" has no cover photo.");if(!p.name.en||!p.name.ka)out.push("Project \""+p.id+"\" needs a name in both languages.");});
 C.posts.forEach(n=>{if(!n.cover)out.push("Post \""+(n.title.en||n.id)+"\" has no photo.");});
 ["featured","recognised"].forEach(k=>C.settings[k].forEach(id=>{if(!ids.has(id))out.push("Settings list \""+k+"\" names a missing project: "+id);}));
 if(!ids.has(C.settings.heroProject))out.push("The home page photo links to a missing project.");
 return out;
}
async function publish(){
 const pr=problems();if(pr.length){S.msg="Fix before publishing: "+pr[0];S.msgKind="err";paintStatus();return;}
 if(DEMO){S.dirty=false;S.msg="Demo mode: nothing was saved.";S.msgKind="ok";paintStatus();return;}
 S.msg="Publishing…";S.msgKind="";paintStatus();
 try{const r=await gh("/contents/"+FILE,{method:"PUT",body:{message:"Update site content from the admin panel",content:b64(fileText(S.C)),sha:S.sha,branch:S.branch}});
  S.sha=r.content.sha;S.dirty=false;S.msg="Published. The site updates in one to two minutes.";S.msgKind="ok";}
 catch(e){S.msg=e.status===409||e.status===422?"Someone else changed the site since you opened this page. Reload the page and repeat your edit.":"Could not publish: "+e.message;S.msgKind="err";}
 paintStatus();
}
/* ---------- password sign-in: the password unlocks an encrypted copy of the token kept in admin/key.json ---------- */
const ITER=600000,MINPW=10,KEYFILE="admin/key.json";
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""),unhex=t=>Uint8Array.from(t.match(/../g).map(x=>parseInt(x,16)));
async function derive(pw,salt,iter){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iter,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
async function lock(token,pw,repo){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},await derive(pw,salt,ITER),new TextEncoder().encode(token));return {v:1,iter:ITER,salt:hex(salt),iv:hex(iv),ct:hex(ct),repo};}
async function unlock(key,pw){const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unhex(key.iv)},await derive(pw,unhex(key.salt),key.iter),unhex(key.ct));return new TextDecoder().decode(pt);}
async function fetchKey(){
 for(const u of ["key.json","https://raw.githubusercontent.com/"+DEF_REPO+"/main/"+KEYFILE]){try{const r=await fetch(u,{cache:"no-store"});if(r.ok){const k=await r.json();if(k&&k.ct&&k.salt&&k.iv)return k;}}catch(e){}}
 return null;}
async function saveKey(pw){
 const body={message:"Set the admin panel password",content:btoa(JSON.stringify(await lock(S.token,pw,S.repo))),branch:S.branch};
 try{body.sha=(await gh("/contents/"+KEYFILE+"?ref="+encodeURIComponent(S.branch))).sha;}catch(e){if(e.status!==404)throw e;}
 await gh("/contents/"+KEYFILE,{method:"PUT",body});}
/* ---------- photos ---------- */
const src=n=>S.fresh[n]||(DEMO?"../img/"+n+".jpg":"https://raw.githubusercontent.com/"+S.repo+"/"+S.branch+"/img/"+n+".jpg");
function shrink(file){return new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(file);
 im.onload=()=>{const k=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
  c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.86));};
 im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("Not an image: "+file.name));};im.src=u;});}
function slug(s){return s.toLowerCase().replace(/\.[a-z0-9]+$/,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"photo";}
async function upload(files,fixedName){
 const done=[];
 for(const f of files){
  let name=fixedName||slug(f.name);if(!fixedName){let n=2,base=name;while(S.images.includes(name)||S.shas[name])name=base+"-"+n++;}
  S.msg="Uploading "+f.name+"…";S.msgKind="";paintStatus();
  try{const data=await shrink(f);
   if(!DEMO){const body={message:"Add photo "+name+" from the admin panel",content:data.split(",")[1],branch:S.branch};if(S.shas[name])body.sha=S.shas[name];
    const r=await gh("/contents/img/"+name+".jpg",{method:"PUT",body});S.shas[name]=r.content.sha;}
   S.fresh[name]=data;if(!S.images.includes(name)&&!/-mask$/.test(name)){S.images.push(name);S.images.sort();}done.push(name);
   S.msg="Uploaded "+name+".";S.msgKind="ok";}
  catch(e){S.msg="Upload failed: "+e.message;S.msgKind="err";}
 }
 paintStatus();return done;
}
let pickCb=null;
function pick(cb){pickCb=cb;$("#pk-q").value="";paintPicker();$("#picker").showModal();}
function paintPicker(){const q=$("#pk-q").value.trim().toLowerCase(),g=$("#pk-grid");g.replaceChildren(...S.images.filter(n=>!/-sk$/.test(n)&&(!q||n.includes(q))).map(n=>h("button",{type:"button",title:n,onclick:()=>{$("#picker").close();pickCb&&pickCb(n);}},h("img",{src:src(n),alt:"",loading:"lazy"}),h("span",{text:n}))));}

/* ---------- field builders ---------- */
const fld=(label,el,hint)=>h("label",{class:"f"},h("span",{text:label}),el,hint?h("span",{class:"hint",style:"text-transform:none;letter-spacing:0;font-weight:400;margin-top:3px",text:hint}):null);
function inp(o,k,opt){opt=opt||{};const big=opt.multi||(typeof o[k]==="string"&&o[k].length>70);
 const e=h(big?"textarea":"input",{value:o[k]==null?"":o[k],placeholder:opt.ph,lang:opt.lang,type:big?null:(opt.type||"text"),"aria-label":opt.aria,
  oninput:()=>{let v=e.value;if(opt.num)v=v.trim()===""?null:Number(v.replace(",","."));o[k]=v;touch();opt.after&&opt.after();}});
 if(big)e.rows=Math.min(8,Math.max(2,Math.ceil((o[k]||"").length/60)));return e;}
function sel(o,k,options,opt){const e=h("select",{onchange:()=>{o[k]=e.value===""&&opt&&opt.nullable?null:e.value;touch();opt&&opt.after&&opt.after();}},options.map(([v,t])=>h("option",{value:v,text:t})));e.value=o[k]==null?"":o[k];return e;}
/* a text in two languages: o[k]={en,ka} */
function bi(label,o,k,opt){if(!o[k])o[k]={en:"",ka:""};return h("div",{class:"bi"},h("div",{class:"k",text:label}),inp(o[k],"en",Object.assign({aria:label+" English",lang:"en"},opt)),inp(o[k],"ka",Object.assign({aria:label+" Georgian",lang:"ka"},opt)));}
/* lists of strings per language, shown one per line (or one paragraph per block) */
function lines(label,o,k,sep){if(!o[k])o[k]={en:[],ka:[]};const mk=l=>{const e=h("textarea",{lang:l,"aria-label":label+" "+l,value:(o[k][l]||[]).join(sep),rows:Math.max(3,Math.min(12,(o[k][l]||[]).join(sep).length/55+1|0)),
  oninput:()=>{o[k][l]=e.value.split(sep==="\n\n"?/\n\s*\n/:/\n/).map(x=>x.trim()).filter(Boolean);touch();}});return e;};
 return h("div",{class:"bi"},h("div",{class:"k",text:label}),mk("en"),mk("ka"));}
function facts(o){const mk=l=>{const e=h("textarea",{lang:l,"aria-label":"Facts "+l,value:(o.facts[l]||[]).map(([a,b])=>a+": "+b).join("\n"),rows:5,
  oninput:()=>{o.facts[l]=e.value.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf(":");return i<0?[x,""]:[x.slice(0,i).trim(),x.slice(i+1).trim()];});touch();}});return e;};
 if(!o.facts)o.facts={en:[],ka:[]};return h("div",{class:"bi"},h("div",{class:"k"},"Facts table",h("div",{class:"hint",text:"One per line, as “Label: value”"})),mk("en"),mk("ka"));}
function imgField(label,o,k,after){const im=h("img",{class:"thumb",src:o[k]?src(o[k]):"",alt:""}),nm=h("span",{class:"hint",text:o[k]||"none"});
 return h("div",{},h("span",{class:"lab",text:label}),h("div",{class:"imgf"},im,nm,h("button",{class:"btn ghost sm",type:"button",onclick:()=>pick(n=>{o[k]=n;im.src=src(n);nm.textContent=n;touch();after&&after();})},"Choose")));}
function gallery(label,arr){const box=h("div",{class:"gal"});
 const paint=()=>box.replaceChildren(...arr.map((n,i)=>h("figure",{},h("img",{src:src(n),alt:"",loading:"lazy"}),h("figcaption",{text:n}),h("div",{class:"bar"},
   h("button",{class:"btn ghost sm",type:"button","aria-label":"Move left",disabled:i===0,onclick:()=>{arr.splice(i-1,0,arr.splice(i,1)[0]);touch();paint();}},"←"),
   h("button",{class:"btn ghost sm",type:"button","aria-label":"Move right",disabled:i===arr.length-1,onclick:()=>{arr.splice(i+1,0,arr.splice(i,1)[0]);touch();paint();}},"→"),
   h("button",{class:"btn ghost sm sp",type:"button","aria-label":"Remove",onclick:()=>{arr.splice(i,1);touch();paint();}},"✕")))),
  h("button",{class:"btn ghost",type:"button",style:"align-self:center",onclick:()=>pick(n=>{arr.push(n);touch();paint();})},"+ Add photo"));
 paint();return h("div",{},h("span",{class:"lab",text:label}),box);}
function del(fn){const b=h("button",{class:"btn danger sm",type:"button",onclick:()=>{if(b.classList.contains("arm")){fn();}else{b.classList.add("arm");b.textContent="Click again to delete";setTimeout(()=>{b.classList.remove("arm");b.textContent="Delete";},3500);}}},"Delete");return b;}
function mover(arr,i){return [h("button",{class:"btn ghost sm",type:"button","aria-label":"Move up",disabled:i===0,onclick:()=>{arr.splice(i-1,0,arr.splice(i,1)[0]);touch();paint();}},"↑"),
 h("button",{class:"btn ghost sm",type:"button","aria-label":"Move down",disabled:i===arr.length-1,onclick:()=>{arr.splice(i+1,0,arr.splice(i,1)[0]);touch();paint();}},"↓")];}
const projOpts=()=>S.C.projects.map(p=>[p.id,p.name.en||p.id]);
const linkOpts=()=>[["","No link"],["#work","Page: Projects"],["#light","Page: Seasons"],["#studio","Page: Studio"],["#services","Page: Services"],["#partners","Page: Partners"],["#news","Page: News"],["#join","Page: Join"],["#contact","Page: Contact"]].concat(S.C.projects.map(p=>["#p-"+p.id,"Project: "+(p.name.en||p.id)]));
const langHead=()=>h("div",{class:"bi"},h("div"),h("div",{class:"lg",text:"ENGLISH"}),h("div",{class:"lg",text:"ქართული"}));

/* ---------- sections ---------- */
const SECTIONS=[["general","Contacts and home page"],["projects","Projects"],["news","News"],["partners","Partners"],["team","Team"],["texts","All site texts"],["photos","Photos"],["password","Password"]];
function secGeneral(){
 const c=S.C.contact,g=S.C.settings,po=projOpts();
 return [h("h2",{text:"Contacts and home page"}),h("p",{class:"hint",text:"The phone number here feeds the Call now button, the WhatsApp button, the footer and the contact page."}),
  h("div",{class:"card"},h("h3",{text:"Contacts"}),h("div",{class:"row3"},fld("Phone",inp(c,"phone",{ph:"+995 5XX XX XX XX"}),"Include the country code."),fld("Email",inp(c,"email",{type:"email"})),fld("Website name",inp(c,"web"))),
   h("div",{class:"row3"},fld("Website link",inp(c,"webUrl",{type:"url"})),fld("Facebook link",inp(c,"facebook",{type:"url"})),fld("Architizer link",inp(c,"architizer",{type:"url"})))),
  h("div",{class:"card"},h("h3",{text:"Home page"}),h("div",{class:"row2"},imgField("Large photo at the top",g,"hero"),fld("It links to this project",sel(g,"heroProject",po))),
   h("span",{class:"lab",text:"Four featured projects"}),h("div",{class:"row4"},g.featured.map((x,i)=>sel(g.featured,i,po))),
   h("span",{class:"lab",text:"Four numbers under the photo (number, then a space and a unit if needed). Their captions are in All site texts, Home page."}),h("div",{class:"row4"},g.stats.map((x,i)=>inp(g.stats,i,{aria:"Number "+(i+1)})))),
  h("div",{class:"card"},h("h3",{text:"Other pages"}),h("div",{class:"row2"},imgField("Studio page, left photo",g.studioImages,0),imgField("Studio page, right photo",g.studioImages,1)),
   h("div",{class:"row2"},imgField("Join page, left photo",g.joinImages,0),imgField("Join page, right photo",g.joinImages,1)),
   h("span",{class:"lab",text:"Recognition list on the Studio page"}),h("div",{class:"row4"},g.recognised.map((x,i)=>sel(g.recognised,i,po))))];
}
function secProjects(){
 const C=S.C,list=C.projects;
 if(S.sel!=null&&list[S.sel]){const p=list[S.sel],isNew=p._new;
  const types=Object.keys(C.types).map(k=>[k,C.types[k].en]),stat=Object.keys(C.status).map(k=>[k,C.status[k].en]);
  const sk=C.sketch.includes(p.cover);p.small=p.small?"1":null;
  return [h("div",{class:"bar",style:"margin-bottom:14px"},h("button",{class:"btn ghost",type:"button",onclick:()=>{S.sel=null;paint();}},"← All projects"),h("h2",{style:"margin:0",text:p.name.en||"New project"}),h("span",{class:"sp"}),
    del(()=>{list.splice(S.sel,1);S.sel=null;touch();paint();})),
   h("div",{class:"card"},h("div",{class:"row4"},fld("Address name (id)",inp(p,"id",{after:()=>{p.id=slug(p.id);}}),isNew?"Latin letters, used in the page link.":"Changing it changes the page link."),fld("Type",sel(p,"type",types)),fld("Status",sel(p,"status",[["","Not stated"]].concat(stat),{nullable:true})),fld("Year",inp(p,"year",{num:true,ph:"empty if none"}))),
    h("div",{class:"row4"},fld("Area",inp(p,"area",{ph:"for example 450 m²"})),fld("Altitude, metres",inp(p,"alt",{num:true}),"Shown on the page and on the home page drawing."),fld("Longitude",inp(p,"lon",{num:true}),"Places it on the west to east drawing. Empty hides it."),
     fld("Small image",sel(p,"small",[["","No"],["1","Yes, do not stretch the cover"]],{nullable:true})))),
   h("div",{class:"card"},langHead(),bi("Name",p,"name"),bi("Place",p,"place"),bi("Short summary",p,"lead",{multi:true}),lines("Description (blank line between paragraphs)",p,"text","\n\n"),facts(p)),
   h("div",{class:"card"},imgField("Cover photo",p,"cover",paint),gallery("Gallery",p.gallery),
    h("p",{class:"hint",text:sk?"This cover has a drawing for the drawing/photo slider. To replace the drawing, upload it below.":"No drawing for the slider yet. Upload a sketch or render of this cover to switch the slider on."}),
    p.cover?h("div",{class:"bar"},h("label",{class:"btn ghost sm"},h("input",{type:"file",accept:"image/*",hidden:true,onchange:async e=>{const d=await upload([e.target.files[0]],p.cover+"-sk");if(d.length){if(!C.sketch.includes(p.cover))C.sketch.push(p.cover);touch();paint();}}}),sk?"Replace slider drawing":"Upload slider drawing"),
     sk?h("button",{class:"btn ghost sm",type:"button",onclick:()=>{C.sketch=C.sketch.filter(x=>x!==p.cover);touch();paint();}},"Switch slider off"):null):null,
    p.lab?h("p",{class:"hint",text:"This project is on the Seasons page with photo “"+p.lab+"”. Adding another project there needs a mask image, so ask for it to be prepared."}):null)];
 }
 return [h("div",{class:"bar",style:"margin-bottom:6px"},h("h2",{style:"margin:0",text:"Projects"}),h("span",{class:"sp"}),h("button",{class:"btn",type:"button",onclick:()=>{list.unshift({_new:true,id:"new-project",type:"residential",status:"built",year:new Date().getFullYear(),alt:null,lon:null,cover:"",gallery:[],name:{en:"",ka:""},place:{en:"",ka:""},lead:{en:"",ka:""},text:{en:[],ka:[]},facts:{en:[],ka:[]}});S.sel=0;touch();paint();}},"+ New project")),
  h("p",{class:"hint",text:"The order here is the order on the Projects page."}),
  h("div",{class:"items"},list.map((p,i)=>h("div",{class:"item"},h("img",{src:p.cover?src(p.cover):"",alt:"",loading:"lazy"}),h("div",{class:"t"},h("b",{text:p.name.en||p.id}),h("span",{text:[p.name.ka,p.year,C.status[p.status]&&C.status[p.status].en].filter(Boolean).join(" · ")})),mover(list,i),h("button",{class:"btn sm",type:"button",onclick:()=>{S.sel=i;paint();scrollTo(0,0);}},"Edit"))))];
}
function secNews(){
 const list=S.C.posts,kinds=Object.keys(S.C.strings.en.kd).map(k=>[k,S.C.strings.en.kd[k]]);
 if(S.sel!=null&&list[S.sel]){const n=list[S.sel];
  return [h("div",{class:"bar",style:"margin-bottom:14px"},h("button",{class:"btn ghost",type:"button",onclick:()=>{S.sel=null;paint();}},"← All posts"),h("h2",{style:"margin:0",text:n.title.en||"New post"}),h("span",{class:"sp"}),del(()=>{list.splice(S.sel,1);S.sel=null;touch();paint();})),
   h("div",{class:"card"},h("div",{class:"row4"},fld("Address name (id)",inp(n,"id",{after:()=>{n.id=slug(n.id);}})),fld("Kind",sel(n,"kind",kinds)),fld("Sort date",inp(n,"d",{ph:"2026-12-31"}),"Year-month-day. Newest posts come first."),fld("Button links to",sel(n,"to",linkOpts()))),
    imgField("Photo",n,"cover")),
   h("div",{class:"card"},langHead(),bi("Date as shown",n,"date"),bi("Title",n,"title",{multi:true}),lines("Text (blank line between paragraphs)",n,"text","\n\n"))];
 }
 return [h("div",{class:"bar",style:"margin-bottom:6px"},h("h2",{style:"margin:0",text:"News"}),h("span",{class:"sp"}),h("button",{class:"btn",type:"button",onclick:()=>{const t=new Date().toISOString().slice(0,10);list.unshift({id:"post-"+t,d:t,kind:"project",cover:"",to:"#work",date:{en:"",ka:""},title:{en:"",ka:""},text:{en:[],ka:[]}});S.sel=0;touch();paint();}},"+ New post")),
  h("p",{class:"hint",text:"The site sorts posts by their sort date, newest first. The three newest also show on the home page."}),
  h("div",{class:"items"},list.map((n,i)=>h("div",{class:"item"},h("img",{src:n.cover?src(n.cover):"",alt:"",loading:"lazy"}),h("div",{class:"t"},h("b",{text:n.title.en||n.id}),h("span",{text:[n.date.en,n.title.ka].filter(Boolean).join(" · ")})),h("button",{class:"btn sm",type:"button",onclick:()=>{S.sel=i;paint();scrollTo(0,0);}},"Edit"))))];
}
function people(title,arr,blank,fields){
 return [h("div",{class:"bar",style:"margin:18px 0 8px"},h("h3",{text:title}),h("span",{class:"sp"}),h("button",{class:"btn ghost sm",type:"button",onclick:()=>{arr.push(blank());touch();paint();}},"+ Add")),
  arr.map((x,i)=>h("div",{class:"card"},h("div",{class:"bar"},h("b",{text:x.n.en||"New entry"}),h("span",{class:"sp"}),mover(arr,i),del(()=>{arr.splice(i,1);touch();paint();})),langHead(),fields(x)))];
}
function secPartners(){const P=S.C.partners,blank=()=>({n:{en:"",ka:""},r:{en:"",ka:""},t:{en:"",ka:""},to:""});
 const f=x=>[bi("Name",x,"n"),bi("Role",x,"r"),bi("Description",x,"t",{multi:true}),h("div",{class:"bi"},h("div",{class:"k",text:"Link"}),sel(x,"to",linkOpts()),h("div"))];
 return [h("h2",{text:"Partners"}),h("p",{class:"hint",text:"Use only real names that the organisation agrees to show."}),people("Clients",P.clients,blank,f),people("Partners and recognition",P.partners,blank,f)];}
function secTeam(){return [h("h2",{text:"Team"}),h("p",{class:"hint",text:"Shown on the Studio page."}),people("People",S.C.team,()=>({n:{en:"",ka:""},r:{en:"",ka:""}}),x=>[bi("Name",x,"n"),bi("Role",x,"r")])];}
const GROUPS=[["Menu and buttons",/^(n[A-Z]|start$|theme$|menu$|waBtn|callBtn)/],["Home page",/^(h[A-Z]|f[1-4]$|sel|all$|sec|sea$|tbl$|n3$|lt|sv(Eyebrow|Title|All)$|cta)/],["Projects list",/^(w[A-Z]|fAll$|fBuilt$|shown$)/],
 ["Project page",/^(fLoc|fYear|fStatus|fType|fArea|fAlt|masl|gal$|prev$|next$|back$|pj|photoOf|credit|ba|mt)/],
 ["Seasons page",/^(l[A-Z]|spring|summer|autumn|winter|p(Morning|Noon|Dusk|Evening)$|play$|stop$|orig$|realDusk|tag[A-Z]|sunrise|sunset|inTbilisi|ph$|t[1-3][hp]$|openPj|noGl)/],
 ["Studio page",/^(st[A-Z]|apTitle|a[1-4][hp]$|tm[A-Z]|rc[A-Z])/],["Services page",/^(svTitle2|svLead|svNote|s[1-6][hpl]$|prTitle|p[1-5]p?$)/],["Join page",/^j/],["Partners page",/^pa/],["News",/^(nw|kd$)/],
 ["Contact page",/^(c[A-Z]|fm|who$|kinds$|whens$|cop(y|ied)|mail$|fb$|m[A-Z])/],["Footer",/^(fTag|fSite|fTalk|fFind|rights)/],["Project types and statuses",null],["Other",null]];
function groupOf(k){for(let i=0;i<GROUPS.length;i++)if(GROUPS[i][1]&&GROUPS[i][1].test(k))return i;return GROUPS.length-1;}
function secTexts(){
 const en=S.C.strings.en,ka=S.C.strings.ka,rows=[];
 const pair=(label,a,b,k)=>h("div",{class:"bi"},h("div",{class:"k",text:label}),inp(a,k,{aria:label+" English",lang:"en"}),inp(b,k,{aria:label+" Georgian",lang:"ka"}));
 const list=(label,a,b,k)=>{const mk=(o,l)=>{const e=h("textarea",{lang:l,"aria-label":label+" "+l,value:o[k].join("\n"),rows:o[k].length+1,oninput:()=>{o[k]=e.value.split("\n").map(x=>x.trim()).filter(Boolean);touch();}});return e;};
  return h("div",{class:"bi"},h("div",{class:"k"},label,h("div",{class:"hint",text:"One per line. Keep the same number of lines in both languages."})),mk(a,"en"),mk(b,"ka"));};
 if(GROUPS[S.grp][0]==="Project types and statuses"){["types","status"].forEach(t=>Object.keys(S.C[t]).forEach(k=>rows.push(bi((t==="types"?"Type: ":"Status: ")+k,S.C[t],k))));}
 else Object.keys(en).filter(k=>groupOf(k)===S.grp).forEach(k=>{
  if(Array.isArray(en[k])){if(!Array.isArray(ka[k]))ka[k]=[];rows.push(list(k,en,ka,k));}
  else if(en[k]&&typeof en[k]==="object"){if(!ka[k])ka[k]={};Object.keys(en[k]).forEach(s=>rows.push(pair(k+"."+s,en[k],ka[k],s)));}
  else{if(ka[k]==null)ka[k]="";rows.push(pair(k,en,ka,k));}});
 return [h("h2",{text:"All site texts"}),h("p",{class:"hint",text:"Every label, heading and paragraph of the site, English on the left and Georgian on the right. The short code on the left only identifies the text."}),
  h("div",{class:"tabs",role:"group","aria-label":"Page"},GROUPS.map((g,i)=>(i<GROUPS.length-1||Object.keys(en).some(k=>groupOf(k)===i))?h("button",{type:"button","aria-pressed":i===S.grp?"true":"false",onclick:()=>{S.grp=i;paint();}},g[0]):null)),
  h("div",{class:"card"},langHead(),rows)];
}
function secPhotos(){
 return [h("div",{class:"bar",style:"margin-bottom:6px"},h("h2",{style:"margin:0",text:"Photos"}),h("span",{class:"sp"}),h("label",{class:"btn"},h("input",{type:"file",accept:"image/*",multiple:true,hidden:true,onchange:async e=>{await upload([...e.target.files]);paint();}}),"Upload photos")),
  h("p",{class:"hint",text:"Photos are resized to 1800 pixels and saved as JPEG as soon as you upload them. Use them from a project, a post or the home page settings. "+S.images.length+" photos."}),
  h("div",{class:"grid"},S.images.map(n=>h("button",{type:"button",title:n,style:"cursor:default"},h("img",{src:src(n),alt:"",loading:"lazy"}),h("span",{text:n}))))];
}
function secPassword(){
 const a=h("input",{type:"password",autocomplete:"new-password","aria-label":"New password"}),b=h("input",{type:"password",autocomplete:"new-password","aria-label":"Repeat the password"}),out=h("p",{role:"status"});
 const go=async()=>{out.className="err";if(a.value.length<MINPW){out.textContent="Use at least "+MINPW+" characters.";return;}if(a.value!==b.value){out.textContent="The two passwords are different.";return;}
  if(DEMO){out.className="hint";out.textContent="Demo mode: nothing was saved.";return;}
  out.className="hint";out.textContent="Saving…";try{await saveKey(a.value);a.value=b.value="";out.textContent="Password saved. It works on any computer in one to two minutes.";}catch(e){out.className="err";out.textContent="Could not save: "+e.message;}};
 return [h("h2",{text:"Password"}),h("p",{class:"hint",text:"Set or change the password for signing in to this panel. A longer password is safer: the locked key is stored with the site, so a short password could be guessed."}),
  h("form",{class:"card",style:"max-width:460px",onsubmit:e=>{e.preventDefault();go();}},fld("New password (at least "+MINPW+" characters)",a),fld("Repeat the password",b),h("button",{class:"btn",type:"submit"},"Save password"),out)];
}
const VIEW={password:secPassword,general:secGeneral,projects:secProjects,news:secNews,partners:secPartners,team:secTeam,texts:secTexts,photos:secPhotos};

/* ---------- shell ---------- */
function paintStatus(){const s=$("#status");if(!s)return;s.className="status"+(S.msgKind==="err"?" dirty":S.msgKind==="ok"?" ok":S.dirty?" dirty":"");
 s.textContent=S.msg||(S.dirty?"You have unpublished changes.":"Everything is published.");const b=$("#pub");if(b)b.disabled=!S.dirty;}
function paint(){const m=$("#main");if(!m)return;m.replaceChildren(...VIEW[S.sec]().flat(9).filter(Boolean));document.querySelectorAll(".side button").forEach(b=>b.setAttribute("aria-current",b.dataset.s===S.sec?"true":"false"));paintStatus();}
function shell(){
 $("#app").replaceChildren(h("header",{class:"top"},h("h1",{text:"MHD Group admin"+(DEMO?" (demo)":"")}),h("span",{id:"status",class:"status",role:"status"}),
   h("a",{class:"btn ghost",href:"../",target:"_blank",rel:"noopener"},"View site"),h("button",{class:"btn pri",id:"pub",type:"button",onclick:publish},"Publish changes"),
   DEMO?null:h("button",{class:"btn ghost",type:"button",onclick:()=>{ls.del("mhd-admin");location.reload();}},"Sign out")),
  h("div",{class:"shell"},h("nav",{class:"side","aria-label":"Sections"},SECTIONS.map(([k,t])=>h("button",{type:"button","data-s":k,onclick:()=>{S.sec=k;S.sel=null;paint();scrollTo(0,0);}},t))),h("main",{class:"main",id:"main"})));
 paint();
}
let KEY=null;
function tokenHelp(){return [h("p",{class:"hint",text:"How to get a token, once:"}),h("ol",{},h("li",{},"Open ",h("a",{href:"https://github.com/settings/personal-access-tokens/new",target:"_blank",rel:"noopener"},"github.com/settings/personal-access-tokens/new"),"."),
   h("li",{text:"Repository access: Only select repositories, then choose mhd-group-website."}),h("li",{text:"Permissions, Repository permissions, Contents: Read and write."}),h("li",{text:"Expiration: pick the longest option offered. When the token expires, repeat this setup."}),h("li",{text:"Generate the token, copy it and paste it above."}))];}
function login(err,forceToken){
 if(KEY&&!forceToken)return pwLogin(err);
 const tok=h("input",{type:"password",autocomplete:"off",placeholder:"github_pat_…","aria-label":"GitHub token"}),repo=h("input",{value:S.repo,"aria-label":"Repository"}),keep=h("input",{type:"checkbox",checked:true,style:"width:auto;min-height:0"});
 const pw=h("input",{type:"password",autocomplete:"new-password","aria-label":"Choose a password"});
 const go=async()=>{S.token=tok.value.trim();S.repo=repo.value.trim()||DEF_REPO;if(!S.token)return login("Paste your token first.",true);
  if(pw.value&&pw.value.length<MINPW)return login("The password needs at least "+MINPW+" characters.",true);await start(keep.checked,pw.value,true);};
 $("#app").replaceChildren(h("form",{class:"login",onsubmit:e=>{e.preventDefault();go();}},h("h1",{text:KEY?"Sign in with a token":"MHD Group admin: first-time setup"}),
  h("p",{text:KEY?"Use this if you forgot the password. You can set a new password here.":"Do this once. Paste a GitHub token and choose a password. After that you sign in with the password only."}),
  fld("GitHub token",tok),fld(KEY?"New password (optional)":"Choose a password (at least "+MINPW+" characters)",pw),fld("Repository",repo),h("label",{style:"display:flex;gap:8px;align-items:center"},keep,"Remember me on this computer"),
  err?h("p",{class:"err",role:"alert",text:err}):null,h("button",{class:"btn pri",type:"submit"},KEY?"Sign in":"Set up and sign in"),
  KEY?h("button",{class:"btn ghost",type:"button",onclick:()=>login()},"Back to password sign-in"):null,tokenHelp()));
}
function pwLogin(err){
 const pw=h("input",{type:"password",autocomplete:"current-password","aria-label":"Password",autofocus:true}),keep=h("input",{type:"checkbox",checked:true,style:"width:auto;min-height:0"});
 const go=async()=>{if(!pw.value)return;$("#app").replaceChildren(h("p",{style:"padding:40px",text:"Checking the password…"}));
  try{S.token=await unlock(KEY,pw.value);S.repo=KEY.repo||DEF_REPO;}catch(e){return pwLogin("Wrong password.");}
  await start(keep.checked);};
 $("#app").replaceChildren(h("form",{class:"login",onsubmit:e=>{e.preventDefault();go();}},h("h1",{text:"MHD Group admin"}),fld("Password",pw),
  h("label",{style:"display:flex;gap:8px;align-items:center"},keep,"Remember me on this computer"),err?h("p",{class:"err",role:"alert",text:err}):null,
  h("button",{class:"btn pri",type:"submit"},"Sign in"),h("button",{class:"btn ghost",type:"button",onclick:()=>login(null,true)},"Forgot the password? Sign in with a token")));
}
async function start(keep,newPw,viaToken){
 $("#app").replaceChildren(h("p",{style:"padding:40px",text:"Loading the site content…"}));
 try{await loadAll();if(keep&&!DEMO)ls.set("mhd-admin",JSON.stringify({token:S.token,repo:S.repo}));shell();
  if(newPw&&!DEMO){try{await saveKey(newPw);S.msg="Password saved. It works on any computer in one to two minutes.";S.msgKind="ok";}catch(e){S.msg="Signed in, but the password was not saved: "+e.message;S.msgKind="err";}paintStatus();}}
 catch(e){login(e.status===401&&!viaToken&&KEY?"The saved key no longer works. It may have expired. Sign in with a new token and set the password again.":e.status===401?"GitHub did not accept this token. Check that it was copied whole and has not expired.":e.status===404?"The token cannot see the repository "+S.repo+".":"Could not load: "+e.message,viaToken);}
}
$("#pk-x").onclick=()=>$("#picker").close();$("#pk-q").oninput=paintPicker;
$("#pk-up").onchange=async e=>{const d=await upload([...e.target.files]);e.target.value="";paintPicker();if(d.length===1){$("#picker").close();pickCb&&pickCb(d[0]);}};
window.addEventListener("beforeunload",e=>{if(S.dirty&&!DEMO){e.preventDefault();e.returnValue="";}});
const hs=location.hash.slice(1).split("/");if(VIEW[hs[0]]){S.sec=hs[0];if(hs[1]!=null&&hs[1]!=="")S.sel=+hs[1];if(hs[0]==="texts"&&hs[1])S.grp=+hs[1],S.sel=null;}
if(DEMO){const sc=document.createElement("script");sc.src="../content.js";sc.onload=()=>start(false);document.head.append(sc);}
else{let saved=null;try{saved=JSON.parse(ls.get("mhd-admin"));}catch(e){}
 fetchKey().then(k=>{KEY=k;if(saved&&saved.token){S.token=saved.token;S.repo=saved.repo||DEF_REPO;start(true);}else login();});}
})();
