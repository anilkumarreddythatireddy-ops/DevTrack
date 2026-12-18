import {useState} from 'react';
import {Link,Navigate,useNavigate} from 'react-router-dom';
import {ArrowRight,Eye,EyeOff,Check,Layers3,Moon,Sun} from 'lucide-react';
import {useAuth} from '../context/AuthContext.jsx';
import {useTheme} from '../context/ThemeContext.jsx';
import {Brand} from '../components/Layout.jsx';
import {Notice} from '../components/ui.jsx';
import {passwordBytes} from '../utils/data.js';
import {errorMessage} from '../services/api.js';
export default function AuthPage({register=false}){
  const {user,authenticate}=useAuth();const {dark,toggle}=useTheme();const navigate=useNavigate();
  const [form,setForm]=useState({name:'',email:'',password:''});
  const [visible,setVisible]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const change=e=>setForm(f=>({...f,[e.target.name]:e.target.value}));
  async function submit(e){
    e.preventDefault();if(busy)return;setError('');
    if(register&&(form.name.trim().length<2||form.password.length<12||passwordBytes(form.password)>72)){setError('Use a name of 2–80 characters and a password of at least 12 characters (maximum 72 UTF-8 bytes).');return;}
    setBusy(true);
    try{await authenticate(register?'register':'login',register?{name:form.name.trim(),email:form.email.trim(),password:form.password}:{email:form.email.trim(),password:form.password});navigate('/',{replace:true});}
    catch(e){setError(errorMessage(e));}finally{setBusy(false);}
  }
  if(user)return <Navigate to="/" replace/>;
  return <div className="auth-layout">
    <div className="auth-panel"><div className="auth-top"><Brand/><button className="icon-btn" aria-label={dark?'Switch to light mode':'Switch to dark mode'} onClick={toggle}>{dark?<Sun size={20}/>:<Moon size={20}/>}</button></div>
      <div className="auth-form-wrap"><h1>{register?'Create your workspace':'Welcome back'}</h1><p>{register?'Start managing your development projects.':'Sign in to your DevTrack workspace.'}</p><Notice text={error} error/>
        <form onSubmit={submit} className="auth-form">
          {register&&<label>Full name<input name="name" value={form.name} onChange={change} autoComplete="name" required minLength={2} maxLength={80} placeholder="Your full name"/></label>}
          <label>Email address<input type="email" name="email" value={form.email} onChange={change} autoComplete="email" maxLength={254} required placeholder="you@example.com"/></label>
          <label>Password<div className="password-field"><input type={visible?'text':'password'} name="password" value={form.password} onChange={change} autoComplete={register?'new-password':'current-password'} required minLength={register?12:undefined} placeholder={register?'At least 12 characters':'Enter your password'}/><button type="button" className="icon-btn" onClick={()=>setVisible(v=>!v)} aria-label={visible?'Hide password':'Show password'}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>{register&&<small>At least 12 characters, maximum 72 UTF-8 bytes.</small>}</label>
          <button disabled={busy} className="btn primary auth-submit">{busy?'Please wait…':register?'Create account':'Sign in'}<ArrowRight size={18}/></button>
        </form>
        <p className="auth-switch">{register?'Already have an account?':'New to DevTrack?'} <Link to={register?'/login':'/register'}>{register?'Sign in':'Create an account'}</Link></p>
      </div><div className="auth-footer">Your projects. Your workspace.</div>
    </div>
    <div className="auth-hero"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-content"><div className="hero-symbol"><Layers3 size={48}/></div><h2>Build better.<br/>Stay on track.</h2><p>One place for the work that moves your software forward.</p><div className="hero-checks">{['Organize projects and deadlines','Move tasks across your Kanban board','Track bugs from report to resolution'].map(s=><div key={s}><Check size={18}/>{s}</div>)}</div><div className="hero-board" aria-hidden="true">{['To do','In progress','Completed'].map((s,i)=><div key={s}><span className={'hero-dot dot-'+i}/>{s}<div className="hero-card"/><div className="hero-card short"/></div>)}</div></div></div>
  </div>;
}
