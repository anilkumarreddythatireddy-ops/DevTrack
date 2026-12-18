import axios from 'axios';
export const TOKEN_KEY = 'devtrack.session';
export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, ''),
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' }
});
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});
api.interceptors.response.use(response => response, error => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const path = error.config?.url || '';
  if (error.response?.status === 401 && token && error.config?.headers?.Authorization === 'Bearer ' + token &&
      !['/auth/login','/auth/register'].includes(path)) {
    sessionStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event('devtrack:expired'));
  }
  return Promise.reject(error);
});
export function errorMessage(error) {
  if (error.code === 'ECONNABORTED') return 'The request timed out. Check the backend and try again.';
  if (!error.response) return 'Cannot reach DevTrack API. Check that the backend is running and CORS permits this origin.';
  if (error.response.status === 429) return 'Too many authentication attempts. Please try again later.';
  return error.response.data?.message || 'Something went wrong. Try again.';
}
export const authApi = {
  login: body => api.post('/auth/login',body).then(r=>r.data),
  register: body => api.post('/auth/register',body).then(r=>r.data),
  profile: signal => api.get('/auth/profile',{signal}).then(r=>r.data)
};
export const dashboardApi = signal => api.get('/dashboard',{signal}).then(r=>r.data);
export const resources = {
  list: (type,params={},signal) => api.get('/'+type,{params,signal}).then(r=>r.data),
  get: (type,id,signal) => api.get('/'+type+'/'+id,{signal}).then(r=>r.data),
  create: (type,body) => api.post('/'+type,body).then(r=>r.data),
  update: (type,id,body) => api.patch('/'+type+'/'+id,body).then(r=>r.data),
  remove: (type,id) => api.delete('/'+type+'/'+id).then(r=>r.data)
};
// Project pickers fetch all pages using the backend's bounded page size.
export async function loadProjects(signal) {
  const first = await resources.list('projects',{page:1,limit:100},signal);
  const result = [...first.projects];
  for (let page=2;page<=Math.min(first.totalPages,1000);page++) {
    const data = await resources.list('projects',{page,limit:100},signal);
    result.push(...data.projects);
  }
  return result;
}
