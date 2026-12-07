import { useEffect, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import {
  Activity, ArrowDownRight, ArrowUpRight, BriefcaseBusiness,
  CalendarDays, Check, ChevronDown, CircleHelp, Command, FileUser,
  Gauge, Globe2, LayoutDashboard, ListChecks, Menu, Moon, MoreHorizontal,
  Search, Settings2, ShieldCheck, Sparkles, Sun, SunMoon, Target, Users,
} from "lucide-react";
import "./App.css";

type Section = "Overview" | "Job Explorer" | "Recommended Jobs" | "Approval Queue" | "Applications" | "Resume Manager" | "Candidate Profile" | "Screening Answers" | "Email & Interviews" | "Analytics" | "Integrations" | "Activity Logs" | "Settings";
type Theme = "light" | "dark" | "system";
type Metrics = { jobsDiscovered: number; applicationsTracked: number; settingsSaved: number };
type Health = { databaseReady: boolean; databasePath: string; ollamaReachable: boolean; ollamaModelCount: number; jobsDiscovered: number; applicationsTracked: number };

const sections: { name: Section; icon: typeof LayoutDashboard }[] = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Job Explorer", icon: BriefcaseBusiness },
  { name: "Recommended Jobs", icon: Target },
  { name: "Approval Queue", icon: ListChecks },
  { name: "Applications", icon: FileUser },
  { name: "Resume Manager", icon: FileUser },
  { name: "Candidate Profile", icon: Users },
  { name: "Screening Answers", icon: Check },
  { name: "Email & Interviews", icon: CalendarDays },
  { name: "Analytics", icon: Activity },
  { name: "Integrations", icon: Globe2 },
  { name: "Activity Logs", icon: Activity },
  { name: "Settings", icon: Settings2 },
];

const emptyMetrics: Metrics = { jobsDiscovered: 0, applicationsTracked: 0, settingsSaved: 0 };

