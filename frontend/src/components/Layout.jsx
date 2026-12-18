import {useState,useEffect} from 'react';
import {NavLink,Outlet,useLocation,Link} from 'react-router-dom';
import {LayoutDashboard,FolderKanban,ListChecks,Columns3,Bug,UserRound,LogOut,Sun,Moon,Menu,X,Layers3,ChevronRight} from 'lucide-react';
import {useAuth} from '../context/AuthContext.jsx';
import {useTheme} from '../context/ThemeContext.jsx';
import {initials} from '../utils/data.js';
const links=[['/','Overview',LayoutDashboard],['/projects','Projects',FolderKanban],['/tasks','Tasks',ListChecks],['/kanban','Kanban board',Columns3],['/bugs','Bug tracker',Bug]];
export function Brand(){return <div className="brand"><div className="brand-mark"><Layers3 size={23}/></div><span>dev<span className="brand-accent">track</span><small>DEVELOPER WORKSPACE</small></span></div>;}
export default function Layout(){
  const {user,logout}=useAuth();const {dark,toggle}=useTheme();const [open,setOpen]=useState(false);const location=useLocation();
  useEffect(()=>setOpen(false),[location.pathname]);
  useEffect(()=>{const close=e=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[]);
  const current=location.pathname.startsWith('/projects/')?'Project detail':links.find(([path])=>path===location.pathname)?.[1]||(location.pathname==='/profile'?'Profile':'Workspace');
  return <div className="app-shell">
    {open&&<button className="mobile-overlay" aria-label="Close menu" onClick={()=>setOpen(false)}/>}
    <aside className={'sidebar '+(open?'opened':'')}>
      <Link to="/" className="brand-link"><Brand/></Link>
      <button className="mobile-close icon-btn" aria-label="Close navigation" onClick={()=>setOpen(false)}><X size={20}/></button>
      <div className="nav-caption">WORKSPACE</div>
      <nav aria-label="Workspace navigation">{links.map(([path,title,Icon])=><NavLink key={path} to={path} end={path==='/'} className={({isActive})=>'nav-item '+(isActive?'active':'')}><Icon size={19}/><span>{title}</span></NavLink>)}</nav>
      <div className="nav-caption account-caption">ACCOUNT</div>
      <NavLink to="/profile" className={({isActive})=>'nav-item '+(isActive?'active':'')}><UserRound size={19}/> My profile</NavLink>
      <div className="sidebar-bottom"><div className="sidebar-user"><span className="avatar">{initials(user.name)}</span><div><b>{user.name}</b><small>{user.email}</small></div></div><button className="nav-item logout" onClick={logout}><LogOut size={18}/> Sign out</button></div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div className="breadcrumb"><button className="icon-btn mobile-menu" aria-label="Open navigation" aria-expanded={open} onClick={()=>setOpen(true)}><Menu size={23}/></button><span>Workspace</span><ChevronRight size={15}/><b>{current}</b></div><div className="topbar-actions"><button className="icon-btn" title={dark?'Switch to light mode':'Switch to dark mode'} aria-label={dark?'Switch to light mode':'Switch to dark mode'} onClick={toggle}>{dark?<Sun size={20}/>:<Moon size={20}/>}</button><Link to="/profile" className="avatar header-avatar" aria-label="Your profile">{initials(user.name)}</Link></div></header>
      <main className="main"><Outlet/></main>
      <footer>DevTrack · Developer project management</footer>
    </div>
  </div>
}
