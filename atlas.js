(()=>{'use strict';
const D=window.ATLAS_DATA,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],E=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;},N='http://www.w3.org/2000/svg',S=(tag,attrs)=>{let e=document.createElementNS(N,tag);Object.entries(attrs||{}).forEach(([k,v])=>e.setAttribute(k,v));return e;};
const fmt=n=>Number(n).toLocaleString('en-US'),years=Array.from({length:41},(_,i)=>1925+i),countyNames=D.geo.features.map(f=>f.properties.NAME).sort(),countySet=new Set(countyNames);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,text)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(text)+'</a>';
const reportCount=(y,c)=>D.reports.filter(r=>r.year===y&&(!c||countiesFor(r).includes(c))).length;
const countiesFor=r=>r.county.split(' and ').filter(c=>countySet.has(c));
const countsAt=y=>{let m={};for(const r of D.reports.filter(r=>r.year===y))for(const c of countiesFor(r))m[c]=(m[c]||0)+1;return m};
const annual=Object.fromEntries(years.map(y=>[y,countsAt(y)]));
const yrTotal=Object.fromEntries(years.map(y=>[y,reportCount(y)]));
const isNetworkPage=!!$('#networkRegister');
const params=new URLSearchParams(typeof location!=='undefined'?location.search:'');
const paramCounty=params.get('county'),paramYear=Number(params.get('year'));
let state={year:params.has('year')&&Number.isInteger(paramYear)&&paramYear>=1925&&paramYear<=1965?paramYear:1953,compareYear:1960,view:isNetworkPage?'network':params.get('scope')==='year'?'dated':'all',selected:params.has('county')?(countySet.has(paramCounty)?paramCounty:''):'Nash',compare:false,networkAll:params.get('scope')!=='year'},timer=null,archivePage=0;
function updatePeerLinks(){for(const a of $$('.county-peer')){const href=a.getAttribute('href').split('?')[0].split('#')[0];const q=new URLSearchParams({year:String(state.year),scope:state.view==='dated'||state.view==='network'&&!state.networkAll?'year':'all'});q.set('county',state.selected);a.href=href+'?'+q.toString()+'#county-profile';}}
const pal=['#e2ded3','#f9e9b1','#f1d170','#d7a52e','#aa791b','#65460f'],allPal=['#e2ded3','#f9e9b1','#f1d170','#d7a52e','#aa791b','#65460f'],nfaPal=['#e2ded3','#e4b53a'];
const shade=(n,view)=>view==='network'?networkColors[n]||networkColors[0]:view==='all'?allPal[n===0?0:n<10?1:n<25?2:n<45?3:n<65?4:5]:view==='nfa'?nfaPal[n?1:0]:pal[n===0?0:n===1?1:n===2?2:n===3?3:n===4?4:5];
const projLat=35.5*Math.PI/180,cos=Math.cos(projLat),pts=[];
function polys(g){return g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[]}
for(const f of D.geo.features)for(const p of polys(f.geometry))for(const ring of p)for(const a of ring)pts.push([a[0]*cos,-a[1]]);
const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0])),minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
const scale=Math.min(948/(maxX-minX),302/(maxY-minY)),offX=(1000-(maxX-minX)*scale)/2,offY=(365-(maxY-minY)*scale)/2+4;
const project=p=>[(p[0]*cos-minX)*scale+offX,(-p[1]-minY)*scale+offY];
const features=D.geo.features.map(f=>{const p=polys(f.geometry);let path=p.map(poly=>poly.map(ring=>ring.map((xy,i)=>{const [x,y]=project(xy);return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}).join(' ')+' Z').join(' ')).join(' ');let main=p.reduce((a,b)=>a[0].length>b[0].length?a:b);const b=main[0].map(project);let cx=b.reduce((s,p)=>s+p[0],0)/b.length,cy=b.reduce((s,p)=>s+p[1],0)/b.length;return {name:f.properties.NAME,path,cx,cy}});
function buildMap(svg,interactive=true){for(const f of features){let path=S('path',{d:f.path,fill:'#e2ded3','fill-rule':'evenodd','data-county':f.name});path.classList.add(interactive?'county-path':'outline-county');if(interactive){path.setAttribute('role','button');path.setAttribute('tabindex','0');path.addEventListener('click',()=>{selectCounty(f.name);});path.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectCounty(f.name)}})}else{path.setAttribute('stroke','#faf7ee');path.setAttribute('stroke-width','1.05');path.setAttribute('fill',f.name==='Guilford'?'#b9934c':'#b5c4c4')}let title=S('title');title.textContent=f.name+' County';path.append(title);svg.append(path)}const label=S('text',{class:'map-label-svg','data-selection-label':'true','text-anchor':'middle',visibility:'hidden'});svg.append(label)}
if($('#dairyGeoMap')&&!$('#countyMap')){initDairy();return;}
buildMap($('#countyMap'));buildMap($('#compareMap'));if($('#todayMap'))buildMap($('#todayMap'),false);
function colorMap(svg,counts,view,labeling=true){for(const p of svg.querySelectorAll('path')){const c=p.dataset.county,n=counts[c]||0;let desc=view==='network'?networkLabels[n]||networkLabels[0]:view==='nfa'?(n?'Workshop county, documented in 1958':'No mapped workshop in this source'):view==='all'?(n?fmt(n)+' catalog records':'No location facet in index'):(n?fmt(n)+' indexed reports':'No indexed report in this sample');p.setAttribute('fill',shade(n,view));p.classList.toggle('chosen',c===state.selected&&labeling);p.setAttribute('aria-label',c+' County: '+desc);p.querySelector('title').textContent=c+' County · '+desc}
const label=svg.querySelector('[data-selection-label]');const f=features.find(f=>f.name===state.selected);if(labeling&&f){label.textContent=f.name;label.setAttribute('x',Math.max(50,Math.min(950,f.cx)));label.setAttribute('y',Math.max(34,f.cy-10));label.setAttribute('visibility','visible');}else label.setAttribute('visibility','hidden')}
const nfaDocs=y=>D.nfa.filter(r=>r.year===y);
const generalMilestones=[{year:1934,label:'1934 · chapter file',title:'A chapter takes shape',desc:'Vanco-Henderson chapter history, roster and accounts are identified in the NFA catalog.',view:'nfa'},{year:1935,label:'1935 · departments',title:'Mapping the departments',desc:'An original map records older, new and proposed vocational agriculture departments.',view:'nfa'},{year:1936,label:'1936 · proposals',title:'Proposed expansion',desc:'An archival map identifies locations under consideration, not confirmed operations.',view:'nfa'},{year:1958,label:'1958 · workshops',title:'Teacher-trainers travel',desc:'C. E. Dean documents workshops at Troy and Catawba.',view:'nfa'},{year:1959,label:'1959 · teachers',title:'A professional network',desc:'The catalog identifies a North Carolina Agricultural Teachers Association membership list.',view:'nfa'},{year:1960,label:'1960 · schools',title:'A later school list',desc:'A statewide list offers a basis for future comparison with the 1935 map.',view:'nfa'}];
const milestones=isNetworkPage?[
{year:1933,label:'1933 · early chapters',title:'Early New North State Farmers chapters',desc:'Dated catalog records identify chapter organizations, correspondence and local activities.',view:'network'},
{year:1934,label:'1934 · Vance',title:'Chapter and county-agent evidence',desc:'Parallel Vanco-Henderson chapter and county-agent correspondence do not yet establish joint participation.',view:'network'},
{year:1952,label:'1952 · dairy show',title:'A regional NFA and 4-H cattle show',desc:'The Bertie Extension report names NFA and 4-H participants across four counties, with 39 animals entered collectively.',view:'network'},
{year:1953,label:'1953 · Nash',title:'School quartets at an Extension program',desc:'Two school-linked NFA quartets furnished music at a Home Demonstration dress revue.',view:'network'},
{year:1955,label:'1955 · Bertie',title:'Three NFA tobacco-judging teams',desc:'County farm agents and agriculture teachers trained and entered contest teams; exact chapter names await verification.',view:'network'},
{year:1958,label:'1958 · workshops',title:'Vocational outreach',desc:'C. E. Dean reported young-farmer workshops; specific NFA participation and Extension sponsorship are not established.',view:'network'},
{year:1960,label:'1960 · state contacts',title:'Teacher conferences and Extension officials',desc:'State-level correspondence identifies coordination and participation by Extension officials, not a named chapter event.',view:'network'},
{year:1965,label:'1965 · merger',title:'National NFA–FFA merger',desc:'Local transition dates and successor chapters remain to be traced.',view:'network'}
]:generalMilestones;
const timeEvents=isNetworkPage?milestones:[{year:1925,title:'County service',desc:'The earliest indexed annual narrative here is associated with Robeson County.',view:'dated'},...milestones.filter(m=>m.year!==1959)];
for(const y of years){let b=E('button','year-bar');b.dataset.year=y;b.style.setProperty('--bar-height',Math.max(2,yrTotal[y]/Math.max(...Object.values(yrTotal))*30)+'px');b.title=y+' · '+yrTotal[y]+' indexed reports';b.setAttribute('aria-label',b.title);b.addEventListener('click',()=>{if(!isNetworkPage)setView('dated',false);setYear(y)});$('#yearBars').append(b);let o=E('option','',String(y));o.value=y;$('#compareYear').append(o)}
for(const m of milestones){let b=E('button','',m.label);b.dataset.year=m.year;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>jump(m.year,m.view,false));$('#milestones').append(b)}
for(const m of timeEvents){const a=E('article','timeline-event');a.append(E('strong','',m.year),E('h3','',m.title),E('p','',m.desc));let b=E('button','text-link','View evidence ↗');b.addEventListener('click',()=>jump(m.year,m.view));a.append(b);$('#timeline').append(a)}
const opt=E('option','','All counties');opt.value='';$('#countySelect').append(opt);for(const name of countyNames){let o=E('option','',name+' County');o.value=name;$('#countySelect').append(o)}
$('#countySelect').addEventListener('change',e=>selectCounty(e.target.value));
function selectCounty(name){state.selected=countySet.has(name)?name:'';render()}
function stop(){if(timer){clearInterval(timer);timer=null}$('#play').textContent='▶';$('#play').setAttribute('aria-label','Play through years')}
function setView(view,shouldRender=true){state.view=isNetworkPage?'network':view==='network'?'all':view;view=state.view;if(view!=='dated'&&view!=='network')state.compare=false;if(view==='network'&&state.compare)state.networkAll=false;if(view==='all')stop();if(shouldRender)render()}
function setYear(y){state.year=Math.max(1925,Math.min(1965,Number(y)));if(state.view==='network')state.networkAll=false;render()}
function jump(y,view='dated',scroll=true){stop();setView(view,false);setYear(y);if(scroll)$('#atlas').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
$$('.tab').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));$$('.jump-year').forEach(b=>b.addEventListener('click',()=>jump(+b.dataset.year,b.dataset.view)));
$('#yearRange').addEventListener('input',e=>{stop();setYear(e.target.value)});$('#prevYear').addEventListener('click',()=>{stop();setYear(state.year-1)});$('#nextYear').addEventListener('click',()=>{stop();setYear(state.year+1)});$('#play').addEventListener('click',()=>{if(timer){stop();return}if(state.year===1965)setYear(1925);$('#play').textContent='Ⅱ';$('#play').setAttribute('aria-label','Pause timeline');timer=setInterval(()=>{if(state.year>=1965){stop();return}setYear(state.year+1)},750)});
$('#compareToggle').addEventListener('click',()=>{state.compare=!state.compare;if(state.compare&&state.view==='network')state.networkAll=false;render()});$('#networkAll').addEventListener('click',()=>{stop();state.networkAll=!state.networkAll;if(state.networkAll)state.compare=false;render()});$('#compareYear').addEventListener('change',e=>{state.compareYear=+e.target.value;render()});$('#resetMap').addEventListener('click',()=>selectCounty(''));
function metrics(items){return items.map(([label,value])=>'<div class="metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>').join('')}
function reportList(records){return records.map(r=>'<a class="record-link" href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.title)+' ↗<small>'+esc(r.period)+' · '+r.pages+' pages · catalog record'+(r.note?' · '+esc(r.note):'')+'</small></a>').join('')}
function countyPanel(){const c=state.selected,y=state.year;let html='<h3>'+esc(c?c+' County':'North Carolina')+'</h3>';let rr=D.reports.filter(r=>r.year===y&&(!c||countiesFor(r).includes(c)));if(state.view==='network'){const yr=state.networkAll?null:y,a=classifyCounty(c,yr);html+='<p>'+esc(state.networkAll?'All known dates':'Selected year '+y)+' · evidence of relationships</p>'+metrics([['Named chapter or school-group labels',a.chapter.length],['Dated Extension report records',a.rep.length],['Local contact leads',a.co.length],['Verified participation records',a.part.length?uniqueSourceCount(a.part):0]]);html+='<div class="network-note"><strong>What this shows</strong>'+esc(describeNetwork(c,yr))+'</div>';if(a.chapter.length)html+='<p><strong>Named chapters or school-linked groups:</strong> '+a.chapter.map(esc).join('; ')+'</p>';if(a.part.length)html+=sourceLines(a.part,4);if(a.co.length)html+=sourceLines(a.co,3);if(a.rows.filter(r=>r.kind==='chapter').length)html+=sourceLines(a.rows.filter(r=>r.kind==='chapter'),3);html+='<a class="dossier-jump" href="#county-profile">Read the full historical dossier ↓</a>'}else if(state.view==='all'){html+='<p>All-year subject-index coverage. This is archive density, not historical service coverage.</p>'+metrics([[c?'Location-tagged records':'Subject-index records',c?D.coverage[c]||'Not indexed':fmt(D.archiveCount)],['Dated reports in narrower sample',c?D.reports.filter(r=>countiesFor(r).includes(c)).length:D.reports.length]]);if(c)html+='<p>'+link('https://d.lib.ncsu.edu/collections/catalog?f%5Bsubject_facet%5D%5B%5D=African+American+agricultural+extension+workers','Open the full subject index ↗')+'</p>';html+='<button class="text-link county-search">Search this county in research inventory ↗</button>'}
else if(state.view==='nfa'){let docs=nfaDocs(y);html+='<p>Vocational agriculture & NFA evidence · '+y+'. County selection applies only to mapped workshop evidence.</p>';if(y===1958){let hit=c?['Catawba','Montgomery'].includes(c):true;html+=metrics([['Documented workshop counties',c?(hit?1:0):2]]);if(hit)html+='<p>'+(c==='Montgomery'?'Troy (June 9–10).':c==='Catawba'?'Catawba (June 12–13).':'Troy and Catawba workshops (June 9–13).')+' '+link('https://digital.library.ncat.edu/documents/7489/','Read Dean’s report ↗')+'</p>';else html+='<p>No workshop assigned to this county from this report.</p>'}else{html+='<p>County-level department locations are not transcribed in this layer. The original archival map and source links are shown separately.</p>'}if(docs.length)html+=docs.map(d=>'<a class="record-link" href="'+esc(d.url)+'" target="_blank" rel="noopener">'+esc(d.title)+' ↗<small>'+esc(d.review)+'</small></a>').join('');else html+='<p>No dated NFA priority records indexed for '+y+'.</p>'}
else {let cnt=rr.length;html+='<p>Report ending year · '+y+'. Counts reflect catalog records.</p>'+metrics([['Indexed reports in '+y,cnt],['All-year location facet',c?D.coverage[c]||'Not indexed':fmt(D.archiveCount)],...(state.compare?[[('Reports in '+state.compareYear),reportCount(state.compareYear,c)]]:[])]);if(rr.length){html+='<p class="eyebrow">REPORT RECORDS</p>'+reportList(rr.slice(0,12));if(rr.length>12)html+='<p>Showing 12 of '+rr.length+' records. Search for the full set.</p>'}else html+='<p>No report matches this selection in the indexed sample. This does not indicate historical absence.</p>';if(state.compare){const comp=D.reports.filter(r=>r.year===state.compareYear&&(!c||countiesFor(r).includes(c)));if(comp.length)html+='<p class="eyebrow">COMPARISON RECORDS · '+state.compareYear+'</p>'+reportList(comp.slice(0,8))}html+='<button class="text-link county-search">Search matching records ↗</button>'}
if(!isNetworkPage)html+='<a class="dossier-jump county-peer" href="nfa-extension.html#county-profile">NFA &amp; Extension in '+esc(c?c+' County':'North Carolina')+' ↗</a>';$('#countyDetails').innerHTML=html;const b=$('.county-search');if(b)b.addEventListener('click',()=>{const q=$('#archiveQuery');q.value=c||'';$('#archiveScope').value=state.view==='dated'?'reports':'priority';$('#archiveYear').disabled=false;$('#archiveYear').value=state.view==='dated'?String(y):'';archivePage=0;renderArchive();$('#archive').scrollIntoView()})}
function legend(items){$('#legend').innerHTML=items.map(([color,text])=>'<span class="legend-item"><span class="swatch" style="background:'+color+'"></span>'+esc(text)+'</span>').join('')}
function historicalPlate(y){let h=$('#nfaPlate');if(y===1935){h.innerHTML='<div class="public-historical-source"><p class="eyebrow">F. D. BLUFORD LIBRARY · 1935</p><h3>Map of Black vocational agriculture departments</h3><p>The original is retained by NC A&amp;T. Open the archival scan to examine the hand-colored historical locations.</p><a class="button navy" href="https://digital.library.ncat.edu/documents/70" target="_blank" rel="noopener">View original map ↗</a></div><div class="historic-metrics"><div style="--mark:#d72b17"><strong>29</strong>Older departments</div><div style="--mark:#e5b428"><strong>1</strong>Started previous year</div><div style="--mark:#5ca549"><strong>8</strong>New as of Sept. 1</div><div style="--mark:#8462a4"><strong>?</strong>Proposed, count unclear</div></div><p class="map-note">Counts transcribed from the map’s handwritten key. '+link('https://digital.library.ncat.edu/documents/70','Open original source ↗')+'</p>'}
else{const docs=nfaDocs(y);let title=docs.length?'Archival evidence for '+y:'No mapped evidence for '+y;h.innerHTML='<div class="empty-year"><h3>'+esc(title)+'</h3><p>'+esc(docs.length?'The following source records have a catalog date for this year. Their detailed locations have not been transcribed.':'This sample has no dated NFA priority record for the selected year. Choose a milestone to examine available evidence; a gap is not evidence of historical absence.')+'</p><div class="document-links">'+docs.map(d=>link(d.url,d.title+' ↗')).join('')+'</div></div>'}}
function render(){const y=state.year,v=state.view,c=state.selected;$$('.tab').forEach(b=>{const a=b.dataset.view===v;b.classList.toggle('active',a);b.setAttribute('aria-pressed',a)});$('#timeControls').hidden=v==='all';$('#networkControls').hidden=v!=='network';$('#networkAll').textContent=state.networkAll?'All known years (selected)':'Show all known years';$('#networkAll').setAttribute('aria-pressed',state.networkAll);$('#networkScopeNote').textContent=state.networkAll?'All dated evidence; dark green marks verified NFA participation.':'Evidence dated '+y+'; change the year or compare two dates.';$('#compareToggle').hidden=v!=='dated'&&v!=='network';$('#compareToggle').setAttribute('aria-pressed',state.compare);$('#compareToggle').textContent=state.compare?'Hide comparison':'Compare years';$('#compareControls').hidden=!state.compare;$('#compareFigure').hidden=!state.compare;$('#geoMaps').classList.toggle('compare-active',state.compare);$('#compareYear').value=state.compareYear;$('#currentYear').textContent=y;$('#yearRange').value=y;$('#countySelect').value=c;$('#prevYear').disabled=y===1925;$('#nextYear').disabled=y===1965;$$('.year-bar').forEach(b=>{let yr=+b.dataset.year,n=v==='network'?regionRows('',yr).length:yrTotal[yr],max=v==='network'?Math.max(1,...years.map(yr=>regionRows('',yr).length)):Math.max(...Object.values(yrTotal));b.classList.toggle('selected',yr===y);b.style.setProperty('--bar-height',Math.max(2,n/max*30)+'px');b.title=yr+' · '+n+(v==='network'?' evidence observations':' indexed reports');b.setAttribute('aria-label',b.title)});$$('#milestones button').forEach(b=>b.setAttribute('aria-pressed',(v==='nfa'||v==='network')&&+b.dataset.year===y));$('#primaryLabel').textContent=v==='all'?'All catalog years':v==='network'&&state.networkAll?'All known years':String(y);$('#secondaryLabel').textContent=state.compareYear;let hasGeo=v!=='nfa'||y===1958;$('#geoMaps').hidden=!hasGeo;$('#nfaPlate').hidden=hasGeo;
if(v==='network'){let yr=state.networkAll?null:y,m=networkMapData(yr);$('#yearSummary').textContent=state.networkAll?'All known years · '+networkRows.length+' observations':regionRows('',y).length+' network observations · '+yrTotal[y]+' Extension reports';$('#mapTitle').textContent='NFA × Extension · '+(state.networkAll?'all known years':y);$('#mapSubtitle').textContent='Chapter evidence and Extension records, classified by relationship strength';colorMap($('#countyMap'),m,'network');if(state.compare)colorMap($('#compareMap'),networkMapData(state.compareYear),'network');legend(networkColors.map((p,i)=>[p,networkLabels[i]]));$('#mapNote').textContent='Dark green marks counties with documented NFA participation in Extension-linked events. Named school-linked groups occur in Nash County; exact chapter names in the regional dairy and tobacco contests remain unverified. Other colors denote leads or separate records, not attendance.'}
else if(v==='dated'){$('#yearSummary').textContent=yrTotal[y]+' indexed report'+(yrTotal[y]===1?'':'s')+' · '+Object.keys(annual[y]).length+' mapped counties';$('#mapTitle').textContent='County Extension reports · '+y;$('#mapSubtitle').textContent='Report ending year · count of indexed records';colorMap($('#countyMap'),annual[y],'dated');if(state.compare)colorMap($('#compareMap'),annual[state.compareYear],'dated');legend(pal.map((p,i)=>[p,['No indexed report','1','2','3','4','5+'][i]]));$('#mapNote').textContent='Shading reflects the indexed sample, not actual counts of farmers or agents. Joint-county reports can appear in both counties. One “Robertson County” catalog record is withheld from mapping pending verification.'}
else if(v==='all'){$('#mapTitle').textContent='Black Extension worker archive · all years';$('#mapSubtitle').textContent='Geographic subject-index counts from NC State Digital Collections';colorMap($('#countyMap'),D.coverage,'all');legend(allPal.map((p,i)=>[p,['Not indexed','1–9','10–24','25–44','45–64','65+'][i]]));$('#mapNote').textContent='All-year archive density, not a census of the historical network. A record can carry multiple location tags. 59 counties appear in the observed facets.'}
else{$('#yearSummary').textContent=nfaDocs(y).length+' dated priority source'+(nfaDocs(y).length===1?'':'s');$('#mapTitle').textContent='Vocational agriculture & NFA · '+y;$('#mapSubtitle').textContent=y===1935?'Original map of the departments · 1934–35':y===1958?'County-level workshop locations in C. E. Dean’s original report':'Dated archival sources and research leads';if(y===1958){colorMap($('#countyMap'),{Catawba:1,Montgomery:1},'nfa');legend([[nfaPal[0],'No workshop mapped in this report'],[nfaPal[1],'Documented workshop county']]);$('#mapNote').textContent='Troy (Montgomery County) and Catawba (Catawba County). County-level interpretation only; not verified school or Extension office locations.'}else{historicalPlate(y);legend([]);$('#mapNote').textContent=y===1935?'Original colored marks, not yet georeferenced. Proposed sites are not treated as active departments.':'Catalog dates and titles identify research leads, not operating sites.'}}
countyPanel();renderCountyProfile();renderCommunityDossier();updatePeerLinks()}
if($('#topCountyBars'))for(const [name,n] of Object.entries(D.coverage).sort((a,b)=>b[1]-a[1]).slice(0,8)){const b=E('button','rank-row');b.innerHTML='<span>'+esc(name)+'</span><span class="track"><span class="fill" style="--width:'+n/89*100+'%;display:block"></span></span><strong>'+n+'</strong>';b.addEventListener('click',()=>{setView('all',false);selectCounty(name);$('#atlas').scrollIntoView()});$('#topCountyBars').append(b)}
const maxDec=Math.max(...D.decades.map(d=>d.count));if($('#decadeChart'))for(const d of D.decades){const bar=E('div','decade');bar.innerHTML='<strong>'+fmt(d.count)+'</strong><div class="col" style="--height:'+Math.round(d.count/maxDec*110)+'px"></div><span>'+d.year+'s</span>';$('#decadeChart').append(bar)}
/* Evidence-aware chapter/Extension analysis, separate from the archival-count views. */
const networkRows=D.network||[];
const networkColors=['#e2ded3','#efbb38','#8db3c2','#467e9b','#a44c31','#668a68','#185742','#b6c7a0'];
const networkLabels=['No matching evidence','Named chapter lead only','Extension records only','Chapter and Extension records (separate)','Local contact / intended joint audience','Vocational workshop evidence','Verified NFA participation','Full-text report lead (unreviewed)'];
const kindLabel={participation:'Verified NFA participation',search_hit:'Unreviewed full-text hit',chapter:'Named chapter record',local_contact:'Local Extension contact',state_contact:'State Extension contact',workshop:'Vocational workshop',school:'School evidence',roster:'Roster source',four_h:'4-H source',map:'Historical map'};
const regionRows=(county,year=null)=>networkRows.filter(r=>(!county||r.county===county)&&(year==null||r.year===year));
const chapterNames=arr=>[...new Set(arr.filter(r=>['chapter','participation'].includes(r.kind)&&r.chapter).map(r=>r.chapter))].sort();
const dates=arr=>[...new Set(arr.map(r=>r.year).filter(Boolean))].sort((a,b)=>a-b);
const uniqueSourceCount=arr=>new Set(arr.map(r=>r.id)).size;
const reportsFor=(county,year=null)=>D.reports.filter(r=>(!county||countiesFor(r).includes(county))&&(year==null||r.year===year));
const sourceIndex='https://d.lib.ncsu.edu/collections/catalog?f%5Bsubject_facet%5D%5B%5D=African+American+agricultural+extension+workers';
const findingAid='https://www.lib.ncsu.edu/findingaids/ua102_002';
const agCensus='https://agcensus.library.cornell.edu/';
const nfaArchive='https://digital.library.ncat.edu/documents/';
const stateRoster='https://digital.library.ncat.edu/documents/280';
function networkClass(name,y){
 let rows=regionRows(name,y),ch=rows.some(r=>r.kind==='chapter'),extension=y==null?!!(D.coverage[name]||reportsFor(name).length):reportsFor(name,y).length>0;
 if(rows.some(r=>r.kind==='participation'))return 6;
 if(rows.some(r=>r.kind==='local_contact'))return 4;
 if(ch&&extension)return 3;
 if(ch)return 1;
 if(rows.some(r=>r.kind==='workshop'))return 5;
 if(rows.some(r=>r.kind==='search_hit'))return 7;
 if(extension)return 2;
 return 0;
}
function networkMapData(y){return Object.fromEntries(countyNames.map(name=>[name,networkClass(name,y)]))}
function classifyCounty(c,y=null){
 let rows=regionRows(c,y),chapter=chapterNames(rows),co=rows.filter(r=>r.kind==='local_contact'),work=rows.filter(r=>r.kind==='workshop'),rep=reportsFor(c,y);
 return {rows,chapter,co,work,rep,part:rows.filter(r=>r.kind==='participation'),hits:rows.filter(r=>r.kind==='search_hit')};
}
function evidenceCard(r){let flag=r.level.startsWith('Original')?'original':r.kind.includes('contact')?'contact':'';
 return '<article class="evidence-card"><div class="evidence-type">'+esc(r.year||'Date unknown')+' · '+esc(kindLabel[r.kind]||r.kind)+' <span class="evidence-flag '+flag+'">'+esc(r.level)+'</span></div><h4>'+esc(r.title)+'</h4><p>'+esc(r.evidence)+'</p><p class="minor"><strong>Relationship:</strong> '+esc(r.relationship)+'</p>'+(r.county_basis?'<p class="minor"><strong>Location:</strong> '+esc(r.county_basis)+'</p>':'')+link(r.url,'Open source record ↗')+'</article>';
}
function sourceLines(rows,max=6){return rows.slice(0,max).map(r=>'<div class="source-line">'+link(r.url,r.title+' ↗')+'<span>'+esc(r.year||r.period||'Undated')+' · '+esc(r.level||'Catalog report')+'</span></div>').join('')}
function question(status,title,answer,next,has=false){return '<article class="question-card"><span class="question-status '+(has?'has':'')+'">'+esc(status)+'</span><h4>'+esc(title)+'</h4><p>'+answer+'</p>'+(next?'<p class="next-source">'+next+'</p>':'')+'</article>'}
function describeNetwork(c,year){
 let a=classifyCounty(c,year),scope=year==null?'across indexed years':'in '+year;
 if(!c)return 'Three original county reports document NFA participation in Extension-linked events: a dress revue, a regional dairy show and a tobacco contest. School-linked groups are named in Nash; chapter names for the other events remain unresolved.';
 if(a.part.length)return 'Original Extension reports document NFA participation '+scope+': '+[...new Set(a.part.map(r=>r.title.split('— ')[1]||r.title))].join('; ')+'. '+(a.part.some(r=>r.chapter)?'School-linked NFA groups are identified.':'The exact chapter names remain unidentified.');
 if(a.hits.length&&!a.chapter.length&&!a.co.length)return 'An Extension report has a full-text hit for “New Farmers” '+scope+'. Context remains unreviewed; the phrase is not itself proof of NFA participation.';
 if(a.co.length&&a.chapter.length)return 'A named chapter and a local Extension-contact record occur '+scope+'. This is a high-priority cross-check, not proof that the chapter joined the meeting or Extension program.';
 if(a.co.length)return 'A local record brings Extension and vocational education into contact '+scope+'. A named participating chapter has not yet been identified.';
 if(a.chapter.length&&(a.rep.length||(year==null&&D.coverage[c])))return 'Named chapter evidence and Extension archival evidence occur '+scope+'. These are separate sources; the connection between specific people, programs and chapters is unverified.';
 if(a.work.length)return 'An original vocational teacher-trainer report documents outreach '+scope+'. It does not name an NFA chapter or prove Extension sponsorship.';
 if(a.chapter.length)return 'The NFA catalog names chapter evidence '+scope+', but no matching local Extension program participation is established.';
 if(a.rep.length||(year==null&&D.coverage[c]))return 'Extension records exist '+scope+'. No named chapter is linked to a specific Extension activity in the reviewed evidence.';
 return 'No matching chapter or Extension evidence in this selected slice. Absence in the index is not evidence that the programs never existed.';
}
function renderCountyProfile(){
 const c=state.selected,y=state.year,all=classifyCounty(c),viewYear=state.view==='network'&&state.networkAll?null:y,current=classifyCounty(c,viewYear);
 const local=all.rows.filter(r=>r.county),ch=all.chapter,contacts=all.co,work=all.work,rep=all.rep,yearsSet=dates([...local,...rep]);
 const name=c?c+' County':'North Carolina';
 $('#profileHeading').textContent=name;$('#profileBrief').textContent=!isNetworkPage?(c?'Explore '+name+' through Extension records, agricultural education and historical research leads.':'Explore statewide county Extension records and agricultural history.'):c?describeNetwork(c,null):'Explore a county for its local dossier. The statewide overview includes contact records, chapter leads and the Extension report sample; it is not a census of participants.';
 $('#profileMetrics').innerHTML=[
  [c?fmt(ch.length):fmt(chapterNames(networkRows).length),'Distinct chapter or school-linked group labels'],
  [fmt(rep.length),'Indexed county Extension reports'],
  [fmt(contacts.length),'Local contact or joint-audience leads'],
  [fmt(uniqueSourceCount(all.part)),'Verified Extension-linked event records']
 ].map(([n,l])=>'<div><strong>'+n+'</strong><span>'+esc(l)+'</span></div>').join('');
 $('#profileFinding').textContent=describeNetwork(c,viewYear);
 let sources=c?local.filter(r=>['participation','chapter','local_contact','workshop','school','search_hit'].includes(r.kind)):networkRows.filter(r=>r.kind==='participation'||!r.county&&r.kind==='state_contact');
 sources=sources.slice().sort((a,b)=>(b.kind==='participation')-(a.kind==='participation')||a.year-b.year||a.title.localeCompare(b.title));
 let heading=viewYear==null?'All known dates':'Selected year '+y;
 let banner='<div class="proof-banner"><div><strong>Evidence standard:</strong> verified participation requires a source describing NFA members or groups and their role in an Extension-linked activity. School-linked groups, unidentified teams, and institutional contact are tracked separately; an unidentified team is not counted as a named chapter.</div></div>';
 let selected=sources.filter(r=>viewYear==null||r.year===viewYear);
 let other=sources.filter(r=>viewYear!=null&&r.year!==viewYear);
 let body=selected.length?'<p class="eyebrow">'+esc(heading)+'</p><div class="evidence-grid">'+selected.map(evidenceCard).join('')+'</div>':'<p class="small-note">No participation, chapter, local-contact or workshop source has been indexed for '+esc(heading.toLowerCase())+'.</p>';
 if(other.length)body+='<details style="margin-top:15px"><summary class="eyebrow">Other dated evidence for '+esc(name)+' ('+other.length+')</summary><div class="evidence-grid" style="margin-top:12px">'+other.map(evidenceCard).join('')+'</div></details>';
 if(!c)body+='<p class="small-note">Select a county on the map to see local chapter records. Unresolved or statewide chapter records appear in the source register below.</p>';
 $('#profileEvidence').innerHTML=isNetworkPage?banner+body:'<div class="proof-banner"><div>'+esc(describeNetwork(c,null))+'<p><a class="button navy county-peer" href="nfa-extension.html#county-profile">Explore the NFA–Extension dossier for '+esc(name)+' ↗</a></p></div></div>';
 $('#profileTimeline').innerHTML=yearsSet.length?'<div class="profile-year-list">'+yearsSet.map(yr=>{let r=reportsFor(c,yr).length,a=regionRows(c,yr).filter(x=>x.county),chapter=chapterNames(a).length,contact=a.filter(x=>x.kind==='local_contact').length,workshop=a.filter(x=>x.kind==='workshop').length,part=uniqueSourceCount(a.filter(x=>x.kind==='participation'));return '<button class="profile-year '+(y===yr?'active':'')+'" data-profile-year="'+yr+'"><strong>'+yr+'</strong><span class="year-counts">'+r+' report'+(r===1?'':'s')+' · '+chapter+' chapter label'+(chapter===1?'':'s')+'</span>'+(part?'<span class="verified">'+part+' verified participation record'+(part===1?'':'s')+'</span>':'')+(contact?'<span>'+contact+' local contact lead'+(contact===1?'':'s')+'</span>':'')+(workshop?'<span>'+workshop+' workshop observation'+(workshop===1?'':'s')+'</span>':'')+'</button>'}).join('')+'</div>':'<p class="small-note">No dated observations are currently assigned to this county.</p>';
 $('#profileTimeline').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>jump(+b.dataset.profileYear,isNetworkPage?'network':'dated',false)));
 let namedAgents=[...contacts,...all.part].filter(r=>r.person&&/county agent|report author/i.test(r.person));let fourH=rep.filter(r=>/4-h/i.test(r.title));let schoolNames=local.filter(r=>r.kind==='school'||r.kind==='chapter'&&/School|Institute/.test(r.chapter));let q=[];
 q.push(question(rep.length||namedAgents.length?'Research evidence located':'Not yet extracted','Who were the Black Extension agents, and when did they serve?',
 (namedAgents.length?namedAgents.map(r=>esc(r.person)+'. '+link(r.url,'County-agent correspondence ↗')).join(' '):'No agent names have yet been transcribed from this county’s report contents.')+' '+(rep.length?fmt(rep.length)+' report records span '+dates(rep).join(', ')+'. Report dates are not employment dates.':'No dated report in the indexed 114-record sample.')+' '+(c&&D.coverage[c]?fmt(D.coverage[c])+' broader location-tagged catalog records.':''),
 'Read the '+link(findingAid,'Extension finding aid')+' and individual report records; verify race, names, appointment dates and service areas.'+(rep.length?sourceLines(rep,3):''),rep.length>0||namedAgents.length>0));
 q.push(question(all.part.length?'Participation verified':ch.length?'Named chapter leads located':'No named chapter located','Which NFA chapters participated in Extension programs?',
 (ch.length?'Named chapter or school-group labels: '+ch.map(esc).join('; ')+'. ':'No geographically assigned named chapter in this register. ')+describeNetwork(c,null)+' '+(all.part.length?all.part.map(r=>esc(r.evidence)+' '+link(r.url,'Source ↗')).join(' '):'No specific chapter–Extension event has been verified in this county.')+' Membership totals and charter identities remain incomplete.',
 'Cross-check the '+link(stateRoster,'1946 chartered chapter roster')+', '+link('https://digital.library.ncat.edu/documents/62','1960 school list')+' and chapter programs against Extension reports or event attendance lists.',ch.length>0));
 q.push(question('Not yet quantified','How many Black farmers owned, rented or sharecropped land?',
 'The available Extension and NFA catalog metadata do not provide a county-by-race land-tenure series. A count or trend would be speculative. The required baseline is operators by race and tenure, acres owned, rented and operated, with a documented census-year definition.',
 'Compare county tables in the '+link(agCensus,'historical Census of Agriculture archive')+'. Distinguish farm operators from people employed in agriculture and historical race categories.',false));
 q.push(question('Not yet quantified','What crops and livestock did Black farmers raise?',
 ''+(all.part.some(r=>/tobacco|dairy/i.test(r.title))?'Local evidence documents '+all.part.filter(r=>/tobacco|dairy/i.test(r.title)).map(r=>esc(r.title.split('— ')[1])).join('; ')+'. These contests establish agricultural education and skills, not production levels. ':'')+'No county-level race-specific production totals have been transcribed. NFA judging, crop and livestock competition records document education and contests, not county production.',
 'Search '+link(nfaArchive,'NFA records')+' for project and judging reports, and county Extension narratives and '+link(agCensus,'agricultural census tables')+' for crop acres, yields and livestock inventories.',false));
 q.push(question(all.part.length?'Verified program activity':contacts.length||work.length?'Activity / contact evidence located':rep.length?'Reports located; activities unextracted':'Not yet extracted','What Extension demonstrations, workshops and services reached farmers?',
 all.part.length?all.part.map(r=>esc(r.evidence)+' '+link(r.url,'Original report ↗')).join(' '):contacts.length?contacts.map(r=>esc(r.evidence)+' '+link(r.url,'Source ↗')).join(' '):work.length?work.map(r=>esc(r.evidence)+' '+link(r.url,'Original report ↗')).join(' '):'County report contents have not yet been transcribed for demonstrations, visits, services or participants. '+(rep.length?'The report sample provides direct leads.':'No dated local report in the current sample.'),
 'Extract each event’s organizer, activity, venue, participant roles, counts and whether the chapter and Extension were jointly involved. Distinguish professional contact from direct farm services.',all.part.length>0||contacts.length>0||work.length>0));
 q.push(question(all.part.some(r=>/4-H/.test(r.evidence))?'4-H collaboration documented':fourH.length?'4-H report lead located':'State source leads only','Where were Black 4-H clubs established and who participated?',
 all.part.some(r=>/4-H/.test(r.evidence))?all.part.filter(r=>/4-H/.test(r.evidence)).map(r=>esc(r.evidence)+' '+link(r.url,'Original report ↗')).join(' '):fourH.length?'The indexed report title includes 4-H club work: '+fourH.map(r=>link(r.url,r.title+' ('+r.year+')')).join('; ')+'. Club names, members and leaders remain unextracted.':'No county-level Black 4-H club roster or participant list has been transcribed. The Extension finding aid identifies separate historical Black 4-H annual reports; the NFA catalog also lists the Fourteenth Annual 4-H State Short Course (1961).',
 'See '+link(findingAid,'Extension and 4-H records finding aid')+'; '+link('https://digital.library.ncat.edu/documents/462','1961 4-H state short course')+'. Do not assume 4-H and NFA memberships were identical.',fourH.length>0||all.part.some(r=>/4-H/.test(r.evidence))));
 q.push(question(yearsSet.length?'Dated records located':'County chronology unresolved','How did the institutions expand, change or desegregate?',
 yearsSet.length?'Dated local evidence spans '+yearsSet[0]+'–'+yearsSet[yearsSet.length-1]+'. '+(ch.length?'Chapter records show names and activities at dated points, not continuous operation. ':'')+'A later record is not proof of institutional growth, and a missing record is not a closure. The national NFA–FFA merger occurred in 1965; local transition dates remain to be traced.':'The document sample does not yet establish a local timeline. The 1934–35 map, 1946 roster and 1960 school list provide potential statewide comparison anchors.',
 'Compare '+link('https://digital.library.ncat.edu/documents/70','1935 department map')+', '+link(stateRoster,'1946 chapter roster')+', '+link('https://digital.library.ncat.edu/documents/62','1960 school inventory')+' and post-1965 school/Extension records.',yearsSet.length>0));
 q.push(question(schoolNames.length?'Historical school leads located':'Legacy not yet verified','Which historical buildings, schools and institutions survive today?',
 schoolNames.length?'Historical school/chapter references: '+[...new Set(schoolNames.map(r=>r.chapter||r.title))].map(esc).join('; ')+'. Current addresses, continued use, successor programs and marker locations have not been verified.':'No specific surviving building or successor institution has been verified for this county. Contemporary county boundaries alone cannot establish continuity.',
 'Explore '+link('https://www.ncat.edu/','NC A&T')+' and '+link('https://www.ces.ncsu.edu/','NC Cooperative Extension')+' alongside school records and local historical inventories.',schoolNames.length>0));
 $('#profileQuestions').innerHTML=(isNetworkPage?[q[1],q[0],q[4],q[5],q[6],q[7]]:q).join('');
}
function renderNetworkRegister(){
 let c=$('#networkCountyFilter').value,k=$('#networkTypeFilter').value,y=$('#networkYearFilter').value,search=$('#networkQuery').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 let arr=networkRows.filter(r=>(!c||(c==='unlocated'?!r.county:r.county===c))&&(!k||r.kind===k)&&(!y||r.year===+y)&&search.every(t=>Object.values(r).join(' ').toLowerCase().includes(t))).sort((a,b)=>(b.kind==='participation')-(a.kind==='participation')||a.year-b.year||(a.county||'').localeCompare(b.county||''));
 $('#networkResultsCount').textContent=arr.length+' matching observations · '+uniqueSourceCount(arr)+' unique archive records';
 $('#networkRegister').innerHTML=arr.length?arr.map(r=>'<article class="register-row"><div class="row-meta"><strong>'+esc(r.year||'Undated')+'</strong>'+esc(r.county?r.county+' County':'Statewide / unresolved')+(r.county?'<button class="text-link" data-jump-county="'+esc(r.county)+'" data-jump-year="'+esc(r.year)+'">County dossier ↗</button>':'')+'</div><div><span class="eyebrow">'+esc(kindLabel[r.kind])+'</span><h4>'+esc(r.chapter||r.title)+'</h4><span class="evidence-flag">'+esc(r.level)+'</span></div><div><h4>'+esc(r.chapter?r.title:'')+'</h4><p>'+esc(r.evidence)+'</p><p><strong>Relationship:</strong> '+esc(r.relationship)+'</p></div><a class="open-record" href="'+esc(r.url)+'" target="_blank" rel="noopener">Open record ↗</a></article>').join(''):'<div class="register-empty">No matching evidence. Broaden the filters.</div>';
 $('#networkRegister').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{state.selected=b.dataset.jumpCounty;jump(+b.dataset.jumpYear,'network',false);$('#county-profile').scrollIntoView()}));
}
function initNetworkUI(){
 for(const c of countyNames){let o=E('option','',c+' County');o.value=c;$('#networkCountyFilter').append(o)}
 for(const y of dates(networkRows)){let o=E('option','',String(y));o.value=y;$('#networkYearFilter').append(o)}
 for(const id of ['networkCountyFilter','networkTypeFilter','networkYearFilter'])$('#'+id).addEventListener('change',renderNetworkRegister);
 $('#networkQuery').addEventListener('input',renderNetworkRegister);
 for(const [id,c,y] of [['nashCase','Nash',1953],['dairyCase','Bertie',1952],['tobaccoCase','Bertie',1955]])$('#'+id).addEventListener('click',()=>{state.selected=c;jump(y,'network',false);$('#county-profile').scrollIntoView()});
 $('#vanceCase').addEventListener('click',()=>{state.selected='Vance';jump(1934,'network',false);$('#county-profile').scrollIntoView()});
 const mCounty=new Set(networkRows.filter(r=>r.county).map(r=>r.county));
 $('#networkStats').innerHTML=[[fmt(uniqueSourceCount(networkRows)),'Distinct archive records in network register'],[fmt(networkRows.length),'Dated evidence observations'],[fmt(mCounty.size),'Counties with associated leads'],[fmt(uniqueSourceCount(networkRows.filter(r=>r.kind==='participation'))),'Verified Extension-linked events']].map(([n,l])=>'<div><strong>'+n+'</strong><span>'+esc(l)+'</span></div>').join('');
 const stateLeads=networkRows.filter(r=>r.kind==='state_contact'||r.id==='280'||r.id==='62');
 $('#stateLeads').innerHTML=stateLeads.map(evidenceCard).join('');renderNetworkRegister();
}

