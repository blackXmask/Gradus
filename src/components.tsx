import { useEffect, useRef } from "react";
import {
  Activity, Bell, BookOpen, BrainCircuit, BriefcaseBusiness, CalendarDays, ChevronDown,
  Command, Compass, GraduationCap, HelpCircle, LayoutDashboard, Map, Menu, Plus, Search,
  Settings2, Sparkles, Target, Wrench, X, type LucideIcon,
} from "lucide-react";
import type { AppData, PageId } from "./types";

const navigation: { name: PageId; icon: LucideIcon }[] = [
  { name: "Home", icon: LayoutDashboard },
  { name: "Degree Map", icon: Map },
  { name: "Calendar", icon: CalendarDays },
  { name: "Learn", icon: BookOpen },
  { name: "Practice", icon: Target },
  { name: "AI Mentor", icon: BrainCircuit },
  { name: "Tools", icon: Wrench },
  { name: "Analytics", icon: Activity },
  { name: "Notifications", icon: Bell },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <img className="brand-image" src="/assets/gradus-wordmark.png" alt="Gradus" />
    </div>
  );
}

export function Sidebar({
  data, page, setPage, onNewWorkspace, onToggle, mobileOpen,
}: {
  data: AppData;
  page: PageId;
  setPage: (page: PageId) => void;
  onNewWorkspace: () => void;
  onToggle: () => void;
  mobileOpen: boolean;
}) {
  return (
    <>
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={onToggle} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-head">
          <button className="brand-home" onClick={() => setPage("Welcome")} aria-label="Go to Gradus welcome page"><Logo /></button>
          <button className="icon-button mobile-close" onClick={onToggle} aria-label="Close navigation"><X size={17} /></button>
        </div>
        <div className="workspace-picker">
          <div className="workspace-avatar"><GraduationCap size={17} /></div>
          <div className="workspace-picker-copy">
            <span className="eyebrow">CURRENT WORKSPACE</span>
            <strong>{data.workspaces.find((item) => item.id === data.activeWorkspaceId)?.name ?? "My workspace"}</strong>
          </div>
          <ChevronDown size={15} className="muted" />
          <select
            aria-label="Switch workspace"
            className="workspace-select"
            value={data.activeWorkspaceId}
            onChange={(event) => {
              const next = data.workspaces.find((item) => item.id === event.target.value);
              if (next) window.dispatchEvent(new CustomEvent("gradus:workspace", { detail: next.id }));
            }}
          >
            {data.workspaces.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div className="sidebar-section-label">STUDY SPACE</div>
        <nav className="side-nav" aria-label="Primary navigation">
          {navigation.map(({ name, icon: Icon }) => (
            <button key={name} className={`nav-link ${page === name ? "active" : ""}`} onClick={() => { setPage(name); if (mobileOpen) onToggle(); }}>
              <Icon size={17} strokeWidth={1.8} /><span>{name}</span>
              {name === "Notifications" && data.notices.some((notice) => notice.unread) && <i className="nav-unread" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-section-label workspace-label">YOUR WORKSPACE</div>
        <nav className="side-nav">
          <button className={`nav-link ${page === "Workspace" ? "active" : ""}`} onClick={() => { setPage("Workspace"); if (mobileOpen) onToggle(); }}>
            <BriefcaseBusiness size={17} strokeWidth={1.8} /><span>Workspace</span>
          </button>
          <button className={`nav-link ${page === "Settings" ? "active" : ""}`} onClick={() => { setPage("Settings"); if (mobileOpen) onToggle(); }}>
            <Settings2 size={17} strokeWidth={1.8} /><span>Settings</span>
          </button>
          <button className={`nav-link ${page === "Help & plans" ? "active" : ""}`} onClick={() => { setPage("Help & plans"); if (mobileOpen) onToggle(); }}>
            <HelpCircle size={17} strokeWidth={1.8} /><span>Help & plans</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-cta">
            <div className="cta-orb"><Sparkles size={16} /></div>
            <strong>Your next step,<br />made clearer.</strong>
            <span>Small wins make big journeys.</span>
            <button className="sidebar-cta-button" onClick={() => setPage("AI Mentor")}>Ask your mentor <span>↗</span></button>
          </div>
          <button className="add-workspace" onClick={onNewWorkspace}><Plus size={16} /> Add workspace</button>
          <div className="profile-strip">
            <div className="avatar">A</div>
            <div className="profile-copy"><strong>{data.profileName}</strong><span>Student · Demo</span></div>
            <button className="icon-button profile-menu" onClick={() => setPage("Settings")} aria-label="Open profile settings"><ChevronDown size={15} /></button>
          </div>
        </div>
      </aside>
    </>
  );
}

export function Topbar({
  page, data, onMenu, onQuickAdd, searchValue, onSearch,
}: {
  page: PageId;
  data: AppData;
  onMenu: () => void;
  onQuickAdd: () => void;
  searchValue: string;
  onSearch: (value: string) => void;
}) {
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={onMenu}><Menu size={19} /></button>
      <div className="crumb"><span>Gradus</span><span className="crumb-slash">/</span><strong>{page}</strong></div>
      <div className="topbar-actions">
        <label className="global-search">
          <Search size={16} />
          <input value={searchValue} onChange={(event) => onSearch(event.target.value)} placeholder="Search anything..." aria-label="Search subjects and tasks" />
          <kbd><Command size={11} /> K</kbd>
        </label>
        <button className="icon-button topbar-bell" aria-label="View notifications" onClick={() => window.dispatchEvent(new CustomEvent("gradus:page", { detail: "Notifications" }))}>
          <Bell size={18} />
          {data.notices.some((notice) => notice.unread) && <i className="notification-dot" />}
        </button>
        <div className="topbar-divider" />
        <button className="button button-primary button-small" onClick={onQuickAdd}><Plus size={15} /> Quick add</button>
        <button className="topbar-avatar" aria-label="Open settings" onClick={() => window.dispatchEvent(new CustomEvent("gradus:page", { detail: "Settings" }))}>A</button>
      </div>
    </header>
  );
}

export function PageHeader({
  eyebrow, title, description, actions, children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow page-eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      {actions && <div className="page-heading-actions">{actions}</div>}
    </div>
  );
}

export function Panel({
  title, subtitle, action, className = "", children,
}: {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && <div className="panel-heading">
        <div>{title && <h2>{title}</h2>}{subtitle && <span>{subtitle}</span>}</div>
        {action}
      </div>}
      {children}
    </section>
  );
}

export function Button({
  variant = "secondary", size, icon, children, className = "", ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "small";
  icon?: React.ReactNode;
}) {
  return <button className={`button button-${variant} ${size ? `button-${size}` : ""} ${className}`} {...props}>{icon}{children}</button>;
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`badge badge-${tone.toLowerCase().replaceAll(" ", "-")}`}>{children}</span>;
}

export function ProgressBar({ value, tone = "purple" }: { value: number; tone?: string }) {
  return <div className={`progress-track progress-${tone}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>;
}

export function Modal({
  title, eyebrow, onClose, children, className = "",
}: {
  title: string;
  eyebrow?: string;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`modal ${className}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2 id="modal-title">{title}</h2></div>
          <button ref={closeRef} className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function EmptyState({ icon: Icon = Compass, title, detail, action }: {
  icon?: LucideIcon;
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={20} /></div><strong>{title}</strong><p>{detail}</p>{action}</div>;
}
