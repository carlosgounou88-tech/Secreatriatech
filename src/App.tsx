import { useEffect, useState } from 'react'
import {
  Archive, CalendarDays, ChevronDown, ChevronLeft, ChevronRight,
  ClipboardList, ContactRound, FileText, LayoutDashboard, Menu,
  MoreHorizontal, Plus, Search, Settings, Users, X,
} from 'lucide-react'
import './App.css'

type Page = 'dashboard' | 'agenda' | 'taches' | 'courrier' | 'documents' | 'contacts'
type Task = { id: number; title: string; category: string; time: string; done: boolean; priority: 'Élevée' | 'Normale' | 'Faible' }

const initialTasks: Task[] = [
  { id: 1, title: 'Préparer le rapport du conseil', category: 'Rapport', time: '09:00', done: false, priority: 'Élevée' },
  { id: 2, title: 'Réviser le procès-verbal', category: 'Secrétariat', time: '10:30', done: true, priority: 'Normale' },
  { id: 3, title: 'Envoyer les invitations', category: 'Réunion', time: '11:15', done: false, priority: 'Normale' },
  { id: 4, title: 'Classer les courriers entrants', category: 'Courrier', time: '14:00', done: false, priority: 'Faible' },
]

const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'agenda', label: 'Agenda', icon: CalendarDays },
  { id: 'taches', label: 'Mes tâches', icon: ClipboardList },
  { id: 'courrier', label: 'Courriers', icon: Archive },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'contacts', label: 'Contacts', icon: ContactRound },
]

