// The university catalog, admissions rules, targets, and test information live in Supabase.
let departments={computing:[],engineering:[],management:[]};
let universityLinks={};
let formulas={};
let benchmarks={};
let programTargets={};
let programSuggestions={};
let holisticPrograms={};
let holisticTargets={};
let holisticDefaults={};
let testGuides={};
let testRouteConfig={};
const department=document.querySelector('#department'),uni=document.querySelector('#university'),program=document.querySelector('#program'),customProgram=document.querySelector('#custom-program'),school=document.querySelector('#school'),schoolTotal=document.querySelector('#school-total'),college=document.querySelector('#college'),collegeTotal=document.querySelector('#college-total'),mode=document.querySelector('#calc-mode'),testRoute=document.querySelector('#test-route'),testObtained=document.querySelector('#test-obtained'),testTotal=document.querySelector('#test-total');
const badge=(kind)=>kind==='holistic'?'<span class="badge estimate">Holistic review</span>':kind==='verified'?'<span class="badge live">Formula available</span>':'<span class="badge pending">Estimate / verify</span>';
function testRoutes(name,dept,f){if(f?.test===0)return[{id:'none',label:'No entry test in this route',max:0}];const configured=testRouteConfig[name]?.[dept]||testRouteConfig[name]?.all;if(configured)return configured;if(f?.max)return[{id:'default',label:f.unit,max:f.max}];return[{id:'percent',label:`${(f?.unit||'University entry test').replace(/%/g,'').trim()} marks`,max:100}];}
function fillTestRoutes(){const f=formulas[uni.value]?.[department.value],routes=testRoutes(uni.value,department.value,f);testRoute.replaceChildren();routes.forEach(r=>{const o=document.createElement('option');o.value=r.id;o.textContent=r.label;testRoute.append(o)});testRoute.value=routes[0]?.id||'';const selected=routes.find(r=>r.id===testRoute.value);document.querySelector('#test-score-wrap').hidden=!!selected?.special||selected?.max===0;testObtained.value='';testTotal.value='';}
function showCalcMode(){document.querySelector('#test-fields').hidden=mode.value!=='aggregate';update();}
function fillPrograms(){const dept=department.value,name=uni.value,key=`${dept}|${name}`,b=benchmarks[dept]?.[name];program.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Choose a program';program.append(placeholder);const options=programSuggestions[key]||holisticPrograms[name]||(b?[b.p.split(',')[0]]:[]);options.forEach(label=>{const o=document.createElement('option');o.value=label;o.textContent=label;program.append(o)});const other=document.createElement('option');other.value='__other__';other.textContent='Other program (type it below)';program.append(other);program.value='';customProgram.value='';customProgram.hidden=true;fillTestRoutes();update();}function renderUniversities(){const dept=department.value,names=departments[dept]||[];uni.replaceChildren();names.forEach(name=>{const o=document.createElement('option');o.value=name;o.textContent=name;uni.append(o)});document.querySelector('#universities').innerHTML=names.map(name=>{const g=testGuides[name]||["Check the university's current undergraduate admission notice for accepted tests.","Subject requirements depend on the selected program and HSSC stream.",universityLinks[name]];return `<article class="uni"><h3><a href="${universityLinks[name]||'#'}" target="_blank" rel="noopener">${name}</a></h3><details><summary>Accepted entry tests &amp; subjects</summary><p><strong>Tests accepted:</strong> ${g[0]}</p><p><strong>Subjects tested:</strong> ${g[1]}</p><p><a href="${g[2]||universityLinks[name]||'#'}" target="_blank" rel="noopener">Check official admissions details ↗</a></p></details></article>`}).join('');fillPrograms();}
function normalized(s){return String(s||'').trim().toLowerCase().replace(/\s+/g,' ')}
function applyCatalog(records){const names=['departments','universityLinks','formulas','benchmarks','programTargets','programSuggestions','holisticPrograms','holisticTargets','holisticDefaults','testGuides','testRouteConfig'];for(const name of names)if(!records[name])throw new Error(`Missing catalog record: ${name}`);departments=records.departments;universityLinks=records.universityLinks;formulas=records.formulas;benchmarks=records.benchmarks;programTargets=records.programTargets;programSuggestions=records.programSuggestions;holisticPrograms=records.holisticPrograms;holisticTargets=records.holisticTargets;holisticDefaults=records.holisticDefaults;testGuides=records.testGuides;testRouteConfig=records.testRouteConfig;}
async function loadSavedCatalog(){try{const saved=localStorage.getItem('uniquest_catalog_v1');if(saved)return JSON.parse(saved);}catch(error){}try{const response=await fetch('./catalog.json');if(response.ok)return await response.json();}catch(error){}return null;}
async function initializeCatalog(){const status=document.querySelector('#database-status'),cfg=window.UNIQUEST_SUPABASE||{},url=String(cfg.url||'').replace(/\/$/,''),key=String(cfg.publishableKey||'');if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./service-worker.js').catch(()=>{});let records=null,online=false;if(url&&key&&!key.includes('PASTE_')){try{const response=await fetch(`${url}/rest/v1/uniquest_data?select=key,value`,{headers:{apikey:key,Authorization:`Bearer ${key}`}});if(!response.ok)throw new Error(`Database request returned ${response.status}`);records=Object.fromEntries((await response.json()).map(row=>[row.key,row.value]));applyCatalog(records);online=true;try{localStorage.setItem('uniquest_catalog_v1',JSON.stringify(records));}catch(error){}}catch(error){records=null;}}if(!records){records=await loadSavedCatalog();if(records){try{applyCatalog(records);}catch(error){records=null;}}}if(!records){if(status){status.hidden=false;status.textContent='No catalog is available yet. Connect to the internet once so UniQuest can load and save its data.';status.classList.remove('database-connected');}renderUniversities();return;}if(status){status.hidden=false;status.classList.remove('database-connected');if(online){status.textContent='Connected to the UniQuest database.';status.classList.add('database-connected');}else if(url&&key&&!key.includes('PASTE_')){status.textContent='Offline mode: showing the last saved database copy. It may be out of date.';}else{status.textContent='Using the saved catalog. Connect to Supabase to sync the latest data.';}}renderUniversities();}function update(){
  const name=uni.value,dept=department.value,f=formulas[name]?.[dept],base=benchmarks[dept]?.[name];
  const chosen=program.value==='__other__'?customProgram.value.trim():program.value,chosenNorm=normalized(chosen);
  const recordKey=Object.keys(programTargets).find(k=>{const parts=k.split('|');return parts[0]===dept&&parts[1]===name&&normalized(parts[2])===chosenNorm});
  const record=recordKey?programTargets[recordKey]:null;
  const holisticRecordKey=Object.keys(holisticTargets).find(k=>{const parts=k.split('|');return parts[0]===dept&&parts[1]===name&&normalized(parts[2])===chosenNorm});
  const holisticRecord=holisticRecordKey?holisticTargets[holisticRecordKey]:formulas[name]?.holistic?{...holisticDefaults[`${dept}|${name}`],proxy:true}:null;
  const baseName=base?.p?.split(',')[0];
  const baseMatch=base&&(chosenNorm===normalized(base.p)||chosenNorm===normalized(baseName)||chosenNorm.startsWith(normalized(baseName)+' '));
  const b=record?{...base,...record,p:chosen}:baseMatch?{...base,p:chosen}:base?{...base,p:chosen,proxy:true}:holisticRecord?{...holisticRecord,p:chosen,holistic:true}:null;
  const out=document.querySelector('#result'),details=document.querySelector('#formula');details.hidden=true;
  if(program.value==='__other__'&&!chosen){out.innerHTML='<span class="badge">Enter your program</span><p class="small">Type the exact degree name in the box above.</p>';return;}
  if(!chosen){out.innerHTML='<span class="badge">Choose a program</span><p class="small">Choose your specific degree from the dropdown, or select Other to type it.</p>';return;}
  if(!b){const isHolistic=!!formulas[name]?.holistic;out.innerHTML=`${badge(isHolistic?'holistic':'estimate')}<p class="small">${isHolistic?'This university uses holistic admissions; there is no single target merit or test score to calculate.':`We don’t have a target-merit record for “${chosen}” at this university yet. The program name helps us identify the right cutoff and formula.`}</p>`;return;}
  const target=b.m;let html=`${badge(b.holistic?'holistic':f?'verified':'estimate')}<p><strong>Our target merit for ${chosen}: ${target}%</strong></p><p class="small">Basis: ${b.y}. ${b.proxy?'No program-specific cutoff was available, so this uses the university/department estimate as a rough proxy. ':''}${String(b.y||'').includes('rough')?'Low-confidence planning estimate; update when a published closing list is available.':''}</p>`;
  if(b.holistic){html+='<p class="small">This is a rough competitiveness reference, not a published merit cutoff. Holistic admissions do not use a single weighted aggregate or test target.</p>';out.innerHTML=html;return;}
  if(!f){html+='<p class="small">The program target is available, but its admission formula is not verified yet, so we can’t give a reliable test percentage requirement.</p>';out.innerHTML=html;return;}
  details.hidden=false;details.innerHTML=`Formula: SSC ${f.ssc}% + HSSC ${f.hssc}% + entry test ${f.test}%. Source: ${f.source}. Where rules use HSSC Part I, your HSSC percentage is used as an estimate.`;
  if(school.value===''||schoolTotal.value===''||college.value===''||collegeTotal.value===''){html+='<p class="small">Enter obtained and total marks for both SSC and HSSC.</p>';out.innerHTML=html;return;}
  const so=Number(school.value),st=Number(schoolTotal.value),co=Number(college.value),ct=Number(collegeTotal.value);
  if(!Number.isFinite(so)||!Number.isFinite(st)||!Number.isFinite(co)||!Number.isFinite(ct)||st<=0||ct<=0||so<0||co<0||so>st||co>ct){out.innerHTML=`${badge('estimate')}<p class="small">Check your marks: totals must be above zero and obtained marks cannot exceed total marks.</p>`;return;}
  const s=so/st*100,h=co/ct*100;html+=`<p class="small">Calculated from marks: SSC ${s.toFixed(2)}%, HSSC ${h.toFixed(2)}%.</p>`;
  if(f.test===0){const agg=(s*f.ssc+h*f.hssc)/100;html+=`<strong class="score">${agg.toFixed(2)}%</strong><p>Your academic aggregate; this route does not include an entry test. ${agg>=target?'That meets this target benchmark.':'That is below the target benchmark.'}</p>`;out.innerHTML=html;return;}
  if(mode.value==='aggregate'){
    const route=testRoutes(name,dept,f).find(r=>r.id===testRoute.value);
    if(route?.special){html+=`<p class="small">${route.note||'This score route is processed separately and does not use a comparable weighted aggregate.'}</p>`;out.innerHTML=html;return;}
    if(!route||!route.max){html+='<p class="small">This test route does not have a score scale for aggregate calculation.</p>';out.innerHTML=html;return;}
    if(testObtained.value===''||testTotal.value===''){html+='<p class="small">Enter obtained and total marks for your entry test.</p>';out.innerHTML=html;return;}
    const obtained=Number(testObtained.value),total=Number(testTotal.value);
    if(!Number.isFinite(obtained)||!Number.isFinite(total)||total<=0||obtained<0||obtained>total){html+='<p class="small">Check your test marks: total must be above zero and obtained marks cannot exceed the total.</p>';out.innerHTML=html;return;}
    const testPercent=obtained/total*100,aggregate=(s*f.ssc+h*f.hssc+testPercent*f.test)/100;
    html+=`<strong class="score">${aggregate.toFixed(2)}%</strong><p>Your estimated admission aggregate. Test component: ${testPercent.toFixed(2)}% × ${f.test}% weight. ${aggregate>=target?`This meets the ${target}% planning target.`:`This is below the ${target}% planning target.`}</p>`;
    if(route.note)html+=`<p class="small">${route.note}</p>`;
    html+='<p class="small">Aggregate compared with this program’s planning target; actual selection depends on the current cutoff and eligibility.</p>';out.innerHTML=html;return;
  }
  const required=(target-(s*f.ssc+h*f.hssc)/100)/(f.test/100);
  if(required<=0)html+='<strong class="score">Target already met</strong><p>Your academic marks already contribute enough to meet the target before the test.</p>';
  else if(required>100)html+=`<strong class="score">${required.toFixed(2)}%</strong><p>You would need ${required.toFixed(2)}% on the test. This exceeds the maximum possible score, so this target cannot be reached with the entered marks.</p>`;
  else {const safe=Math.min(100,required+5);html+=`<strong class="score">${safe.toFixed(2)}%</strong><p>Safe entry-test target. This is the calculated minimum of ${required.toFixed(2)}% plus a 5 percentage-point cushion.</p>`;}
  html+='<p class="small">Target merits are estimates. Campus, seat category, eligibility, and annual competition can change the result.</p>';out.innerHTML=html;
}department.addEventListener('change',renderUniversities);uni.addEventListener('change',fillPrograms);program.addEventListener('change',()=>{customProgram.hidden=program.value!=='__other__';if(program.value!=='__other__')customProgram.value='';update()});customProgram.addEventListener('input',update);[school,schoolTotal,college,collegeTotal].forEach(input=>input.addEventListener('input',update));mode.addEventListener('change',showCalcMode);testRoute.addEventListener('change',()=>{testObtained.value='';testTotal.value='';const r=testRoutes(uni.value,department.value,formulas[uni.value]?.[department.value]).find(x=>x.id===testRoute.value);document.querySelector('#test-score-wrap').hidden=!!r?.special||r?.max===0;update()});[testObtained,testTotal].forEach(input=>input.addEventListener('input',update));initializeCatalog();