const reports=D.reports.map(r=>({title:r.title,category:'Extension report',year:r.year,date:r.period,desc:r.county+' County · '+r.pages+' pages · '+r.evidence+(r.note?' · '+r.note:''),url:r.url,status:'Catalog record',sort:r.year}));
const nfas=D.nfa.map(r=>({...r,status:r.review,sort:r.year||0,date:r.year||'Date not extracted'}));
const full=D.catalog.map(r=>({title:r[0],url:r[1],category:'NFA catalog · '+r[3],desc:'Catalog page '+r[2]+' · '+r[4],date:'Date not extracted',status:'Catalog title only',year:null}));
const priority=[...reports,...nfas].sort((a,b)=>(b.sort||0)-(a.sort||0));const networkArchive=networkRows.map(r=>({title:r.title,category:kindLabel[r.kind],desc:[r.county?r.county+' County':'Statewide / unresolved',r.chapter,r.evidence,r.relationship].filter(Boolean).join(' · '),url:r.url,date:r.year,status:r.level,year:r.year}));const pools={priority,reports:reports.slice().sort((a,b)=>b.year-a.year),nfa:nfas,network:networkArchive,full,expansion:(D.expansion||[]).map(r=>({title:r.title,category:r.kind,desc:[r.county,r.detail,r.source,r.locator].filter(Boolean).join(' · '),url:r.url,date:r.year||'Undated',status:r.status,year:r.year}))};
for(const year of years.slice().reverse()){let o=E('option','',year);o.value=year;$('#archiveYear').append(o)}
const pageSize=16;
function renderArchive(){const scope=$('#archiveScope').value,q=$('#archiveQuery').value.trim().toLowerCase(),ys=$('#archiveYear').value,tokens=q.split(/\s+/).filter(Boolean);let list=pools[scope].filter(r=>(!ys||r.year===+ys)&&tokens.every(t=>(r.title+' '+r.category+' '+(r.desc||'')+' '+(r.date||'')).toLowerCase().includes(t)));let pages=Math.max(1,Math.ceil(list.length/pageSize));archivePage=Math.min(archivePage,pages-1);const start=archivePage*pageSize,end=Math.min(start+pageSize,list.length);$('#resultCount').textContent=fmt(list.length)+' matching records'+(list.length?' · showing '+(start+1)+'–'+end:'');$('#pageStatus').textContent='Page '+(archivePage+1)+' of '+pages;$('#prevPage').disabled=archivePage===0;$('#nextPage').disabled=archivePage>=pages-1;$('#archiveResults').innerHTML=list.length?list.slice(start,end).map(r=>'<article class="archive-item"><div class="type">'+esc(r.category)+'<span class="date">'+esc(r.date??r.year??'Date not extracted')+'</span></div><div><h3>'+esc(r.title)+'</h3><p>'+esc(r.desc||'')+'</p><span class="status">'+esc(r.status||'')+'</span></div><a href="'+esc(r.url)+'" target="_blank" rel="noopener">Open record ↗</a></article>').join(''):'<div class="empty-year"><h3>No matching records</h3><p>Try another name, year or collection. The archive search uses catalog text rather than full document contents.</p></div>'}
let debounce;function resetArchive(){archivePage=0;renderArchive()}$('#archiveQuery').addEventListener('input',()=>{clearTimeout(debounce);debounce=setTimeout(resetArchive,100)});$('#searchButton').addEventListener('click',resetArchive);$('#archiveQuery').addEventListener('keydown',e=>{if(e.key==='Enter')resetArchive()});$('#archiveScope').addEventListener('change',()=>{$('#archiveYear').disabled=$('#archiveScope').value==='full';if($('#archiveYear').disabled)$('#archiveYear').value='';resetArchive()});$('#archiveYear').addEventListener('change',resetArchive);$$('.archive-examples button').forEach(b=>b.addEventListener('click',()=>{$('#archiveQuery').value=b.dataset.query;resetArchive()}));$('#prevPage').addEventListener('click',()=>{archivePage--;renderArchive();$('#archiveResults').scrollIntoView({block:'start'})});$('#nextPage').addEventListener('click',()=>{archivePage++;renderArchive();$('#archiveResults').scrollIntoView({block:'start'})});
/* Statewide NFA community evidence is not the Extension participation layer. */
const expansionRows=(D.expansion||[]).map(r=>({...r,county:countySet.has(r.county)?r.county:''}));
const expansionLabels={fundraising:'NFA donor-ledger heading',school_gift:'Other school donor heading',yearbook:'Yearbook search hit',newspaper:'Newspaper page search hit',orphan_report:'Orphanage source',convention:'State / national convention & organization archive',history:'State history / officers'};
let communityPageIndex=0;
function expansionCard(r){return '<article class="evidence-card"><div class="evidence-type">'+esc(r.year||'Undated')+' · '+esc(expansionLabels[r.kind])+'</div><h4>'+esc(r.title)+'</h4><span class="evidence-flag">'+esc(r.status)+'</span><p>'+esc(r.detail)+'</p><p class="minor">'+esc(r.source)+' · '+esc(r.locator)+'</p>'+link(r.url,'Source ↗')+'</article>'}
function renderCommunityDossier(){
 if(!isNetworkPage||!$('#countyCommunity'))return;
 let c=state.selected,arr=expansionRows.filter(r=>r.county===c&&c),gifts=arr.filter(r=>r.kind==='fundraising'),yb=arr.filter(r=>r.kind==='yearbook');
 let msg=c?(arr.length?'The wider register contains '+gifts.length+' NFA fundraising heading'+(gifts.length===1?'':'s')+' and '+yb.length+' yearbook lead'+(yb.length===1?'':'s')+' associated with '+c+' County. These records are independent of the Extension participation standard above.':'No wider-network source is assigned to this county yet. Unresolved locations remain in the statewide register.'): 'Select a county for its local donor-ledger and yearbook evidence.';
 $('#countyCommunity').innerHTML='<div class="profile-evidence-header"><div><p class="eyebrow">WIDER NFA NETWORK · ALL KNOWN YEARS</p><h3>Community and school connections</h3></div><p>'+esc(msg)+'</p></div>'+(arr.length?'<div class="evidence-grid">'+arr.map(expansionCard).join('')+'</div>':'')+'<p class="small-note"><a href="#community">Explore the statewide community network and source register ↓</a></p>';
}
function communityBase(){
 let k=$('#communityKind').value,y=$('#communityYear').value,q=$('#communityQuery').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return expansionRows.filter(r=>(!k||r.kind===k)&&(!y||(y==='undated'?!r.year:r.year===+y))&&q.every(t=>Object.values(r).join(' ').toLowerCase().includes(t)));
}
function renderCommunity(){
 const base=communityBase(),c=$('#communityCounty').value,rows=base.filter(r=>!c||(c==='unlocated'?!r.county:r.county===c));
 const map=$('#communityMap'),group=new Map;
 for(const r of base)if(r.county){if(!group.has(r.county))group.set(r.county,[]);group.get(r.county).push(r)}
 for(const p of map.querySelectorAll('path')){
  let name=p.dataset.county,a=group.get(name)||[],g=a.filter(r=>r.kind==='fundraising').length,y=a.filter(r=>r.kind==='yearbook').length;
  let desc=name+' County · '+g+' NFA donor headings · '+y+' yearbook leads · '+a.length+' total mapped entries';
  p.setAttribute('fill',g&&y?'#674d79':g?'#d2a125':y?'#789bae':a.length?'#f2df9b':'#e2ded3');
  p.setAttribute('aria-label',desc);p.querySelector('title').textContent=desc;p.classList.toggle('chosen',c===name);
 }
 let f=features.find(f=>f.name===c),label=map.querySelector('[data-selection-label]');if(f){label.textContent=f.name;label.setAttribute('x',Math.max(50,Math.min(950,f.cx)));label.setAttribute('y',Math.max(34,f.cy-10));label.setAttribute('visibility','visible')}else label.setAttribute('visibility','hidden');
 $('#communityTitle').textContent=c==='unlocated'?'Unmapped & statewide':c?c+' County':'North Carolina';
 let g=rows.filter(r=>r.kind==='fundraising').length,y=rows.filter(r=>r.kind==='yearbook').length;
 $('#communitySummary').innerHTML=metrics([['NFA donor headings',g],['Yearbook search leads',y],['Other source entries',rows.length-g-y],['Mapped counties',new Set(rows.filter(r=>r.county).map(r=>r.county)).size]])+'<p><strong>'+rows.filter(r=>!r.county).length+' unmapped entries.</strong> These include statewide records, unresolved school locations, and newspaper leads.</p><p>Donor headings are evidence of charitable involvement; the links above do not prove Extension participation.</p>';
 $('#communityDossier').disabled=!countySet.has(c);const pageSize=12,totalPages=Math.max(1,Math.ceil(rows.length/pageSize));communityPageIndex=Math.min(communityPageIndex,totalPages-1);
 let selected=rows.slice(communityPageIndex*pageSize,(communityPageIndex+1)*pageSize);
 $('#communityCount').textContent=fmt(rows.length)+' matching entries · '+fmt(new Set(rows.map(r=>r.url)).size)+' distinct linked sources';
 $('#communityRecords').innerHTML=selected.length?selected.map(r=>'<article class="register-row"><div class="row-meta"><strong>'+esc(r.year||'Undated')+'</strong>'+esc(r.county?r.county+' County':'Statewide / unmapped')+'</div><div><span class="eyebrow">'+esc(expansionLabels[r.kind])+'</span><h4>'+esc(r.title)+'</h4><span class="evidence-flag">'+esc(r.status)+'</span></div><div><p>'+esc(r.detail)+'</p><p class="minor"><strong>Source:</strong> '+esc(r.source)+' · '+esc(r.locator)+'</p>'+(r.county_basis?'<p class="minor"><strong>Location:</strong> '+esc(r.county_basis)+'</p>':'')+'</div>'+link(r.url,'Open source ↗')+'</article>').join(''):'<div class="register-empty">No matching entries. Try another year or category.</div>';
 $('#communityPage').textContent='Page '+(communityPageIndex+1)+' of '+totalPages;$('#communityPrev').disabled=communityPageIndex===0;$('#communityNext').disabled=communityPageIndex>=totalPages-1;
}
function initCommunity(){
 let county=$('#communityCounty'),year=$('#communityYear');
 for(const c of countyNames){let o=E('option','',c+' County');o.value=c;county.append(o)}
 for(const y of dates(expansionRows)){let o=E('option','',String(y));o.value=y;year.append(o)}
 const map=$('#communityMap');
 for(const f of features){let path=S('path',{d:f.path,fill:'#e2ded3','fill-rule':'evenodd','data-county':f.name,role:'button',tabindex:'0'});path.classList.add('county-path');
 let click=()=>{county.value=f.name;communityPageIndex=0;renderCommunity()};path.addEventListener('click',click);path.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();click()}});
 let title=S('title');title.textContent=f.name+' County';path.append(title);map.append(path)}
 map.append(S('text',{class:'map-label-svg','data-selection-label':'true','text-anchor':'middle',visibility:'hidden'}));
 let reset=()=>{communityPageIndex=0;renderCommunity()};for(const id of ['communityKind','communityYear','communityCounty'])$('#'+id).addEventListener('change',reset);$('#communityQuery').addEventListener('input',reset);
 $('#communityReset').addEventListener('click',()=>{county.value='';reset()});
 $('#communityDossier').addEventListener('click',()=>{if(countySet.has(county.value)){selectCounty(county.value);$('#county-profile').scrollIntoView()}});
 $('#communityPrev').addEventListener('click',()=>{communityPageIndex--;renderCommunity();$('#communityCount').scrollIntoView()});$('#communityNext').addEventListener('click',()=>{communityPageIndex++;renderCommunity();$('#communityCount').scrollIntoView()});
 const groups=expansionRows.filter(r=>r.kind==='fundraising');
 $('#expansionStats').innerHTML=[[groups.length,'NFA-labeled headings in 1944–45 ledger'],[new Set(groups.filter(r=>r.county).map(r=>r.county)).size,'County associations from donor headings'],[expansionRows.filter(r=>r.kind==='yearbook').length,'Yearbook search leads'],[expansionRows.length,'Wider evidence / discovery entries']].map(([n,t])=>'<div><strong>'+fmt(n)+'</strong><span>'+esc(t)+'</span></div>').join('');
 renderCommunity();
}

