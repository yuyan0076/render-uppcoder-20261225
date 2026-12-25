const http=require('http'),fs=require('fs'),path=require('path');
const targets=[['kkys','https://kkys.qd.je/health'],['jin','https://jin.kkys.qd.je/health'],['ming','https://ming.go.altare.global/health']];
let last={checkedAt:null,results:[]};
async function probe(){const results=[];for(const [name,url] of targets){const t=Date.now();try{const r=await fetch(url,{signal:AbortSignal.timeout(10000)});const body=(await r.text()).slice(0,500);let json=null;try{json=JSON.parse(body)}catch(e){}results.push({name,url,status:r.status,ok:r.ok,ms:Date.now()-t,json,body:json?undefined:body})}catch(e){results.push({name,url,ok:false,ms:Date.now()-t,error:String(e)})}}last={checkedAt:new Date().toISOString(),results};console.log(JSON.stringify({probe:last}));return last}
probe();setInterval(probe,5*60*1000);
const port=process.env.PORT||3000;
http.createServer(async(req,res)=>{if(req.url==='/health'||req.url==='/probe'){if(req.url==='/probe'&&!last.checkedAt)await probe();res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({ok:true,service:'uppcoder-probe',intervalMinutes:5,...last}))}else{res.writeHead(200,{'content-type':'text/html;charset=utf-8'});res.end(fs.readFileSync(path.join(__dirname,'index.html')))}}).listen(port,()=>console.log('listening '+port));
