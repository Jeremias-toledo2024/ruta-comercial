"use strict";
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const PORT=process.env.PORT||10000;
const USER=process.env.APP_USER, PASSWORD=process.env.APP_PASSWORD, COOKIE_KEY=process.env.COOKIE_KEY;
if(!USER||!PASSWORD||PASSWORD.length<16||!COOKIE_KEY||COOKIE_KEY.length<32){console.error("Missing credentials. Set APP_USER, APP_PASSWORD (16+ chars), COOKIE_KEY (32+ chars).");process.exit(1)}
const hmac=s=>crypto.createHmac("sha256",COOKIE_KEY).update(s).digest("hex");
const safeEqual=(a,b)=>{let A=Buffer.from(a),B=Buffer.from(b);return A.length===B.length&&crypto.timingSafeEqual(A,B)};
const parseCookies=req=>Object.fromEntries((req.headers.cookie||"").split(";").map(t=>t.trim().split("=")).filter(a=>a.length===2));
const authorized=req=>{let token=parseCookies(req).session||"",s=token.split(".");if(s.length!==3||s[0]!==USER||!/^[0-9]+$/.test(s[1])||Number(s[1])<Date.now())return false;return safeEqual(s[2],hmac(s[0]+"."+s[1]))};
function respond(res,status,type,content,headers={}){res.writeHead(status,{"Content-Type":type,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'","Strict-Transport-Security":"max-age=31536000; includeSubDomains",...headers});res.end(content)}
function form(req){return new Promise((ok,fail)=>{let s="";req.on("data",c=>{s+=c;if(s.length>4096){fail(new Error("large"));req.destroy()}});req.on("end",()=>ok(new URLSearchParams(s)));req.on("error",fail)})}
const loginHtml=`<!doctype html><html lang="es"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mi Ruta Comercial · Acceso</title><link rel="stylesheet" href="/styles.css"><main class="login"><form method="post" action="/login" class="card"><div class="mark">◈</div><h1>Mi Ruta Comercial</h1><p>Acceso protegido · primera versión</p><label>Usuario<input name="username" autocomplete="username" required></label><label>Contraseña<input name="password" type="password" autocomplete="current-password" required></label><button type="submit">Ingresar</button><small>No compartas tus credenciales.</small></form></main></html>`;
http.createServer(async(req,res)=>{let p=new URL(req.url,"http://localhost").pathname;
if(p==="/health")return respond(res,200,"application/json",JSON.stringify({ok:true}));
if(p==="/styles.css")return respond(res,200,"text/css; charset=utf-8",fs.readFileSync(path.join(__dirname,"public","styles.css")));
if(p==="/login"&&req.method==="POST"){try{let fields=await form(req);let u=fields.get("username")||"",pw=fields.get("password")||"";if(safeEqual(u,USER)&&safeEqual(pw,PASSWORD)){let payload=USER+"."+(Date.now()+8*60*60*1000);return respond(res,303,"text/plain","",{"Location":"/","Set-Cookie":"session="+payload+"."+hmac(payload)+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800"})}return respond(res,401,"text/html; charset=utf-8",loginHtml.replace("</form>","<p class='error'>Credenciales incorrectas</p></form>"))}catch{return respond(res,400,"text/plain","Solicitud incorrecta")}}
if(p==="/logout")return respond(res,303,"text/plain","",{"Location":"/","Set-Cookie":"session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"});
if(!authorized(req)){if(p==="/app.js")return respond(res,401,"text/plain","Unauthorized");return respond(res,200,"text/html; charset=utf-8",loginHtml)}
if(p==="/api/admin/pav"){let records=[];try{records=JSON.parse(process.env.PAV_DATA||"[]")}catch{}return respond(res,200,"application/json; charset=utf-8",JSON.stringify({source:"PAV USH/RG",asOf:"2026-11-28",records,notes:["Natalia Senkovich sin fila total"]}))}
if(p==="/api/session")return respond(res,200,"application/json; charset=utf-8",JSON.stringify({user:USER,role:"administrador",bases:["CD","USH","RG"],permissions:["view_all_bases","view_all_sellers","view_all_clients","view_all_indicators","manage_users_future","data_upload_future"],dataStatus:"pending"}));
if(p==="/")return respond(res,200,"text/html; charset=utf-8",fs.readFileSync(path.join(__dirname,"public","index.html")));
if(p==="/app.js")return respond(res,200,"text/javascript; charset=utf-8",fs.readFileSync(path.join(__dirname,"public","app.js")));
return respond(res,404,"text/plain","No encontrado")
}).listen(PORT,"0.0.0.0",()=>console.log("Mi Ruta Comercial listening on "+PORT));