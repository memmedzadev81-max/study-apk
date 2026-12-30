// Hər dərsdə neçə məşq addımı var və neçəsi edilib
import {store} from './ui.js';import {XL} from './xl_ders.js';import {BI} from './bi_ders.js';import {KOD} from './kod_ders.js';import {GIT} from './git_sim.js';import {TAB} from './tab_sim.js';
export const steps=n=>(XL[n]||BI[n]||GIT[n]||TAB[n])?.p.length||(KOD[n]?1:0);
export const got=n=>(store.get('mesq',{})[n]||[]).filter(x=>x===1).length;
export const passed=n=>!steps(n)||(store.get('mesq',{})[n]||[]).filter(Boolean).length>=steps(n);
