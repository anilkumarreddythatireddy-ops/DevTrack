// Optional mock-API smoke test. Requires Playwright and a running Vite server.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:980}});page.setDefaultTimeout(8000);
const failures=[];page.on('pageerror',e=>failures.push(e.message));let user={id:'507f1f77bcf86cd799439001',name:'Anil Kumar',email:'anil@example.com'};const db={projects:[],tasks:[],bugs:[]};let i=1;
function project(p){const t=db.tasks.filter(t=>t.project===p.id);return {...p,progress:t.length?Math.round(100*t.filter(t=>t.status==='completed').length/t.length):0,taskCounts:{total:t.length,completed:t.filter(t=>t.status==='completed').length}}}
function counts(type,states){return Object.fromEntries(states.map(s=>[s,db[type].filter(p=>p.status===s).length]));}
await page.route('http://localhost:5000/api/**',async route=>{
 const req=route.request();const url=new URL(req.url());const [, ,type,id]=url.pathname.split('/');const method=req.method();const headers={'access-control-allow-origin':'http://localhost:5173','access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-allow-headers':'authorization,content-type'};function send(x,status=200){return route.fulfill({status,headers,json:{success:status<400,...x}})};
 if(method==='OPTIONS')return route.fulfill({status:204,headers});
 if(type==='auth'&&(id==='register'||id==='login')){const d=req.postDataJSON();if(id==='register')user={...user,name:d.name,email:d.email};return send({user,token:'mock-test-jwt'},id==='register'?201:200)}
 if(req.headers().authorization!=='Bearer mock-test-jwt')return send({message:'Authentication token is required'},401);
 if(type==='auth')return send({user});
 if(type==='dashboard'){const t=counts('tasks',['todo','in-progress','completed']),b=counts('bugs',['open','in-progress','resolved','closed']),p=counts('projects',['planning','in-progress','completed','on-hold']);return send({stats:{totalProjects:db.projects.length,completedProjects:p.completed,totalTasks:db.tasks.length,completedTasks:t.completed,pendingTasks:t.todo+t['in-progress'],totalBugs:db.bugs.length,openBugs:b.open+b['in-progress'],resolvedBugs:b.resolved+b.closed,overdueTasks:0,overdueBugs:0,overallProgress:db.tasks.length?Math.round(t.completed/db.tasks.length*100):0},projectsByStatus:p,tasksByStatus:t,bugsByStatus:b,bugsBySeverity:Object.fromEntries(['low','medium','high','critical'].map(s=>[s,db.bugs.filter(b=>b.severity===s).length])),recentProjects:db.projects.map(project)})}
 const list=db[type];if(!list)return send({message:'Not found'},404);
 const map=p=>type==='projects'?project(p):p;
 if(method==='POST'){const d=req.postDataJSON();const row={...d,id:(i++).toString(16).padStart(24,'0'),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};list.push(row);return send({[type.slice(0,-1)]:map(row)},201)}
 if(id){const item=list.find(x=>x.id===id);if(!item)return send({message:'Not found'},404);if(method==='PATCH')Object.assign(item,req.postDataJSON());if(method==='DELETE'){list.splice(list.indexOf(item),1);if(type==='projects'){db.tasks=db.tasks.filter(t=>t.project!==id);db.bugs=db.bugs.filter(t=>t.project!==id)}return send({message:'Deleted'})}return send({[type.slice(0,-1)]:map(item)})}
 const filtered=list.filter(p=>['status','priority','severity'].every(k=>!url.searchParams.get(k)||p[k]===url.searchParams.get(k))&&(!url.searchParams.get('projectId')||p.project===url.searchParams.get('projectId'))&&(!url.searchParams.get('search')||((p.name||p.title)+' '+p.description).toLowerCase().includes(url.searchParams.get('search').toLowerCase())));
 return send({[type]:filtered.map(map),total:filtered.length,page:1,limit:12,totalPages:Math.ceil(filtered.length/12)});
});
const click=name=>page.getByRole('button',{name,exact:true}).first().click();
const nav=name=>page.getByRole('navigation').getByRole('link',{name,exact:true}).click();
await page.goto('http://localhost:5173/#/projects');await page.getByRole('heading',{name:'Welcome back'}).waitFor();

await page.getByRole('link',{name:'Create an account'}).click();await page.getByRole('textbox',{name:'Full name'}).fill('Anil Kumar');await page.getByRole('textbox',{name:'Email address'}).fill('anil@example.com');await page.locator('input[name=password]').fill('DevTrackDemo2027!');await click('Create account');
await page.getByRole('heading',{name:'Good to see you, Anil.'}).waitFor();
await nav('Projects');await click('New project');await page.getByRole('textbox',{name:'Project name'}).fill('DevTrack demo project');await page.getByRole('textbox',{name:'Description'}).fill('Demonstrate the complete project workflow.');await click('Create project');
await page.getByRole('link',{name:'DevTrack demo project'}).waitFor();assert.equal(db.projects.length,1);
await nav('Tasks');await click('New task');await page.getByRole('textbox',{name:'Title'}).fill('Develop login module');await click('Create task');await page.getByRole('button',{name:'Develop login module',exact:true}).waitFor();
await nav('Kanban board');await page.getByRole('heading',{name:'Develop login module',exact:true}).waitFor();await page.getByLabel('Move Develop login module to status').selectOption('completed');await page.getByText('Task moved to Completed',{exact:true}).waitFor();assert.equal(db.tasks[0].status,'completed');
await nav('Bug tracker');await click('New bug');await page.getByRole('textbox',{name:'Title'}).fill('Incorrect login warning');await page.getByLabel('Severity',{exact:true}).selectOption('critical');await click('Create bug');await page.getByRole('button',{name:'Incorrect login warning',exact:true}).waitFor();
await page.getByRole('button',{name:'Edit Incorrect login warning'}).click();await page.getByLabel('Status',{exact:true}).selectOption('resolved');await click('Save changes');await page.getByText('Changes saved',{exact:true}).waitFor();assert.equal(db.bugs[0].status,'resolved');
await nav('Overview');await page.getByRole('heading',{name:'Recent projects'}).waitFor();
await click('Switch to dark mode');assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
await page.reload();await page.getByRole('heading',{name:'Recent projects'}).waitFor();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
await page.setViewportSize({width:390,height:844});await click('Open navigation');await nav('Projects');await page.getByRole('link',{name:'DevTrack demo project'}).waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
await page.getByRole('link',{name:'DevTrack demo project'}).click();await page.getByRole('heading',{name:'Task completion'}).waitFor();page.once('dialog',d=>d.accept());await click('Delete');await page.getByRole('heading',{name:'Projects',exact:true}).waitFor();assert.equal(db.projects.length,0);assert.equal(db.tasks.length,0);
await click('Open navigation');await click('Sign out');await page.getByRole('heading',{name:'Welcome back'}).waitFor();await page.getByRole('textbox',{name:'Email address'}).fill('anil@example.com');await page.locator('input[name=password]').fill('DevTrackDemo2027!');await click('Sign in');await page.getByRole('heading',{name:'Recent projects'}).waitFor();
assert.deepEqual(failures,[]);console.log('PASS: protected route, registration, CRUD forms, Kanban move, bug edit, dashboard, dark mode persistence, mobile navigation, cascade API call, logout and login; no page errors (mock API).');
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
