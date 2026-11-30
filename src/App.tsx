import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowRight, BookOpen, Check, ChevronDown, FileUp, Plus, Search } from "lucide-react";
import { AssistantWidget, type AssistantPromptRequest } from "./AssistantWidget";
import { getWorkspaceSnapshot, saveWorkspaceSnapshot } from "./backend";
import { Button, Modal, Sidebar, Topbar } from "./components";
import {
  AnalyticsPage, CalendarPage, Dashboard, DegreeMap, HelpPage, LandingPage, LearnPage, MentorPage,
  NotificationsPage, OnboardingPage, PracticePage, SettingsPage, SubjectDetail, ToolsPage, WorkspacePage,
} from "./pages";
import { createDemoData, loadAppData, saveAppData } from "./types";
import type { AppData, CustomTool, PageId, Subject, Task } from "./types";
import type { ClassroomAssignment } from "./pages";

type ModalKind = "task" | "subject" | "workspace" | "tool" | "upload" | null;
const pageIds: PageId[] = ["Welcome", "Onboarding", "Home", "Degree Map", "Calendar", "Learn", "Practice", "AI Mentor", "Tools", "Analytics", "Notifications", "Workspace", "Settings", "Help & plans"];
const pageSlug = (page: PageId) => page.toLowerCase().replaceAll(" ", "-").replace("&", "and");
const pageFromHash = (): PageId => {
  const slug = window.location.hash.slice(1).toLowerCase();
  return pageIds.find((page) => pageSlug(page) === slug) ?? "Home";
};
const makeId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const defaultDueDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  return date.toISOString().slice(0, 10);
};

function SearchResults({
  value, data, onChoosePage, onChooseSubject, onChooseTask, onClose,
}: {
  value: string;
  data: AppData;
  onChoosePage: (page: PageId) => void;
  onChooseSubject: (id: string) => void;
  onChooseTask: () => void;
  onClose: () => void;
}) {
  const query = value.trim().toLowerCase();
  if (!query) return <div className="search-popover"><div className="search-empty"><Search size={16} /><span>Search subjects, topics, tasks and pages</span><kbd>ESC</kbd></div><div className="search-shortcuts"><span>QUICK LINKS</span>{(["Degree Map", "Calendar", "Learn", "AI Mentor"] as PageId[]).map((page) => <button key={page} onClick={() => onChoosePage(page)}><span><BookOpen size={14} />{page}</span><ArrowRight size={13} /></button>)}</div></div>;
  const activeSubjects = data.subjects.filter((subject) => subject.workspaceId === data.activeWorkspaceId);
  const results: { title: string; detail: string; kind: string; run: () => void }[] = [
    ...activeSubjects.filter((subject) => `${subject.title} ${subject.code}`.toLowerCase().includes(query)).map((subject) => ({
      title: subject.title, detail: `${subject.code} · ${subject.credits} credits`, kind: "Subject", run: () => onChooseSubject(subject.id),
    })),
    ...data.topics.filter((topic) => topic.title.toLowerCase().includes(query) && activeSubjects.some((subject) => subject.id === topic.subjectId)).map((topic) => ({
      title: topic.title, detail: `Topic · ${data.subjects.find((subject) => subject.id === topic.subjectId)?.code ?? "Study plan"}`, kind: "Topic", run: () => onChoosePage("Learn"),
    })),
    ...data.tasks.filter((task) => task.workspaceId === data.activeWorkspaceId && task.title.toLowerCase().includes(query)).map((task) => ({
      title: task.title, detail: `Task · ${task.dueDate}`, kind: "Task", run: onChooseTask,
    })),
    ...pageIds.filter((page) => page.toLowerCase().includes(query)).map((page) => ({
      title: page, detail: "Gradus page", kind: "Page", run: () => onChoosePage(page),
    })),
  ].slice(0, 7);
  return <div className="search-popover">{results.length ? <div className="search-results">{results.map((result, index) => <button key={`${result.kind}-${result.title}-${index}`} onClick={() => { result.run(); onClose(); }}><span className="search-result-icon">{result.kind === "Subject" ? <BookOpen size={15} /> : result.kind === "Task" ? <Check size={15} /> : <Search size={15} />}</span><span className="search-result-copy"><strong>{result.title}</strong><small>{result.detail}</small></span><span className="search-result-kind">{result.kind}</span></button>)}</div> : <div className="search-empty"><Search size={16} /><span>No results for “{value}”</span></div>}</div>;
}

