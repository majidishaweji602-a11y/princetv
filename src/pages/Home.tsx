import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsync } from '../lib/useAsync';
import { getCountries, getLiveChannels } from '../services/iptv';
import { useStore } from '../context/Store';
import { ChannelCard, DramaCard } from '../components/Cards';
import { getDramas } from '../services/drama';
import { ErrorState, Skel } from '../components/Ui';

const filters = [
  {id:'all',label:'🌐 All Channels'},
  {id:'TZ',label:'🇹🇿 Tanzania'},
  {id:'sports',label:'⚽ Sports'},
  {id:'news',label:'📰 News'},
  {id:'entertainment',label:'★ Entertainment'},
  {id:'kids',label:'🧒 Kids'},
];

export default function Home() {
  const {isHidden}=useStore();
  const [filter,setFilter]=useState('all');
  const live=useAsync((f)=>getLiveChannels(f),[],'iptv');
  const countries=useAsync((f)=>getCountries(f),[],'iptv');
  const dramas=useAsync((f)=>getDramas(f),[],'dramabox');
  const channels=useMemo(()=> (live.data??[]).filter(c=>!isHidden('channel',c.id)),[live.data,isHidden]);
  const filtered=useMemo(()=>channels.filter(c=>filter==='all'||(filter==='TZ'?c.country==='TZ':c.categories?.includes(filter))),[channels,filter]);
  const recentDramas=(dramas.data??[]).slice(0,8);
  return <div className="prince-page">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-semibold uppercase tracking-[.22em] text-violet-300">Welcome to</p><h1 className="mt-1 text-3xl font-black sm:text-4xl">Prince<span className="text-violet-400">TV</span></h1><p className="mt-1 text-sm text-slate-400">Watch Live • Anytime • Anywhere</p></div><Link to="/live" className="rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-600">Browse Live TV →</Link></div>
    <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-2">{filters.map(f=><button key={f.id} onClick={()=>setFilter(f.id)} className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-bold transition ${filter===f.id?'border-violet-500 bg-violet-700 text-white':'border-violet-400/20 bg-white/[.04] text-slate-300 hover:border-violet-400/60'}`}>{f.label}</button>)}</div>
    <section><div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-extrabold">Live TV Channels</h2><p className="text-xs text-slate-400">{filtered.length} channels available</p></div><Link to="/live" className="text-sm font-bold text-violet-300">See all →</Link></div>
      {live.error&&!live.data?<ErrorState message={live.error.message} onRetry={live.reload}/>:live.loading&&!live.data?<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{Array.from({length:8}).map((_,i)=><Skel key={i} className="aspect-[3/2] w-full"/>)}</div>:filtered.length?<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">{filtered.map(c=><ChannelCard key={c.id} c={c} countries={countries.data} className="w-full border-violet-500/20 bg-[#21104c] text-white"/>)}</div>:<div className="rounded-2xl border border-violet-500/20 bg-white/5 p-8 text-center text-slate-300">No channels found in this category.</div>}
    </section>
    <section className="mt-9"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">Movies & Series</h2><Link to="/dramabox" className="text-sm font-bold text-violet-300">See all →</Link></div>{dramas.loading&&!dramas.data?<Skel className="h-48 w-full"/>:<div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">{recentDramas.map(d=><DramaCard key={d.id} d={d}/>)}</div>}</section>
    <div className="mt-8 rounded-2xl border border-violet-400/20 bg-gradient-to-r from-violet-900 to-indigo-950 p-4 text-center font-bold text-white">🇹🇿 Tanzania Channels Now Available!</div>
  </div>;
}
