export const label = value => ({todo:'To do','in-progress':'In progress','on-hold':'On hold'})[value] || (value ? value[0].toUpperCase()+value.slice(1) : '—');
export const settings = {
  projects:{singular:'project',title:'Projects',name:'name',level:'priority',statuses:['planning','in-progress','completed','on-hold'],levels:['low','medium','high'],defaultStatus:'planning',max:100},
  tasks:{singular:'task',title:'Tasks',name:'title',level:'priority',statuses:['todo','in-progress','completed'],levels:['low','medium','high'],defaultStatus:'todo',max:120},
  bugs:{singular:'bug',title:'Bugs',name:'title',level:'severity',statuses:['open','in-progress','resolved','closed'],levels:['low','medium','high','critical'],defaultStatus:'open',max:120}
};
export const dateInput=value=>value?String(value).slice(0,10):'';
export const displayDate=value=>value?new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value)):'No deadline';
export const passwordBytes=value=>new TextEncoder().encode(value).length;
export const initials=name=>(name||'User').trim().split(/\s+/).slice(0,2).map(p=>p[0].toUpperCase()).join('');
export function makePayload(type,form,editing=false){
  const s=settings[type];
  const body={[s.name]:form[s.name].trim(),description:form.description.trim(),status:form.status,[s.level]:form[s.level],deadline:form.deadline||null};
  if(type!=='projects'&&!editing)body.project=form.project;
  if(type==='bugs')body.stepsToReproduce=form.stepsToReproduce.trim();
  return body;
}
export function listParams(filters,page,limit=12){
  const p={page,limit};
  for(const key of ['search','status','priority','severity','projectId'])if(filters[key])p[key]=filters[key];
  return p;
}
