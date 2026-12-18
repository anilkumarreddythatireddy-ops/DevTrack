import {useEffect,useState,useCallback} from 'react';
import {errorMessage,loadProjects} from '../services/api.js';
export function useQuery(fetcher,deps){
  const [revision,setRevision]=useState(0);
  const [state,setState]=useState({data:null,loading:true,error:''});
  useEffect(()=>{
    const controller=new AbortController();
    setState({data:null,loading:true,error:''});
    fetcher(controller.signal).then(data=>{if(!controller.signal.aborted)setState({data,loading:false,error:''});})
      .catch(error=>{if(!controller.signal.aborted)setState({data:null,loading:false,error:errorMessage(error)});});
    return ()=>controller.abort();
  },[...deps,revision]);
  const reload=useCallback(()=>setRevision(v=>v+1),[]);
  return {...state,reload};
}
export function useProjectOptions(){return useQuery(signal=>loadProjects(signal),[]);}
export function useDebounce(value,delay=300){
  const [stable,setStable]=useState(value);
  useEffect(()=>{const id=setTimeout(()=>setStable(value),delay);return()=>clearTimeout(id);},[value,delay]);
  return stable;
}