function App() {
  const [data, setData] = useState<AppData>(loadAppData);
  const [workspaceSync, setWorkspaceSync] = useState<"loading" | "online" | "offline" | "conflict">("loading");
  const [workspaceSyncMessage, setWorkspaceSyncMessage] = useState("");
  const [page, setPageState] = useState<PageId>(() => !window.location.hash && !data.onboardingComplete ? "Onboarding" : pageFromHash());
  const [modal, setModal] = useState<ModalKind>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [assistantPromptRequest, setAssistantPromptRequest] = useState<AssistantPromptRequest | null>(null);
  const assistantPromptSequence = useRef(0);
  const initialData = useRef(data);
  const workspaceRevision = useRef<number | null>(null);
  const workspaceSyncRef = useRef(workspaceSync);
  const workspaceSaveQueue = useRef<Promise<void>>(Promise.resolve());
  const queueAssistantPrompt = useCallback((prompt: string) => {
    assistantPromptSequence.current += 1;
    setAssistantPromptRequest({ id: assistantPromptSequence.current, prompt });
  }, []);
  const clearAssistantPrompt = useCallback(() => setAssistantPromptRequest(null), []);

  useEffect(() => {
    let active = true;
    const setSyncState = (state: typeof workspaceSync, message = "") => {
      workspaceSyncRef.current = state;
      setWorkspaceSync(state);
      setWorkspaceSyncMessage(message);
    };
    void (async () => {
      try {
        let snapshot = await getWorkspaceSnapshot();
        if (!snapshot.data) {
          try {
            const revision = await saveWorkspaceSnapshot(initialData.current, null);
            snapshot = { data: initialData.current, revision };
          } catch (error) {
            if (!(error instanceof Error) || !error.message.includes("changed in another session")) throw error;
            snapshot = await getWorkspaceSnapshot();
            if (!snapshot.data) throw error;
          }
        }
        if (!active || !snapshot.data) return;
        workspaceRevision.current = snapshot.revision;
        setData(snapshot.data);
        saveAppData(snapshot.data);
        setPageState(window.location.hash
          ? pageFromHash()
          : snapshot.data.onboardingComplete ? "Home" : "Onboarding");
        setSyncState("online");
      } catch (error) {
        if (!active) return;
        const detail = error instanceof Error ? error.message : "The server could not load your workspace.";
        setSyncState("offline", `Cloud sync is unavailable; changes are saved in this browser only. ${detail}`);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    saveAppData(data);
    if (workspaceSync !== "online") return;
    let active = true;
    const timeout = window.setTimeout(() => {
      workspaceSaveQueue.current = workspaceSaveQueue.current.then(async () => {
        if (!active || workspaceSyncRef.current !== "online") return;
        try {
          const revision = await saveWorkspaceSnapshot(data, workspaceRevision.current);
          workspaceRevision.current = revision;
          if (active) setWorkspaceSyncMessage("");
        } catch (error) {
          if (!active) return;
          const conflict = error instanceof Error && error.message.includes("changed in another session");
          const detail = error instanceof Error ? error.message : "The server could not save your workspace.";
          const message = conflict
            ? `Cloud data changed in another session. This tab's newer edits remain in browser storage; export them before reloading. ${detail}`
            : `Cloud sync paused; changes remain saved in this browser. ${detail}`;
          workspaceSyncRef.current = conflict ? "conflict" : "offline";
          setWorkspaceSync(conflict ? "conflict" : "offline");
          setWorkspaceSyncMessage(message);
        }
      });
    }, 500);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [data, workspaceSync]);
  useEffect(() => {
    document.documentElement.dataset.theme = data.theme;
    document.documentElement.dataset.reducedMotion = String(data.reducedMotion);
    document.documentElement.dataset.compact = String(data.compactLayout);
  }, [data.theme, data.reducedMotion, data.compactLayout]);
  useEffect(() => {
    const handlePage = (event: Event) => {
      const next = (event as CustomEvent<PageId>).detail;
      if (pageIds.includes(next)) setPage(next);
    };
    const handleWorkspace = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      setData((previous) => ({ ...previous, activeWorkspaceId: id }));
      setSelectedSubjectId(null);
    };
    const handlePopState = () => {
      setPageState(pageFromHash());
      setSelectedSubjectId(null);
    };
    const handleKeys = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        window.setTimeout(() => document.querySelector<HTMLInputElement>(".global-search input")?.focus(), 0);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setSearchValue("");
      }
    };
    window.addEventListener("gradus:page", handlePage);
    window.addEventListener("gradus:workspace", handleWorkspace);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keydown", handleKeys);
    return () => {
      window.removeEventListener("gradus:page", handlePage);
      window.removeEventListener("gradus:workspace", handleWorkspace);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("keydown", handleKeys);
    };
  }, []);

  const setPage = useCallback((next: PageId) => {
    setPageState(next);
    setSelectedSubjectId(null);
    if (page !== next) window.history.pushState({ page: next }, "", `#${pageSlug(next)}`);
  }, [page]);

  const updateData = (updater: (previous: AppData) => AppData, message?: string) => {
    setData(updater);
    if (message) {
      setToast(message);
      window.setTimeout(() => setToast(""), 2600);
    }
  };

  const toggleTask = (id: string) => updateData((previous) => ({
    ...previous,
    tasks: previous.tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task),
  }), "Task updated");

  const importClassroomAssignments = useCallback((assignments: ClassroomAssignment[]) => {
    setData((previous) => {
      const existingIds = new Set(previous.tasks.map((task) => task.id));
      const importedTasks: Task[] = assignments
        .filter((assignment) => {
          if (existingIds.has(assignment.externalId)) return false;
          existingIds.add(assignment.externalId);
          return true;
        })
        .map((assignment) => ({
          id: assignment.externalId,
          workspaceId: previous.activeWorkspaceId,
          title: assignment.title,
          dueDate: assignment.dueDate,
          priority: "Medium",
          type: "Assignment",
          completed: false,
        }));
      return importedTasks.length ? { ...previous, tasks: [...importedTasks, ...previous.tasks] } : previous;
    });
  }, []);

  const markTopic = (id: string) => {
    const nextStatus: Record<string, string> = { "Not started": "Studying", Studying: "Reviewed", Reviewed: "Mastered", Mastered: "Not started" };
    updateData((previous) => {
      const topics = previous.topics.map((topic) => topic.id === id ? { ...topic, status: nextStatus[topic.status] as typeof topic.status } : topic);
      const subjects = previous.subjects.map((subject) => {
        const subjectTopics = topics.filter((topic) => topic.subjectId === subject.id);
        if (!subjectTopics.length) return subject;
        const finished = subjectTopics.filter((topic) => topic.status === "Mastered" || topic.status === "Reviewed").length;
        const working = subjectTopics.filter((topic) => topic.status === "Studying").length;
        return { ...subject, progress: Math.max(subject.progress, Math.round(((finished + working * 0.4) / subjectTopics.length) * 100)) };
      });
      return { ...previous, topics, subjects };
    }, "Topic progress updated");
  };

  const markNotice = (id: string) => updateData((previous) => ({
    ...previous, notices: previous.notices.map((notice) => notice.id === id ? { ...notice, unread: !notice.unread } : notice),
  }));
  const markAllNotices = () => updateData((previous) => ({ ...previous, notices: previous.notices.map((notice) => ({ ...notice, unread: false })) }), "All notifications marked as read");
  const dismissNotice = (id: string) => updateData((previous) => ({ ...previous, notices: previous.notices.filter((notice) => notice.id !== id) }), "Notification dismissed");

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const title = String(values.get("title") ?? "").trim();
    const dueDate = String(values.get("dueDate") ?? "");
    if (!title || !dueDate) return;
    const task: Task = {
      id: makeId("task"),
      workspaceId: data.activeWorkspaceId,
      title,
      dueDate,
      priority: String(values.get("priority") ?? "Medium") as Task["priority"],
      type: String(values.get("type") ?? "Assignment") as Task["type"],
      subjectId: String(values.get("subjectId") ?? "") || undefined,
      completed: false,
    };
    updateData((previous) => ({ ...previous, tasks: [task, ...previous.tasks] }), "Task added");
    setModal(null);
  };

  const addSubject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const title = String(values.get("title") ?? "").trim();
    const code = String(values.get("code") ?? "").trim();
    if (!title || !code) return;
    const id = makeId("subject");
    const subject: Subject = {
      id,
      workspaceId: data.activeWorkspaceId,
      semesterId: String(values.get("semesterId") ?? data.workspaces.find((item) => item.id === data.activeWorkspaceId)?.currentSemesterId ?? ""),
      title,
      code,
      credits: Math.max(0, Number(values.get("credits") ?? 3)),
      status: String(values.get("status") ?? "Planned") as Subject["status"],
      progress: String(values.get("status")) === "Completed" ? 100 : 0,
    };
    const prerequisites = values.getAll("prerequisites").map(String);
    if (prerequisites.length) subject.prerequisites = prerequisites;
    updateData((previous) => ({ ...previous, subjects: [...previous.subjects, subject] }), "Subject added to your workspace");
    setModal(null);
  };

  const addWorkspace = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const name = String(values.get("name") ?? "").trim();
    const program = String(values.get("program") ?? "").trim();
    if (!name || !program) return;
    const workspaceId = makeId("workspace");
    const semesterId = makeId("semester");
    const workspace = {
      id: workspaceId,
      name,
      program,
      institution: String(values.get("institution") ?? "").trim() || "Independent",
      totalCredits: Math.max(1, Number(values.get("totalCredits") ?? 120)),
      currentSemesterId: semesterId,
    };
    updateData((previous) => ({
      ...previous,
      workspaces: [...previous.workspaces, workspace],
      semesters: [...previous.semesters, { id: semesterId, workspaceId, title: "Semester 1", sequence: 1, status: "Current" }],
      activeWorkspaceId: workspaceId,
    }), "Workspace created");
    setSelectedSubjectId(null);
    setPage("Workspace");
    setModal(null);
  };

  const addTool = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const name = String(values.get("name") ?? "").trim();
    const url = String(values.get("url") ?? "").trim();
    if (!name || !url) return;
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Unsupported link protocol");
      const item: CustomTool = {
        id: makeId("tool"),
        name,
        url: parsed.toString(),
        category: String(values.get("category") ?? "Productivity"),
        description: String(values.get("description") ?? "").trim() || "Your custom study link.",
      };
      updateData((previous) => ({ ...previous, customTools: [...previous.customTools, item] }), "Custom link added");
      setModal(null);
    } catch {
      setToast("Enter a valid http or https link");
      window.setTimeout(() => setToast(""), 2600);
    }
  };

  const removeTool = (id: string) => updateData((previous) => ({ ...previous, customTools: previous.customTools.filter((item) => item.id !== id) }), "Custom link removed");
  const openSubject = (id: string) => {
    setPage("Workspace");
    setSelectedSubjectId(id);
  };
  const openSearchSubject = (id: string) => {
    setSearchOpen(false);
    setSearchValue("");
    openSubject(id);
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "gradus-demo-workspace.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setToast("Workspace JSON exported");
    window.setTimeout(() => setToast(""), 2600);
  };
  const resetData = () => {
    if (!window.confirm("Reset this browser's demo data to the original sample workspace? This cannot be undone.")) return;
    setData(createDemoData());
    setSelectedSubjectId(null);
    setToast("Demo data restored");
    window.setTimeout(() => setToast(""), 2600);
  };
  const onSearchChange = (value: string) => {
    setSearchValue(value);
    setSearchOpen(true);
  };
  const openQuickAdd = () => setModal("task");

  const pageContent = useMemo(() => {
    if (selectedSubjectId) return <SubjectDetail data={data} subjectId={selectedSubjectId} onBack={() => setSelectedSubjectId(null)} onNavigate={setPage} onToggleTask={toggleTask} onMarkTopic={markTopic} />;
    switch (page) {
      case "Home": return <Dashboard data={data} onNavigate={setPage} onToggleTask={toggleTask} onQuickAdd={openQuickAdd} onOpenSubject={openSubject} onAskAssistant={queueAssistantPrompt} />;
      case "Degree Map": return <DegreeMap data={data} onNavigate={setPage} onOpenSubject={openSubject} onAddSubject={() => setModal("subject")} onImport={() => setModal("upload")} />;
      case "Calendar": return <CalendarPage data={data} onNavigate={setPage} onToggleTask={toggleTask} onQuickAdd={openQuickAdd} />;
      case "Learn": return <LearnPage data={data} onNavigate={setPage} onMarkTopic={markTopic} />;
      case "Practice": return <PracticePage data={data} onNavigate={setPage} />;
      case "AI Mentor": return <MentorPage data={data} onNavigate={setPage} />;
      case "Tools": return <ToolsPage data={data} onNavigate={setPage} onAddTool={() => setModal("tool")} onRemoveTool={removeTool} onImportClassroom={importClassroomAssignments} />;
      case "Analytics": return <AnalyticsPage data={data} onNavigate={setPage} />;
      case "Notifications": return <NotificationsPage data={data} onNavigate={setPage} onMarkNotice={markNotice} onMarkAll={markAllNotices} onDismiss={dismissNotice} />;
      case "Workspace": return <WorkspacePage data={data} onNavigate={setPage} onOpenSubject={openSubject} onAddSubject={() => setModal("subject")} onAddWorkspace={() => setModal("workspace")} onToggleTask={toggleTask} />;
      case "Settings": return <SettingsPage
        data={data}
        onNavigate={setPage}
        onProfileChange={(profile) => updateData((previous) => {
          const { institution, ...profileDetails } = profile;
          return {
            ...previous,
            ...profileDetails,
            workspaces: previous.workspaces.map((workspace) => workspace.id === previous.activeWorkspaceId ? { ...workspace, institution } : workspace),
          };
        }, "Study profile updated")}
        onThemeChange={(theme) => updateData((previous) => ({ ...previous, theme }))}
        onTogglePreference={(key, value) => updateData((previous) => previous.notificationPreferences && key in previous.notificationPreferences
          ? { ...previous, notificationPreferences: { ...previous.notificationPreferences, [key]: value } }
          : { ...previous, [key]: value })}
        onExport={exportData}
        onReset={resetData}
      />;
      case "Help & plans": return <HelpPage data={data} onNavigate={setPage} />;
      default: return null;
    }
  }, [data, importClassroomAssignments, page, queueAssistantPrompt, selectedSubjectId, setPage]);

  const activeSubjects = data.subjects.filter((subject) => subject.workspaceId === data.activeWorkspaceId);
  const activeSemesters = data.semesters.filter((semester) => semester.workspaceId === data.activeWorkspaceId);
  const activeWorkspace = data.workspaces.find((workspace) => workspace.id === data.activeWorkspaceId);

  if (workspaceSync === "loading") return <div className="workspace-loading" role="status"><img src="/assets/gradus-logo.png" alt="Gradus" /><span>Loading your workspace…</span></div>;
  const cloudNotice = workspaceSyncMessage && <div className={`workspace-sync-notice ${workspaceSync}`} role="alert">{workspaceSyncMessage}</div>;

  if (page === "Welcome") return <>{cloudNotice}<LandingPage onNavigate={setPage} /></>;
  if (page === "Onboarding") return <div className="onboarding-screen">{cloudNotice}<OnboardingPage data={data} required={!data.onboardingComplete} onNavigate={setPage} onComplete={(profile) => {
    const workspaceId = makeId("workspace");
    const semesterId = makeId("semester");
    updateData((previous) => ({
      ...previous,
      workspaces: previous.onboardingComplete
        ? [...previous.workspaces, { id: workspaceId, name: profile.name, program: profile.program, institution: profile.institution, totalCredits: profile.totalCredits, currentSemesterId: semesterId }]
        : [{ id: workspaceId, name: profile.name, program: profile.program, institution: profile.institution, totalCredits: profile.totalCredits, currentSemesterId: semesterId }],
      semesters: previous.onboardingComplete
        ? [...previous.semesters, { id: semesterId, workspaceId, title: "Semester 1", sequence: 1, status: "Current" }]
        : [{ id: semesterId, workspaceId, title: "Semester 1", sequence: 1, status: "Current" }],
      subjects: previous.onboardingComplete ? previous.subjects : [],
      tasks: previous.onboardingComplete ? previous.tasks : [],
      topics: previous.onboardingComplete ? previous.topics : [],
      notices: previous.onboardingComplete ? previous.notices : [],
      customTools: previous.onboardingComplete ? previous.customTools : [],
      activeWorkspaceId: workspaceId,
      profileName: profile.profileName,
      currentGpa: profile.currentGpa,
      targetGpa: profile.targetGpa,
      gpaScale: profile.gpaScale,
      careerGoal: profile.careerGoal,
      targetSkill: profile.targetSkill,
      onboardingComplete: true,
    }), "Your workspace is ready");
    setPage("Home");
  }} /></div>;

  return (
    <div className="app-shell">
      <Sidebar data={data} page={page} setPage={setPage} onNewWorkspace={() => setModal("workspace")} onToggle={() => setMobileOpen((value) => !value)} mobileOpen={mobileOpen} />
      <div className="app-main">
        {cloudNotice}
        <Topbar page={selectedSubjectId ? "Workspace" : page} data={data} onMenu={() => setMobileOpen(true)} onQuickAdd={openQuickAdd} searchValue={searchValue} onSearch={onSearchChange} />
        {searchOpen && <><button className="search-dismiss" aria-label="Close search" onClick={() => { setSearchOpen(false); setSearchValue(""); }} /><div className="search-anchor"><SearchResults value={searchValue} data={data} onChoosePage={setPage} onChooseSubject={openSearchSubject} onChooseTask={() => setPage("Calendar")} onClose={() => setSearchOpen(false)} /></div></>}
        <main className="main-scroll">{pageContent}</main>
      </div>
      <AssistantWidget data={data} promptRequest={assistantPromptRequest} onPromptHandled={clearAssistantPrompt} showLauncher={page !== "Home"} />
      {toast && <div className="toast-message" role="status"><Check size={15} />{toast}</div>}
      {modal === "task" && <Modal title="Add a task" eyebrow="QUICK ADD" onClose={() => setModal(null)}>
        <form className="modal-form" onSubmit={addTask}>
          <label className="field-label">Task name<input className="field-control" name="title" autoFocus placeholder="e.g. Review lecture notes" required /></label>
          <div className="form-two-col"><label className="field-label">Due date<input className="field-control" name="dueDate" type="date" defaultValue={defaultDueDate()} required /></label><label className="field-label">Priority<select className="field-control" name="priority" defaultValue="Medium"><option>Low</option><option>Medium</option><option>High</option></select></label></div>
          <div className="form-two-col"><label className="field-label">Type<select className="field-control" name="type"><option>Assignment</option><option>Exam</option><option>Study</option><option>Personal</option></select></label><label className="field-label">Subject<select className="field-control" name="subjectId"><option value="">No subject</option>{activeSubjects.map((subject) => <option value={subject.id} key={subject.id}>{subject.code} · {subject.title}</option>)}</select></label></div>
          <div className="modal-form-foot"><span>Saved to your workspace and synced to Neon when online.</span><div><Button type="button" onClick={() => setModal(null)}>Cancel</Button><Button type="submit" variant="primary">Add task <ArrowRight size={14} /></Button></div></div>
        </form>
      </Modal>}
      {modal === "subject" && <Modal title="Add a subject" eyebrow="DEGREE PLAN" onClose={() => setModal(null)}>
        <form className="modal-form" onSubmit={addSubject}>
          <label className="field-label">Subject name<input className="field-control" name="title" placeholder="e.g. Software Engineering" required /></label>
          <div className="form-three-col"><label className="field-label">Course code<input className="field-control" name="code" placeholder="CS420" required /></label><label className="field-label">Credits<input className="field-control" name="credits" type="number" min="0" max="30" defaultValue="3" required /></label><label className="field-label">Status<select className="field-control" name="status"><option>Planned</option><option>In progress</option><option>Completed</option></select></label></div>
          <label className="field-label">Semester<select className="field-control" name="semesterId" defaultValue={activeWorkspace?.currentSemesterId}>{activeSemesters.map((semester) => <option key={semester.id} value={semester.id}>{semester.title}</option>)}</select></label>
          <details className="optional-prereqs"><summary>Link prerequisites <ChevronDown size={13} /></summary><div>{activeSubjects.map((subject) => <label key={subject.id}><input type="checkbox" name="prerequisites" value={subject.id} />{subject.code} · {subject.title}</label>)}</div><small>Planning only. Always verify degree requirements with your institution.</small></details>
          <div className="modal-form-foot"><span>Subject details are editable demo data.</span><div><Button type="button" onClick={() => setModal(null)}>Cancel</Button><Button type="submit" variant="primary">Add subject <ArrowRight size={14} /></Button></div></div>
        </form>
      </Modal>}
      {modal === "workspace" && <Modal title="Create a workspace" eyebrow="NEW STUDY SPACE" onClose={() => setModal(null)}>
        <form className="modal-form" onSubmit={addWorkspace}>
          <p className="modal-intro">Keep another degree or personal learning track separate from your current workspace.</p>
          <label className="field-label">Workspace name<input className="field-control" name="name" placeholder="e.g. BS Cybersecurity" required /></label>
          <label className="field-label">Program or learning track<input className="field-control" name="program" placeholder="Bachelor of Science · Cybersecurity" required /></label>
          <label className="field-label">Institution (optional)<input className="field-control" name="institution" placeholder="University or Independent" /></label>
          <label className="field-label">Target credits<input className="field-control" name="totalCredits" type="number" min="1" defaultValue="120" /></label>
          <div className="modal-form-foot"><span>Starts with one current semester.</span><div><Button type="button" onClick={() => setModal(null)}>Cancel</Button><Button type="submit" variant="primary">Create workspace <ArrowRight size={14} /></Button></div></div>
        </form>
      </Modal>}
      {modal === "tool" && <Modal title="Add a custom link" eyebrow="YOUR TOOLKIT" onClose={() => setModal(null)}>
        <form className="modal-form" onSubmit={addTool}>
          <p className="modal-intro">Add an external study resource. Links open in a separate tab and are not connected to Gradus.</p>
          <label className="field-label">Tool name<input className="field-control" name="name" placeholder="e.g. Course portal" required /></label>
          <label className="field-label">URL<input className="field-control" name="url" type="url" placeholder="https://example.com" required /></label>
          <div className="form-two-col"><label className="field-label">Category<select className="field-control" name="category"><option>Productivity</option><option>Learning</option><option>Development</option><option>Storage</option><option>Other</option></select></label><label className="field-label">Description<input className="field-control" name="description" placeholder="What is this tool for?" /></label></div>
          <div className="modal-form-foot"><span>External navigation will be clearly marked.</span><div><Button type="button" onClick={() => setModal(null)}>Cancel</Button><Button type="submit" variant="primary">Add link <ArrowRight size={14} /></Button></div></div>
        </form>
      </Modal>}
      {modal === "upload" && <Modal title="Import a degree plan" eyebrow="DOCUMENT IMPORT" onClose={() => setModal(null)}>
        <div className="upload-demo"><div className="upload-drop-icon"><FileUp size={21} /></div><h3>Bring your plan into focus</h3><p>Choose a PDF or image to preview its name. Parsing and uploads aren't connected in this frontend demo.</p><label className="button button-secondary upload-file-button"><Plus size={14} /> Choose a file<input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(event) => { const fileName = event.target.files?.[0]?.name; if (fileName) setToast(`${fileName} selected · Parsing is not connected`); }} /></label><span>PDF, PNG or JPEG · Max 10 MB in the future connected version</span></div>
        <div className="modal-form-foot"><span>Manual entry is available now.</span><div><Button onClick={() => setModal(null)}>Close</Button><Button variant="primary" onClick={() => { setModal("subject"); }}>Add subjects manually <ArrowRight size={14} /></Button></div></div>
      </Modal>}
    </div>
  );
}

export default App;