function Logo() {
  return (
    <div className="brand">
      <svg className="brand-mark" viewBox="0 0 48 48" aria-label="Logo Secrétariatech">
        <rect width="48" height="48" rx="12" fill="#2f5b51"/>
        <path d="M12 14.5h18a6 6 0 0 1 6 6v13H18a6 6 0 0 1-6-6v-13Z" fill="#fff"/>
        <path d="M18 21h12M18 26h12M18 31h8" stroke="#2f5b51" strokeWidth="2.3" strokeLinecap="round"/>
        <circle cx="35" cy="13" r="5" fill="#dcbf76"/>
        <path d="m33 13 1.4 1.4L37.2 11" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <span>Secrétariat<span>tech</span></span>
    </div>
  )
}

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('secretariatech-tasks')
    return saved ? JSON.parse(saved) : initialTasks
  })
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [newTask, setNewTask] = useState({ title: '', time: '09:00', category: 'Administration', priority: 'Normale' as Task['priority'] })

  useEffect(() => localStorage.setItem('secretariatech-tasks', JSON.stringify(tasks)), [tasks])

  const toggleTask = (id: number) => setTasks(items => items.map(item => item.id === id ? { ...item, done: !item.done } : item))
  const addTask = (event: React.FormEvent) => {
    event.preventDefault()
    if (!newTask.title.trim()) return
    setTasks(items => [...items, { id: Date.now(), title: newTask.title.trim(), time: newTask.time, category: newTask.category, priority: newTask.priority, done: false }])
    setNewTask({ title: '', time: '09:00', category: 'Administration', priority: 'Normale' })
    setModalOpen(false)
  }

  const titles: Record<Page, string> = {
    dashboard: 'Tableau de bord',
    agenda: 'Agenda',
    taches: 'Mes tâches',
    courrier: 'Courriers',
    documents: 'Documents',
    contacts: 'Contacts',
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Fermer le menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-head">
          <Logo />
          <button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Fermer"><X size={20}/></button>
        </div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <button key={item.id} className={page === item.id ? 'nav-item active' : 'nav-item'} onClick={() => { setPage(item.id); setSidebarOpen(false) }}>
                <Icon size={19}/><span>{item.label}</span>
              </button>
            )
          })}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><Settings size={19}/><span>Paramètres</span></button>
          <div className="profile">
            <div className="avatar">AM</div>
            <div><strong>Amina M.</strong><small>Secrétaire générale</small></div>
            <MoreHorizontal size={18}/>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setSidebarOpen(true)} aria-label="Ouvrir le menu"><Menu size={21}/></button>
          <div className="page-title">
            <span>Secrétariat</span>
            <h1>{titles[page]}</h1>
          </div>
          <div className="top-actions">
            <label className="search-box">
              <Search size={17}/>
              <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher"/>
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button notification" aria-label="Notifications">
              <svg viewBox="0 0 24 24" fill="none"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              <span/>
            </button>
          </div>
        </header>

        <div className="content">
          {page === 'dashboard' && <Dashboard tasks={tasks} toggleTask={toggleTask} setModalOpen={setModalOpen}/>}
          {page === 'agenda' && <Agenda setModalOpen={setModalOpen}/>}
          {page === 'taches' && <TasksView tasks={tasks} toggleTask={toggleTask} setModalOpen={setModalOpen}/>}
          {page === 'courrier' && <SimpleView type="courrier"/>}
          {page === 'documents' && <SimpleView type="documents"/>}
          {page === 'contacts' && <SimpleView type="contacts"/>}
        </div>
      </main>

      {modalOpen && (
        <div className="modal-layer" role="dialog" aria-modal="true">
          <button className="modal-backdrop" aria-label="Fermer" onClick={() => setModalOpen(false)} />
          <form className="task-modal" onSubmit={addTask}>
            <div className="modal-head"><div><span>Nouvelle tâche</span><h2>Ajouter une tâche</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={19}/></button></div>
            <label>Titre de la tâche<input autoFocus value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} placeholder="Ex. Préparer le conseil"/></label>
            <div className="form-grid">
              <label>Heure<input type="time" value={newTask.time} onChange={e => setNewTask({...newTask, time: e.target.value})}/></label>
              <label>Catégorie<select value={newTask.category} onChange={e => setNewTask({...newTask, category: e.target.value})}><option>Administration</option><option>Réunion</option><option>Courrier</option><option>Rapport</option></select></label>
              <label>Priorité<select value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value as Task['priority']})}><option>Élevée</option><option>Normale</option><option>Faible</option></select></label>
            </div>
            <div className="modal-actions"><button type="button" className="button secondary" onClick={() => setModalOpen(false)}>Annuler</button><button className="button primary" type="submit"><Plus size={17}/>Ajouter la tâche</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function Dashboard({ tasks, toggleTask, setModalOpen }: { tasks: Task[]; toggleTask: (id: number) => void; setModalOpen: (open: boolean) => void }) {
  const completed = tasks.filter(task => task.done).length
  return (
    <div className="dashboard">
      <div className="welcome-row">
        <div><p>Mercredi, 10 décembre</p><h2>Bonjour, Amina <span>👋</span></h2></div>
        <button className="button primary" onClick={() => setModalOpen(true)}><Plus size={17}/>Nouvelle tâche</button>
      </div>
      <section className="stats-grid">
        <StatCard label="Tâches aujourd’hui" value={String(tasks.length)} detail={`${completed} terminée${completed > 1 ? 's' : ''}`} icon={<ClipboardList/>} tone="green"/>
        <StatCard label="Réunions prévues" value="3" detail="dont 1 urgente" icon={<Users/>} tone="gold"/>
        <StatCard label="Courriers à traiter" value="12" detail="4 prioritaires" icon={<Archive/>} tone="blue"/>
        <StatCard label="Documents validés" value="8" detail="+2 cette semaine" icon={<FileText/>} tone="purple"/>
      </section>
      <section className="dashboard-grid">
        <div className="panel tasks-panel">
          <div className="panel-head"><div><span>Aujourd’hui</span><h3>Tâches prioritaires</h3></div><button className="text-button">Voir tout <ChevronRight size={15}/></button></div>
          <div className="task-list">
            {tasks.map(task => (
              <div className={`task-row ${task.done ? 'done' : ''}`} key={task.id}>
                <button className="check" onClick={() => toggleTask(task.id)} aria-label={task.done ? 'Marquer non terminée' : 'Marquer terminée'}>{task.done && '✓'}</button>
                <div className="task-copy"><strong>{task.title}</strong><span>{task.category}</span></div>
                <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
                <time>{task.time}</time>
                <button className="dots"><MoreHorizontal size={17}/></button>
              </div>
            ))}
          </div>
        </div>
        <div className="panel calendar-panel">
          <div className="panel-head"><div><span>Décembre 2026</span><h3>Calendrier</h3></div><div className="calendar-arrows"><button><ChevronLeft size={16}/></button><button><ChevronRight size={16}/></button></div></div>
          <MiniCalendar/>
          <div className="next-event">
            <span className="event-time">10:30</span>
            <div><strong>Conseil de direction</strong><small>Salle de conférence · 12 participants</small></div>
            <span className="live-dot"/>
          </div>
        </div>
      </section>
    </div>
  )
}

function StatCard({ label, value, detail, icon, tone }: { label: string; value: string; detail: string; icon: React.ReactNode; tone: string }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></article>
}

function MiniCalendar() {
  const days = ['L','M','M','J','V','S','D']
  const dates = [30,31,...Array.from({length:31},(_,i)=>i+1)]
  return <div className="mini-calendar"><div className="weekdays">{days.map((day,i)=><span key={i}>{day}</span>)}</div><div className="dates">{dates.map((date,i)=><button key={i} className={`${i<2?'outside':''} ${date===10?'selected':''} ${[8,14,18,23].includes(date)&&i>1?'marked':''}`}>{date}</button>)}</div></div>
}

