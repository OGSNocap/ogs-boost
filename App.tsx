import { useMemo, useState } from "react";
import {
  Activity, ArrowUpRight, BarChart3, CalendarDays, Check, ChevronDown, Dumbbell,
  Flame, LayoutDashboard, Plus, Settings, Target, TrendingUp, Trophy, X
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { demoLogs, exercises } from "./data";
import { estimateOneRepMax, recommendProgression, sessionVolume } from "./lib/progression";
import type { ExerciseLog, SetEntry } from "./types";
import { supabase } from "./lib/supabase";

type Tab = "dashboard" | "workout" | "progress" | "exercises";

const STORAGE_KEY = "ogs-boost-logs-v1";

function loadLogs(): ExerciseLog[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as ExerciseLog[] : demoLogs;
  } catch { return demoLogs; }
}

export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [logs, setLogs] = useState<ExerciseLog[]>(loadLogs);
  const [selectedExercise, setSelectedExercise] = useState(exercises[0].name);
  const [showForm, setShowForm] = useState(false);
  const [sets, setSets] = useState<SetEntry[]>([{ weight: 60, reps: 8 }, { weight: 60, reps: 8 }, { weight: 60, reps: 8 }]);
  const [notice, setNotice] = useState("");

  const persist = (next: ExerciseLog[]) => {
    setLogs(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const totalVolume = logs.reduce((sum, log) => sum + sessionVolume(log.sets), 0);
  const workoutCount = logs.length;
  const uniqueExercises = new Set(logs.map(log => log.exercise)).size;
  const currentExercise = exercises.find(e => e.name === selectedExercise) ?? exercises[0];
  const recommendation = recommendProgression(currentExercise, logs);

  const chartData = useMemo(() => {
    return logs
      .filter(log => log.exercise === selectedExercise)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(log => ({
        date: new Date(`${log.date}T12:00:00`).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }),
        charge: Math.max(...log.sets.map(s => s.weight)),
        volume: sessionVolume(log.sets)
      }));
  }, [logs, selectedExercise]);

  const saveWorkout = () => {
    if (!sets.length || sets.some(s => s.weight <= 0 || s.reps <= 0)) {
      setNotice("Renseigne une charge et des répétitions valides pour chaque série.");
      return;
    }
    const log: ExerciseLog = {
      id: crypto.randomUUID(),
      exercise: selectedExercise,
      date: new Date().toISOString().slice(0, 10),
      sets
    };
    persist([...logs, log]);
    setShowForm(false);
    setNotice("Séance enregistrée avec succès.");
    setSets([{ weight: 60, reps: 8 }, { weight: 60, reps: 8 }, { weight: 60, reps: 8 }]);
  };

  const syncToSupabase = async () => {
    if (!supabase) {
      setNotice("Supabase n'est pas configuré. Les données restent sauvegardées sur cet appareil.");
      return;
    }
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setNotice("Connecte-toi à Supabase avant de synchroniser les séances.");
      return;
    }
    const rows = logs.filter(l => !l.id.startsWith("demo-")).map(l => ({
      id: l.id, user_id: userData.user!.id, exercise: l.exercise, performed_at: l.date, sets: l.sets
    }));
    if (!rows.length) { setNotice("Aucune nouvelle séance à synchroniser."); return; }
    const { error } = await supabase.from("workout_logs").upsert(rows);
    setNotice(error ? `Erreur de synchronisation : ${error.message}` : "Synchronisation terminée.");
  };

  const nav = [
    { id: "dashboard" as const, label: "Accueil", icon: LayoutDashboard },
    { id: "workout" as const, label: "Séance", icon: Dumbbell },
    { id: "progress" as const, label: "Progression", icon: TrendingUp },
    { id: "exercises" as const, label: "Exercices", icon: Target }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">OGS</div><div><b>OGS BOOST</b><span>TRAIN SMARTER</span></div></div>
        <div className="side-label">MENU PRINCIPAL</div>
        <nav>{nav.map(item => <button key={item.id} className={tab === item.id ? "nav-item active" : "nav-item"} onClick={() => setTab(item.id)}><item.icon size={18}/>{item.label}</button>)}</nav>
        <div className="sidebar-bottom"><div className="status-dot"/> <span>Mode local actif</span><button title="Synchroniser" onClick={syncToSupabase}><Activity size={16}/></button></div>
      </aside>

      <main className="main">
        <header className="topbar"><div><span className="eyebrow">ESPACE PERSONNEL</span><h1>{tab === "dashboard" ? "Vue d'ensemble" : tab === "workout" ? "Carnet d'entraînement" : tab === "progress" ? "Ma progression" : "Bibliothèque d'exercices"}</h1></div><div className="profile"><div className="avatar">A</div><div><b>Athlète</b><span>Compte personnel</span></div><ChevronDown size={16}/></div></header>
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice("")}><X size={15}/></button></div>}

        {tab === "dashboard" && <>
          <section className="welcome-card"><div><span className="pill"><Flame size={13}/> RESTE RÉGULIER</span><h2>Chaque répétition<br/><em>te rapproche du sommet.</em></h2><p>Enregistre tes séances. Analyse tes performances. Construis ta progression.</p><button className="primary-btn" onClick={() => {setTab("workout");setShowForm(true)}}><Plus size={17}/> Nouvelle séance</button></div><div className="hero-art"><div className="hero-ring"><Dumbbell size={70}/></div><span>NO EXCUSES<br/>JUST PROGRESS</span></div></section>
          <section className="stats-grid">
            <Stat icon={<Dumbbell/>} label="Séances enregistrées" value={String(workoutCount)} sub="Historique total"/>
            <Stat icon={<BarChart3/>} label="Volume cumulé" value={`${Math.round(totalVolume).toLocaleString("fr-FR")} kg`} sub="Charge × répétitions"/>
            <Stat icon={<Target/>} label="Exercices suivis" value={String(uniqueExercises)} sub="Mouvements actifs"/>
            <Stat icon={<Trophy/>} label="Meilleur 1RM estimé" value={`${Math.max(0,...logs.flatMap(l=>l.sets.map(s=>estimateOneRepMax(s.weight,s.reps)))).toLocaleString("fr-FR")} kg`} sub="Formule d'Epley"/>
          </section>
          <section className="content-grid">
            <div className="panel chart-panel"><PanelTitle title="Courbe de progression" subtitle="Évolution de la charge sur un exercice"/><div className="chart-select"><select value={selectedExercise} onChange={e => setSelectedExercise(e.target.value)}>{exercises.map(e=><option key={e.name}>{e.name}</option>)}</select></div><ProgressChart data={chartData}/></div>
            <div className="panel recommendation"><PanelTitle title="Coach de progression" subtitle={currentExercise.name}/><div className={`recommend-icon ${recommendation.tone}`}><TrendingUp size={22}/></div><h3>{recommendation.label}</h3><p>{recommendation.detail}</p>{recommendation.nextWeight !== null && <div className="suggested"><span>CHARGE INDICATIVE</span><b>{recommendation.nextWeight} kg</b></div>}<small>Suggestion basée sur tes séries saisies. Priorité à la technique et à la récupération.</small></div>
          </section>
          <section className="panel recent"><PanelTitle title="Dernières séances" subtitle="Ton activité récente"/><LogTable logs={logs.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5)}/></section>
        </>}

        {tab === "workout" && <section className="panel page-panel"><div className="section-heading"><PanelTitle title="Mes séances" subtitle="Historique de tes entraînements"/><button className="primary-btn" onClick={() => setShowForm(true)}><Plus size={17}/> Ajouter une séance</button></div><LogTable logs={logs.slice().sort((a,b)=>b.date.localeCompare(a.date))}/></section>}

        {tab === "progress" && <><section className="stats-grid"><Stat icon={<TrendingUp/>} label="Exercice analysé" value="1" sub="Sélectionne un mouvement"/><Stat icon={<BarChart3/>} label="Volume cumulé" value={`${Math.round(totalVolume).toLocaleString("fr-FR")} kg`} sub="Toutes séances"/></section><section className="panel page-panel"><PanelTitle title="Analyse détaillée" subtitle="Choisis un exercice pour visualiser son évolution"/><div className="chart-select wide"><select value={selectedExercise} onChange={e => setSelectedExercise(e.target.value)}>{exercises.map(e=><option key={e.name}>{e.name}</option>)}</select></div><ProgressChart data={chartData}/><div className="recommend-row"><div><span>RECOMMANDATION</span><b>{recommendation.label}</b><p>{recommendation.detail}</p></div>{recommendation.nextWeight !== null && <strong>{recommendation.nextWeight} kg</strong>}</div></section></>}

        {tab === "exercises" && <section className="exercise-grid">{exercises.map(ex => {const rec = recommendProgression(ex, logs);const count = logs.filter(l=>l.exercise===ex.name).length;return <article className="panel exercise-card" key={ex.name}><div className="exercise-top"><span className="exercise-icon"><Dumbbell size={19}/></span><span className="category">{ex.category}</span></div><h3>{ex.name}</h3><p>{count} séance(s) enregistrée(s)</p><div className="exercise-meta"><span>Plage cible</span><b>{ex.targetMin}–{ex.targetMax} reps</b></div><div className="exercise-meta"><span>Incrément</span><b>+{ex.increment} kg</b></div><button className="text-btn" onClick={() => {setSelectedExercise(ex.name);setTab("progress")}}>Voir la progression <ArrowUpRight size={15}/></button></article>})}</section>}
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget)setShowForm(false)}}><div className="modal"><div className="modal-head"><div><span className="eyebrow">NOUVELLE ENTRÉE</span><h2>Enregistrer une séance</h2></div><button className="icon-btn" onClick={() => setShowForm(false)}><X/></button></div><label>Exercice<select value={selectedExercise} onChange={e => setSelectedExercise(e.target.value)}>{exercises.map(e=><option key={e.name}>{e.name}</option>)}</select></label><div className="sets-head"><span>SÉRIE</span><span>CHARGE (KG)</span><span>RÉPÉTITIONS</span><span/></div>{sets.map((set,i)=><div className="set-row" key={i}><b>{String(i+1).padStart(2,"0")}</b><input type="number" min="0" step="0.5" value={set.weight} onChange={e=>setSets(old=>old.map((s,j)=>j===i?{...s,weight:Number(e.target.value)}:s))}/><input type="number" min="1" value={set.reps} onChange={e=>setSets(old=>old.map((s,j)=>j===i?{...s,reps:Number(e.target.value)}:s))}/><button className="remove-btn" onClick={()=>setSets(old=>old.filter((_,j)=>j!==i))} aria-label="Supprimer la série"><X size={16}/></button></div>)}<button className="add-set" onClick={()=>setSets(old=>[...old,{weight:old.at(-1)?.weight ?? 20,reps:old.at(-1)?.reps ?? 8}])}><Plus size={16}/> Ajouter une série</button><div className="modal-actions"><button className="secondary-btn" onClick={()=>setShowForm(false)}>Annuler</button><button className="primary-btn" onClick={saveWorkout}><Check size={17}/> Enregistrer</button></div></div></div>}
      <footer className="mobile-nav">{nav.map(item=><button key={item.id} className={tab===item.id?"selected":""} onClick={()=>setTab(item.id)}><item.icon size={19}/><span>{item.label}</span></button>)}</footer>
    </div>
  );
}

