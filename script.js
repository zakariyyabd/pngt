
/**
 * SME DEPOT POINTAGE - FULL PRO VERSION
 * Propriétaire : SME AGADIR MANAGER
 */

const { useState, useEffect, useMemo } = React;

// 1. الإعدادات والتخزين
const STORAGE_KEY = 'sme_depot_v2_data';
const MONTHS_FR = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const DEFAULT_STATUSES = [
  { id: 'PRESENT', label: 'Présent', short: 'P', color: 'bg-green-600' },
  { id: 'ABSENT', label: 'Absent', short: 'A', color: 'bg-red-600' },
  { id: 'MALADE', label: 'Malade', short: 'M', color: 'bg-orange-500' },
  { id: 'CONGE', label: 'Congé', short: 'C', color: 'bg-blue-500' },
  { id: 'REPOS', label: 'Repos', short: 'R', color: 'bg-gray-400' },
  { id: 'FERIE', label: 'Férié', short: 'F', color: 'bg-purple-600' }
];

const storage = {
  load: () => {
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      const d = s ? JSON.parse(s) : { employees: [], records: [], statuses: DEFAULT_STATUSES };
      if(!d.statuses) d.statuses = DEFAULT_STATUSES;
      return d;
    } catch(e) { return { employees: [], records: [], statuses: DEFAULT_STATUSES }; }
  },
  save: (d) => localStorage.setItem(STORAGE_KEY, JSON.stringify(d))
};

// 2. المكونات الفرعية (Screens)

const Home = ({ onNavigate }) => (
  <div className="space-y-6 animate-in fade-in duration-500">
    <div className="bg-white p-10 rounded-[3rem] shadow-sm border text-center">
      <div className="w-20 h-20 bg-blue-900 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl">
        <i className="fas fa-building-user text-3xl text-white"></i>
      </div>
      <h2 className="text-2xl font-black text-blue-950 uppercase">SME DEPOT</h2>
      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2">SME AGADIR MANAGER</p>
    </div>
    <div className="grid gap-4">
      {[
        { id: 'POINTAGE', label: 'Saisie Pointage', icon: 'fa-user-check', color: 'bg-blue-600' },
        { id: 'PRESENCE', label: 'Grille Mensuelle', icon: 'fa-calendar-alt', color: 'bg-indigo-600' },
        { id: 'STATS', label: 'Statistiques', icon: 'fa-chart-pie', color: 'bg-purple-600' },
        { id: 'EXPORT', label: 'Export Excel', icon: 'fa-file-excel', color: 'bg-emerald-600' },
        { id: 'SETTINGS', label: 'Configuration', icon: 'fa-cogs', color: 'bg-slate-700' }
      ].map(m => (
        <button key={m.id} onClick={() => onNavigate(m.id)} className={m.color + " text-white p-6 rounded-[2rem] flex items-center shadow-lg active:scale-95 transition-all border-b-4 border-black/20"}>
          <i className={"fas " + m.icon + " mr-4 text-xl"}></i>
          <span className="font-black uppercase text-xs">{m.label}</span>
        </button>
      ))}
    </div>
  </div>
);