function Agenda({ setModalOpen }: { setModalOpen: (open: boolean) => void }) {
  const events = [
    ['09:00','Préparation du rapport','Administratif','green'],
    ['10:30','Conseil de direction','Réunion','gold'],
    ['14:00','Entretien avec les partenaires','Direction','blue'],
    ['16:30','Validation des courriers','Courrier','purple'],
  ] as const
  return <div className="page-view"><div className="welcome-row"><div><p>Décembre 2026</p><h2>Mon agenda</h2></div><button className="button primary" onClick={()=>setModalOpen(true)}><Plus size={17}/>Ajouter un événement</button></div><div className="agenda-layout"><div className="panel agenda-main"><div className="agenda-header"><button className="icon-button"><ChevronLeft size={18}/></button><h3>Mercredi 10 décembre</h3><button className="icon-button"><ChevronRight size={18}/></button></div>{events.map(([time,title,type,tone])=><div className="agenda-event" key={time}><time>{time}</time><div className={`event-bar ${tone}`}><strong>{title}</strong><span>{type}</span></div></div>)}</div><div className="panel agenda-side"><h3>Résumé du jour</h3><div className="progress-ring"><div><strong>75%</strong><span>de la journée</span></div></div><div className="summary-list"><div><span>Événements</span><strong>4</strong></div><div><span>Rendez-vous</span><strong>2</strong></div><div><span>Tâches liées</span><strong>6</strong></div></div></div></div></div>
}

function TasksView({ tasks, toggleTask, setModalOpen }: { tasks: Task[]; toggleTask: (id:number)=>void; setModalOpen:(open:boolean)=>void }) {
  return <div className="page-view"><div className="welcome-row"><div><p>Aujourd’hui</p><h2>Mes tâches</h2></div><button className="button primary" onClick={()=>setModalOpen(true)}><Plus size={17}/>Nouvelle tâche</button></div><div className="panel"><div className="filter-row"><button className="filter active">Toutes</button><button className="filter">À faire</button><button className="filter">Terminées</button><button className="filter dropdown">Toutes les priorités <ChevronDown size={15}/></button></div><div className="task-list expanded">{tasks.map(task=><div className={`task-row ${task.done?'done':''}`} key={task.id}><button className="check" onClick={()=>toggleTask(task.id)}>{task.done&&'✓'}</button><div className="task-copy"><strong>{task.title}</strong><span>{task.category}</span></div><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><time>{task.time}</time><button className="dots"><MoreHorizontal size={17}/></button></div>)}</div></div></div>
}

function SimpleView({ type }: { type: 'courrier'|'documents'|'contacts' }) {
  const data = type==='courrier'
    ? [['Courrier n° 284','Cabinet du Premier Ministre','Urgent','10 déc.'],['Courrier n° 285','Direction des finances','Standard','10 déc.'],['Courrier n° 286','Service juridique','À traiter','09 déc.']]
    : type==='documents'
      ? [['PV — Conseil de direction','Version finale','PDF','10 déc.'],['Rapport mensuel','En attente','DOCX','09 déc.'],['Budget annuel','Validé','XLSX','08 déc.']]
      : [['M. Jean Mbarga','Direction générale','+237 6 90 00 12','jean@organisme.cm'],['Mme Esther N.','Service juridique','+237 6 55 12 09','esther@organisme.cm'],['M. Paul Kono','Partenaire externe','+237 6 70 88 31','p.kono@partenaire.cm']]
  return <div className="page-view"><div className="welcome-row"><div><p>Gestion administrative</p><h2>{type==='courrier'?'Courriers':type==='documents'?'Documents':'Contacts'}</h2></div><button className="button primary"><Plus size={17}/>Nouveau{type==='courrier'?' courrier':type==='documents'?' document':' contact'}</button></div><div className="panel table-panel"><div className="table-toolbar"><label className="search-box inline"><Search size={16}/><input placeholder="Rechercher..."/></label><button className="button secondary"><Archive size={16}/>Filtres</button></div><table><thead><tr><th>{type==='contacts'?'Nom':'Titre'}</th><th>{type==='courrier'?'Expéditeur':type==='documents'?'Statut':'Fonction'}</th><th>{type==='contacts'?'Téléphone':'Catégorie'}</th><th>Date</th><th></th></tr></thead><tbody>{data.map((row,i)=><tr key={i}><td><span className="table-icon">{type==='courrier'?<Archive size={17}/>:type==='documents'?<FileText size={17}/>:<Users size={17}/>}</span><strong>{row[0]}</strong></td><td>{row[1]}</td><td>{row[2]}</td><td>{row[3]}</td><td><button className="dots"><MoreHorizontal size={18}/></button></td></tr>)}</tbody></table></div></div>
}

export default App
