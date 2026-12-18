import {Link} from 'react-router-dom';
import {FolderKanban,ListChecks,CheckCircle2,Bug,ArrowUpRight,ArrowRight,CalendarClock,Plus} from 'lucide-react';
import {useAuth} from '../context/AuthContext.jsx';
import {dashboardApi} from '../services/api.js';
import {useQuery} from '../utils/hooks.js';
import {PageHeader,Progress,Badge,Loading,ErrorState,Empty} from '../components/ui.jsx';
import {label,displayDate} from '../utils/data.js';
const taskColors={'todo':'#e4aa54','in-progress':'#5b8dde','completed':'#30a58e'};
function TaskChart({counts}){
  const data=Object.entries(counts||{});const total=data.reduce((a,[,n])=>a+n,0);let cursor=0;
  const stops=data.map(([key,n])=>{const start=cursor;cursor+=total?n/total*100:0;return (taskColors[key]||'#9aa9b0')+' '+start+'% '+cursor+'%';});
  return <div className="chart-layout"><div className="donut" role="img" aria-label={data.map(([s,n])=>label(s)+': '+n).join(', ')} style={{background:total?'conic-gradient('+stops.join(',')+')':'var(--line)'}}><div><b>{total}</b><small>Total tasks</small></div></div><div className="chart-legend">{data.map(([key,n])=><div key={key}><span className="legend-dot" style={{background:taskColors[key]}}/><span>{label(key)}</span><b>{n}</b></div>)}</div></div>;
}
function SeverityChart({counts}){const max=Math.max(1,...Object.values(counts||{}));return <div className="severity-chart">{['critical','high','medium','low'].map(s=><div className="severity-row" key={s}><span>{label(s)}</span><div><i className={'bar-'+s} style={{width:(counts?.[s]||0)/max*100+'%'}}/></div><b>{counts?.[s]||0}</b></div>)}</div>;}
export default function Dashboard(){
  const {user}=useAuth();const {data,loading,error,reload}=useQuery(dashboardApi,[]);
  if(loading)return <Loading/>;if(error)return <ErrorState message={error} retry={reload}/>;
  const s=data.stats;
  const metrics=[['Total projects',s.totalProjects,FolderKanban,'teal','/projects',s.completedProjects+' completed'],['Total tasks',s.totalTasks,ListChecks,'blue','/tasks',s.pendingTasks+' outstanding'],['Completed tasks',s.completedTasks,CheckCircle2,'green','/kanban',s.overallProgress+'% overall completion'],['Open bugs',s.openBugs,Bug,'rose','/bugs',s.resolvedBugs+' resolved or closed']];
  return <>
    <PageHeader title={'Good to see you, '+user.name.split(' ')[0]+'.'} description="Here’s what’s happening across your development workspace." action={<Link className="btn primary" to="/projects?new=1"><Plus size={18}/> New project</Link>}/>
    <div className="metric-grid">{metrics.map(([title,n,Icon,color,to,detail])=><Link key={title} to={to} className="metric-card"><div className="metric-top"><div className={'metric-icon '+color}><Icon size={22}/></div><ArrowUpRight size={17}/></div><p>{title}</p><strong>{n}</strong><small>{detail}</small></Link>)}</div>
    <div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><h2>Task distribution</h2><p>Current Kanban status</p></div><Link to="/kanban" className="text-link">Board <ArrowRight size={16}/></Link></div><TaskChart counts={data.tasksByStatus}/><div className="chart-bottom"><span>Overall task completion</span><Progress value={s.overallProgress}/></div></section><section className="panel"><div className="panel-heading"><div><h2>Bug severity</h2><p>All reported bugs</p></div><Link className="text-link" to="/bugs">View bugs <ArrowRight size={16}/></Link></div><SeverityChart counts={data.bugsBySeverity}/><div className="chart-bottom"><CalendarClock size={18}/><span>{s.overdueTasks} overdue tasks · {s.overdueBugs} overdue bugs</span></div></section></div>
    <section className="panel recent"><div className="panel-heading"><div><h2>Recent projects</h2><p>Track the progress of your latest work.</p></div><Link to="/projects" className="text-link">All projects <ArrowRight size={16}/></Link></div>{data.recentProjects.length===0?<Empty title="Create your first project" message="Add tasks and report bugs to start seeing progress." action={<Link className="btn primary" to="/projects?new=1"><Plus size={18}/> New project</Link>}/>:<div className="table-scroll"><table><thead><tr><th>Project</th><th>Status</th><th>Progress</th><th>Deadline</th><th>Priority</th></tr></thead><tbody>{data.recentProjects.map(p=><tr key={p.id}><td><Link className="table-name" to={'/projects/'+p.id}><span className="row-icon"><FolderKanban size={18}/></span>{p.name}</Link></td><td><Badge value={p.status}/></td><td><Progress value={p.progress}/></td><td>{displayDate(p.deadline)}</td><td><Badge value={p.priority}/></td></tr>)}</tbody></table></div>}</section>
  </>;
}
