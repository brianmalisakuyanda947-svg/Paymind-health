import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

function replaceExactlyOnce(source, from, to, label) {
  const first = source.indexOf(from);
  if (first < 0 || source.indexOf(from, first + from.length) >= 0) {
    throw new Error(`Expected exactly one ${label} anchor in the MVP source.`);
  }
  return source.slice(0, first) + to + source.slice(first + from.length);
}

const root = process.cwd();
const sourcePath = path.join(root, "PayMind_MVP_v2_1_58.html");
const outputDir = path.resolve(root, process.env.PAYMIND_DEMO_OUTPUT_DIR || "dist");
let html = await fs.readFile(sourcePath, "utf8");

// Remove the Supabase browser SDK. This build intentionally has no backend.
html = html.replace(
  /<script\s+src=["']https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2["']><\/script>/i,
  ""
);

const configStart = html.indexOf("const SUPABASE_URL =");
const stateStart = html.indexOf("\n\nlet state =", configStart);
if (configStart < 0 || stateStart < 0) {
  throw new Error("Could not locate the original Supabase configuration block.");
}

const offlineClient = `// Interface-only preview: no Supabase SDK, URL, key, authentication or network calls.
function createOfflineSupabase(){
  function query(){
    let writeAttempt=false;
    const writeError=()=>new Error('This is an interface-only demo. Changes are not saved.');
    const q = {
      select(){ return this; }, eq(){ return this; }, neq(){ return this; },
      in(){ return this; }, order(){ return this; }, limit(){ return this; },
      insert(){ writeAttempt=true; return this; },
      update(){ writeAttempt=true; return this; },
      upsert(){ writeAttempt=true; return this; },
      delete(){ writeAttempt=true; return this; },
      match(){ return this; }, filter(){ return this; },
      single(){ return Promise.resolve(writeAttempt?{data:null,error:writeError()}:{data:null,error:null}); },
      maybeSingle(){ return Promise.resolve(writeAttempt?{data:null,error:writeError()}:{data:null,error:null}); },
      then(resolve,reject){
        const result=writeAttempt?{data:null,error:writeError()}:{data:[],error:null};
        return Promise.resolve(result).then(resolve,reject);
      }
    };
    return q;
  }
  const unavailable = async () => ({data:null,error:new Error('No backend is connected in this interface demo.')});
  return {
    auth:{
      getSession:async()=>({data:{session:null},error:null}),
      onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
      signInWithPassword:unavailable,
      signOut:async()=>({error:null})
    },
    from:()=>query(),
    storage:{from:()=>({upload:unavailable,download:unavailable,createSignedUrl:unavailable,remove:unavailable})}
  };
}
const sb = createOfflineSupabase();`;

html = html.slice(0, configStart) + offlineClient + html.slice(stateStart);

// Remove the login screen and its submit handler entirely (not merely hide it).
const loginMarkupStart = html.indexOf('<section id="loginScreen"');
const loginMarkupEnd = html.indexOf('</section>', loginMarkupStart);
if (loginMarkupStart < 0 || loginMarkupEnd < 0) {
  throw new Error("Could not locate the login screen markup.");
}
html = html.slice(0, loginMarkupStart) + html.slice(loginMarkupEnd + '</section>'.length);

const loginHandlerStart = html.indexOf("$('loginForm').addEventListener('submit'");
const signOutHandlerStart = html.indexOf("$('signOut').onclick=async()=>{", loginHandlerStart);
if (loginHandlerStart < 0 || signOutHandlerStart < 0) {
  throw new Error("Could not locate the login form submit handler.");
}
html = html.slice(0, loginHandlerStart) +
  "// Login submit handler removed from the interface-only preview.\\n\\n" +
  html.slice(signOutHandlerStart);

// Keep existing helpers and renderers, but prevent the app from switching to a login screen.
const screenStart = html.indexOf("function screen(s){");
const screenEnd = html.indexOf("\n}\n", screenStart);
if (screenStart < 0 || screenEnd < 0) throw new Error("Could not locate screen() function.");
html = html.slice(0, screenStart) +
  `function screen(_screen){
  const app = $('appScreen');
  if(app) app.classList.add('active');
  const userArea = $('userArea');
  if(userArea) userArea.style.display='none';
}` + html.slice(screenEnd + 3);

// Label the page honestly as an offline, fictional-data interface demonstration.
html = html.replace(
  /<title>PayMind Health — v2\.1\.58 Core Workflow Polish<\/title>/,
  "<title>PayMind Health — Interface Demo</title>"
);
html = html.replace('<span class="pill blue">v2.1.58</span>', '<span class="pill blue">INTERFACE DEMO</span>');
html = html.replace('<span class="pill blue">AUTHENTICATED</span>', '<span class="pill blue">INTERFACE DEMO</span>');
html = html.replace('<span class="pill green">Database connected</span>', '<span class="pill amber">Offline sample mode</span>');
html = html.replace(
  '<div class="notice"><b>v2.1.58:</b> Core workflow polish improves navigation, language consistency and rendering performance while preserving the existing claims, reconciliation, leakage, recovery and closed-loop intelligence workflow. Use fictional/de-identified development data only.</div>',
  '<div class="notice"><b>INTERFACE PREVIEW:</b> Fictional sample data only. No login, no database connection and no real hospital records. Filters, navigation, detail views and scenario calculations are demonstrations; changes and uploads are not saved.</div>'
);

const previewBootstrap = `
<style>
  #loginScreen{display:none!important}
  #appScreen{display:block!important}
  #userArea{display:none!important}
  .demo-banner{margin:14px 0;padding:14px 16px;border:1px solid #b8dcd5;border-radius:12px;background:#eaf8f5;color:#075e54;font-size:12px;line-height:1.55}
  .demo-banner b{display:block;font-size:13px;margin-bottom:3px}
  .demo-disabled{opacity:.48!important;cursor:not-allowed!important;filter:grayscale(.25)}
  .demo-tag{display:inline-flex;align-items:center;padding:4px 8px;border-radius:999px;background:#eaf8f5;color:#087d70;font-size:9px;font-weight:800;letter-spacing:.04em}
</style>
<script>
(function initPayMindInterfaceDemo(){
  const hospitalId='10000000-0000-4000-8000-000000000001';
  const demoUserId='10000000-0000-4000-8000-000000000002';
  const demoHospital={id:hospitalId,name:'PayMind Demonstration Hospital',country:'Zambia',currency:'ZMW'};
  const dateDaysAgo=(days)=>{
    const d=new Date(); d.setDate(d.getDate()-days);
    return d.toISOString().slice(0,10);
  };
  const timestampDaysAgo=(days)=>{
    const d=new Date(); d.setDate(d.getDate()-days);
    return d.toISOString();
  };

  state.user={id:demoUserId,email:'preview@paymind.example'};
  state.memberships=[{hospital_id:hospitalId,role:'admin',hospital:demoHospital}];
  state.active={hospital_id:hospitalId,role:'admin',hospital:demoHospital};

  state.invoices=[
    {id:'20000000-0000-4000-8000-000000000001',hospital_id:hospitalId,invoice_ref:'INV-2026-001',invoice_date:dateDaysAgo(48),amount:42000,payer:'NHIMA',department:'Outpatient',status:'part_paid',created_at:timestampDaysAgo(48)},
    {id:'20000000-0000-4000-8000-000000000002',hospital_id:hospitalId,invoice_ref:'INV-2026-002',invoice_date:dateDaysAgo(40),amount:68500,payer:'Madison Insurance',department:'Diagnostics',status:'paid',created_at:timestampDaysAgo(40)},
    {id:'20000000-0000-4000-8000-000000000003',hospital_id:hospitalId,invoice_ref:'INV-2026-003',invoice_date:dateDaysAgo(35),amount:28750,payer:'Jubilee Health',department:'Surgery',status:'open',created_at:timestampDaysAgo(35)},
    {id:'20000000-0000-4000-8000-000000000004',hospital_id:hospitalId,invoice_ref:'INV-2026-004',invoice_date:dateDaysAgo(26),amount:19300,payer:'NHIMA',department:'Maternity',status:'paid',created_at:timestampDaysAgo(26)},
    {id:'20000000-0000-4000-8000-000000000005',hospital_id:hospitalId,invoice_ref:'INV-2026-005',invoice_date:dateDaysAgo(19),amount:55000,payer:'Madison Insurance',department:'Inpatient',status:'part_paid',created_at:timestampDaysAgo(19)},
    {id:'20000000-0000-4000-8000-000000000006',hospital_id:hospitalId,invoice_ref:'INV-2026-006',invoice_date:dateDaysAgo(12),amount:14500,payer:'ZSIC Life',department:'Emergency',status:'open',created_at:timestampDaysAgo(12)}
  ];

  state.payments=[
    {id:'30000000-0000-4000-8000-000000000001',hospital_id:hospitalId,payment_ref:'PMT-2026-101',invoice_ref:'INV-2026-001',payment_date:dateDaysAgo(30),amount:30000,payer:'NHIMA',payment_method:'Bank transfer',bank_reference:'DEMO-BANK-001',created_at:timestampDaysAgo(30)},
    {id:'30000000-0000-4000-8000-000000000002',hospital_id:hospitalId,payment_ref:'PMT-2026-102',invoice_ref:'INV-2026-002',payment_date:dateDaysAgo(22),amount:68500,payer:'Madison Insurance',payment_method:'Bank transfer',bank_reference:'DEMO-BANK-002',created_at:timestampDaysAgo(22)},
    {id:'30000000-0000-4000-8000-000000000003',hospital_id:hospitalId,payment_ref:'PMT-2026-103',invoice_ref:'INV-2026-004',payment_date:dateDaysAgo(20),amount:21800,payer:'NHIMA',payment_method:'Bank transfer',bank_reference:'DEMO-BANK-003',created_at:timestampDaysAgo(20)},
    {id:'30000000-0000-4000-8000-000000000004',hospital_id:hospitalId,payment_ref:'PMT-2026-104',invoice_ref:'INV-2026-005',payment_date:dateDaysAgo(8),amount:30000,payer:'Madison Insurance',payment_method:'Bank transfer',bank_reference:'DEMO-BANK-004',created_at:timestampDaysAgo(8)},
    {id:'30000000-0000-4000-8000-000000000005',hospital_id:hospitalId,payment_ref:'PMT-2026-105',invoice_ref:'INV-UNKNOWN',payment_date:dateDaysAgo(5),amount:8400,payer:'Jubilee Health',payment_method:'Bank transfer',bank_reference:'DEMO-BANK-005',created_at:timestampDaysAgo(5)}
  ];

  state.claims=[
    {id:'40000000-0000-4000-8000-000000000001',hospital_id:hospitalId,claim_ref:'CLM-2026-014',invoice_ref:'INV-2026-001',payer:'NHIMA',submitted_date:dateDaysAgo(102),amount:74000,status:'queried',notes:'Fictional sample: additional supporting documentation requested.',created_at:timestampDaysAgo(102)},
    {id:'40000000-0000-4000-8000-000000000002',hospital_id:hospitalId,claim_ref:'CLM-2026-021',invoice_ref:'INV-2026-003',payer:'NHIMA',submitted_date:dateDaysAgo(81),amount:48000,status:'submitted',notes:'Fictional sample: awaiting payer review.',created_at:timestampDaysAgo(81)},
    {id:'40000000-0000-4000-8000-000000000003',hospital_id:hospitalId,claim_ref:'CLM-2026-031',invoice_ref:'INV-2026-005',payer:'Jubilee Health',submitted_date:dateDaysAgo(32),amount:35000,status:'approved',notes:'Fictional sample: approved, payment pending.',created_at:timestampDaysAgo(32)},
    {id:'40000000-0000-4000-8000-000000000004',hospital_id:hospitalId,claim_ref:'CLM-2026-042',invoice_ref:'INV-2026-006',payer:'ZSIC Life',submitted_date:dateDaysAgo(8),amount:19500,status:'submitted',notes:'Fictional sample: newly submitted claim.',created_at:timestampDaysAgo(8)}
  ];

  state.audits=[
    {id:'50000000-0000-4000-8000-000000000001',hospital_id:hospitalId,user_id:demoUserId,event_type:'payment_invoice_matched',entity_type:'payments',reference_text:'PMT-2026-102',detail:{payer:'Madison Insurance',payment_ref:'PMT-2026-102',invoice_ref:'INV-2026-002',amount:68500,allocated_amount:68500,unallocated_amount:0},source:'database_trigger',created_at:timestampDaysAgo(22)},
    {id:'50000000-0000-4000-8000-000000000002',hospital_id:hospitalId,user_id:demoUserId,event_type:'recovery_transaction_recorded',entity_type:'recovery_transactions',reference_text:'INV-2026-001',detail:{amount:5000,note:'Fictional sample recovery receipt',recovery_reference:'DEMO-RCV-001'},source:'client',created_at:timestampDaysAgo(7)},
    {id:'50000000-0000-4000-8000-000000000003',hospital_id:hospitalId,user_id:demoUserId,event_type:'claim_followup_scheduled',entity_type:'claims',reference_text:'CLM-2026-014',detail:{claim_ref:'CLM-2026-014',note:'Fictional sample follow-up reminder'},source:'client',created_at:timestampDaysAgo(3)},
    {id:'50000000-0000-4000-8000-000000000004',hospital_id:hospitalId,user_id:demoUserId,event_type:'db_invoices_update',entity_type:'invoices',reference_text:'INV-2026-005',detail:{operation:'UPDATE',changed_fields:['status'],before:{status:'open'},after:{status:'part_paid'}},source:'database_trigger',created_at:timestampDaysAgo(2)}
  ];

  buildExceptions();
  state.exceptionCases=state.exceptions.map((x,i)=>({
    id:'60000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),
    hospital_id:hospitalId,
    exception_ref:exceptionKey(x.type,x.ref),
    exception_type:x.type,
    payer:x.payer,
    exposure_amount:Number(x.amount||0),
    priority:String(x.priority||'medium').toLowerCase(),
    reason:x.reason,
    suggested_action:x.suggested_action||suggestedAction(x.type),
    status:i===0?'in_review':'open',
    owner_id:demoUserId,
    resolved_at:null,
    created_at:timestampDaysAgo(14+i*3),
    updated_at:timestampDaysAgo(i+2),
    recovery_status:'not_started',
    recovery_amount:0,
    recovery_date:null,
    recovery_started_at:null,
    recovery_reference:null,
    recovery_note:null
  }));

  const underpayment=state.exceptionCases.find(x=>x.exception_ref==='underpayment:INV-2026-001');
  const otherUnderpayment=state.exceptionCases.find(x=>x.exception_ref==='underpayment:INV-2026-005');
  state.recoveryTransactions=underpayment?[{
    id:'70000000-0000-4000-8000-000000000001',
    hospital_id:hospitalId,
    exception_id:underpayment.id,
    amount:5000,
    recovery_date:dateDaysAgo(7),
    recovery_reference:'DEMO-RCV-001',
    note:'Fictional sample recovery receipt',
    created_by:demoUserId,
    created_at:timestampDaysAgo(7)
  }]:[];

  state.recoveryActions=[
    ...(underpayment?[{
      id:'71000000-0000-4000-8000-000000000001',
      hospital_id:hospitalId,exception_id:underpayment.id,
      action_text:'Contact payer to reconcile the outstanding invoice balance.',
      status:'in_progress',owner_id:demoUserId,due_date:dateDaysAgo(2),
      completed_at:null,created_by:demoUserId,created_at:timestampDaysAgo(9),updated_at:timestampDaysAgo(2)
    }]:[]),
    ...(otherUnderpayment?[{
      id:'71000000-0000-4000-8000-000000000002',
      hospital_id:hospitalId,exception_id:otherUnderpayment.id,
      action_text:'Request remittance advice and confirm payment allocation.',
      status:'planned',owner_id:demoUserId,due_date:dateDaysAgo(-6),
      completed_at:null,created_by:demoUserId,created_at:timestampDaysAgo(4),updated_at:timestampDaysAgo(4)
    }]:[])
  ];

  state.recoveryEvidence=underpayment?[{
    id:'72000000-0000-4000-8000-000000000001',
    hospital_id:hospitalId,
    exception_id:underpayment.id,
    recovery_transaction_id:state.recoveryTransactions[0]?.id||null,
    evidence_type:'remittance_advice',
    file_name:'DEMO-remittance-advice.pdf',
    storage_path:hospitalId+'/'+underpayment.id+'/DEMO-remittance-advice.pdf',
    mime_type:'application/pdf',
    file_size:48210,
    description:'Fictional sample evidence record; no file is stored.',
    uploaded_by:demoUserId,
    created_at:timestampDaysAgo(7)
  }]:[];

  state.exceptionActions={};
  if(underpayment){
    state.exceptionActions[underpayment.id]=[{
      id:'73000000-0000-4000-8000-000000000001',
      exception_id:underpayment.id,
      action_text:'Initial payer follow-up logged in fictional sample history.',
      status:'in_progress',
      owner_id:demoUserId,
      due_date:dateDaysAgo(-3),
      completed_at:null,
      created_at:timestampDaysAgo(5)
    }];
  }

  hydrateRecoveryAggregates();
  $('hospitalName').textContent=demoHospital.name;
  $('roleLine').textContent='Interface demonstration • Fictional sample data • No sign-in';
  const app=$('appScreen');
  if(app) app.classList.add('active');
  $('loginScreen')?.remove();
  $('userArea')?.remove();

  const heroBadge=document.querySelector('#appScreen .hero .pill');
  if(heroBadge) heroBadge.textContent='INTERFACE DEMO';

  const notice=document.createElement('div');
  notice.className='demo-banner';
  notice.innerHTML='<b>PayMind interface preview — fictional data only</b>This is a no-login, offline demonstration of the v2.1.58 interface. There is no database connection and no real hospital information. Filters, navigation, detail views, scenario calculations and local CSV exports use sample data; edits and uploads are disabled and nothing is saved.';
  const hero=document.querySelector('#appScreen .hero');
  if(hero) hero.insertAdjacentElement('afterend',notice);

  // This preview is intentionally non-persistent. Keep navigation, filters,
  // detail views, calculations and sample CSV exports available; disable writes.
  function disableDemoWrites(){
    const writeHandler=/saveClaimReview|completeClaimFollowup|completeClaimFollowupAndSchedule|savePaymentAllocation|setExceptionStatus|takeOwnership|addExceptionNote|saveRecoveryStatus|addRecoveryTransaction|addRecoveryAction|uploadRecoveryEvidence|updateRecoveryActionStatus|logManagementEscalation|openPayerNextStep|confirmUpload/i;
    const writeAttributes=['data-modal-status','data-modal-owner','data-modal-note','data-modal-recovery-status','data-modal-recovery-tx','data-modal-recovery-action','data-modal-recovery-action-add','data-modal-evidence','data-modal-evidence-upload','data-v19-action'];
    const writeLabels=/^(save claim review|complete follow-up|complete & schedule next|save payment match|investigate|resolve|reopen|take ownership|add note|create recovery action|save status|add recovery receipt|add recovery action|upload evidence|escalate)$/i;
    document.querySelectorAll('#appScreen button').forEach(button=>{
      const handler=button.getAttribute('onclick')||'';
      const hasWriteAttribute=writeAttributes.some(name=>button.hasAttribute(name));
      const knownWriteId=['claimReviewSave','claimFollowupComplete','claimFollowupSchedule','v213MatchBtn','confirmUpload'].includes(button.id);
      const writeAction=writeHandler.test(handler)||hasWriteAttribute||knownWriteId||writeLabels.test((button.innerText||'').trim());
      if(writeAction){
        button.disabled=true;
        button.classList.add('demo-disabled');
        button.title='Interface demo only — changes are not saved.';
        button.setAttribute('aria-label',(button.innerText||'Action')+' — disabled in interface demo');
      }
    });
    document.querySelectorAll('#appScreen input[type="file"]').forEach(input=>{input.disabled=true;});
  }

  const refreshButton=$('refresh');
  if(refreshButton){
    refreshButton.onclick=event=>{
      event.preventDefault();
      render();
    };
  }
  document.querySelectorAll('#appScreen form').forEach(form=>{
    form.addEventListener('submit',event=>event.preventDefault(),true);
  });
  disableDemoWrites();
  const observer=new MutationObserver(disableDemoWrites);
  observer.observe($('appScreen'),{childList:true,subtree:true});

  render();
  disableDemoWrites();
})();
</script>`;

html = html.replace("</body>", previewBootstrap + "\n</body>");

await fs.rm(outputDir, {recursive:true,force:true});
await fs.mkdir(outputDir,{recursive:true});
await fs.writeFile(path.join(outputDir,"index.html"),html,"utf8");
await fs.writeFile(
  path.join(outputDir,"robots.txt"),
  "User-agent: *\nDisallow: /\n",
  "utf8"
);

console.log("Built no-login PayMind interface demo with fictional sample data.");
console.log("No Supabase SDK, project URL, publishable key, authentication or backend is included.");
console.log(`Output: ${path.join(outputDir,"index.html")}`);