function App() {
  const [section, setSection] = useState<Section>("Overview");
  const [theme, setTheme] = useState<Theme>("system");
  const [metrics, setMetrics] = useState<Metrics>(emptyMetrics);
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);
  const desktop = isTauri();
  const [loading, setLoading] = useState(() => desktop);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  useEffect(() => {
    if (!desktop) return;
    void Promise.all([
      invoke<Metrics>("get_dashboard_metrics"),
      invoke<Health>("get_health"),
      invoke<string | null>("get_setting", { key: "theme" }),
    ]).then(([nextMetrics, nextHealth, savedTheme]) => {
      setMetrics(nextMetrics);
      setHealth(nextHealth);
      if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") setTheme(savedTheme);
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not connect to the local application services."))
      .finally(() => setLoading(false));
  }, [desktop]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  async function changeTheme(nextTheme: Theme) {
    setTheme(nextTheme);
    if (desktop) {
      try {
        await invoke("set_setting", { key: "theme", value: nextTheme });
        setMetrics(await invoke<Metrics>("get_dashboard_metrics"));
      } catch {
        setError("The theme could not be saved to the local database.");
      }
    }
  }

  const currentSection = sections.find((item) => item.name === section);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><Command size={19} strokeWidth={2.3} /></div>
          <div className="brand-copy"><span>CareerAgent</span><small>CAREER WORKSPACE</small></div>
          <button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}><ChevronDown size={17} /></button>
        </div>

        <button className="workspace-switcher">
          <div className="workspace-avatar">N</div>
          <span><strong>My workspace</strong><small>Personal</small></span>
          <ChevronDown size={15} />
        </button>

        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {sections.slice(0, 9).map(({ name, icon: Icon }) => (
            <button key={name} className={`nav-item ${section === name ? "active" : ""}`} onClick={() => { setSection(name); setMobileNavOpen(false); }}>
              <Icon size={17} strokeWidth={1.8} /><span>{name}</span>
              {name === "Approval Queue" && <span className="nav-count">0</span>}
            </button>
          ))}
        </nav>
        <div className="nav-label nav-label-lower">INSIGHTS & SETTINGS</div>
        <nav aria-label="Insights and settings">
          {sections.slice(9).map(({ name, icon: Icon }) => (
            <button key={name} className={`nav-item ${section === name ? "active" : ""}`} onClick={() => { setSection(name); setMobileNavOpen(false); }}>
              <Icon size={17} strokeWidth={1.8} /><span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="privacy-note"><ShieldCheck size={16} /><span><strong>Your data stays yours</strong><small>Stored locally on this device</small></span></div>
          <button className="profile-button"><div className="profile-avatar">N</div><span><strong>Candidate profile</strong><small>Not set up yet</small></span><MoreHorizontal size={18} /></button>
        </div>
      </aside>

      {mobileNavOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Menu size={19} /></button><span>Workspace</span><span className="crumb-separator">/</span><strong>{section}</strong></div>
          <div className="topbar-actions">
            <div className="search-box"><Search size={16} /><span>Search anything...</span><kbd>⌘ K</kbd></div>
            <div className="theme-switch" aria-label="Theme selection">
              <button aria-label="Use light theme" className={theme === "light" ? "selected" : ""} onClick={() => void changeTheme("light")}><Sun size={15} /></button>
              <button aria-label="Use system theme" className={theme === "system" ? "selected" : ""} onClick={() => void changeTheme("system")}><SunMoon size={15} /></button>
              <button aria-label="Use dark theme" className={theme === "dark" ? "selected" : ""} onClick={() => void changeTheme("dark")}><Moon size={15} /></button>
            </div>
            <button className="help-button" aria-label="Help"><CircleHelp size={18} /></button>
          </div>
        </header>

        {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError(null)}>Dismiss</button></div>}

        <div className="page-content">
          {section === "Overview" ? (
            <>
              <div className="page-heading">
                <div><div className="eyebrow"><span className="live-dot" /> YOUR CAREER, IN FOCUS</div><h1>Good morning<span className="heading-period">.</span></h1><p>Build momentum toward your next opportunity.</p></div>
                <button className="primary-button" onClick={() => setSection("Job Explorer")}><Search size={16} /> Explore jobs</button>
              </div>

              <section className="metrics-grid" aria-label="Career overview metrics">
                <MetricCard label="Jobs discovered" value={metrics.jobsDiscovered} icon={BriefcaseBusiness} trend="Across connected sources" color="blue" loading={loading} />
                <MetricCard label="Applications tracked" value={metrics.applicationsTracked} icon={FileUser} trend="Your application pipeline" color="violet" loading={loading} />
                <MetricCard label="Saved preferences" value={metrics.settingsSaved} icon={Settings2} trend="Stored on this device" color="green" loading={loading} />
                <MetricCard label="Local AI models" value={health?.ollamaModelCount ?? 0} icon={Sparkles} trend={health?.ollamaReachable ? "Available through Ollama" : "Ollama is not running"} color="orange" loading={loading} />
              </section>

              <section className="content-grid">
                <div className="panel pipeline-panel">
                  <div className="panel-heading"><div><h2>Application pipeline</h2><p>A clear view of your progress</p></div><button className="subtle-button" onClick={() => setSection("Applications")}>View applications <ArrowUpRight size={14} /></button></div>
                  <div className="empty-state compact-empty"><div className="empty-icon"><Target size={19} /></div><strong>Your pipeline will take shape here</strong><span>Saved jobs and application milestones will appear as you use CareerAgent.</span><button className="text-button" onClick={() => setSection("Job Explorer")}>Browse job sources <ArrowDownRight size={14} /></button></div>
                </div>
                <div className="panel readiness-panel">
                  <div className="panel-heading"><div><h2>Profile readiness</h2><p>Set up the essentials to get started</p></div><button className="more-button" aria-label="More profile options"><MoreHorizontal size={18} /></button></div>
                  <div className="readiness-score"><div className="score-ring"><Sparkles size={17} /></div><div><strong>Profile setup needed</strong><span>Complete your candidate profile before<br />personalized matching is available.</span></div></div>
                  <div className="readiness-list">
                    <ReadinessRow icon={FileUser} title="Add your resume" meta="Import PDF, DOCX, or text" onClick={() => setSection("Resume Manager")} />
                    <ReadinessRow icon={Users} title="Complete your profile" meta="Skills, education, and preferences" onClick={() => setSection("Candidate Profile")} />
                    <ReadinessRow icon={ShieldCheck} title="Review your answers" meta="Work authorization and availability" onClick={() => setSection("Screening Answers")} />
                  </div>
                </div>
              </section>

              <section className="bottom-grid">
                <div className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>What’s happening in your workspace</p></div><button className="subtle-button" onClick={() => setSection("Activity Logs")}>View activity <ArrowUpRight size={14} /></button></div><div className="activity-empty"><div className="activity-line"><span className="activity-dot" /></div><span>No activity yet. Your updates will appear here.</span></div></div>
                <div className="panel assistant-panel"><div className="assistant-orb"><Sparkles size={17} /></div><div><span className="assistant-kicker">A GOOD PLACE TO BEGIN</span><h2>Make your first move</h2><p>Add a resume and CareerAgent will help surface opportunities aligned with your experience.</p><button className="subtle-button" onClick={() => setSection("Resume Manager")}>Set up your profile <ArrowUpRight size={14} /></button></div></div>
              </section>

              <footer className="status-footer"><span><span className="status-dot" /> Local workspace ready</span><span className="status-divider" />{health ? <span>{health.ollamaReachable ? `Ollama ready · ${health.ollamaModelCount} models` : "Ollama not running"}</span> : <span>{desktop ? "Checking local services…" : "Desktop services available in app"}</span>}<button onClick={() => setSection("Integrations")}>View integrations <ArrowUpRight size={13} /></button></footer>
            </>
          ) : section === "Settings" ? (
            <><div className="page-heading"><div><div className="eyebrow">PREFERENCES</div><h1>Settings<span className="heading-period">.</span></h1><p>Make CareerAgent feel like yours.</p></div></div><div className="settings-grid"><section className="panel settings-card"><div className="panel-heading"><div><h2>Appearance</h2><p>Choose how CareerAgent looks on this device.</p></div></div><div className="theme-options">{(["system", "light", "dark"] as Theme[]).map((option) => <button key={option} className={`theme-option ${theme === option ? "chosen" : ""}`} onClick={() => void changeTheme(option)}><span className="theme-option-icon">{option === "system" ? <SunMoon size={17} /> : option === "light" ? <Sun size={17} /> : <Moon size={17} />}</span><span><strong>{option[0].toUpperCase() + option.slice(1)}</strong><small>{option === "system" ? "Follow your Windows appearance" : `Use ${option} appearance`}</small></span>{theme === option && <Check size={16} />}</button>)}</div></section><section className="panel settings-card"><div className="panel-heading"><div><h2>Privacy & automation</h2><p>Local-first defaults for this foundation release.</p></div></div><div className="privacy-setting"><ShieldCheck size={18} /><div><strong>Application automation is off</strong><span>No job applications can be submitted in this phase.</span></div></div><div className="privacy-setting"><Activity size={18} /><div><strong>Local data storage</strong><span>{health?.databasePath ?? "The database is created in the Windows app data folder."}</span></div></div></section></div></>
          ) : section === "Integrations" ? (
            <><div className="page-heading"><div><div className="eyebrow">CONNECTIONS</div><h1>Integrations<span className="heading-period">.</span></h1><p>Check the services that power your workspace.</p></div></div><div className="integration-grid"><IntegrationCard icon={Gauge} title="Local database" status={health?.databaseReady ? "Connected" : desktop ? "Checking" : "Desktop app required"} detail={health?.databasePath ?? "Data is stored in your Windows app data folder."} connected={health?.databaseReady ?? false} /><IntegrationCard icon={Sparkles} title="Ollama" status={health?.ollamaReachable ? `${health.ollamaModelCount} models available` : "Not running"} detail="Local AI inference at 127.0.0.1:11434. No cloud AI service is used." connected={health?.ollamaReachable ?? false} /></div></>
          ) : (
            <div className="section-empty"><div className="section-empty-icon">{currentSection && <currentSection.icon size={23} />}</div><div className="eyebrow">CAREER WORKSPACE</div><h1>{section}<span className="heading-period">.</span></h1><p>This workspace is ready for the next implementation phase. No sample or placeholder records are shown.</p>{section === "Job Explorer" && <button className="primary-button" onClick={() => setSection("Integrations")}><Globe2 size={16} /> Check job sources</button>}</div>
          )}
        </div>
      </main>
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, trend, color, loading }: { label: string; value: number; icon: typeof BriefcaseBusiness; trend: string; color: string; loading: boolean }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><div className={`metric-icon ${color}`}><Icon size={17} /></div></div><div className="metric-value">{loading ? <span className="skeleton-value" /> : value.toLocaleString("en-IN")}</div><div className="metric-foot"><span>{trend}</span></div></div>;
}

function ReadinessRow({ icon: Icon, title, meta, onClick }: { icon: typeof FileUser; title: string; meta: string; onClick: () => void }) {
  return <button className="readiness-row" onClick={onClick}><div className="readiness-row-icon"><Icon size={16} /></div><span><strong>{title}</strong><small>{meta}</small></span><ArrowUpRight size={15} /></button>;
}

function IntegrationCard({ icon: Icon, title, status, detail, connected }: { icon: typeof Gauge; title: string; status: string; detail: string; connected: boolean }) {
  return <div className="integration-card"><div className="integration-icon"><Icon size={19} /></div><div className="integration-copy"><div><h2>{title}</h2><span className={`connection-status ${connected ? "connected" : ""}`}><span />{status}</span></div><p>{detail}</p></div><button className="integration-action" disabled>{connected ? "Connected" : "Local service"}</button></div>;
}

export default App;