function Stat({icon,label,value,sub}:{icon:React.ReactNode,label:string,value:string,sub:string}) {
  return <div className="stat-card"><div className="stat-top"><span className="stat-icon">{icon}</span><span className="stat-trend"><Activity size={13}/> SUIVI</span></div><span className="stat-label">{label}</span><strong>{value}</strong><small>{sub}</small></div>;
}
function PanelTitle({title,subtitle}:{title:string,subtitle:string}) {return <div className="panel-title"><div><h3>{title}</h3><p>{subtitle}</p></div></div>;}
function ProgressChart({data}:{data:{date:string,charge:number,volume:number}[]}) {
  if (!data.length) return <div className="empty-chart">Pas encore de données pour cet exercice. Enregistre une séance pour commencer.</div>;
  return <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data}><defs><linearGradient id="redFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f04444" stopOpacity={0.3}/><stop offset="95%" stopColor="#f04444" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false}/><XAxis dataKey="date" stroke="#71717a" tickLine={false} axisLine={false}/><YAxis stroke="#71717a" tickLine={false} axisLine={false} width={36}/><Tooltip contentStyle={{background:"#18181b",border:"1px solid #3f3f46",borderRadius:10,color:"#fff"}}/><Area type="monotone" dataKey="charge" name="Charge (kg)" stroke="#ef4444" strokeWidth={3} fill="url(#redFill)" activeDot={{r:5}}/></AreaChart></ResponsiveContainer></div>;
}
function LogTable({logs}:{logs:ExerciseLog[]}) {
  if (!logs.length) return <div className="empty-chart">Aucune séance enregistrée.</div>;
  return <div className="table-wrap"><table><thead><tr><th>EXERCICE</th><th>DATE</th><th>SÉRIES</th><th>VOLUME</th><th>MEILLEURE SÉRIE</th></tr></thead><tbody>{logs.map(log=>{const best=log.sets.slice().sort((a,b)=>estimateOneRepMax(b.weight,b.reps)-estimateOneRepMax(a.weight,a.reps))[0];return <tr key={log.id}><td><b>{log.exercise}</b></td><td>{new Date(`${log.date}T12:00:00`).toLocaleDateString("fr-FR")}</td><td>{log.sets.length}</td><td>{sessionVolume(log.sets).toLocaleString("fr-FR")} kg</td><td>{best?`${best.weight} kg × ${best.reps}`:"—"}</td></tr>})}</tbody></table></div>;
}
