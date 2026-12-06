import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Crown, Home, Tv, Clapperboard, Film, Star, History, Settings, Info, Search, RefreshCw, Menu, X } from 'lucide-react';
import { useStore } from '../context/Store';

const items = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/live', label: 'Live TV', icon: Tv },
  { to: '/movies', label: 'Movies', icon: Film },
  { to: '/dramabox', label: 'Series', icon: Clapperboard },
  { to: '/watchlist', label: 'Favorites', icon: Star },
  { to: '/history', label: 'History', icon: History },
  { to: '/admin', label: 'Settings', icon: Settings },
  { to: '/about', label: 'About', icon: Info },
];

function Brand() {
  return <Link to="/" className="flex items-center gap-3 min-w-0">
    <span className="grid h-12 w-12 shrink-0 place-items-center text-violet-400"><Crown size={46} strokeWidth={2.8} /></span>
    <span className="min-w-0"><span className="block text-2xl font-black tracking-tight text-white">Prince<span className="text-violet-400">TV</span></span><span className="block text-xs font-semibold tracking-widest text-violet-200">IPTV PLAYER</span></span>
  </Link>;
}

function SideNav({ close }: { close?: () => void }) {
  return <nav className="space-y-2">{items.map(({to,label,icon:Icon}) => <NavLink key={to} to={to} end={to==='/'} onClick={close} className={({isActive}) => `flex items-center gap-4 rounded-2xl px-4 py-3.5 text-base font-semibold transition ${isActive ? 'bg-violet-700 text-white shadow-lg shadow-violet-950/50' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}><Icon size={23}/>{label}</NavLink>)}</nav>;
}

function Header() {
  const [open,setOpen] = useState(false);
  const {config} = useStore();
  const loc = useLocation();
  useEffect(()=>setOpen(false),[loc.pathname]);
  return <>
    <header className="prince-header sticky top-0 z-40 flex h-[82px] items-center justify-between gap-4 border-b border-violet-500/20 px-4 md:px-7">
      <div className="flex items-center gap-3"><button className="rounded-xl p-2 text-violet-200 md:hidden" onClick={()=>setOpen(!open)} aria-label="Open menu">{open?<X/>:<Menu/>}</button><div className="md:hidden"><Brand/></div><div className="hidden md:block text-sm italic text-violet-100">Watch Live • Anytime • Anywhere</div></div>
      <div className="flex items-center gap-3"><Link to="/search" aria-label="Search" className="rounded-xl p-2 text-white hover:bg-white/10"><Search size={25}/></Link><button onClick={()=>window.location.reload()} aria-label="Refresh" className="rounded-xl p-2 text-white hover:bg-white/10"><RefreshCw size={25}/></button><Link to="/admin" aria-label="Settings" className="rounded-xl p-2 text-white hover:bg-white/10"><Settings size={25}/></Link><div className="hidden border-l border-violet-400/30 pl-5 text-right sm:block"><div className="text-lg font-bold text-white">{new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div><div className="text-xs text-violet-200">{new Date().toLocaleDateString()}</div></div></div>
    </header>
    {config.settings.announcement && <div className="bg-violet-700 px-4 py-2 text-center text-sm font-semibold text-white">{config.settings.announcement}</div>}
    {open && <div className="fixed inset-0 z-50 bg-slate-950/95 p-5 md:hidden"><div className="mb-8 flex items-center justify-between"><Brand/><button onClick={()=>setOpen(false)}><X/></button></div><SideNav close={()=>setOpen(false)}/></div>}
  </>;
}

function BottomNav() {
  return <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-violet-500/30 bg-[#09051b]/95 px-1 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden">{items.slice(0,5).map(({to,label,icon:Icon})=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold ${isActive?'text-violet-400':'text-slate-400'}`}><Icon size={22}/>{label}</NavLink>)}</nav>;
}

function Footer() {
  return <footer className="border-t border-violet-500/20 px-6 py-6 text-center text-xs text-slate-500">© {new Date().getFullYear()} PrinceTV. Watch Live • Anytime • Anywhere.</footer>;
}

export function Layout({children}:{children:ReactNode}) {
  const loc=useLocation();
  useEffect(()=>{window.scrollTo(0,0);},[loc.pathname]);
  return <div className="min-h-screen bg-[#09051b] text-white">
    <Header/>
    <div className="flex min-h-[calc(100vh-82px)]">
      <aside className="hidden w-[246px] shrink-0 border-r border-violet-500/20 bg-[#0b0720] px-4 py-6 md:block"><div className="mb-8 px-2"><Brand/></div><SideNav/></aside>
      <main className="min-w-0 flex-1 pb-24 md:pb-8">{children}</main>
    </div>
    <div className="hidden md:block"><Footer/></div><BottomNav/>
  </div>;
}