const AttendanceEntry = ({ data, onUpdate }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [newName, setNewName] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const add = () => { if(!newName) return; const d = {...data}; d.employees.push({ id: 'E'+Date.now(), name: newName }); onUpdate(d); setNewName(''); setShowAdd(false); };
  const del = (id) => { if(confirm('Supprimer ?')){ const d = {...data}; d.employees = d.employees.filter(e => e.id !== id); d.records = d.records.filter(r => r.employeeId !== id); onUpdate(d); } };
  const setStatus = (eId, sId) => {
    const d = {...data};
    const idx = d.records.findIndex(r => r.date === date && r.employeeId === eId);
    if(idx >= 0) d.records[idx].statusId = sId; else d.records.push({ date, employeeId: eId, statusId: sId });
    onUpdate(d);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl shadow-sm border"><input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-4 rounded-2xl border-2 font-black text-center text-blue-900" /></div>
      <div className="flex justify-between px-2"><h3 className="font-black text-xs uppercase text-blue-950">Effectif ({data.employees.length})</h3><button onClick={()=>setShowAdd(!showAdd)} className="bg-blue-900 text-white w-10 h-10 rounded-xl">+</button></div>
      {showAdd && <div className="bg-blue-600 p-6 rounded-[2rem] space-y-3"><input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nom..." className="w-full p-4 rounded-xl font-black uppercase" /><button onClick={add} className="w-full bg-white text-blue-600 py-4 rounded-xl font-black">AJOUTER</button></div>}
      <div className="space-y-4">
        {data.employees.map(emp => (
          <div key={emp.id} className="bg-white p-5 rounded-[2.5rem] border shadow-sm border-l-8 border-l-blue-900">
             <div className="flex justify-between mb-4"><span className="font-black text-xs uppercase">{emp.name}</span><button onClick={()=>del(emp.id)} className="text-red-200"><i className="fas fa-trash"></i></button></div>
             <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                {data.statuses.map(s => {
                  const active = data.records.find(r => r.date === date && r.employeeId === emp.id)?.statusId === s.id;
                  return <button key={s.id} onClick={() => setStatus(emp.id, s.id)} className={"px-4 py-3 rounded-xl text-[10px] font-black " + (active ? s.color + " text-white scale-110 shadow-lg" : "bg-slate-50 text-slate-400 border")}>{s.short}</button>
                })}
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const PresenceGrid = ({ data }) => {
  const [month, setMonth] = useState(new Date().getMonth());
  const days = Array.from({length: new Date(2025, month + 1, 0).getDate()}, (_, i) => i + 1);
  return (
    <div className="space-y-4">
      <select value={month} onChange={e => setMonth(parseInt(e.target.value))} className="w-full p-4 bg-white rounded-2xl font-black uppercase border">{MONTHS_FR.map((m, i) => <option key={i} value={i}>{m}</option>)}</select>
      <div className="bg-white rounded-2xl border shadow-sm overflow-auto max-h-[60vh] no-scrollbar">
        <table className="w-full text-[8px] border-collapse">
          <thead className="sticky top-0 bg-blue-900 text-white z-20"><tr><th className="p-2 border border-blue-800 bg-blue-950 sticky left-0">J</th>{data.employees.map(e => <th key={e.id} className="p-2 border border-blue-800 min-w-[60px] truncate">{e.name}</th>)}</tr></thead>
          <tbody>
            {days.map(d => (
              <tr key={d} className="border-b">
                <td className="p-2 border bg-blue-50 text-center font-bold sticky left-0">{d}</td>
                {data.employees.map(e => {
                  const sid = data.records.find(r => r.date === ('2025-'+String(month+1).padStart(2,'0')+'-'+String(d).padStart(2,'0')) && r.employeeId === e.id)?.statusId;
                  const s = data.statuses.find(st => st.id === sid);
                  return <td key={e.id} className={"p-1 border text-center font-black " + (s ? s.color + " text-white" : "text-slate-100")}>{s ? s.short : '-'}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Statistics = ({ data }) => {
  const [m, setM] = useState(new Date().getMonth());
  return (
    <div className="space-y-4">
      <select value={m} onChange={e => setM(parseInt(e.target.value))} className="w-full p-4 bg-white rounded-2xl font-black uppercase border">{MONTHS_FR.map((mon, i) => <option key={i} value={i}>{mon}</option>)}</select>
      {data.employees.map(emp => (
        <div key={emp.id} className="bg-white p-6 rounded-[2rem] border shadow-sm">
          <h4 className="font-black text-xs uppercase mb-4 border-b pb-2">{emp.name}</h4>
          <div className="grid grid-cols-3 gap-2">
            {data.statuses.map(s => {
              const count = data.records.filter(r => r.employeeId === emp.id && r.statusId === s.id && r.date.startsWith('2025-'+String(m+1).padStart(2,'0'))).length;
              return <div key={s.id} className="bg-slate-50 p-2 rounded-xl text-center border">
                <div className={"text-[7px] font-black text-white px-2 rounded-full mb-1 " + s.color}>{s.short}</div>
                <div className="text-lg font-black">{count}</div>
              </div>
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

const ExportExcel = ({ data }) => {
  const handle = () => {
    const ws = XLSX.utils.json_to_sheet(data.records);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SME_Pointage");
    XLSX.writeFile(wb, "Rapport_SME.xlsx");
  };
  return (
    <div className="bg-white p-10 rounded-[3rem] text-center border shadow-xl flex flex-col items-center">
      <i className="fas fa-file-excel text-5xl text-emerald-600 mb-6"></i>
      <h3 className="font-black uppercase mb-6">Générer le rapport</h3>
      <button onClick={handle} className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black shadow-lg">TÉLÉCHARGER XLSX</button>
    </div>
  );
};

const Settings = ({ data, onUpdate }) => {
  const [l, setL] = useState('');
  const [s, setS] = useState('');
  const add = () => { if(!l || !s) return; const d = {...data}; d.statuses.push({ id: 'S'+Date.now(), label: l, short: s.toUpperCase(), color: 'bg-blue-500' }); onUpdate(d); setL(''); setS(''); };
  const del = (id) => { if(confirm('Supprimer ?')){ const d = {...data}; d.statuses = d.statuses.filter(st => st.id !== id); onUpdate(d); } };
  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100 space-y-3">
        <h4 className="font-black text-[10px] uppercase text-blue-900">Nouveau Statut</h4>
        <input value={l} onChange={e => setL(e.target.value)} placeholder="Libellé..." className="w-full p-3 rounded-xl" />
        <div className="flex gap-2"><input value={s} onChange={e => setS(e.target.value)} maxLength={2} placeholder="AB" className="w-20 p-3 rounded-xl text-center font-bold" /><button onClick={add} className="flex-1 bg-blue-900 text-white rounded-xl font-black">OK</button></div>
      </div>
      <div className="space-y-2">
        {data.statuses.map(st => (
          <div key={st.id} className="bg-white p-4 rounded-xl border flex justify-between items-center">
            <div className="flex items-center gap-3"><div className={st.color + " w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-[10px]"}>{st.short}</div><span className="font-bold text-xs">{st.label}</span></div>
            <button onClick={()=>del(st.id)} className="text-red-200"><i className="fas fa-times"></i></button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. التطبيق الرئيسي (The Shell)
const App = () => {
  const [screen, setScreen] = useState('HOME');
  const [data, setData] = useState(storage.load());
  const update = (nd) => { setData(nd); storage.save(nd); };

  const render = () => {
    switch(screen) {
      case 'HOME': return <Home onNavigate={setScreen} />;
      case 'POINTAGE': return <AttendanceEntry data={data} onUpdate={update} />;
      case 'PRESENCE': return <PresenceGrid data={data} />;
      case 'STATS': return <Statistics data={data} />;
      case 'EXPORT': return <ExportExcel data={data} />;
      case 'SETTINGS': return <Settings data={data} onUpdate={update} />;
      default: return <Home onNavigate={setScreen} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-blue-900 text-white p-5 sticky top-0 z-50 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3"><i className="fas fa-fingerprint"></i><div><h1 className="font-black text-xs uppercase">SME DEPOT</h1><p className="text-[7px] text-blue-300 font-bold uppercase">SME AGADIR MANAGER</p></div></div>
        {screen !== 'HOME' && <button onClick={() => setScreen('HOME')} className="bg-white/10 px-4 py-2 rounded-xl text-[9px] font-black uppercase">Menu</button>}
      </header>
      <main className="p-5 flex-1 overflow-y-auto no-scrollbar">{render()}</main>
      <footer className="p-4 text-center text-[7px] text-slate-300 font-bold uppercase tracking-widest">SME AGADIR © 2025</footer>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
