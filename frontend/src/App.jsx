import {HashRouter,Routes,Route,Navigate,Outlet,Link} from 'react-router-dom';
import {useAuth,AuthProvider} from './context/AuthContext.jsx';
import {ThemeProvider} from './context/ThemeContext.jsx';
import Layout from './components/Layout.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ResourcePage from './pages/ResourcePage.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Kanban from './pages/Kanban.jsx';
import Profile from './pages/Profile.jsx';
import {Loading,ErrorState} from './components/ui.jsx';

function Protected(){
  const {user,loading,restoreError,logout}=useAuth();
  if(loading)return <div className="center-screen"><Loading/></div>;
  if(restoreError)return <div className="center-screen"><ErrorState message={restoreError} retry={()=>window.location.reload()}/><button className="btn secondary" onClick={logout}>Return to sign in</button></div>;
  return user?<Outlet/>:<Navigate to="/login" replace/>;
}
function PublicOnly({register}){const {loading}=useAuth();return loading?<div className="center-screen"><Loading/></div>:<AuthPage register={register}/>;}
function NotFound(){return <div className="state-card"><h1>Page not found</h1><Link to="/" className="btn primary">Back to overview</Link></div>;}
export default function App(){return <ThemeProvider><AuthProvider><HashRouter><Routes>
  <Route path="/login" element={<PublicOnly key="login" register={false}/>}/><Route path="/register" element={<PublicOnly key="register" register/>}/>
  <Route element={<Protected/>}><Route element={<Layout/>}><Route index element={<Dashboard/>}/><Route path="projects" element={<ResourcePage key="projects" type="projects"/>}/><Route path="projects/:id" element={<ProjectDetail/>}/><Route path="tasks" element={<ResourcePage key="tasks" type="tasks"/>}/><Route path="bugs" element={<ResourcePage key="bugs" type="bugs"/>}/><Route path="kanban" element={<Kanban/>}/><Route path="profile" element={<Profile/>}/><Route path="*" element={<NotFound/>}/></Route></Route>
</Routes></HashRouter></AuthProvider></ThemeProvider>;}
