import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  CalendarDays, Check, CheckCircle2, Circle, ClipboardList, Clock3,
  Command, LayoutGrid, ListTodo, Plus, Search, Sparkles, Target,
  Trash2, X,
} from "lucide-react";

type Priority = "Low" | "Medium" | "High";
type View = "today" | "upcoming" | "all" | "completed";
type Task = {
  id: string;
  title: string;
  priority: Priority;
  dueDate: string;
  completed: boolean;
};

const STORAGE_KEY = "taskflow.tasks.v1";
const todayString = () => new Date().toISOString().slice(0, 10);

function readTasks(): Task[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Task[]) : [];
  } catch {
    return [];
  }
}

function dateLabel(date: string) {
  if (!date) return "No date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" })
    .format(new Date(`${date}T00:00:00`));
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(readTasks);
  const [view, setView] = useState<View>("today");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [dueDate, setDueDate] = useState(todayString());
  const [showComposer, setShowComposer] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<"All" | Priority>("All");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const today = todayString();
  const activeCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.filter((task) => task.completed).length;
  const todayCount = tasks.filter((task) => !task.completed && task.dueDate <= today).length;

  const visibleTasks = useMemo(() => tasks
    .filter((task) => {
      if (view === "today") return !task.completed && task.dueDate === today;
      if (view === "upcoming") return !task.completed && task.dueDate > today;
      if (view === "completed") return task.completed;
      return true;
    })
    .filter((task) => task.title.toLowerCase().includes(query.toLowerCase().trim()))
    .filter((task) => priorityFilter === "All" || task.priority === priorityFilter)
    .sort((a, b) => {
      if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
      const rank = { High: 0, Medium: 1, Low: 2 };
      return rank[a.priority] - rank[b.priority] || a.dueDate.localeCompare(b.dueDate);
    }), [tasks, view, today, query, priorityFilter]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setTasks((current) => [{
      id: crypto.randomUUID(), title: cleanTitle, priority, dueDate, completed: false,
    }, ...current]);
    setTitle("");
    setPriority("Medium");
    setDueDate(today);
    setShowComposer(false);
  }

  function toggleTask(id: string) {
    setTasks((current) => current.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task));
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  const heading: Record<View, string> = {
    today: "Today's focus", upcoming: "Coming up", all: "All tasks", completed: "Completed",
  };
  const subtitle: Record<View, string> = {
    today: "A clear plan makes a calmer day.",
    upcoming: "See what's waiting around the corner.",
    all: "Everything you want to move forward.",
    completed: "Look at what you've already accomplished.",
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setView("today"); }}>
          <span className="brand-mark"><Check size={19} strokeWidth={3} /></span>
          <span>taskflow<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-switcher">
          <span className="workspace-avatar">B</span>
          <span className="workspace-copy"><strong>My workspace</strong><small>Personal space</small></span>
          <span className="switcher-dots">•••</span>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list" aria-label="Task views">
          <button className={view === "today" ? "nav-item active" : "nav-item"} onClick={() => setView("today")}><CalendarDays size={18} /><span>Today</span><span className="nav-count">{todayCount}</span></button>
          <button className={view === "upcoming" ? "nav-item active" : "nav-item"} onClick={() => setView("upcoming")}><Clock3 size={18} /><span>Upcoming</span></button>
          <button className={view === "all" ? "nav-item active" : "nav-item"} onClick={() => setView("all")}><LayoutGrid size={18} /><span>All tasks</span><span className="nav-count">{activeCount}</span></button>
          <button className={view === "completed" ? "nav-item active" : "nav-item"} onClick={() => setView("completed")}><CheckCircle2 size={18} /><span>Completed</span><span className="nav-count">{completedCount}</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={17} /></div>
            <strong>Small steps add up.</strong>
            <p>Keep your focus on what matters today.</p>
            <div className="progress-track"><span style={{ width: tasks.length ? `${Math.round(completedCount / tasks.length * 100)}%` : "0%" }} /></div>
            <small>{completedCount} of {tasks.length} tasks completed</small>
          </div>
          <div className="profile-row"><div className="profile-avatar">B</div><div className="profile-copy"><strong>My account</strong><small>Personal plan</small></div><span className="online-dot" /></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{heading[view]}</strong></div>
          <div className="topbar-actions">
            <div className="date-chip"><CalendarDays size={15} />{new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(new Date())}</div>
            <button className="avatar-button" aria-label="Account">B</button>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div><div className="eyebrow"><Sparkles size={14} /> YOUR PERSONAL WORKSPACE</div><h1>{heading[view]}<span className="heading-period">.</span></h1><p className="page-subtitle">{subtitle[view]}</p></div>
            <button className="primary-button" onClick={() => setShowComposer((open) => !open)}>{showComposer ? <X size={17} /> : <Plus size={18} />}{showComposer ? "Close" : "New task"}</button>
          </section>

          <section className="stats-grid" aria-label="Task overview">
            <article className="stat-card"><div className="stat-top"><span className="stat-icon purple"><ListTodo size={18} /></span><span className="stat-caption">IN PROGRESS</span></div><strong>{String(activeCount).padStart(2, "0")}</strong><span className="stat-foot">Tasks on your list</span></article>
            <article className="stat-card"><div className="stat-top"><span className="stat-icon green"><CheckCircle2 size={18} /></span><span className="stat-caption">COMPLETED</span></div><strong>{String(completedCount).padStart(2, "0")}</strong><span className="stat-foot">You've made progress</span></article>
            <article className="stat-card"><div className="stat-top"><span className="stat-icon orange"><Target size={18} /></span><span className="stat-caption">DUE TODAY</span></div><strong>{String(todayCount).padStart(2, "0")}</strong><span className="stat-foot">Keep your focus here</span></article>
          </section>

          {showComposer && <form className="composer-card" onSubmit={addTask}>
            <div className="composer-heading"><div><strong>Create a task</strong><p>Give your next step a name and a deadline.</p></div><button className="icon-button" type="button" onClick={() => setShowComposer(false)} aria-label="Close form"><X size={18} /></button></div>
            <label className="field-label" htmlFor="task-title">TASK NAME</label>
            <input id="task-title" className="task-input" autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to get done?" maxLength={120} required />
            <div className="composer-fields">
              <label className="field-group"><span className="field-label">PRIORITY</span><select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}><option>Low</option><option>Medium</option><option>High</option></select></label>
              <label className="field-group"><span className="field-label">DUE DATE</span><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
            </div>
            <div className="composer-footer"><span className="helper-text">Press create when you're ready.</span><button className="primary-button" type="submit"><Plus size={16} /> Create task</button></div>
          </form>}

          <section className="task-section">
            <div className="section-heading">
              <div><h2>Your tasks <span className="task-total">{visibleTasks.length}</span></h2><p>Stay intentional. One thing at a time.</p></div>
              <div className="task-tools">
                <label className="search-box"><Search size={16} /><input ref={searchInputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks" /><kbd><Command size={10} /> K</kbd></label>
                <select className="filter-select" aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as "All" | Priority)}><option value="All">All priorities</option><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select>
              </div>
            </div>
            {visibleTasks.length ? <div className="task-list">
              {visibleTasks.map((task) => <article className={task.completed ? "task-row is-complete" : "task-row"} key={task.id}>
                <button className="complete-button" onClick={() => toggleTask(task.id)} aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}>{task.completed ? <CheckCircle2 size={21} /> : <Circle size={21} />}</button>
                <div className="task-main"><strong>{task.title}</strong><div className="task-meta"><span className={`priority-dot ${task.priority.toLowerCase()}`} />{task.priority} priority<span className="meta-divider">·</span><CalendarDays size={13} />{dateLabel(task.dueDate)}</div></div>
                <span className={`priority-pill ${task.priority.toLowerCase()}`}>{task.priority}</span>
                <button className="delete-button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button>
              </article>)}
            </div> : <div className="empty-state">
              <div className="empty-icon"><ClipboardList size={25} /></div>
              <h3>{query ? "No matching tasks" : view === "today" ? "A fresh start." : "Nothing here yet."}</h3>
              <p>{query ? "Try another search term or clear your filters." : view === "today" ? "Add a task for today and give your day some direction." : "When you add tasks, they'll show up here."}</p>
              {!query && <button className="text-button" onClick={() => setShowComposer(true)}><Plus size={15} /> Add your first task</button>}
              {query && <button className="text-button" onClick={() => { setQuery(""); setPriorityFilter("All"); }}><X size={15} /> Clear filters</button>}
            </div>}
          </section>
          <footer className="page-footer"><span>Made for progress, not pressure.</span><span><span className="footer-dot" /> All changes saved automatically</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
