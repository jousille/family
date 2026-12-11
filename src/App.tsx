import Reminders from './Reminders';
import Vehicles from './Vehicles';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Bell, ChevronDown, ChevronUp, Eye, EyeOff, Plus, Settings2 } from 'lucide-react';
import { modules, type ModuleId } from './modules';
import Family from './Family';
import Shopping from './Shopping';
import Recipes from './Recipes';
import Documents from './Documents';
import Trips from './Trips';
import Celebrations from './Celebrations';
import Health from './Health';
import Calendar, {Upcoming} from './Calendar';

type Preferences = { order: ModuleId[]; hidden: ModuleId[] };
const KEY = 'inamora.family.passport.preferences.v1';
const defaultPreferences: Preferences = { order: modules.map(m => m.id), hidden: [] };
function readPreferences(): Preferences {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<Preferences> | null;
    if (!raw) return defaultPreferences;
    const valid = new Set<ModuleId>(modules.map(m => m.id));
    const order = [...new Set((raw.order || []).filter((id): id is ModuleId => valid.has(id)))];
    return { order: [...order, ...defaultPreferences.order.filter(id => !order.includes(id))], hidden: (raw.hidden || []).filter((id): id is ModuleId => valid.has(id)) };
  } catch { return defaultPreferences; }
}
function todayLocal() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
}
export default function App() {
  const [prefs, setPrefs] = useState<Preferences>(readPreferences);
  const [active, setActive] = useState<ModuleId | null>(null);
  const [settings, setSettings] = useState(false);
 const [reminders,setReminders]=useState(false);
  const ordered = useMemo(() => prefs.order.map(id => modules.find(m => m.id === id)!).filter(Boolean), [prefs.order]);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(prefs)); }, [prefs]);
  const toggleModule = (id: ModuleId) => setPrefs(prev => ({ ...prev, hidden: prev.hidden.includes(id) ? prev.hidden.filter(x => x !== id) : [...prev.hidden,id] }));
  const shiftModule = (id: ModuleId, direction: number) => setPrefs(prev => {
    const order = [...prev.order]; const a = order.indexOf(id), b = a + direction;
    if (b < 0 || b >= order.length) return prev;
    [order[a], order[b]] = [order[b], order[a]];
    return { ...prev, order };
  });
  const current = modules.find(m => m.id === active);
  return <div className="app">
    <header className="topbar">
      <span className="brand">I N A M O R A</span>
      <button className="icon-button" aria-label="Настройки" onClick={() => { setActive(null); setReminders(false); setSettings(s => !s); }}><Settings2 size={21} /></button>
    </header>
    <main>
      <div className="heading">
        {active || settings || reminders ? <button className="back" onClick={() => {setActive(null); setSettings(false); setReminders(false);}}><ArrowLeft size={18}/> На главную</button> : null}
        <h1>{reminders ? 'Напоминания' : settings ? 'Настройки' : current?.label ?? 'Family Passport'}</h1>
        <p className="subtitle">{reminders ? 'СЕМЕЙНЫЕ СОБЫТИЯ' : settings ? 'ПЕРСОНАЛИЗАЦИЯ' : active ? current?.description : 'СЕМЕЙНЫЙ ОРГАНАЙЗЕР'}</p>
      </div>
      {reminders ? <Reminders/> : settings ? <section className="panel">
        <button className="secondary" onClick={()=>{setSettings(false);setReminders(true)}}>Напоминания</button><h2>Разделы главной</h2><p className="muted">Скрытые разделы не удаляют сохранённые данные. Порядок можно изменить стрелками.</p>
        {ordered.map((m,idx) => <div className="setting-row" key={m.id}>
          <m.icon size={20}/><span>{m.label}</span>
          <button aria-label={prefs.hidden.includes(m.id) ? 'Показать '+m.label : 'Скрыть '+m.label} onClick={() => toggleModule(m.id)} className="icon-button">{prefs.hidden.includes(m.id) ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
          <button aria-label={'Выше '+m.label} disabled={!idx} onClick={() => shiftModule(m.id,-1)} className="icon-button"><ChevronUp size={18}/></button>
          <button aria-label={'Ниже '+m.label} disabled={idx===ordered.length-1} onClick={() => shiftModule(m.id,1)} className="icon-button"><ChevronDown size={18}/></button>
        </div>)}
      </section> : active === 'family' ? <Family/> : active === 'shopping' ? <Shopping/> : active === 'recipes' ? <Recipes/> : active === 'documents' ? <Documents/> : active === 'trips' ? <Trips/> : active === 'vehicles' ? <Vehicles/> : active === 'celebrations' ? <Celebrations/> : active === 'health' ? <Health/> : active === 'calendar' ? <Calendar/> : current ? <section className="panel placeholder"><current.icon size={30}/><h2>{current.label}</h2><p className="muted">Раздел подготовлен для последовательной реализации по утверждённой спецификации MVP.</p></section> :
      <>
        <div className="date-line">{new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',weekday:'long'}).format(new Date())}</div>
        <section className="upcoming"><div className="upcoming-top"><h2>Ближайшее</h2><button className="icon-button" aria-label="Напоминания" onClick={()=>setReminders(true)}><Bell size={19}/></button></div><Upcoming/><button onClick={() => setActive('calendar')} className="upcoming-link"><Plus size={16}/> Открыть календарь <ArrowRight size={15}/></button></section>
        <div className="module-grid">{ordered.filter(m => !prefs.hidden.includes(m.id)).map((m,i) => <button className="module-card" key={m.id} onClick={() => setActive(m.id)}><span className="card-number">{String(i+1).padStart(2,'0')}</span><m.icon size={26} strokeWidth={1.5}/><span className="card-label">{m.label}</span></button>)}</div>
        {!ordered.some(m => !prefs.hidden.includes(m.id)) && <p className="muted empty">Все разделы скрыты. Включите нужные в настройках.</p>}
        <button className="customize" onClick={() => setSettings(true)}><Settings2 size={17}/> Настроить главный экран</button>
      </>}
    </main>
    <footer>INAMORA · FAMILY PASSPORT <span>{todayLocal().split('-').reverse().join('.')}</span></footer>
  </div>;
}
