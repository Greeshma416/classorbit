const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;
const sessions = new Map();
const accounts = new Map(); // Demo accounts are reused by normalized roll number.
const subjects = [
 ['25MSHMS401','MEFA','Managerial Economics and Financial Analysis','Mrs. T. Hima Bindu','199'],
 ['25MMABS402','SMDS','Statistical Methods for Data Science','Mrs. A. S. Lavanya','1631'],
 ['25MAIPC301','AI','Artificial Intelligence','Mr. G. Raviteja','1400'],
 ['25MADPC401','IDS','Introduction to Data Science','Mr. P. Rohith','1551'],
 ['25MECES302','DLCO','Digital Logic & Computer Organization','Dr. Anilkumar P','69'],
 ['25MADPC402','AI LAB','Artificial Intelligence Lab','Mr. A. Venkata Ramana; Mr. G. Raviteja','1234; 1400'],
 ['25MADPC403','DSP LAB','Data Science using Python Lab','Mrs. K. Sireesha; Mr. P. Rohith','1450; 1551'],
 ['ADD-ON','FSD-I','Full Stack Development-I','Mr. A. Venkata Ramana; Mrs. M. Mounika','1234; 1610'],
 ['—','AIT&A','AI Tools & Applications','Dr. K. Lokesh; Mr. P. Rohith','104; 1551'],
 ['25MSHMS404','DTI','Design Thinking & Innovation','Mr. Uday Kiran Reddy','1671'],
 ['25MTPSC401','APT','Aptitude','Mr. H. Yasin','1646'],
 ['25MTPSC401','RESO','Reasoning','Mr. Jayachandra','1114'],
 ['25MTPSC401','COMM','Communication','Mr. M. Sasikumar','1663'],
 ['25MTPSC401','TECH','Technical','Mr. M. Karthik','1407']
].map((r,i)=>({id:i+1,code:r[0],short:r[1],name:r[2],faculty:r[3],employeeIds:r[4],progress:0,sort_order:i+1}));
let notes=[], tasks=[], announcements=[{id:1,title:'Welcome to ClassOrbit',body:'Your shared class learning space is ready. Explore your timetable, subjects and learning resources.',date:new Date().toLocaleDateString('en-IN')}], nextId=1;
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
const readBody=req=>new Promise((resolve,reject)=>{let raw='';req.on('data',c=>{raw+=c;if(raw.length>5e6)reject(new Error('Request too large'));});req.on('end',()=>{try{resolve(raw?JSON.parse(raw):{});}catch{reject(new Error('Invalid JSON'));}});});
const userFor=req=>sessions.get((req.headers.authorization||'').replace(/^Bearer\s+/i,''));
const mime=f=>({'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.pdf':'application/pdf','.ppt':'application/vnd.ms-powerpoint','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation','.doc':'application/msword','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.txt':'text/plain','.mp4':'video/mp4','.webm':'video/webm','.ico':'image/x-icon'}[path.extname(f).toLowerCase()]||'application/octet-stream');
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'); const p=url.pathname;
  if(p==='/api/health') return json(res,200,{status:'ok',app:'ClassOrbit Demo',mode:'prototype',database:'local-memory'});
  if(p==='/api/auth/login'&&req.method==='POST'){const b=await readBody(req),name=String(b.name||'').trim(),rollNumber=String(b.rollNumber||'').trim();if(!name||!rollNumber)return json(res,400,{error:'Enter your name and roll number.'});if(name.length>100||rollNumber.length>40)return json(res,400,{error:'Name or roll number is too long.'});const accountKey=rollNumber.toLocaleLowerCase('en-US'),user=accounts.get(accountKey)||{id:crypto.randomUUID(),name,rollNumber};user.name=name;user.rollNumber=rollNumber;accounts.set(accountKey,user);const token=crypto.randomBytes(24).toString('hex');sessions.set(token,user);return json(res,200,{token,user});}
  if(p==='/api/auth/logout'&&req.method==='POST'){const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');sessions.delete(token);return json(res,200,{success:true});}
  if(p.startsWith('/api/')){const user=userFor(req);if(!user)return json(res,401,{error:'Please log in to continue.'});
   if(p==='/api/me')return json(res,200,{user});
   if(p==='/api/subjects')return json(res,200,subjects);
   if(p==='/api/notes'&&req.method==='GET')return json(res,200,notes);
   if(p==='/api/notes'&&req.method==='POST'){const b=await readBody(req),title=String(b.title||'').trim();if(!title)return json(res,400,{error:'A resource title is required.'});if(title.length>180)return json(res,400,{error:'Resource title is too long.'});let resourceUrl=String(b.url||'').trim(),storedFileName='';if(resourceUrl){try{const parsed=new URL(resourceUrl,'http://localhost');if(!['http:','https:'].includes(parsed.protocol)||(!resourceUrl.startsWith('/uploads/')&& !/^https?:\/\//i.test(resourceUrl)))throw new Error();}catch{return json(res,400,{error:'Use a valid http or https resource URL.'});}}
    if(b.fileData){const match=String(b.fileData).match(/^data:([\w.+-]+\/[\w.+-]+);base64,([A-Za-z0-9+/=]+)$/);if(!match)return json(res,400,{error:'Invalid uploaded file.'});const allowed={ 'application/pdf':'.pdf','application/vnd.ms-powerpoint':'.ppt','application/vnd.openxmlformats-officedocument.presentationml.presentation':'.pptx','application/msword':'.doc','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'.docx','text/plain':'.txt','image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp','image/gif':'.gif','video/mp4':'.mp4','video/webm':'.webm'};const ext=allowed[match[1]];if(!ext)return json(res,400,{error:'File type not supported.'});const bytes=Buffer.from(match[2],'base64');if(bytes.length>3*1024*1024)return json(res,413,{error:'File must be 3 MB or smaller.'});const dir=path.join(ROOT,'uploads');fs.mkdirSync(dir,{recursive:true});storedFileName=crypto.randomUUID()+ext;fs.writeFileSync(path.join(dir,storedFileName),bytes);resourceUrl='/uploads/'+storedFileName;}
    const n={id:nextId++,title,subject:String(b.subject||'General').trim(),type:b.type||'Class notes',url:resourceUrl,fileName:b.fileName||'',description:b.description||'',date:new Date().toLocaleDateString('en-IN'),by:user.name};notes.unshift(n);return json(res,201,n);}
   if(p==='/api/tasks'&&req.method==='GET')return json(res,200,tasks.filter(t=>t.userId===user.id));
   if(p==='/api/tasks'&&req.method==='POST'){const b=await readBody(req),title=String(b.title||'').trim();if(!title)return json(res,400,{error:'A task title is required.'});if(title.length>180)return json(res,400,{error:'Task title is too long.'});const t={id:nextId++,title,due:b.due||null,done:false,userId:user.id};tasks.unshift(t);return json(res,201,t);}
   const taskMatch=p.match(/^\/api\/tasks\/(\d+)$/);if(taskMatch&&req.method==='PATCH'){const b=await readBody(req),t=tasks.find(x=>x.id===Number(taskMatch[1])&&x.userId===user.id);if(!t)return json(res,404,{error:'Task not found.'});t.done=!!b.done;return json(res,200,t);}
   if(taskMatch&&req.method==='DELETE'){tasks=tasks.filter(x=>!(x.id===Number(taskMatch[1])&&x.userId===user.id));return json(res,200,{success:true});}
   if(p==='/api/announcements'&&req.method==='GET')return json(res,200,announcements);
   if(p==='/api/announcements'&&req.method==='POST'){const b=await readBody(req),title=String(b.title||'').trim(),body=String(b.body||'').trim();if(!title||!body)return json(res,400,{error:'A post title and message are required.'});const post={id:nextId++,title,body,date:new Date().toLocaleDateString('en-IN'),by:user.name};announcements.unshift(post);return json(res,201,post);}
   if(p==='/api/performance'){const mine=tasks.filter(t=>t.userId===user.id),done=mine.filter(t=>t.done).length;return json(res,200,{overallProgress:mine.length?Math.round(done/mine.length*100):0,studyStreak:0,tasksCompleted:done,totalTasks:mine.length,weeklyActivity:[25,38,32,55,48,66,42]});}
   if(p==='/api/ai/ask'&&req.method==='POST'){const b=await readBody(req),q=String(b.question||'').trim();if(!q)return json(res,400,{error:'Type a question first.'});return json(res,200,{answer:`Let's study this step by step:\n\n${q}\n\n1. Start with the definition and key terms.\n2. Understand the concept with a simple example.\n3. Write the important points in your own words.\n4. Test yourself with a few questions.\n\nThis is the built-in ClassOrbit demo assistant. Connect an AI provider to enable live AI responses.`});}
   return json(res,404,{error:'API route not found.'});
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed.'});let decoded;try{decoded=decodeURIComponent(p);}catch{return json(res,400,{error:'Invalid URL path.'});}let file=path.resolve(ROOT,'.'+(decoded==='/'?'/index.html':decoded));if(file!==ROOT&&!file.startsWith(ROOT+path.sep))return json(res,403,{error:'Forbidden'});if(!fs.existsSync(file)||fs.statSync(file).isDirectory())file=path.join(ROOT,'index.html');res.writeHead(200,{'Content-Type':mime(file)});if(req.method==='HEAD')return res.end();const stream=fs.createReadStream(file);stream.on('error',()=>{if(!res.headersSent)json(res,500,{error:'Unable to read requested file.'});else res.destroy();});stream.pipe(res);
 }catch(e){json(res,500,{error:e.message||'Server error'});}
});
server.listen(PORT, '0.0.0.0', ()=>console.log(`ClassOrbit running on port ${PORT}`));
