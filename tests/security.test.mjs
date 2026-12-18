import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import test from 'node:test';
const require = createRequire(import.meta.url);
async function load(file, mocks = {}, globals = {}) {
 const exports = {};
 const source = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
 vm.runInNewContext(ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText, {exports, Buffer, Error, Date, ...globals, require:id => id in mocks ? mocks[id] : id === 'server-only' ? {} : require(id)});
 return exports;
}
async function authHarness() {
 let now = 1800000000000, value, options;
 const env = { NODE_ENV:'production', ADMIN_PASSWORD:'test-only-long-password' };
 const jar = {get:()=> value ? {value}:undefined, set:(_,v,o)=>{value=v;options=o;}, delete:()=>{value=undefined;}};
 const limit = await load('src/lib/rate-limit.ts');
 const clock = class extends Date {static now(){return now;}};
 const auth = await load('src/lib/auth.ts', {'next/headers':{cookies:async()=>jar},'./rate-limit':{consumeAttempt:(key,n,ms)=>limit.consumeAttempt(key,n,ms,now)}}, {process:{env},Date:clock});
 return {auth,env,get value(){return value;},get options(){return options;},setValue:v=>{value=v;},advance:ms=>{now+=ms;}};
}
test('sessions are signed, random, server-expiring and hardened; old and tampered cookies are rejected', async()=>{
 const h=await authHarness();
 assert.equal(await h.auth.isAdmin(),false);
 assert.equal(await h.auth.signIn(h.env.ADMIN_PASSWORD),true);
 const first=h.value;
 assert.equal(await h.auth.isAdmin(),true);
 assert.equal(h.options.httpOnly,true);assert.equal(h.options.secure,true);assert.equal(h.options.sameSite,'strict');
 await h.auth.signIn(h.env.ADMIN_PASSWORD);assert.notEqual(h.value,first);
 h.setValue(first.slice(0,-1)+(first.endsWith('0')?'1':'0'));assert.equal(await h.auth.isAdmin(),false);
 h.setValue('a'.repeat(64));assert.equal(await h.auth.isAdmin(),false);
 h.setValue(first);h.advance(12*60*60*1000+1000);assert.equal(await h.auth.isAdmin(),false);
});
test('password changes invalidate sessions and weak production passwords disable admin', async()=>{
 const h=await authHarness();await h.auth.signIn(h.env.ADMIN_PASSWORD);
 h.env.ADMIN_PASSWORD='another-long-password';assert.equal(await h.auth.isAdmin(),false);
 h.env.ADMIN_PASSWORD='short';assert.equal(h.auth.adminConfigured(),false);assert.equal(await h.auth.signIn('short'),false);
 h.env.ADMIN_PASSWORD='change-me';h.env.NODE_ENV='development';assert.equal(h.auth.adminConfigured(),false);
});
test('login attempts are limited and the window expires',async()=>{
 const h=await authHarness();
 for(let i=0;i<10;i++) assert.equal(await h.auth.signIn('wrong'),false);
 assert.equal(await h.auth.signIn(h.env.ADMIN_PASSWORD),false);
 h.advance(10*60*1000+1);assert.equal(await h.auth.signIn(h.env.ADMIN_PASSWORD),true);
 await h.auth.signOut();assert.equal(await h.auth.isAdmin(),false);
});
test('every admin content mutation refuses unauthenticated requests before touching storage',async()=>{
 const touched=()=>{throw Error('Storage must not be reached');};
 const mocks={
  'next/cache':{updateTag:touched,revalidatePath:touched},
  '@/lib/auth':{isAdmin:async()=>false},
  '@/lib/content':{content:{addGalleryItem:touched,deleteGalleryItem:touched,addReview:touched,deleteReview:touched}},
  '@/lib/content/types':{galleryCategories:[]}, '@/data/services':{services:[]},
  '@/lib/content/managed':{createInvitation:touched,saveEntry:touched,deleteEntry:touched,listEntries:touched,revokeInvitation:touched},
  '@/lib/content/video-links':{},
 };
 const forms=await load('src/app/admin/actions.ts',mocks);
 const managed=await load('src/app/admin/managed-actions.ts',mocks);
 for(const fn of [forms.addPhotoAction,forms.addReviewAction,managed.promotionAction,managed.serviceAction,managed.reelAction,managed.inviteAction]) assert.match((await fn({},new FormData())).message,/sign(?:ed)? in/);
 for(const fn of [forms.deletePhotoAction,forms.deleteReviewAction,managed.togglePromotionAction,managed.revokeInvitationAction,managed.removeEntryAction,managed.approveReviewAction]) await assert.rejects(fn('untrusted-id'),/sign(?:ed)? in/);
});

test('review RPC binds injection-shaped text as data and rejects invalid input before contacting the database',async()=>{
 const calls=[];
 const store=await load('src/lib/content/managed.ts',{
  'next/cache':{cacheLife(){},cacheTag(){}}, '@/data/services':{services:[]}, './index':{usingSupabase:true},
  '@supabase/supabase-js':{createClient:()=>({rpc:async(name,args)=>{calls.push({name,args});return {error:null};}})},
 },{process:{cwd:()=>'/tmp',env:{NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'test-only-key'}}});
 const quote="Excellent catering.'); DROP TABLE public.reviews; -- </script>";
 await store.submitInvitedReview('0123456789ABCDEF01234567',5,quote);
 assert.equal(calls.length,1);assert.equal(calls[0].name,'submit_invited_review');
 assert.equal(calls[0].args.p_quote,quote);assert.match(calls[0].args.p_code_hash,/^[a-f0-9]{64}$/);
 for(const [code,rating,text] of [['bad',5,quote],['0123456789ABCDEF01234567',8,quote],['0123456789ABCDEF01234567',5,'short']]) await assert.rejects(store.submitInvitedReview(code,rating,text),/Invalid/);
 assert.equal(calls.length,1);
});

test('structured data escapes script-closing text instead of injecting executable markup',async()=>{
 const source=await readFile(new URL('../src/components/json-ld.tsx',import.meta.url),'utf8');
 const exports={};
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{exports,URL,require:id=>id==='@/config/site'?{site:{}}:id==='@/data/services'?{services:[],faqs:[]}:require(id)});
 const {renderToStaticMarkup}=require('react-dom/server');
 const value='</script><img src=x onerror=alert(1)>';
 const html=renderToStaticMarkup(exports.JsonLd({data:{name:value}}));
 assert.equal((html.match(/<script/g)||[]).length,1);assert.equal((html.match(/<\/script>/g)||[]).length,1);
 assert.ok(!html.includes('<img'));assert.ok(html.includes('\\u003c/script>'));
 assert.equal(JSON.parse(html.slice(html.indexOf('>')+1,html.lastIndexOf('</script>'))).name,value);
});
