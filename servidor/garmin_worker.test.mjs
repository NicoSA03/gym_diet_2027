import test from "node:test";
import assert from "node:assert/strict";
import worker from "./garmin_worker.js";
const token="/personalapitoken-service/personal-api/personal-api-key/token";
const fechas="startDate=2026-01-01&endDate=2026-01-08";
const acts="/activitylist-service/activities/search/activities?start=0&limit=100&"+fechas;
const dias="/usersummary-service/v2/dailysummaries?"+fechas;
const peso="/weight-service/weight/range/2026-01-01/2026-01-31?includeAll=true";
const Origin="https://nicosa03.github.io";
const calls=[];
let status=200;
const nativeFetch=globalThis.fetch;
globalThis.fetch=async (url,options)=>{
  calls.push({url,options});
  if (status===0) throw Error("offline");
  return new Response("fixture",{status,headers:{"Content-Type":"text/html","Set-Cookie":"x=y"}});
};
test.after(()=>{globalThis.fetch=nativeFetch});
function pedir(path,method="GET",headers={}) {
  return worker.fetch(new Request(new URL(path,"https://relay.invalid"),{method,
    headers:{Origin,Authorization:"Bearer fixture",Cookie:"fake=1",...headers}}));
}
test("Límites de ruta, método, origen, periodos y paginación",async()=>{
  for(const args of [[token,"GET"],[token,"POST"],[token+"?a=1","POST"],[dias,"GET",{Origin:"https://other.invalid"}],
    [dias,"GET",{Authorization:""}],[dias,"GET",{Authorization:"ApiKey fixture"}],[dias,"POST"],
    [dias+"&startDate=2026-01-01"],[dias.replace("01-08","02-30")],[dias.replace("01-08","12-31")],
    [acts.replace("start=0","start=1000")],[acts.replace("limit=100","limit=101")],[peso+"&extra=1"],
    [peso.replace("01-31","02-28")],["/"],["http://relay.invalid"+dias]]) {
    const r=await pedir(...args);
    assert.ok(r.status>=400); assert.equal(await r.text(),"");
    assert.equal(r.headers.get("Cache-Control"),"no-store");
  }
  assert.equal(calls.length,0);
});
test("Preflight y cuatro operaciones con cabeceras mínimas",async()=>{
  for(const path of [token,acts,dias,peso]) {
    const method=path===token?"POST":"GET";
    const pre=await pedir(path,"OPTIONS",{"Access-Control-Request-Method":method,"Access-Control-Request-Headers":"authorization"});
    assert.equal(pre.status,204); assert.equal(pre.headers.get("Access-Control-Allow-Origin"),Origin);
    const r=await pedir(path,method,{Authorization:(path===token?"ApiKey ":"Bearer ")+"fixture"});
    assert.equal(r.status,200);assert.equal(r.headers.get("Set-Cookie"),null);
    assert.ok(r.headers.get("Content-Type").startsWith(path===token?"text/plain":"application/json"));
    const {url,options}=calls.at(-1);
    assert.equal(url,"https://personal.connectapi.garmin.com"+path);
    assert.equal(options.redirect,"error");
    assert.deepEqual(Object.keys(options.headers).sort(),["Accept","Authorization"]);
  }
  assert.equal(calls.length,4);
});
test("Las respuestas de error no incluyen datos del proveedor",async()=>{
  for(status of [401,403,429,500,302,0]) {
    const r=await pedir(dias);
    assert.equal(r.status,[401,403,429].includes(status)?status:502);
    assert.equal(await r.text(),"");
  }
});
