import {useState,useEffect} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Plus,GripVertical,CalendarDays,ArrowRight,Pencil} from 'lucide-react';
import {resources,errorMessage} from '../services/api.js';
import {useQuery,useProjectOptions} from '../utils/hooks.js';
import {label,displayDate} from '../utils/data.js';
import {PageHeader,Loading,ErrorState,Badge,Notice,Pagination} from '../components/ui.jsx';
import ResourceForm from '../components/ResourceForm.jsx';
const statuses=['todo','in-progress','completed'];
function Column({status,projectId,revision,onMove,onEdit,moving,projectNames}){
  const [page,setPage]=useState(1);const [hover,setHover]=useState(false);
  useEffect(()=>setPage(1),[projectId]);
  const r=useQuery(signal=>resources.list('tasks',{status,...(projectId?{projectId}:{}),page,limit:12},signal),[status,projectId,page,revision]);
  useEffect(()=>{if(r.data&&r.data.tasks.length===0&&page>1)setPage(p=>p-1);},[r.data,page]);
  return <section className={'kanban-column '+(hover?'drop-ready':'')} onDragOver={e=>{e.preventDefault();if(!moving){e.dataTransfer.dropEffect='move';setHover(true)}}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget))setHover(false)}} onDrop={e=>{e.preventDefault();setHover(false);const id=e.dataTransfer.getData('text/plain');if(/^[a-fA-F0-9]{24}$/.test(id))onMove(id,status);}}>
    <header><span className={'kanban-dot '+status}/><h2>{label(status)}</h2><span className="column-count">{r.data?.total??'–'}</span></header>
    {r.loading?<Loading/>:r.error?<ErrorState message={r.error} retry={r.reload}/>:r.data.tasks.length===0?<div className="column-empty">No tasks in this stage</div>:r.data.tasks.map(t=><article key={t.id} className="kanban-card" draggable={!moving} onDragStart={e=>{e.dataTransfer.setData('text/plain',t.id);e.dataTransfer.effectAllowed='move'}}>
      <div className="kanban-card-top"><Badge value={t.priority}/><GripVertical size={17} className="muted"/></div><h3>{t.title}</h3><small>{projectNames[t.project]||'Project'}</small>{t.description&&<p>{t.description}</p>}
      <div className="kanban-date"><CalendarDays size={15}/>{displayDate(t.deadline)}</div><div className="kanban-actions"><select aria-label={'Move '+t.title+' to status'} value={t.status} disabled={moving} onChange={e=>onMove(t.id,e.target.value)}>{statuses.map(s=><option key={s} value={s}>{label(s)}</option>)}</select><button className="icon-btn" aria-label={'Edit '+t.title} disabled={moving} onClick={()=>onEdit(t)}><Pencil size={16}/></button></div>
    </article>)}
    {r.data&&r.data.totalPages>1&&<Pagination page={page} totalPages={r.data.totalPages} total={r.data.total} onPage={setPage}/>}
  </section>;
}
export default function Kanban(){
  const [params,setParams]=useSearchParams();const projectId=params.get('projectId')||'';const [revision,setRevision]=useState(0);const [moving,setMoving]=useState(false);const [notice,setNotice]=useState('');const [error,setError]=useState('');const [modal,setModal]=useState(null);
  const options=useProjectOptions();const projects=options.data||[];const names=Object.fromEntries(projects.map(x=>[x.id,x.name]));
  async function move(id,status){if(moving)return;setMoving(true);setError('');setNotice('');try{await resources.update('tasks',id,{status});setNotice('Task moved to '+label(status));setRevision(v=>v+1);}catch(e){setError(errorMessage(e));}finally{setMoving(false);}}
  return <><PageHeader title="Kanban board" description="Drag tasks between stages or use each card’s status selector." action={<button className="btn primary" disabled={options.loading||!!options.error||moving} onClick={()=>setModal({item:null})}><Plus size={18}/> New task</button>}/><Notice text={notice}/><Notice text={error} error/>{options.error&&<ErrorState message={options.error} retry={options.reload}/>}<div className="toolbar"><select aria-label="Filter Kanban project" value={projectId} onChange={e=>setParams(e.target.value?{projectId:e.target.value}:{})}><option value="">All projects</option>{projectId&&!projects.some(p=>p.id===projectId)&&<option value={projectId}>Selected project</option>}{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><span className="board-hint">To do <ArrowRight size={14}/> In progress <ArrowRight size={14}/> Completed</span></div>
  <div className="kanban-grid">{statuses.map(status=><Column key={status+'-'+projectId} status={status} projectId={projectId} revision={revision} moving={moving} onMove={move} projectNames={names} onEdit={item=>setModal({item})}/>)}</div>
  {modal&&<ResourceForm type="tasks" projects={projects} item={modal.item} defaultProject={projectId} onClose={()=>setModal(null)} onSaved={m=>{setModal(null);setNotice(m);setRevision(v=>v+1);}}/>}</>;
}
