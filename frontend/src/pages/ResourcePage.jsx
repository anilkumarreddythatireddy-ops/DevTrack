import {useEffect,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Plus,Search,Pencil,Trash2,FolderKanban,ListChecks,Bug,CalendarDays,ArrowRight,RefreshCw} from 'lucide-react';
import {resources,loadProjects,errorMessage} from '../services/api.js';
import {useQuery,useDebounce} from '../utils/hooks.js';
import {settings,label,displayDate,listParams} from '../utils/data.js';
import {PageHeader,Progress,Badge,Loading,ErrorState,Empty,Pagination,Notice} from '../components/ui.jsx';
import ResourceForm from '../components/ResourceForm.jsx';

function ProjectCard({item,onEdit,onDelete,busy}){
  return <article className="project-card"><div className="project-top"><span className="project-icon"><FolderKanban size={24}/></span><Badge value={item.status}/></div><Link className="project-name" to={'/projects/'+item.id}>{item.name}</Link><p className="project-description">{item.description||'No description added.'}</p><div className="project-progress"><div><span>Task completion</span><span>{item.taskCounts?.completed||0}/{item.taskCounts?.total||0} tasks</span></div><Progress value={item.progress}/></div><div className="project-meta"><Badge value={item.priority}/><span><CalendarDays size={16}/>{displayDate(item.deadline)}</span></div><div className="project-bottom"><Link className="text-link" to={'/projects/'+item.id}>Open project <ArrowRight size={15}/></Link><div><button className="icon-btn" aria-label={'Edit '+item.name} disabled={busy} onClick={()=>onEdit(item)}><Pencil size={17}/></button><button className="icon-btn danger-icon" aria-label={'Delete '+item.name} disabled={busy} onClick={()=>onDelete(item)}><Trash2 size={17}/></button></div></div></article>;
}
export default function ResourcePage({type}){
  const s=settings[type];const isProject=type==='projects';const [params,setParams]=useSearchParams();
  const projectId=isProject?'':params.get('projectId')||'';
  const [search,setSearch]=useState('');const keyword=useDebounce(search);const [status,setStatus]=useState('');const [level,setLevel]=useState('');const [page,setPage]=useState(1);
  const [modal,setModal]=useState(params.get('new')==='1'?{item:null}:null);const [notice,setNotice]=useState('');const [mutationError,setMutationError]=useState('');const [busy,setBusy]=useState(false);
  const options=useQuery(signal=>isProject?Promise.resolve([]):loadProjects(signal),[type]);
  const result=useQuery(signal=>resources.list(type,listParams({search:keyword,status,[s.level]:level,projectId},page),signal),[type,keyword,status,level,projectId,page]);
  useEffect(()=>{setPage(1);},[keyword,status,level,projectId]);
  useEffect(()=>{if(params.get('new')==='1'){setModal({item:null});const next=new URLSearchParams(params);next.delete('new');setParams(next,{replace:true});}},[params,setParams]);
  function start(item=null){setNotice('');setMutationError('');setModal({item});}
  function saved(message){setModal(null);setNotice(message);setMutationError('');result.reload();}
  async function remove(item){
    if(busy)return;
    if(!window.confirm(isProject?'Delete "'+item.name+'"? This permanently deletes its tasks and bugs as well.':'Permanently delete "'+item.title+'"?'))return;
    setBusy(true);setNotice('');setMutationError('');
    try{await resources.remove(type,item.id);setNotice(label(s.singular)+' deleted');if(result.data?.[type]?.length===1&&page>1)setPage(p=>p-1);else result.reload();}
    catch(e){setMutationError(errorMessage(e));}finally{setBusy(false);}
  }
  const items=result.data?.[type]||[], projects=options.data||[], projectNames=Object.fromEntries(projects.map(p=>[p.id,p.name]));
  const setProject=id=>{const next=new URLSearchParams(params);if(id)next.set('projectId',id);else next.delete('projectId');setParams(next);};
  const desc={projects:'Organize your development initiatives and track their progress.',tasks:'Plan work, prioritize deadlines and manage your tasks.',bugs:'Track software defects from discovery to resolution.'}[type];
  return <>
    <PageHeader title={s.title} description={desc} action={<button className="btn primary" onClick={()=>start()} disabled={!isProject&&(options.loading||!!options.error)}><Plus size={18}/> New {s.singular}</button>}/>
    <Notice text={notice}/><Notice text={mutationError} error/>
    <div className="toolbar"><label className="search-field"><Search size={18}/><input aria-label={'Search '+type} placeholder={'Search '+type+'…'} value={search} maxLength={100} onChange={e=>setSearch(e.target.value)}/></label><div className="filter-group"><select aria-label="Filter status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{s.statuses.map(v=><option key={v} value={v}>{label(v)}</option>)}</select><select aria-label={'Filter '+s.level} value={level} onChange={e=>setLevel(e.target.value)}><option value="">All {s.level==='severity'?'severities':'priorities'}</option>{s.levels.map(v=><option key={v} value={v}>{label(v)}</option>)}</select>{!isProject&&<select aria-label="Filter project" value={projectId} onChange={e=>setProject(e.target.value)}><option value="">All projects</option>{projectId&&!projects.some(p=>p.id===projectId)&&<option value={projectId}>Selected project</option>}{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>}<button className="icon-btn refresh-button" title="Refresh" aria-label="Refresh list" onClick={()=>{result.reload();options.reload()}}><RefreshCw size={18}/></button></div></div>
    {!isProject&&options.error&&<ErrorState message={options.error} retry={options.reload}/>}
    {result.loading?<Loading/>:result.error?<ErrorState message={result.error} retry={result.reload}/>:items.length===0?<Empty title={'No '+type+' found'} message={search||status||level||projectId?'Try changing your filters.':isProject?'Create a project to start organizing your work.':'Create a '+s.singular+' to get started.'} action={<button className="btn secondary" onClick={()=>start()} disabled={!isProject&&(options.loading||!!options.error)}><Plus size={17}/> New {s.singular}</button>}/>:isProject?<div className="project-grid">{items.map(item=><ProjectCard key={item.id} item={item} onEdit={start} onDelete={remove} busy={busy}/>)}</div>:<div className="panel list-panel"><div className="table-scroll"><table><thead><tr><th>{type==='tasks'?'Task':'Bug'}</th><th>Project</th><th>Status</th><th>{label(s.level)}</th><th>Deadline</th><th>Actions</th></tr></thead><tbody>{items.map(item=><tr key={item.id}><td><div className="item-title"><span className={'row-icon '+(type==='bugs'?'bug-icon':'')}>{type==='bugs'?<Bug size={18}/>:<ListChecks size={18}/>}</span><div><button className="plain-title" onClick={()=>start(item)} disabled={busy}>{item.title}</button><small>{item.description||'No description'}</small></div></div></td><td><Link className="table-project" to={'/projects/'+item.project}>{projectNames[item.project]||'View project'}</Link></td><td><Badge value={item.status}/></td><td><Badge value={item[s.level]}/></td><td>{displayDate(item.deadline)}</td><td><div className="table-actions"><button className="icon-btn" aria-label={'Edit '+item.title} onClick={()=>start(item)} disabled={busy}><Pencil size={17}/></button><button className="icon-btn danger-icon" aria-label={'Delete '+item.title} onClick={()=>remove(item)} disabled={busy}><Trash2 size={17}/></button></div></td></tr>)}</tbody></table></div></div>}
    {result.data&&<Pagination page={page} totalPages={result.data.totalPages} total={result.data.total} onPage={setPage}/>}
    {modal&&(isProject||(!options.loading&&!options.error))&&<ResourceForm type={type} item={modal.item} projects={projects} defaultProject={projectId} onClose={()=>setModal(null)} onSaved={saved}/>}
  </>;
}