/* Chapter-source atlas: observations, not a count of chartered chapters. */
const chapterSourceRows=(D.chapterIndex||[]).map(r=>({...r,county:countySet.has(r.county)?r.county:''}));
const chapterKinds={chapter_record:'Chapter record',fundraising:'NFA donor-ledger heading',convention:'State convention program',extension:'Verified Extension-linked NFA group'};
const chapterPalette=['#e2ded3','#f9e9b1','#f1d170','#d7a52e','#65460f'];
let chapterPageIndex=0;
function chapterColor(n){return chapterPalette[n===0?0:n===1?1:n===2?2:n<=4?3:4]}
function chapterBaseRows(){
 const y=$('#chapterYear').value,k=$('#chapterKind').value,terms=$('#chapterQuery').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return chapterSourceRows.filter(r=>(!y||r.year===+y)&&(!k||r.kind===k)&&terms.every(t=>Object.values(r).join(' ').toLowerCase().includes(t)));
}
function showChapterMap(){
 const base=chapterBaseRows(),c=$('#chapterCounty').value,y=$('#chapterYear').value,selected=base.filter(r=>!c||(c==='unlocated'?!r.county:r.county===c));
 const mapped=base.filter(r=>r.county),group=new Map;
 for(const r of mapped){if(!group.has(r.county))group.set(r.county,[]);group.get(r.county).push(r)}
 const geo=$('#chapterGeoMap');
 for(const p of geo.querySelectorAll('path')){
  const name=p.dataset.county,n=(group.get(name)||[]).length,desc=name+' County · '+n+' chapter-source observation'+(n===1?'':'s');
  p.setAttribute('fill',chapterColor(n));p.classList.toggle('chosen',name===c);p.setAttribute('aria-label',desc);p.querySelector('title').textContent=desc;
 }
 for(const t of geo.querySelectorAll('text')){
  if(!t.dataset.county)continue;
  const n=(group.get(t.dataset.county)||[]).length;t.textContent=n?String(n):'';t.setAttribute('visibility',n?'visible':'hidden');
 }
 const f=features.find(f=>f.name===c),label=geo.querySelector('[data-selection-label]');
 if(f){label.textContent=f.name;label.setAttribute('x',Math.max(50,Math.min(950,f.cx)));label.setAttribute('y',Math.max(23,f.cy-14));label.setAttribute('visibility','visible')}else label.setAttribute('visibility','hidden');
 $('#chapterMapTitle').textContent=y?'Chapter evidence · '+y:'All known chapter dates';
 $('#chapterCountyTitle').textContent=c==='unlocated'?'Unresolved locations':c?c+' County':'North Carolina';
 $('#chapterStats').innerHTML=[[fmt(base.length),'Named chapter-source observations'],[fmt(mapped.length),'Observations with county associations'],[fmt(group.size),'Counties with matching evidence'],[fmt(base.length-mapped.length),'Unresolved locations']].map(([n,l])=>'<div><strong>'+n+'</strong><span>'+esc(l)+'</span></div>').join('');
 const uniqueLinks=new Set(selected.map(r=>r.url)).size;
 $('#chapterCountySummary').innerHTML='<p><strong>'+fmt(selected.length)+' matching observation'+(selected.length===1?'':'s')+'</strong> from '+fmt(uniqueLinks)+' distinct linked source'+(uniqueLinks===1?'':'s')+'.</p>'+(selected.length?'<p>Dates recorded: '+dates(selected).join(', ')+'.</p>':'<p>No matching source in this selection. Missing evidence does not establish that no chapter existed.</p>');
 $('#chapterCountyPreview').innerHTML=(c?selected.slice(0,5):[]).map(r=>'<div class="chapter-side-item"><strong>'+esc(r.chapter)+'</strong><small>'+esc(r.year)+' · '+esc(chapterKinds[r.kind])+'</small>'+link(r.url,'Source ↗')+'</div>').join('')+(!c?'<p class="small-note">Click a highlighted county to see its named groups and archival links here. The full list is below.</p>':selected.length>5?'<p class="small-note">'+(selected.length-5)+' more in the register below.</p>':'');
 $('#chapterOpenDossier').disabled=!countySet.has(c);
 const perPage=12,pages=Math.max(1,Math.ceil(selected.length/perPage));chapterPageIndex=Math.min(chapterPageIndex,pages-1);
 $('#chapterMatch').textContent=fmt(selected.length)+' observations · '+fmt(uniqueLinks)+' distinct linked sources'+(selected.length?' · showing '+(chapterPageIndex*perPage+1)+'–'+Math.min(selected.length,(chapterPageIndex+1)*perPage):'');
 $('#chapterRows').innerHTML=selected.length?selected.slice(chapterPageIndex*perPage,(chapterPageIndex+1)*perPage).map(r=>'<article class="chapter-row"><div><span class="year">'+r.year+'</span><p>'+esc(r.date_basis)+'</p></div><div><h4>'+esc(r.chapter)+'</h4><p>'+esc(r.county?r.county+' County':'County unresolved')+(r.place?' · '+esc(r.place):'')+'</p><span class="record-status '+(r.status.startsWith('Original')?'original':'')+'">'+esc(r.status)+'</span><p>'+esc(chapterKinds[r.kind])+'</p>'+(r.person?'<p><strong>Named person:</strong> '+esc(r.person)+'</p>':'')+'</div><div><h4>'+esc(r.title)+'</h4><p>'+esc(r.detail)+'</p>'+(r.county_basis?'<p><strong>Location basis:</strong> '+esc(r.county_basis)+'</p>':'')+'<p><strong>Citation:</strong> '+esc(r.source)+' · '+esc(r.locator)+'</p></div><div class="chapter-cite">'+link(r.url,'Open archival source ↗')+'</div></article>').join(''):'<div class="register-empty">No matching chapter name, year and source. Try all years or broaden the search.</div>';
 $('#chapterPage').textContent='Page '+(chapterPageIndex+1)+' of '+pages;$('#chapterPrevious').disabled=chapterPageIndex===0;$('#chapterNext').disabled=chapterPageIndex>=pages-1;
 for(const b of $('#chapterYears').querySelectorAll('button')){const active=String(b.dataset.year)===String(y);b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)}
}
function initChapterMap(){
 if(!$('#chapterGeoMap'))return;
 const year=$('#chapterYear'),county=$('#chapterCounty'),geo=$('#chapterGeoMap');
 let yearList=dates(chapterSourceRows),counts=yearList.map(y=>chapterSourceRows.filter(r=>r.year===y).length),max=Math.max(1,...counts);
 for(let y=1926;y<=1965;y++){let o=E('option','',String(y)+(yearList.includes(y)?'':' · no indexed names'));o.value=String(y);year.append(o)}
 for(const c of countyNames){let o=E('option','',c+' County');o.value=c;county.append(o)}
 const reset=()=>{chapterPageIndex=0;showChapterMap()};
 for(const y of yearList){
  let n=chapterSourceRows.filter(r=>r.year===y).length,b=E('button','chapter-year-button');b.dataset.year=String(y);
  b.setAttribute('title',y+' · '+n+' chapter-source observations');b.setAttribute('aria-label',y+' · '+n+' chapter-source observations');
  b.innerHTML='<span class="chapter-year-count">'+n+'</span><i style="--bar-height:'+Math.max(4,Math.round(n/max*38))+'px"></i><span>'+y+'</span>';
  b.addEventListener('click',()=>{year.value=String(y);reset()});$('#chapterYears').append(b)
 }
 for(const f of features){
  let p=S('path',{d:f.path,fill:chapterPalette[0],'fill-rule':'evenodd','data-county':f.name,role:'button',tabindex:'0'});
  p.classList.add('county-path');let title=S('title');title.textContent=f.name+' County';p.append(title);geo.append(p);
  let choose=()=>{county.value=f.name;reset()};p.addEventListener('click',choose);p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}})
 }
 for(const f of features){
  let label=S('text',{class:'chapter-count-svg','data-county':f.name,x:f.cx,y:f.cy+3,visibility:'hidden','text-anchor':'middle','aria-hidden':'true'});geo.append(label)
 }
 geo.append(S('text',{class:'chapter-map-selected','data-selection-label':'true','text-anchor':'middle',visibility:'hidden'}));
 for(const id of ['chapterYear','chapterKind','chapterCounty'])$('#'+id).addEventListener('change',reset);
 $('#chapterQuery').addEventListener('input',reset);
 $('#chapterAll').addEventListener('click',()=>{year.value='';county.value='';$('#chapterKind').value='';$('#chapterQuery').value='';reset()});
 $('#chapterOpenDossier').addEventListener('click',()=>{if(countySet.has(county.value)){selectCounty(county.value);if(year.value)jump(+year.value,'network',false);$('#county-profile').scrollIntoView()}});
 $('#chapterPrevious').addEventListener('click',()=>{chapterPageIndex--;showChapterMap();$('#chapterMatch').scrollIntoView()});
 $('#chapterNext').addEventListener('click',()=>{chapterPageIndex++;showChapterMap();$('#chapterMatch').scrollIntoView()});
 // Optional direct links to a particular county/year for sharing and navigation.
 const yearParam=params.get('chapterYear'),countyParam=params.get('chapterCounty');if(yearParam&&+yearParam>=1926&&+yearParam<=1965)year.value=yearParam;if(countyParam==='unlocated'||countySet.has(countyParam))county.value=countyParam;
 showChapterMap();
}


