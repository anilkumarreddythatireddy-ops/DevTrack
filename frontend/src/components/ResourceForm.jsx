import {useEffect,useRef,useState} from 'react';
import {X} from 'lucide-react';
import {Link} from 'react-router-dom';
import {settings,label,dateInput,makePayload} from '../utils/data.js';
import {resources,errorMessage} from '../services/api.js';
import {Notice} from './ui.jsx';
export default function ResourceForm({type,item,projects=[],defaultProject='',onClose,onSaved}){
  const s=settings[type],editing=Boolean(item),isProject=type==='projects';
  const [form,setForm]=useState(()=>({
    [s.name]:item?.[s.name]||'',description:item?.description||'',status:item?.status||s.defaultStatus,
    [s.level]:item?.[s.level]||'medium',deadline:dateInput(item?.deadline),
    project:item?.project||defaultProject||projects[0]?.id||'',stepsToReproduce:item?.stepsToReproduce||''
  }));
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);const ref=useRef();
  useEffect(()=>{const dialog=ref.current;dialog.showModal();return()=>dialog.close();},[]);
  const change=e=>setForm(f=>({...f,[e.target.name]:e.target.value}));
  async function submit(e){e.preventDefault();if(busy)return;setError('');if(form[s.name].trim().length<3){setError('Enter at least 3 characters for the name or title.');return;}setBusy(true);
    try{const body=makePayload(type,form,editing);await (editing?resources.update(type,item.id,body):resources.create(type,body));onSaved(editing?'Changes saved':label(s.singular)+' created successfully');}
    catch(e){setError(errorMessage(e));}finally{setBusy(false);}
  }
  return <dialog ref={ref} className="modal" aria-labelledby="form-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}}>
    <div className="modal-heading"><div><h2 id="form-title">{editing?'Edit':'New'} {s.singular}</h2><p>{editing?'Update the details of this '+s.singular+'.':'Add a '+s.singular+' to your workspace.'}</p></div><button className="icon-btn" aria-label="Close dialog" disabled={busy} onClick={onClose}><X size={21}/></button></div>
    <form className="modal-form" onSubmit={submit}><Notice text={error} error/>
      <label>{isProject?'Project name':'Title'}<input name={s.name} value={form[s.name]} onChange={change} required minLength={3} maxLength={s.max} placeholder={isProject?'e.g. Developer portal':'e.g. Implement login form'} autoFocus/></label>
      {!isProject&&<label>Project<select aria-label="Project" name="project" value={form.project} onChange={change} disabled={editing} required><option value="">Select a project</option>{editing&&!projects.some(p=>p.id===form.project)&&<option value={form.project}>Existing project</option>}{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>{editing&&<small>Project cannot be changed after creation.</small>}{!editing&&!projects.length&&<small><Link to="/projects?new=1">Create a project first</Link></small>}</label>}
      <label>Description<textarea name="description" rows={3} value={form.description} onChange={change} maxLength={2000} placeholder="Add useful context…"/></label>
      {type==='bugs'&&<label>Steps to reproduce<textarea name="stepsToReproduce" rows={3} value={form.stepsToReproduce} onChange={change} maxLength={3000} placeholder="Describe how to reproduce the issue…"/></label>}
      <div className="form-columns"><label>Status<select aria-label="Status" name="status" value={form.status} onChange={change}>{s.statuses.map(v=><option key={v} value={v}>{label(v)}</option>)}</select></label><label>{label(s.level)}<select aria-label={label(s.level)} name={s.level} value={form[s.level]} onChange={change}>{s.levels.map(v=><option key={v} value={v}>{label(v)}</option>)}</select></label></div>
      <label>Deadline (optional)<input name="deadline" type="date" value={form.deadline} onChange={change}/></label>
      <div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose} disabled={busy}>Cancel</button><button className="btn primary" disabled={busy||(!isProject&&!editing&&!projects.length)}>{busy?'Saving…':editing?'Save changes':'Create '+s.singular}</button></div>
    </form>
  </dialog>;
}
