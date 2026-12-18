import {createContext,useContext,useEffect,useState,useCallback} from 'react';
import {authApi,TOKEN_KEY,errorMessage} from '../services/api.js';
const AuthContext=createContext(null);
export function AuthProvider({children}) {
  const [user,setUser]=useState(null);
  const [loading,setLoading]=useState(true);
  const [restoreError,setRestoreError]=useState('');
  const logout=useCallback(()=>{
    sessionStorage.removeItem(TOKEN_KEY); setUser(null);setRestoreError('');setLoading(false);
  },[]);
  useEffect(()=>{
    const controller=new AbortController();
    window.addEventListener('devtrack:expired',logout);
    if(!sessionStorage.getItem(TOKEN_KEY)) setLoading(false);
    else authApi.profile(controller.signal).then(data=>{if(!controller.signal.aborted)setUser(data.user);})
      .catch(e=>{if(!controller.signal.aborted && e.response?.status!==401)setRestoreError(errorMessage(e));})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>{controller.abort();window.removeEventListener('devtrack:expired',logout);};
  },[logout]);
  async function authenticate(mode,body) {
    const data=await authApi[mode](body);
    sessionStorage.setItem(TOKEN_KEY,data.token);
    setRestoreError('');setUser(data.user);
    return data.user;
  }
  return <AuthContext.Provider value={{user,loading,restoreError,authenticate,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