/* County intersection: chapter-source geography is compared to Extension
   catalog facets, not a historical census. Dated records use report periods.
   Original event reports are attributed to their report county; regional
   participant counties are depicted separately, never inferred as offices. */
const overlapColors={both:'#d5a527',chapter:'#272722',extension:'#7897a7',none:'#e2ded3',direct:'#185742',joint:'#7caa87'};
const overlapLabels={both:'Both NFA & Extension records',chapter:'NFA chapter records only',extension:'Extension records only',none:'No matching records',direct:'Explicit NFA participation',joint:'Joint NFA / 4-H record'};
const overlapModeTitles={geography:'Geographic overlap',dated:'Same-year evidence',program:'Documented cooperation',named:'Named NFA participants'};
const overlapYearBounds=record=>{
 const yy=String(record.period||'').match(/\b(?:19|20)\d{2}\b/g)?.map(Number)||[record.year];
 return [Math.min(...yy),Math.max(...yy)];
};
const overlapEventRows=networkRows.filter(r=>r.kind==='participation'&&r.level.startsWith('Original'));
const overlapOriginalReports=[...new Map(overlapEventRows.map(r=>[r.url,r])).values()].map(r=>({
 ...r,county:r.title.split(' County')[0],period:String(r.year),reviewed:true
})).filter(r=>countySet.has(r.county));
const overlapReports=(county,year=null)=>[
 ...D.reports.filter(r=>countiesFor(r).includes(county)&&(year===null||(()=>{const [a,b]=overlapYearBounds(r);return a<=year&&year<=b})())),
 ...overlapOriginalReports.filter(r=>r.county===county&&(year===null||r.year===year))
].filter((r,i,rows)=>rows.findIndex(q=>q.url===r.url)===i);
let overlapMode='geography';
function overlapRecords(){
 const y=overlapMode==='geography'?null:($('#overlapYear').value?+$('#overlapYear').value:null);
 const includeOCR=$('#overlapOCR').checked;
 const chapters=chapterSourceRows.filter(r=>r.county&&(includeOCR||!r.status.includes('OCR'))&&(!y||r.year===y));
 const events=overlapEventRows.filter(r=>!y||r.year===y);
 return countyNames.map(county=>{
  const ch=chapters.filter(r=>r.county===county), reports=overlapReports(county,y), event=events.filter(r=>r.county===county);
  const direct=event.some(r=>r.chapter||r.url.endsWith('cn0057-151-064'));
  const named=event.filter(r=>r.chapter), coverage=D.coverage[county]||0;
  const ext=overlapMode==='geography'?coverage:reports.length;
  const category=ch.length&&ext?'both':ch.length?'chapter':ext?'extension':'none';
  const mark=overlapMode==='program'?(direct?'direct':event.length?'joint':'none'):overlapMode==='named'?(named.length?'direct':'none'):category;
  return {county,ch,reports,event,direct,named,coverage,ext,category,mark};
 });
}
function overlapLegendItem(color,label,count){return '<span><i style="background:'+color+'"></i>'+esc(label)+(count===undefined?'':' <b>'+fmt(count)+'</b>')+'</span>'}
function overlapSource(url,title,meta,detail){return '<div class="overlap-source"><a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(title)+' ↗</a><small>'+esc(meta)+'</small>'+(detail?'<p>'+esc(detail)+'</p>':'')+'</div>'}
function overlapCountyPanel(row,counts,y){
 const panel=$('#overlapCountyDetail'),isGeo=overlapMode==='geography',isCompare=isGeo||overlapMode==='dated';
 $('#overlapCountyTitle').textContent=row?row.county+' County':'North Carolina';
 $('#overlapOpenDossier').disabled=!row;
 if(!row){
  panel.innerHTML=isCompare?'<p><strong>'+fmt(counts.both)+' counties</strong> have records from both networks in this selection.</p><p>Click a county to read its chapter names, years, Extension records and any inspected participation evidence.</p><p class="overlap-caution">'+(isGeo?'Overlap measures the presence of records across indexed years, not participation.':'A same-year match is not proof of collaboration. The report may itself be the source of an NFA observation.')+'</p>':
  '<p><strong>'+fmt(counts.direct+counts.joint)+' counties</strong> are highlighted in the inspected records for this selection.</p><p>Click a highlighted county to see the named groups, event details and original report links.</p><p class="overlap-caution">'+(overlapMode==='named'?'Only school-linked NFA groups actually named in inspected Extension reports are mapped.':'Dark green marks explicit NFA participation; light green marks counties in the combined 1952 NFA / 4-H report, without a county-specific chapter identification.')+'</p>';
  return;
 }
 const {county,ch,reports,event,coverage,mark,ext}=row;
 let html='<div class="overlap-status" style="--status-color:'+overlapColors[mark]+'">'+esc(isCompare?overlapLabels[mark]:mark==='direct'&&overlapMode==='named'?'Named NFA groups documented':overlapLabels[mark])+'</div>';
 html+='<dl class="overlap-detail-counts"><div><dt>Named chapter-source observations</dt><dd>'+ch.length+'</dd></div><div><dt>'+(isGeo?'Extension location-facet records':'Dated Extension reports')+'</dt><dd>'+fmt(isGeo?coverage:reports.length)+'</dd></div><div><dt>Inspected participation event records</dt><dd>'+new Set(event.map(r=>r.url)).size+'</dd></div></dl>';
 if(event.length){
  html+='<h4>Documented program evidence</h4>';
  for(const r of [...new Map(event.map(r=>[r.url,r])).values()]){
   const same=event.filter(q=>q.url===r.url),names=same.map(q=>q.chapter).filter(Boolean);
   html+=overlapSource(r.url,r.title,r.year+' · '+r.level,r.evidence+(names.length?' Named groups: '+names.join('; ')+'.':'')+' '+r.relationship);
  }
 }
 if(ch.length){
  html+='<h4>NFA chapter and school-group records</h4>';
  for(const r of ch)html+=overlapSource(r.url,r.chapter,r.year+' · '+r.status+' · '+r.locator,r.source+' — '+r.detail);
 }else html+='<p class="small-note">No named chapter observation matches this selection.</p>';
 if(isGeo&&coverage)html+='<h4>Extension catalog coverage</h4>'+overlapSource(sourceIndex,'NC State African American agricultural extension workers index',fmt(coverage)+' location-facet records for '+county+' County','The county facet counts records, not people or offices.');
 if(reports.length){
  html+='<h4>'+ (isGeo?'Dated Extension sources':'Extension report sources')+'</h4>';
  for(const r of reports)html+=overlapSource(r.url,r.title,r.period+' · '+(r.reviewed?r.level:r.evidence||'Indexed catalog report'),r.reviewed?'Inspected original report; county attributed to the report title.':'Catalog metadata, original report not necessarily reviewed.');
 }else if(!isGeo)html+='<p class="small-note">No matching dated county report is in this sample.</p>';
 const local=regionRows(county,y).filter(r=>r.kind==='local_contact');
 if(local.length){html+='<h4>Related contact leads (not counted as reports)</h4>';for(const r of local)html+=overlapSource(r.url,r.title,r.year+' · '+r.level,r.evidence);}
 html+='<p class="overlap-caution">'+(row.category==='both'?'Both kinds of records exist, but co-location alone does not establish cooperation. ':'')+'Unmapped or missing evidence is not historical absence.</p>';
 panel.innerHTML=html;
}
function renderOverlap(){
 const geo=$('#overlapGeoMap'),isGeo=overlapMode==='geography',isCompare=isGeo||overlapMode==='dated',y=isGeo?null:($('#overlapYear').value?+$('#overlapYear').value:null);
 const rows=overlapRecords(),county=$('#overlapCounty').value,byCounty=new Map(rows.map(r=>[r.county,r]));
 const counts={both:0,chapter:0,extension:0,none:0,direct:0,joint:0};
 for(const r of rows)counts[r.mark]++;
 const nc=counts.both+counts.chapter,ne=counts.both+counts.extension,shared=counts.both;
 const eventRows=rows.flatMap(r=>overlapMode==='named'?r.named:r.event),events=new Set(eventRows.map(r=>r.url)),names=new Set(eventRows.map(r=>r.chapter).filter(Boolean));
 const data=isCompare?[[nc,'Counties with named chapter evidence'],[ne,isGeo?'Counties in Extension location index':'Counties with dated Extension reports'],[shared,'Counties with both'],[nc?Math.round(shared/nc*100)+'%':'—','Share of NFA counties with Extension records']]:[[counts.direct+counts.joint,'Counties highlighted'],[events.size,'Distinct inspected event records'],[names.size,'Named NFA school groups'],[counts.joint,'Joint NFA / 4-H-only county associations']];
 $('#overlapStats').innerHTML=data.map(([num,label])=>'<div><strong>'+esc(num)+'</strong><span>'+esc(label)+'</span></div>').join('');
 $('#overlapMapTitle').textContent=overlapModeTitles[overlapMode]+' · '+(y||'all indexed dates');
 $('#overlapMapSubtitle').textContent=isGeo?'Shared records across all dates; independently compare chapter geography with the county location facets.':overlapMode==='dated'?'Chapter observations dated '+y+' compared with report periods that include '+y+'.':overlapMode==='program'?'Inspected Extension reports that document NFA or combined NFA and 4-H activity.':'Only NFA school groups identified by name in inspected Extension reports.';
 for(const p of geo.querySelectorAll('path')){
  const r=byCounty.get(p.dataset.county),desc=r.county+' County · '+overlapLabels[r.mark]+(isCompare?' · '+r.ch.length+' chapter observation(s) · '+fmt(r.ext)+(isGeo?' Extension facet record(s)':' dated report(s)'):'')+(r.event.length?' · Inspected program evidence':'');
  p.setAttribute('fill',overlapColors[r.mark]);p.classList.toggle('chosen',r.county===county);p.setAttribute('aria-label',desc);p.querySelector('title').textContent=desc;
 }
 for(const circle of geo.querySelectorAll('circle')){
  const r=byCounty.get(circle.dataset.county);
  circle.setAttribute('visibility',isCompare&&r.event.length?'visible':'hidden');
  circle.setAttribute('fill',r.direct?overlapColors.direct:overlapColors.joint);
 }
 const feature=features.find(f=>f.name===county),label=geo.querySelector('[data-selection-label]');
 if(feature){label.textContent=feature.name;label.setAttribute('x',Math.max(50,Math.min(950,feature.cx)));label.setAttribute('y',Math.max(23,feature.cy-12));label.setAttribute('visibility','visible')}else label.setAttribute('visibility','hidden');
 const categories=isCompare?['both','chapter','extension','none']:overlapMode==='program'?['direct','joint','none']:['direct','none'];
 $('#overlapLegend').innerHTML=categories.map(k=>overlapLegendItem(overlapColors[k],overlapMode==='named'&&k==='direct'?'Named NFA school groups':overlapMode==='program'&&k==='joint'?'Joint NFA / 4-H county associations':overlapLabels[k],counts[k])).join('')+(isCompare?'<span class="overlap-marker-key"><i></i> Explicit NFA participation</span><span class="overlap-marker-key joint"><i></i> Combined NFA / 4-H report</span>':'');
 $('#overlapDistribution').innerHTML=categories.filter(k=>counts[k]).map(k=>'<div style="width:'+counts[k]+'%;background:'+overlapColors[k]+'" title="'+esc(overlapLabels[k]+': '+counts[k]+' counties')+'">'+(counts[k]>=6?'<b style="color:'+(k==='none'||k==='both'||k==='joint'?'#24221b':'#fff')+'">'+counts[k]+'</b>':'')+'</div>').join('');
 $('#overlapMapNote').textContent=isGeo?'Gold counties have both record types, not necessarily in the same year. Dark green dots indicate explicit NFA participation; light green dots indicate the combined 1952 NFA / 4-H record.':overlapMode==='dated'?'Undated Extension facets are excluded. Reviewed event reports are counted in their report county only, and may themselves name NFA groups. Dots show original participation evidence, including regional participant counties.':overlapMode==='program'?'The 1952 dairy show names four participant counties collectively. Bertie and Nash also have explicit NFA participation documented in 1955 and 1953. Light green is not confirmation of a named NFA chapter.':'The two named 1953 school quartets are observations of NFA groups, not separately verified chapter charters. Other inspected events do not identify individual chapter names.';
 overlapCountyPanel(byCounty.get(county),counts,y);
 const listFilter=$('#overlapListFilter');
 for(const o of listFilter.querySelectorAll('option'))o.disabled=!isCompare&&['chapter','extension'].includes(o.value);
 if(!isCompare&&['chapter','extension'].includes(listFilter.value))listFilter.value='featured';
 const filter=listFilter.value;
 $('#overlapListTitle').textContent=filter==='all'?'All 100 counties':filter==='featured'?(isCompare?'Counties in both networks':'Counties with highlighted evidence'):overlapLabels[filter];
 $('#overlapCountyList').innerHTML='';
 const listed=rows.filter(r=>filter==='all'||(filter==='featured'?(isCompare?r.mark==='both':r.mark!=='none'):r.mark===filter));
 if(!listed.length)$('#overlapCountyList').append(E('p','small-note','No counties meet the selected criteria. Try a different year or view.'));
 for(const r of listed){
  const b=E('button','overlap-county-button',r.county);
  b.setAttribute('aria-pressed',String(r.county===county));b.setAttribute('title',overlapLabels[r.mark]);b.style.setProperty('--status-color',overlapColors[r.mark]);
  b.addEventListener('click',()=>{$('#overlapCounty').value=r.county;renderOverlap();$('#overlapGeoMap').scrollIntoView({block:'center',behavior:'auto'})});$('#overlapCountyList').append(b);
 }
 for(const b of $('#overlapModes')?.querySelectorAll('button')||[])b.setAttribute('aria-pressed',String(b.dataset.overlapMode===overlapMode));
 $('#overlapYear').disabled=isGeo;
 for(const o of $('#overlapYear').querySelectorAll('option'))if(!o.value)o.disabled=overlapMode==='dated';
 $('#overlapOCR').disabled=!isCompare;
}
function initOverlap(){
 const geo=$('#overlapGeoMap');if(!geo)return;
 const y=$('#overlapYear'),county=$('#overlapCounty');
 for(const v of years){const o=E('option','',String(v));o.value=String(v);y.append(o)}
 for(const c of countyNames){const o=E('option','',c+' County');o.value=c;county.append(o)}
 for(const f of features){
  const p=S('path',{d:f.path,fill:overlapColors.none,'fill-rule':'evenodd','data-county':f.name,role:'button',tabindex:'0'});
  p.classList.add('county-path');const title=S('title');title.textContent=f.name+' County';p.append(title);geo.append(p);
  const choose=()=>{county.value=f.name;renderOverlap()};
  p.addEventListener('click',choose);p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose()}});
 }
 for(const f of features)geo.append(S('circle',{'data-county':f.name,cx:f.cx,cy:f.cy,r:5.5,class:'overlap-event-marker',visibility:'hidden','aria-hidden':'true'}));
 geo.append(S('text',{class:'chapter-map-selected','data-selection-label':'true','text-anchor':'middle',visibility:'hidden'}));
 for(const b of $('#overlapModes').querySelectorAll('button'))b.addEventListener('click',()=>{
  overlapMode=b.dataset.overlapMode;
  if(overlapMode==='geography')y.value='';
  if(overlapMode==='dated'&&!y.value)y.value='1953';
  renderOverlap();
 });
 for(const id of ['overlapYear','overlapCounty','overlapOCR','overlapListFilter'])$('#'+id).addEventListener('change',()=>{if(overlapMode==='dated'&&!y.value)y.value='1953';renderOverlap()});
 $('#overlapReset').addEventListener('click',()=>{overlapMode='geography';y.value='';county.value='';$('#overlapOCR').checked=true;$('#overlapListFilter').value='featured';renderOverlap()});
 $('#overlapOpenDossier').addEventListener('click',()=>{if(countySet.has(county.value)){selectCounty(county.value);if(y.value)jump(+y.value,'network',false);else{state.networkAll=true;render()}$('#county-profile').scrollIntoView()}});
 const m=params.get('overlapMode'),yp=params.get('overlapYear'),cp=params.get('overlapCounty');
 if(Object.hasOwn(overlapModeTitles,m))overlapMode=m;
 if(overlapMode!=='geography'&&years.includes(+yp))y.value=yp;
 if(overlapMode==='dated'&&!y.value)y.value='1953';
 if(countySet.has(cp))county.value=cp;
 renderOverlap();
}

