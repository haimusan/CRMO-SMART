const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const script=fs.readFileSync('public/consultation.js','utf8');
function api(fetch){const c={window:{CRMO_CONFIG:{url:'https://existing.example',anonKey:'public-test-key'}},fetch};vm.runInNewContext(script,c);return c.window.CRMOConsultation;}
test('consultation is a bounded request with preferences, not a confirmed booking or payment',()=>{
 const a=api(()=>{throw Error('not called')});const p=a.buildPayload({duration:'two',business:' X ',address:'A'.repeat(400),person:'Test',phone:'0500000000',email:'qa@example.invalid',date:'2027-01-10',time:'10:00',outside:true,price:1},'id',{gclid:'synthetic'},'/store-design/');
 assert.equal(p.p_service,'ייעוץ בחנות');assert.equal(p.p_business,'X');assert.equal(p.p_source_path,'/store-design/');assert.equal(p.p_attribution.gclid,'synthetic');assert(p.p_message.includes('עד שעתיים'));assert(p.p_message.includes('נדרשת הצעת נסיעה'));assert(p.p_message.includes('לא נגבה תשלום'));assert(!p.p_message.includes('A'.repeat(301)));assert(!Object.keys(p).some(k=>/price|card|payment/i.test(k)));
});
test('uses existing lead RPC and requires matching persisted receipt',async()=>{
 let call;const a=api(async(url,options)=>{call={url,options};return {ok:true,json:async()=>({ok:true,created:true,is_test:true,lead_id:'id'})}});
 const p=a.buildPayload({},'id');const result=await a.send(p);assert.equal(call.url,'https://existing.example/rest/v1/rpc/crmo_submit_contact_lead');assert.equal(call.options.method,'POST');assert.equal(JSON.parse(call.options.body).p_request_id,'id');assert.equal(result.is_test,true);
});
test('failed, mismatched and rate-limited receipts never count as success',async()=>{
 for(const [ok,res,error] of [[false,{ok:false},'not_received'],[true,{ok:true,lead_id:'wrong'},'not_received'],[true,{ok:false,code:'rate_limited'},'rate_limited']]){
  const a=api(async()=>({ok,json:async()=>res}));await assert.rejects(a.send({p_request_id:'id'}),new RegExp(error));
 }
});
