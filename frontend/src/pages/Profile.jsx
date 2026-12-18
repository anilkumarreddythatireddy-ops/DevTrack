import {useAuth} from '../context/AuthContext.jsx';
import {useTheme} from '../context/ThemeContext.jsx';
import {initials} from '../utils/data.js';
import {PageHeader} from '../components/ui.jsx';
import {LogOut,Moon,Sun} from 'lucide-react';
export default function Profile(){const {user,logout}=useAuth();const {dark,toggle}=useTheme();return <><PageHeader title="My profile" description="Manage your workspace session and appearance."/><section className="panel profile-panel"><div className="profile-heading"><span className="avatar profile-avatar">{initials(user.name)}</span><div><h2>{user.name}</h2><p>{user.email}</p></div></div><dl><dt>Full name</dt><dd>{user.name}</dd><dt>Email</dt><dd>{user.email}</dd><dt>Account ID</dt><dd className="break-all">{user.id}</dd></dl><div className="profile-actions"><button className="btn secondary" onClick={toggle}>{dark?<Sun size={18}/>:<Moon size={18}/>} {dark?'Light':'Dark'} mode</button><button className="btn danger" onClick={logout}><LogOut size={18}/> Sign out</button></div></section></>;}
