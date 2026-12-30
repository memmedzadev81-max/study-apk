// Server haradadır: kompüterdə server.mjs, internetdəki saytda və telefonda Supabase (supabase/baza.sql).
// URL və açar brauzerə açıq olmalıdır: bu "publishable" açardır, yalnız public.study funksiyasını çağıra bilir.
const URL_='https://anroypcyzgduducrzvoj.supabase.co',KEY='sb_publishable_PTbqeJMvQ6dNfJRoEOi8Gg_VyOzO3Mv';
const ev=['localhost','127.0.0.1','[::1]'].includes(globalThis.location?.hostname??'localhost');
export const BULUD=!ev&&!!URL_&&!!KEY;
const TK='study_token';// "study." ilə başlamır ki, irəliləyişlə birlikdə göndərilməsin
export async function cagir(yol,b,o={}){let r,j;
 if(!BULUD){r=await fetch('/api/acc/'+yol,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),...o}:undefined);j=await r.json().catch(()=>null);if(r.ok&&!j)throw Error('Server yoxdur');j??={};if(!r.ok)throw Object.assign(Error(j.error||'Server cavab vermədi'),{http:r.status});return j}
 const[n,q]=yol.split('?');r=await fetch(URL_+'/rest/v1/rpc/study',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify({n,m:b?'POST':'GET',b:b||Object.fromEntries(new URLSearchParams(q||'')),t:localStorage.getItem(TK)}),...o});
 j=await r.json().catch(()=>null);if(!r.ok||!j)throw Error('Server cavab vermədi');if(j.error)throw Object.assign(Error(j.error),{http:j.http});
 if('$t'in j){if(j.$t)localStorage.setItem(TK,j.$t);else localStorage.removeItem(TK);delete j.$t}return j}
// Ayrıca SQL faylı ilə qurulan əlavələr: supabase/ai.sql (kompüterdə ai.mjs) və supabase/portfel.sql (accounts.mjs)
async function elave(f,yerli,n,b,yox){const r=BULUD?await fetch(URL_+'/rest/v1/rpc/'+f,{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify({n,b,t:localStorage.getItem(TK)})}):await fetch(yerli+n,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
 const j=await r.json().catch(()=>null);if(r.status===404&&(BULUD||!j?.error))throw Object.assign(Error(yox),{qurulmayib:true});if(j?.error)throw Object.assign(Error(j.error),{http:j.http||r.status});if(!r.ok||!j)throw Error('Server cavab vermədi');return j}
export const aiCagir=(n,b={})=>elave('study_ai','/api/ai/',n,b,'AI bazada hələ qurulmayıb'),portfelCagir=(n,b={})=>elave('study_portfel','/api/acc/portfel-',n,b,'Portfel linki bazada hələ qurulmayıb'),
 abuneCagir=async(n,b={})=>{const j=await elave('study_abune','/api/acc/abune-',n,b,'Abunə bazada hələ qurulmayıb');if(j.$t){localStorage.setItem(TK,j.$t);delete j.$t}return j};
