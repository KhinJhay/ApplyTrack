const COLS=[
  {id:'applied',label:'Applied',color:'#4cc9f0'},
  {id:'interview',label:'Interview',color:'#06ffa5'},
  {id:'offer',label:'Offer 🎉',color:'#ffd32a'},
  {id:'rejected',label:'Rejected',color:'#ff4757'}
];

let jobs=JSON.parse(localStorage.getItem('applytrack')||'[]');
let showReject=true;

const DEMO_JOBS=[
  {id:1,company:'Stripe',role:'Frontend Engineer',location:'Remote',date:'2024-01-15',status:'interview',priority:'high',source:'LinkedIn',notes:''},
  {id:2,company:'Vercel',role:'DevRel Engineer',location:'Remote',date:'2024-01-18',status:'applied',priority:'high',source:'Twitter',notes:'Dream job'},
  {id:3,company:'Notion',role:'Product Designer',location:'SF',date:'2024-01-10',status:'rejected',priority:'med',source:'Company site',notes:''},
  {id:4,company:'Linear',role:'UI Engineer',location:'Remote',date:'2024-01-20',status:'applied',priority:'med',source:'Referral',notes:'Friend works there'},
];

if(!jobs.length){jobs=DEMO_JOBS;save();}

function save(){localStorage.setItem('applytrack',JSON.stringify(jobs));}

function renderBoard(){
  const board=document.getElementById('board');
  const visibleCols=showReject?COLS:COLS.filter(c=>c.id!=='rejected');
  board.innerHTML=visibleCols.map(col=>{
    const colJobs=jobs.filter(j=>j.status===col.id);
    return `
    <div class="column">
      <div class="col-header">
        <div class="col-title"><div class="col-dot" style="background:${col.color}"></div>${col.label}</div>
        <span class="col-count">${colJobs.length}</span>
      </div>
      <div class="col-cards">
        ${colJobs.length===0?`<div class="col-empty"><div class="col-empty-icon">📭</div>No applications here yet</div>`:''}
        ${colJobs.map(j=>renderCard(j,col.color)).join('')}
      </div>
    </div>`;
  }).join('');
  updateStats();
}

function renderCard(j,colColor){
  const pColors={high:'#ff4757',med:'#ffd32a',low:'#06ffa5'};
  const pColor=pColors[j.priority]||'#5a6285';
  const dateStr=formatDate(j.date);
  return `<div class="job-card" style="--col-color:${colColor}" onclick="editJob(${j.id})">
    <div class="jc-actions"><button class="jc-action-btn" onclick="event.stopPropagation();deleteJob(${j.id})">✕</button></div>
    <div class="jc-company">${j.company}<div class="priority-dot" style="background:${pColor}"></div></div>
    <div class="jc-role">${j.role}</div>
    <div class="jc-tags">
      ${j.location?.toLowerCase().includes('remote')?'<span class="jc-tag remote">Remote</span>':''}
      ${j.priority==='high'?'<span class="jc-tag urgent">Priority</span>':''}
      ${j.source?`<span class="jc-tag">${j.source}</span>`:''}
    </div>
    <div class="jc-footer"><span>${dateStr}</span>${j.location&&!j.location.toLowerCase().includes('remote')?`<span>📍${j.location}</span>`:''}</div>
  </div>`;
}

function formatDate(d){
  if(!d)return '';
  const fmt=document.getElementById('dateFmt')?.value||'short';
  const date=new Date(d+'T00:00:00');
  if(fmt==='short')return date.toLocaleDateString('en-US',{month:'short',day:'numeric'});
  if(fmt==='full')return date.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  return date.toLocaleDateString('en-US');
}

function updateStats(){
  const total=jobs.length;
  const interviews=jobs.filter(j=>j.status==='interview'||j.status==='offer').length;
  const offers=jobs.filter(j=>j.status==='offer').length;
  const rejected=jobs.filter(j=>j.status==='rejected').length;
  const responseRate=total>0?Math.round((interviews+offers+rejected)/total*100):0;
  const ghosted=jobs.filter(j=>j.status==='applied'&&j.date&&(Date.now()-new Date(j.date+'T00:00:00'))>14*86400000).length;
  document.getElementById('statTotal').textContent=total;
  document.getElementById('statInterview').textContent=interviews;
  document.getElementById('statOffer').textContent=offers;
  document.getElementById('statRate').textContent=total>0?responseRate+'%':'—';
  document.getElementById('statGhost').textContent=total>0?Math.round(ghosted/total*100)+'%':'—';
}

function openAddModal(){document.getElementById('addModal').classList.add('open');document.getElementById('f-date').value=new Date().toISOString().split('T')[0];}
function closeModal(){document.getElementById('addModal').classList.remove('open');clearForm();}

function clearForm(){
  ['f-company','f-role','f-location','f-date','f-source','f-notes'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  document.getElementById('f-status').value='applied';
  document.getElementById('f-priority').value='med';
  window._editId=null;
}

function saveJob(){
  const company=document.getElementById('f-company').value.trim();
  const role=document.getElementById('f-role').value.trim();
  if(!company||!role){alert('Company and Role are required!');return;}
  const job={
    id:window._editId||Date.now(),
    company,role,
    location:document.getElementById('f-location').value,
    date:document.getElementById('f-date').value,
    status:document.getElementById('f-status').value,
    priority:document.getElementById('f-priority').value,
    source:document.getElementById('f-source').value,
    notes:document.getElementById('f-notes').value,
  };
  if(window._editId){jobs=jobs.map(j=>j.id===window._editId?job:j);}
  else{jobs.unshift(job);}
  save();renderBoard();closeModal();
}

function editJob(id){
  const j=jobs.find(j=>j.id===id);if(!j)return;
  window._editId=id;
  document.getElementById('f-company').value=j.company;
  document.getElementById('f-role').value=j.role;
  document.getElementById('f-location').value=j.location||'';
  document.getElementById('f-date').value=j.date||'';
  document.getElementById('f-status').value=j.status;
  document.getElementById('f-priority').value=j.priority;
  document.getElementById('f-source').value=j.source||'';
  document.getElementById('f-notes').value=j.notes||'';
  document.getElementById('addModal').classList.add('open');
}

function deleteJob(id){if(confirm('Remove this application?')){jobs=jobs.filter(j=>j.id!==id);save();renderBoard();}}
function clearAll(){if(confirm('Clear ALL applications?')){jobs=[];save();renderBoard();}}
function openSettings(){document.getElementById('settingsPanel').classList.add('open')}
function closeSettings(){document.getElementById('settingsPanel').classList.remove('open')}
function toggleTheme(){const t=document.getElementById('themeToggle');t.classList.toggle('on');document.documentElement.dataset.theme=t.classList.contains('on')?'light':'';}
function toggleReject(btn){btn.classList.toggle('on');showReject=btn.classList.contains('on');renderBoard();}

// Initial call to render the board on load
renderBoard();