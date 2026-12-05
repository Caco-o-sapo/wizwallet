import webpush from "npm:web-push@3.6.7";
const base=Deno.env.get("SUPABASE_URL")!,key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
Deno.serve(async(req)=>{
 if(req.method!=="POST")return new Response(null,{status:405});
 const secret=req.headers.get("x-wiztalk-dispatch")||"";
 if(!/^[a-f0-9]{64}$/.test(secret))return new Response(null,{status:403});
 async function rpc(action:string,data:Record<string,unknown>={}){
 const res=await fetch(base+"/rest/v1/rpc/wiz_talk_push_worker",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_action:action,p_secret:secret,p_data:data})});
 if(!res.ok){let code="unknown";try{code=String((await res.json()).code||"unknown").replace(/[^A-Za-z0-9_]/g,"");}catch{}throw new Error("Worker RPC failed: "+res.status+" "+code);}return await res.json();
 }
 let keys;try{keys=await rpc("init",webpush.generateVAPIDKeys());}catch(e){console.error(String(e));return Response.json({ok:false,stage:"initialization",error:String(e).startsWith("Error: Worker RPC failed: ")?String(e):"internal"},{status:403});}
 try{
 webpush.setVapidDetails("https://wizwallet.pages.dev",keys.publicKey,keys.privateKey);
 const batch=await rpc("claim");let sent=0,expired=0,failed=0;
 for(let i=0;i<batch.length;i+=8)await Promise.all(batch.slice(i,i+8).map(async(s:any)=>{
 try{await webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth_key}},JSON.stringify({title:"WizTalk",body:"A new question is ready! / Nova pergunta do dia!",tag:"wiztalk-"+s.attempt_day}),{TTL:21600,urgency:"normal",timeout:8000});await rpc("sent",{endpoint:s.endpoint,day:s.attempt_day});sent++;}
 catch(e:any){if(e?.statusCode===404||e?.statusCode===410){try{await rpc("expired",{endpoint:s.endpoint});expired++;}catch{failed++;}}else failed++;}
 }));
 return Response.json({ok:true,claimed:batch.length,sent,expired,failed});
 }catch{return Response.json({ok:false},{status:500});}
});