function initDairy(){
 const data=window.DAIRY_DATA;if(!data||!$('#dairyGeoMap'))return;
 const events=data.events,year=$('#dairyYear'),status=$('#dairyStatus'),town=$('#dairyTown'),nfa=$('#dairyNFA'),svg=$('#dairyGeoMap');
 const towns=[...new Set(events.map(e=>e.town))].sort();
 for(const y of [...new Set(events.map(e=>e.year))].sort((a,b)=>a-b)){const o=E('option','',String(y));o.value=String(y);year.append(o)}
 for(const t of towns){const o=E('option','',t);o.value=t;town.append(o)}
 const isOriginal=e=>e.status==='Original inspected',hasNFA=e=>e.nfa!==null||!e.nfaEvidence.startsWith('No separate');
 const base=()=>events.filter(e=>(!year.value||+year.value===e.year)&&(!status.value||(status.value==='catalog'?!isOriginal(e):isOriginal(e)))&&(!nfa.checked||hasNFA(e)));
 const fmtCount=v=>v===null?'—':fmt(v);
 const displayDate=e=>/^\d{4}-\d\d-\d\d$/.test(e.date)?new Date(e.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):e.date;
 const card=e=>'<article class="dairy-event-card"><small>'+esc(displayDate(e))+' · '+esc(e.status)+'</small><h4>'+esc(e.show)+'</h4><p><b>'+esc(e.venue)+'</b> · '+esc(e.county)+'</p><div class="dairy-counts"><div><b>'+fmtCount(e.animals)+'</b><span>Animals</span></div><div><b>'+fmtCount(e.nfa)+'</b><span>NFA entries</span></div><div><b>'+fmtCount(e.fourh)+'</b><span>4-H entries</span></div></div><p>'+esc(e.summary)+'</p><p><b>NFA:</b> '+esc(e.nfaEvidence)+'</p><p><b>Participant origins:</b> '+esc(e.participants.length?e.participants.join(', '):'Not named by this source')+'</p>'+link(e.source,e.locator+' ↗')+e.extra.map(x=>link(x.url,x.label+' ↗')).join('')+'</article>';
 const choose=t=>{town.value=t;renderDairy()};
 function renderDairy(){
  const all=base(),filtered=all.filter(e=>!town.value||e.town===town.value),byTown=new Map();
  for(const e of all){if(!byTown.has(e.town))byTown.set(e.town,[]);byTown.get(e.town).push(e)}
  const participant=new Set(filtered.flatMap(e=>e.participants));
  const sums=filtered.filter(e=>e.nfa!==null).reduce((sum,e)=>sum+e.nfa,0);
  const nfaKnown=filtered.filter(e=>e.nfa!==null).length;
  const stats=[[filtered.length,'Mapped event records'],[new Set(filtered.map(e=>e.town)).size,'Host towns'],[filtered.filter(hasNFA).length,'NFA-linked records'],[nfaKnown?fmt(sums):'—','Recorded NFA animal entries'+(nfaKnown?' · '+nfaKnown+' reports':'')]];
  $('#dairyStats').innerHTML=stats.map(([v,l])=>'<div><strong>'+esc(v)+'</strong><span>'+esc(l)+'</span></div>').join('');
  $('#dairyMapTitle').textContent='Show locations · '+(year.value||'all dates');
  svg.replaceChildren();
  for(const f of features){let path=S('path',{d:f.path,fill:participant.has(f.name)?'#b7c9ae':'#e4dccc',stroke:'#fff9e8','stroke-width':1,'vector-effect':'non-scaling-stroke'});let title=S('title');title.textContent=f.name+' County'+(participant.has(f.name)?' · participant origin named':'');path.append(title);svg.append(path)}
  for(const [t,list] of byTown){
   const e=list[0],p=project([e.lon,e.lat]),original=list.some(isOriginal),selected=town.value===t;
   const g=S('g',{class:'dairy-pin'+(!original?' catalog':''),tabindex:0,role:'button','aria-label':t+', '+list.length+' show record'+(list.length===1?'':'s'),'aria-pressed':String(selected),transform:'translate('+p[0]+' '+p[1]+')'});
   const circle=S('circle',{r:selected?13:11,fill:original?'#95691b':'#fff8de',opacity:!town.value||selected?1:.6});
   if(!original)circle.setAttribute('stroke','#8a661c');
   const count=S('text',{'text-anchor':'middle',dy:'.35em'});count.textContent=list.length;
   const tip=S('title');tip.textContent=t+' · '+list.map(v=>v.year).join(', ');g.append(circle,count,tip);
   g.addEventListener('click',()=>choose(selected?'':t));g.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();choose(selected?'':t)}});svg.append(g)
  }
  const b=$('#dairyTownButtons');b.replaceChildren();
  for(const [t,list] of [...byTown].sort((a,b)=>a[0].localeCompare(b[0]))){const btn=E('button','',t+' · '+list.length);btn.setAttribute('aria-pressed',String(town.value===t));btn.addEventListener('click',()=>choose(town.value===t?'':t));b.append(btn)}
  $('#dairyDetailTitle').textContent=town.value||'North Carolina';
  let detail=$('#dairyDetail');
  if(town.value)detail.innerHTML=filtered.length?filtered.map(card).join(''):'<p>No mapped shows match these filters. Try a different year or clear the filters.</p>';
  else detail.innerHTML='<p><b>'+fmt(filtered.length)+'</b> mapped event records in <b>'+new Set(filtered.map(e=>e.town)).size+'</b> towns. '+nfaKnown+' records provide a separate NFA cattle-entry count.</p><p>Select a town on the map or in the register to read its dated evidence, animal counts, venue information and original sources.</p><p>Participant-county shading is not the same as the host location. Select Rich Square (1952) for the four-county NFA and 4-H example.</p><p class="overlap-caution">NFA membership is documented at the organization level; named individual chapters are not assigned unless a source identifies them.</p>';
  const r=$('#dairyRows');
  r.innerHTML=filtered.length?'<table class="dairy-table"><thead><tr><th>Year / date</th><th>Host town / show</th><th>Animals</th><th>NFA</th><th>4-H</th><th>Evidence / source</th></tr></thead><tbody>'+filtered.map(e=>'<tr><td>'+esc(displayDate(e))+'</td><td><button data-dairy-town="'+esc(e.town)+'">'+esc(e.town)+'</button><small>'+esc(e.show)+'</small></td><td class="num">'+fmtCount(e.animals)+'</td><td class="num">'+fmtCount(e.nfa)+'</td><td class="num">'+fmtCount(e.fourh)+'</td><td>'+esc(e.status)+'<small>'+link(e.source,e.locator+' ↗')+'</small></td></tr>').join('')+'</tbody></table>':'<p class="small-note">No matching records.</p>';
  for(const btn of r.querySelectorAll('[data-dairy-town]'))btn.addEventListener('click',()=>{choose(btn.dataset.dairyTown);$('#dairyDetailTitle').scrollIntoView({block:'nearest'})});
 }
 for(const el of [year,status,nfa])el.addEventListener('change',()=>{town.value='';renderDairy()});
 town.addEventListener('change',renderDairy);$('#dairyReset').addEventListener('click',()=>{year.value='';status.value='';town.value='';nfa.checked=false;renderDairy()});
 $('#dairyLeads').innerHTML='<div class="dairy-lead-list">'+data.leads.map(e=>'<article><small>'+e.year+' · catalog year; venue unresolved</small><h4>'+esc(e.title)+'</h4><p>'+esc(e.summary)+'</p>'+link(e.source,'NC A&T catalog record ↗')+'</article>').join('')+'</div>';
 if(params.has('dairyYear')&&[...new Set(events.map(e=>e.year))].includes(+params.get('dairyYear')))year.value=params.get('dairyYear');
 if(towns.includes(params.get('dairyTown')))town.value=params.get('dairyTown');
 renderDairy();
}

if(isNetworkPage){initOverlap();initNetworkUI();initCommunity();initChapterMap();$('#archiveScope').value='network'}render();renderArchive();
})();
