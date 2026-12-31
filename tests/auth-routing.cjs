const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
for(const f of require('node:child_process').execFileSync('git',['ls-files','*index.html'],{encoding:'utf8'}).trim().split('\n')){
 if(/^(alufot|limor|admin)\//.test(f))continue;
 assert.doesNotMatch(read(f),/login-trigger|crmo-user-indicator|סטודיו לקוחות|auth-(?:client|modal)\.js|project-votes\.js|admin-loader\.js|\/admin\/access\.js|sprint\.crmo\.co\.il/,f)
}
const entry=read('admin/index.html'),code=read('admin/access.js');
assert.match(entry,/id="login"/);assert.doesNotMatch(entry,/googletagmanager|signup|admin-loader\.js/i);
assert.match(code,/flowType:'pkce'/);assert.match(code,/exchangeCodeForSession/);assert.match(code,/auth\.getUser\(/);
assert.doesNotMatch(code,/\.signUp\(|user_metadata|detectSessionInUrl:true/);
async function check(role){
 let accessed=false;const status={setAttribute(){}};
 const ctx={URL,window:{CRMOAuthBridge:{ready:Promise.resolve(),isLoggedIn:()=>true,canManage:()=>true,getRole:()=>role,getSupabaseClient(){accessed=true;throw Error('before credentials')}}},document:{getElementById:()=>status}};
 await vm.runInNewContext(read('public/admin-loader.js'),ctx);assert.equal(accessed,role==='owner');
}
(async()=>{for(const role of ['registered','viewer','admin','client','owner'])await check(role);console.log('PASS public entry isolation and owner-only loader')})().catch(e=>{console.error(e);process.exitCode=1});
