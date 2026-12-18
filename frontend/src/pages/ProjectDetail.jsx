import {Link,useParams,useNavigate} from 'react-router-dom';
import {ArrowLeft,FolderKanban,ListChecks,Bug,CalendarDays,Pencil,Trash2} from 'lucide-react';
import {useState} from 'react';
import {useQuery} from '../utils/hooks.js';
import {resources,errorMessage} from '../services/api.js';
import {displayDate} from '../utils/data.js';
import {PageHeader,Loading,ErrorState,Badge,Progress,Notice} from '../components/ui.jsx';
import ResourceForm from '../components/ResourceForm.jsx';
export default function ProjectDetail(){
  const {id}=useParams();const navigate=useNavigate();const r=useQuery(signal=>resources.get('projects',id,signal),[id]);
  const [edit,setEdit]=useState(false);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState('');const [error,setError]=useState('');
  async function remove(){if(!window.confirm('Permanently delete this project and all its tasks and bugs?'))return;setBusy(true);try{await resources.remove('projects',id);navigate('/projects',{replace:true});}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
  if(r.loading)return <Loading/>;if(r.error)return <><Link className="text-link" to="/projects"><ArrowLeft size={16}/> Projects</Link><ErrorState message={r.error} retry={r.reload}/></>;
  const p=r.data.project;
  return <><Link to="/projects" className="text-link back-link"><ArrowLeft size={17}/> All projects</Link><PageHeader title={p.name} description="Project overview" action={<div className="inline-actions"><button className="btn secondary" disabled={busy} onClick={()=>setEdit(true)}><Pencil size={16}/> Edit</button><button className="btn danger" disabled={busy} onClick={remove}><Trash2 size={16}/> Delete</button></div>}/><Notice text={notice}/><Notice text={error} error/>
  <section className="panel detail-panel"><div className="detail-title"><span className="project-icon"><FolderKanban size={25}/></span><Badge value={p.status}/><Badge value={p.priority}/></div><h2>Description</h2><p>{p.description||'No description added.'}</p><div className="detail-deadline"><CalendarDays size={18}/> {displayDate(p.deadline)}</div><h2>Task completion</h2><Progress value={p.progress}/><p>{p.taskCounts?.completed||0} of {p.taskCounts?.total||0} tasks complete</p></section>
  <div className="detail-links"><Link to={'/tasks?projectId='+id} className="panel detail-link"><ListChecks size={26}/><div><h2>Project tasks</h2><p>Manage and create tasks for this project.</p></div></Link><Link to={'/bugs?projectId='+id} className="panel detail-link"><Bug size={26}/><div><h2>Project bugs</h2><p>View and report issues for this project.</p></div></Link><Link to={'/kanban?projectId='+id} className="panel detail-link"><FolderKanban size={26}/><div><h2>Kanban board</h2><p>Move project tasks between stages.</p></div></Link></div>
  {edit&&<ResourceForm type="projects" item={p} onClose={()=>setEdit(false)} onSaved={m=>{setEdit(false);setNotice(m);r.reload();}}/>}</>;
}
