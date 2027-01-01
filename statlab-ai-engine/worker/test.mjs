// Node 24. Exercises the real Worker using in-memory SQLite and simulated inference.
// No credentials, external network or Cloudflare quota required.
import worker from "./src/index.js";
import {DatabaseSync} from "node:sqlite";
import {timingSafeEqual, randomBytes} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
crypto.subtle.timingSafeEqual ??= timingSafeEqual;
export const db=new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("./schema.sql",import.meta.url),"utf8"));
const DB={prepare(sql){
  const query=db.prepare(sql);
  return { async run(){return query.run()}, bind(...args){
    return {async run(){return query.run(...args)},async first(){return query.get(...args)},async all(){return {results:query.all(...args)}}}
  }};
}};
export const key=randomBytes(32).toString("hex");
const origin="https://nmohammad27.github.io",server="https://statlab-ai-api.nmohammad.workers.dev";
let last;
const AI={async run(model,options){
  last={model,options};
  const event=model.includes("oss")?{choices:[{delta:{content:"Answer Δ"}}]}:{response:"Answer Δ"};
  return new Response("data: "+JSON.stringify(event)+"\r\n\r\ndata: [DONE]\r\n\r\n").body
}};
export const env={AI,DB,OWNER_KEY:key};
function req(route,data,token,host=origin,bindings=env){
 const headers=route.startsWith("/owner")?{}:{origin:host};
 if(token)headers.Authorization="Bearer "+token;
 if(data)headers["Content-Type"]="application/json";
 return worker.fetch(new Request(server+route,{method:data?"POST":"GET",headers,body:data?JSON.stringify(data):undefined}),bindings)
}
if(import.meta.main){
 const url="/api/chat",user={role:"user",content:"Unique question"},messages=[user],q={messages};
 const rowCount=()=>db.prepare("SELECT count(*) AS n FROM reviews").get().n;
 assert.equal((await req("/health",null,null,origin,{AI})).status,200);
 assert.equal((await (await req("/health",null,null,origin,{AI})).json()).reviews,false);
 assert.equal((await req("/api/review",q,null,origin,{AI})).status,503);
 assert.equal((await req(url,q,null,"https://other.example")).status,403);
 assert.equal((await req(url,{...q,model:"other"})).status,400);
 assert.equal((await req(url,{...q,style:"toString"})).status,400);
 assert.equal((await req(url,{messages:[{role:"system",content:"foo"}]})).status,400);
 assert.equal((await req(url,{messages:[{role:"user",content:"x".repeat(12001)}]})).status,400);
 assert.equal((await req(url,{messages:[{role:"user",content:"x".repeat(100001)}]})).status,413);
 assert.equal((await req(url,q,null,origin,{AI,CHAT_LIMIT:{limit:()=>({success:false})}})).status,429);
 for (const model of ["standard","reasoning"]){
   const res=await req(url,model==="standard"?q:{...q,model,style:"study"});
   assert.equal(res.status,200);const s=await res.text();
   assert.match(s,/response.output_text.delta/);assert.match(s,/Answer Δ/);assert.match(s,/\[DONE\]/);
   assert.equal(last.model,model==="standard"?"@cf/zai-org/glm-4.7-flash":"@cf/openai/gpt-oss-120b");
   assert.equal(last.options.max_tokens??last.options.max_completion_tokens,8192);
   assert.equal(last.options.messages[0].role,"system");
   if(model==="reasoning")assert.match(last.options.messages[0].content,/Response preference/);
 }
 assert.equal(rowCount(),0);
 const admin="/owner/data",inbox=async()=>await(await req(admin,null,key)).json();
 assert.equal((await req(admin)).status,401);
 assert.equal((await req(admin,null,"0".repeat(64))).status,401);
 assert.equal((await req(admin,null,key)).headers.get("access-control-allow-origin"),null);
 const view=(body,site=origin,headers={})=>worker.fetch(new Request(server+"/api/view",{method:"POST",headers:{Origin:site,...headers},body}),env);
 db.exec("DROP TABLE page_daily");
 assert.equal((await view("home|Small","https://untrusted.example")).status,403);
 assert.equal((await view("home|Small|extra")).status,400);
 assert.equal((await view("identity@example.com|Large")).status,400);
 assert.equal((await view("tmle|Small",origin,{"Sec-GPC":"1"})).status,204);
 assert.equal((await view("tmle|Small")).status,204);
 assert.equal((await view("tmle|Small")).status,204);
 assert.equal((await view("home|Large")).status,204);
 const traffic=(await inbox()).traffic;
 assert.equal(traffic.length,2);
 assert.equal(traffic.find(d=>d.page==="tmle").views,2);
 assert.deepEqual(Object.keys(traffic[0]),["day","page","screen","views"]);
 db.exec("UPDATE page_daily SET day='2020-01-01'");
 await worker.scheduled({},env);
 assert.equal(db.prepare("SELECT count(*) AS n FROM page_daily").get().n,0);
 console.log("Passed traffic grouping, schema creation, origin checks, GPC, privacy and cleanup.");
 assert.equal((await inbox()).usage.length,2);assert.doesNotMatch(JSON.stringify(await inbox()),/Unique question/);
 const review={messages,model:"standard",rating:1,note:"Example"};
 assert.equal((await req("/api/review",review)).status,400);assert.equal(rowCount(),0);
 const submit=async()=>await(await req("/api/review",{...review,consent:true})).json();
 const receipt=await submit();assert.equal(rowCount(),1);
 const records=await inbox();assert.equal(records.inbox[0].messages[0].content,user.content);
 assert.ok(!JSON.stringify(records).includes(receipt.token));assert.ok(!JSON.stringify(records).includes("token_hash"));
 await req("/api/withdraw",{...receipt,token:"0".repeat(64)});assert.equal(rowCount(),1);
 await req("/api/withdraw",receipt);assert.equal(rowCount(),0);
 const r2=await submit();
 assert.equal((await req("/owner/delete?id="+r2.id,{})).status,401);assert.equal(rowCount(),1);
 await req("/owner/delete?id="+r2.id,{},key);assert.equal(rowCount(),0);
 await submit();db.exec("UPDATE reviews SET expires=1");
 assert.equal((await inbox()).count,0);
 await worker.scheduled({},env);assert.equal(rowCount(),0);
 const response=await req("/owner");
 assert.ok(response.headers.get("content-security-policy").includes("frame-ancestors 'none'"));
 assert.ok(!(await response.text()).includes(key));
 console.log("Passed model routing, SSE, validation, limits, usage, owner access, consent, withdrawal, deletion and expiry.");
}
