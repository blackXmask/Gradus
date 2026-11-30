import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Bell, BookOpen, Building2, Check, CheckCircle2,
  CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Circle, Clock3, ExternalLink, FileText, Filter,
  Flame, GraduationCap, Layers3, Link2, ListChecks, LockKeyhole, Map as MapIcon, MoreHorizontal, NotebookPen, Play,
  Plus, RotateCcw, Search, Send, Settings2, ShieldCheck, Sparkles, Stethoscope, Target, Timer, Upload, WandSparkles, X, ZoomIn, ZoomOut,
} from "lucide-react";
import {
  Badge, Button, EmptyState, PageHeader, Panel, ProgressBar,
} from "./components";
import { Logo } from "./components";
import { dueLabel } from "./types";
import {
  activateBrowserAiProvider, askStudyAssistant, browserAiProviderLabels, clearBrowserAiSettings, createAiStudyContext, defaultAiModels,
  getAssistantProviderStatus, loadBrowserAiSettings, removeBrowserAiProvider, saveBrowserAiConfig,
  testBrowserAiConfig, type AssistantProviderStatus, type BrowserAiProvider, type BrowserAiProviderConfig, type BrowserAiSettings,
} from "./aiProvider";
import type { GeminiTurn } from "./backend";
import { formatGpa, getCareerRoadmap, getGpaGuidance, getPlatformUrl } from "./personalization";
import type { AppData, Notice, PageId, Subject, Task, Topic } from "./types";

type CommonPageProps = {
  data: AppData;
  onNavigate: (page: PageId) => void;
};

const currentWorkspace = (data: AppData) =>
  data.workspaces.find((item) => item.id === data.activeWorkspaceId) ?? data.workspaces[0];

const workspaceSubjects = (data: AppData) =>
  data.subjects.filter((subject) => subject.workspaceId === data.activeWorkspaceId);

const workspaceTasks = (data: AppData) =>
  data.tasks.filter((task) => task.workspaceId === data.activeWorkspaceId);

function RoadmapPlatforms({ platforms }: { platforms: string[] }) {
  return <div className="roadmap-chip-list platform">{platforms.map((platform) => {
    const url = getPlatformUrl(platform);
    return url
      ? <a key={platform} href={url} target="_blank" rel="noreferrer">{platform}<ExternalLink size={10} /></a>
      : <span key={platform}>{platform}</span>;
  })}</div>;
}

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export function LandingPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "auto",
      block: "start",
    });
  };
  return <div className="landing-page">
    <header className="landing-nav"><button onClick={() => onNavigate("Welcome")} aria-label="Gradus home"><Logo /></button>
      <nav aria-label="Welcome page navigation"><button onClick={() => scrollToSection("landing-features")}>Product</button><button onClick={() => scrollToSection("landing-workflow")}>How it works</button><button onClick={() => scrollToSection("landing-about")}>About</button></nav>
      <div><button className="landing-open-demo" onClick={() => onNavigate("Home")}>Open demo</button><Button variant="primary" onClick={() => onNavigate("Onboarding")}>Set up workspace <ArrowRight size={14} /></Button></div>
    </header>
    <main>
      <section className="landing-hero">
        <div className="landing-hero-copy"><span className="landing-pill"><Sparkles size={12} /> YOUR ACADEMIC HOME BASE</span><h1>Your whole degree.<br /><span>In one place.</span></h1><p>Bring your courses, deadlines, study plans and progress together. Make the next step feel a little clearer.</p><div className="landing-actions"><Button variant="primary" onClick={() => onNavigate("Onboarding")}>Build your workspace <ArrowRight size={15} /></Button><button className="landing-secondary" onClick={() => onNavigate("Home")}><Play size={14} /> Explore the demo</button></div><div className="landing-proof"><span className="landing-avatar-stack"><i>A</i><i>M</i><i>J</i></span><span>Made for your real academic journey</span><span className="landing-proof-dot" /><span>Always in your control</span></div></div>
        <div className="landing-preview-wrap"><div className="landing-preview-glow" /><div className="landing-preview-frame"><img src="/assets/neon-glass-analytics-dashboard.png" alt="Neon glass analytics dashboard illustration showing project milestones and progress" /></div><span className="landing-orbit landing-orbit-one" /><span className="landing-orbit landing-orbit-two" /></div>
        <div className="landing-scroll-hint"><span /> SCROLL TO EXPLORE</div>
      </section>
      <section className="landing-products" id="landing-features">
        <div className="landing-section-heading"><span className="eyebrow">THE GRADUS WORKSPACE</span><h2>Everything for the journey, connected.</h2><p>Explore the tools that bring your degree plan, day-to-day study, and progress into one workspace.</p></div>
        <div className="landing-product-grid">
          <article className="landing-product-card"><span className="landing-product-icon"><MapIcon size={17} /></span><span className="eyebrow">PLAN</span><h3>Map your degree</h3><p>Organize semesters, subjects, credits, and prerequisites, then keep your progress in view.</p><button className="landing-card-link" onClick={() => onNavigate("Degree Map")}>Open degree map <ArrowRight size={13} /></button></article>
          <article className="landing-product-card"><span className="landing-product-icon cyan"><CalendarDays size={17} /></span><span className="eyebrow">STAY ON TRACK</span><h3>Plan your week</h3><p>Bring deadlines and study sessions together so the next task is clear before it becomes urgent.</p><button className="landing-card-link" onClick={() => onNavigate("Calendar")}>Open calendar <ArrowRight size={13} /></button></article>
          <article className="landing-product-card"><span className="landing-product-icon green"><BookOpen size={17} /></span><span className="eyebrow">LEARN</span><h3>Build understanding</h3><p>Organize topics, notes, focus sessions, and practice questions around the subjects you're learning.</p><div className="landing-card-actions"><button className="landing-card-link" onClick={() => onNavigate("Learn")}>Explore Learn <ArrowRight size={13} /></button><button className="landing-card-link" onClick={() => onNavigate("Practice")}>Try Practice <ArrowRight size={13} /></button></div></article>
          <article className="landing-product-card"><span className="landing-product-icon"><Sparkles size={17} /></span><span className="eyebrow">GET GUIDANCE</span><h3>Ask your AI mentor</h3><p>Explore study questions with your academic context. Connect a browser-based provider or use server-side Gemini.</p><button className="landing-card-link" onClick={() => onNavigate("AI Mentor")}>Open AI Mentor <ArrowRight size={13} /></button></article>
          <article className="landing-product-card"><span className="landing-product-icon cyan"><Link2 size={17} /></span><span className="eyebrow">CONNECT</span><h3>Bring your tools together</h3><p>Connect Google Classroom, Calendar, and Gmail when provider credentials are configured, and manage links to your study tools.</p><button className="landing-card-link" onClick={() => onNavigate("Tools")}>Explore tools <ArrowRight size={13} /></button></article>
          <article className="landing-product-card"><span className="landing-product-icon amber"><BarChart3 size={17} /></span><span className="eyebrow">REFLECT</span><h3>See your progress</h3><p>Review degree completion, subject progress, activity, and the work still ahead.</p><button className="landing-card-link" onClick={() => onNavigate("Analytics")}>Open analytics <ArrowRight size={13} /></button></article>
        </div>
        <div className="landing-pathways-heading"><span className="eyebrow">MORE PATHS AHEAD</span><p>Gradus is starting with computing and cybersecurity, with more academic areas planned.</p></div>
        <div className="landing-pathway-grid">
          <article className="landing-pathway-card available"><span className="landing-pathway-icon"><ShieldCheck size={18} /></span><span className="landing-pathway-status">CURRENT DEMO</span><h3>Computing & cybersecurity</h3><p>Explore the current computer science workspace, degree map, study tools, and career-focused planning.</p><button className="landing-card-link" onClick={() => onNavigate("Degree Map")}>Explore current demo <ArrowRight size={13} /></button></article>
          <article className="landing-pathway-card"><span className="landing-pathway-icon medical"><Stethoscope size={18} /></span><span className="landing-pathway-status">PLANNED</span><h3>Medicine & health sciences</h3><p>Dedicated medical study paths and health-science planning are planned for a future release.</p><button className="landing-card-link" onClick={() => onNavigate("Onboarding")}>Create a custom workspace <ArrowRight size={13} /></button></article>
          <article className="landing-pathway-card"><span className="landing-pathway-icon civil"><Building2 size={18} /></span><span className="landing-pathway-status">PLANNED</span><h3>Civil engineering</h3><p>Future templates can cover engineering subjects, project milestones, and built-environment pathways.</p><button className="landing-card-link" onClick={() => onNavigate("Onboarding")}>Create a custom workspace <ArrowRight size={13} /></button></article>
        </div>
      </section>
      <section className="landing-workflow" id="landing-workflow"><div className="landing-section-heading"><span className="eyebrow">HOW IT WORKS</span><h2>From your goals to your next step.</h2><p>Start with the plan you have today. Gradus helps make it easier to see what to do next.</p></div><div className="landing-workflow-grid">
        <article><span>01</span><div className="workflow-icon"><Target size={18} /></div><h3>Set your direction</h3><p>Add your program, career interests, and GPA goals to shape a workspace around what matters to you.</p><button className="landing-card-link" onClick={() => onNavigate("Onboarding")}>Set up your profile <ArrowRight size={13} /></button></article>
        <article><span>02</span><div className="workflow-icon"><Layers3 size={18} /></div><h3>Build your study plan</h3><p>Explore your degree map, organize subjects, and connect your coursework to upcoming deadlines.</p><button className="landing-card-link" onClick={() => onNavigate("Degree Map")}>See the degree map <ArrowRight size={13} /></button></article>
        <article><span>03</span><div className="workflow-icon"><ListChecks size={18} /></div><h3>Keep moving forward</h3><p>Use your calendar, learning tools, and progress view to choose a manageable next action.</p><button className="landing-card-link" onClick={() => onNavigate("Home")}>Open the workspace <ArrowRight size={13} /></button></article>
      </div></section>
      <section className="landing-about" id="landing-about">
        <div className="landing-about-copy"><span className="eyebrow">THE COMMUNITY BEHIND THE BUILD</span><h2>Built with BlackXmask.</h2><p>BlackXmask is a cybersecurity community for builders, hackers, and innovators. Its members compete in CTFs, build projects, and learn together. Gradus brings that builder mindset to making academic plans clearer and more connected.</p><a className="landing-card-link" href="https://blackxmask.com" target="_blank" rel="noreferrer">Discover BlackXmask <ExternalLink size={13} /></a></div>
        <div className="landing-about-panel"><span>BLACKXMASK / PRINCIPLE 001</span><h3>Build. Break.<br />Learn. Repeat.</h3><p>Curiosity grows when people share what they know. Gradus is one more way to make progress visible and keep learning moving.</p><a href="https://blackxmask.com" target="_blank" rel="noreferrer">Visit blackxmask.com <ArrowRight size={13} /></a></div>
      </section>
      <section className="landing-bottom-cta"><div><span className="eyebrow">START WHERE YOU ARE</span><h2>Your next step can start today.</h2><p>Create a study workspace that grows with your goals.</p></div><Button variant="primary" onClick={() => onNavigate("Onboarding")}>Set up your workspace <ArrowRight size={15} /></Button></section>
    </main>
    <footer className="landing-footer"><Logo /><span>Thoughtful tools for the journey ahead.</span><small>Gradus frontend preview · No account required</small></footer>
  </div>;
}

export function OnboardingPage({ data, required, onNavigate, onComplete }: {
  data: AppData;
  required: boolean;
  onNavigate: (page: PageId) => void;
  onComplete: (profile: {
    name: string;
    program: string;
    institution: string;
    totalCredits: number;
    profileName: string;
    currentGpa: number | null;
    targetGpa: number | null;
    gpaScale: number;
    careerGoal: string;
    targetSkill: string;
  }) => void;
}) {
  const existingWorkspace = data.onboardingComplete ? currentWorkspace(data) : undefined;
  const [step, setStep] = useState(0);
  const [profileName, setProfileName] = useState(data.onboardingComplete ? data.profileName : "");
  const [name, setName] = useState(existingWorkspace?.name ?? "");
  const [program, setProgram] = useState(existingWorkspace?.program ?? "");
  const [institution, setInstitution] = useState(existingWorkspace?.institution ?? "");
  const [credits, setCredits] = useState(existingWorkspace?.totalCredits ?? 120);
  const [currentGpa, setCurrentGpa] = useState(data.onboardingComplete && data.currentGpa !== null ? String(data.currentGpa) : "");
  const [targetGpa, setTargetGpa] = useState(data.onboardingComplete && data.targetGpa !== null ? String(data.targetGpa) : "");
  const [gpaScale, setGpaScale] = useState(data.gpaScale || 4);
  const [careerGoal, setCareerGoal] = useState(data.onboardingComplete ? data.careerGoal : "");
  const [targetSkill, setTargetSkill] = useState(data.onboardingComplete ? data.targetSkill : "");
  const [fileName, setFileName] = useState("");
  const steps = ["Welcome", "Profile", "Goals", "Roadmap"];
  const roadmap = getCareerRoadmap(careerGoal, targetSkill);
  const currentGpaValue = currentGpa.trim() ? Number(currentGpa) : null;
  const targetGpaValue = targetGpa.trim() ? Number(targetGpa) : null;
  const validGpa = (value: string) => !value.trim() || (Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= gpaScale);
  const canContinueProfile = profileName.trim() && name.trim() && program.trim() && institution.trim() && Number.isFinite(credits) && credits > 0;
  const canContinueGoals = careerGoal.trim() && targetGpa.trim() && validGpa(currentGpa) && validGpa(targetGpa);
  const careerOptions = ["Software Engineer", "Cybersecurity Analyst", "Data Scientist", "Product Designer"];
  return <div className="onboarding-page">
    <header className="onboarding-head"><button onClick={() => onNavigate("Welcome")} aria-label="Back to Gradus welcome"><Logo /></button><span>PERSONAL STUDY SETUP <i /> {step + 1} OF {steps.length}</span>{!required && <button className="onboarding-skip" onClick={() => onNavigate("Home")}>Skip setup</button>}</header>
    <div className="onboarding-progress">{steps.map((item, index) => <div className={index <= step ? "step-done" : ""} key={item}><span>{index < step ? <Check size={12} /> : index + 1}</span><small>{item}</small></div>)}</div>
    <main className="onboarding-card">
      {step === 0 && <div key={step} className="onboarding-welcome"><div className="onboarding-art"><img src="/assets/calm-productivity-hero.png" alt="" /></div><span className="landing-pill"><Sparkles size={12} /> A LITTLE MORE CLARITY, RIGHT THIS WAY</span><h1>Build a study plan<br /><em>around your goals.</em></h1><p>Tell Gradus what you're studying and where you want to go. Your workspace will bring your degree, GPA goals, skills, and next steps together.</p><div className="onboarding-benefits"><span><CheckCircle2 size={14} /> Your own degree map</span><span><CheckCircle2 size={14} /> A career-focused roadmap</span><span><CheckCircle2 size={14} /> GPA and study guidance</span></div><Button variant="primary" onClick={() => setStep(1)}>Personalize my workspace <ArrowRight size={14} /></Button></div>}
      {step === 1 && <div key={step} className="onboarding-form"><span className="eyebrow">STEP 1 · ABOUT YOU</span><h1>Start with your study profile.</h1><p>We use this to shape your degree workspace and recommendations.</p><label className="field-label">Your name<input className="field-control" autoComplete="name" value={profileName} onChange={(event) => setProfileName(event.target.value)} placeholder="e.g. Alex Morgan" required /></label><label className="field-label">University or institution<input className="field-control" autoComplete="organization" value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="e.g. Northstar University (or Independent)" required /></label><div className="form-two-col"><label className="field-label">Workspace name<input className="field-control" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. BS Computer Science" required /></label><label className="field-label">Degree or program<input className="field-control" value={program} onChange={(event) => setProgram(event.target.value)} placeholder="e.g. BS Computer Science" required /></label></div><div className="form-two-col"><label className="field-label">Target degree credits<input className="field-control" type="number" min="1" step="1" value={credits} onChange={(event) => setCredits(Number(event.target.value))} /></label><span className="onboarding-field-hint">You can adjust your degree structure later.</span></div><div className="onboarding-actions"><Button variant="secondary" onClick={() => setStep(0)}>Back</Button><Button variant="primary" disabled={!canContinueProfile} onClick={() => setStep(2)}>Continue <ArrowRight size={14} /></Button></div></div>}
      {step === 2 && <div key={step} className="onboarding-form"><span className="eyebrow">STEP 2 · ACADEMIC AND CAREER GOALS</span><h1>What are you aiming for?</h1><p>Set a career direction, a skill to build, and a GPA target. You can adjust these later.</p><label className="field-label">Future career goal<input className="field-control" value={careerGoal} onChange={(event) => setCareerGoal(event.target.value)} placeholder="e.g. Cybersecurity analyst" required /></label><div className="onboarding-program-chips"><span>Popular paths</span>{careerOptions.map((item) => <button className={careerGoal === item ? "selected" : ""} key={item} onClick={() => { setCareerGoal(item); if (!targetSkill.trim()) setTargetSkill(getCareerRoadmap(item).skills[0]); }}>{item}</button>)}</div><label className="field-label">Top skill to build<input className="field-control" value={targetSkill} onChange={(event) => setTargetSkill(event.target.value)} placeholder={roadmap.skills[0]} /></label><div className="form-two-col onboarding-gpa-fields"><label className="field-label">GPA scale<select className="field-control" value={gpaScale} onChange={(event) => setGpaScale(Number(event.target.value))}><option value={4}>4.0 scale</option><option value={5}>5.0 scale</option><option value={10}>10.0 scale</option><option value={100}>Percentage</option></select></label><label className="field-label">Current GPA (achieved)<input className="field-control" type="number" min="0" max={gpaScale} step="0.01" value={currentGpa} onChange={(event) => setCurrentGpa(event.target.value)} placeholder="Optional" /></label></div><label className="field-label">Target GPA<input className="field-control" type="number" min="0" max={gpaScale} step="0.01" value={targetGpa} onChange={(event) => setTargetGpa(event.target.value)} placeholder={`Up to ${gpaScale}`} required /></label><div className="onboarding-actions"><Button variant="secondary" onClick={() => setStep(1)}>Back</Button><Button variant="primary" disabled={!canContinueGoals} onClick={() => setStep(3)}>Build my roadmap <ArrowRight size={14} /></Button></div></div>}
      {step === 3 && <div key={step} className="onboarding-form onboarding-roadmap-form"><span className="eyebrow">STEP 3 · YOUR PERSONAL ROADMAP</span><h1>Here's your starting plan, {profileName.trim()}.</h1><p>A practical preview based on the goals you entered.</p><section className="personalized-roadmap"><div className="personalized-roadmap-heading"><span className="roadmap-icon"><WandSparkles size={17} /></span><span><strong>{careerGoal}</strong><small>{roadmap.track} · Personalized preview</small></span></div><p>{roadmap.firstMilestone}</p><div className="roadmap-preview-section"><strong>Skills to develop</strong><div className="roadmap-chip-list">{roadmap.skills.slice(0, 4).map((skill) => <span key={skill}>{skill}</span>)}</div></div><div className="roadmap-preview-section"><strong>Places to practice</strong><div className="roadmap-chip-list platform">{roadmap.platforms.map((platform) => <span key={platform}>{platform}</span>)}</div></div><div className="roadmap-gpa"><Target size={14} /><span>{getGpaGuidance(currentGpaValue, targetGpaValue, gpaScale)}</span></div></section><div className="onboarding-choice"><label className={`onboarding-file-choice ${fileName ? "chosen" : ""}`}><span><Upload size={17} /></span><strong>{fileName || "Add a degree-plan file (optional)"}<small>PDF, PNG or JPEG · Stored locally; no automatic parsing yet</small></strong><input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")} /></label></div><div className="onboarding-warning"><Sparkles size={15} /><span><strong>Personalized guidance preview</strong><small>Your profile stays in this browser. Live AI coaching requires a connected provider; this preview does not contact an AI service.</small></span></div><div className="onboarding-summary"><span><GraduationCap size={16} /><strong>{name}</strong></span><small>{program} · {institution} · GPA target {formatGpa(Number(targetGpa), gpaScale)}</small></div><div className="onboarding-actions"><Button variant="secondary" onClick={() => setStep(2)}>Back</Button><Button variant="primary" onClick={() => onComplete({ name: name.trim(), program: program.trim(), institution: institution.trim(), totalCredits: Math.max(1, credits), profileName: profileName.trim(), currentGpa: currentGpaValue, targetGpa: targetGpaValue, gpaScale, careerGoal: careerGoal.trim(), targetSkill: targetSkill.trim() })}>Create my workspace <ArrowRight size={14} /></Button></div></div>}
    </main>
    <footer className="onboarding-footer"><span>Gradus is a planning aid. Verify official degree requirements with your institution.</span><button onClick={() => onNavigate("Help & plans")}>Need help?</button></footer>
  </div>;
}

function percent(numerator: number, denominator: number) {
  return denominator ? Math.round((numerator / denominator) * 100) : 0;
}

function averageProgress(subjects: Subject[]) {
  return subjects.length ? Math.round(subjects.reduce((sum, subject) => sum + subject.progress, 0) / subjects.length) : 0;
}

function daysUntil(date: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${date}T00:00:00`).getTime() - today.getTime()) / 86400000);
}

function TaskRow({ task, subject, onToggle, compact = false }: {
  task: Task;
  subject?: Subject;
  onToggle: (id: string) => void;
  compact?: boolean;
}) {
  const due = daysUntil(task.dueDate);
  const dueTone = due < 0 && !task.completed ? "danger" : due <= 1 ? "amber" : "neutral";
  return (
    <div className={`task-row ${task.completed ? "task-done" : ""} ${compact ? "task-row-compact" : ""}`}>
      <button className={`task-check ${task.completed ? "checked" : ""}`} onClick={() => onToggle(task.id)} aria-label={task.completed ? "Mark incomplete" : "Mark complete"}>
        {task.completed && <Check size={12} />}
      </button>
      <div className="task-main">
        <strong>{task.title}</strong>
        <span>{subject ? `${subject.code} · ${subject.title}` : task.type}</span>
      </div>
      <Badge tone={task.priority}>{task.priority}</Badge>
      <span className={`task-due ${dueTone}`}>{task.completed ? "Done" : dueLabel(task.dueDate)}</span>
    </div>
  );
}

function SubjectLine({ subject, onClick }: { subject: Subject; onClick: (id: string) => void }) {
  const tone = subject.status === "Completed" ? "green" : subject.status === "In progress" ? "purple" : "neutral";
  return (
    <button className="subject-line" onClick={() => onClick(subject.id)}>
      <span className={`subject-icon ${tone}`}><BookOpen size={16} /></span>
      <span className="subject-info"><strong>{subject.title}</strong><small>{subject.code} <i /> {subject.credits} credits</small></span>
      <span className="subject-progress"><ProgressBar value={subject.progress} /><small>{subject.progress}%</small></span>
      <Badge tone={tone}>{subject.status}</Badge>
      <ArrowRight size={15} className="subject-arrow" />
    </button>
  );
}

export function Dashboard({
  data, onNavigate, onToggleTask, onQuickAdd, onOpenSubject, onAskAssistant,
}: CommonPageProps & {
  onToggleTask: (id: string) => void;
  onQuickAdd: () => void;
  onOpenSubject: (id: string) => void;
  onAskAssistant: (prompt: string) => void;
}) {
  const workspace = currentWorkspace(data);
  const subjects = workspaceSubjects(data);
  const tasks = workspaceTasks(data);
  const semesters = data.semesters.filter((item) => item.workspaceId === workspace.id);
  const earnedCredits = subjects.filter((subject) => subject.status === "Completed").reduce((sum, subject) => sum + subject.credits, 0);
  const progress = percent(earnedCredits, workspace.totalCredits);
  const currentSemester = semesters.find((semester) => semester.id === workspace.currentSemesterId);
  const currentSubjects = subjects.filter((subject) => subject.semesterId === workspace.currentSemesterId);
  const currentSemesterProgress = averageProgress(currentSubjects);
  const upcoming = tasks.filter((task) => !task.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 4);
  const activeTaskCount = tasks.filter((task) => !task.completed).length;
  const doneSubjects = subjects.filter((subject) => subject.status === "Completed").length;
  const topics = data.topics.filter((topic) => subjects.some((subject) => subject.id === topic.subjectId));
  const masteredTopics = topics.filter((topic) => topic.status === "Mastered" || topic.status === "Reviewed").length;
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const submitAssistantPrompt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = assistantPrompt.trim();
    if (!prompt) return;
    onAskAssistant(prompt);
    setAssistantPrompt("");
  };
  const careerRoadmap = getCareerRoadmap(data.careerGoal, data.targetSkill);
  const gpaGuidance = getGpaGuidance(data.currentGpa, data.targetGpa, data.gpaScale);
  const days = [
    { day: "M", value: 30 }, { day: "T", value: 55 }, { day: "W", value: 42 }, { day: "T", value: 78 },
    { day: "F", value: 60 }, { day: "S", value: 36 }, { day: "S", value: 52 },
  ];

  return (
    <div className="page-content">
      <PageHeader
        eyebrow={new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date()).toUpperCase()}
        title={`${greeting()}, ${data.profileName} 👋`}
        description="A little progress each day adds up to big results."
        actions={<Button variant="primary" icon={<Plus size={16} />} onClick={onQuickAdd}>New task</Button>}
      />
      <div className="dashboard-hero">
        <div className="hero-composer-shell">
          <form className="hero-composer" onSubmit={submitAssistantPrompt}>
            <textarea
              value={assistantPrompt}
              onChange={(event) => setAssistantPrompt(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              rows={2}
              placeholder="Ask about your courses, GPA goals, deadlines, or what to focus on..."
              aria-label="Ask Gradus about your studies"
            />
            <div className="hero-composer-footer">
              <div className="hero-composer-tools">
                <span className="hero-composer-mode"><Sparkles size={13} /> Study copilot</span>
                {["Plan my day", "Check deadlines"].map((prompt) => (
                  <button className="hero-prompt-chip" type="button" key={prompt} onClick={() => setAssistantPrompt(prompt)}>{prompt}</button>
                ))}
              </div>
              <button className="hero-send-button" type="submit" disabled={!assistantPrompt.trim()} aria-label="Send prompt to Gradus">
                <ArrowUpRight size={16} />
              </button>
            </div>
          </form>
          <div className="hero-composer-context">
            <span><BookOpen size={13} /> {workspace.name}</span>
            <span className="hero-local-preview"><span /> Local preview · AI not connected</span>
          </div>
        </div>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top"><span>Degree progress</span><span className="stat-icon violet"><GraduationCap size={17} /></span></div>
          <div className="stat-value">{progress}<small>%</small></div>
          <div className="stat-foot"><ProgressBar value={progress} /><span>{earnedCredits} / {workspace.totalCredits} credits</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Subjects completed</span><span className="stat-icon green"><CheckCircle2 size={16} /></span></div>
          <div className="stat-value">{doneSubjects}<small>/{subjects.length}</small></div>
          <div className="stat-foot"><span className="positive"><ArrowUpRight size={13} /> {subjects.length - doneSubjects} in progress</span><span>across your degree</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Tasks to focus on</span><span className="stat-icon amber"><ListChecks size={16} /></span></div>
          <div className="stat-value">{activeTaskCount}<small> open</small></div>
          <div className="stat-foot"><span className="accent-text">{upcoming.filter((task) => daysUntil(task.dueDate) <= 1).length} due soon</span><span>stay one step ahead</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>Topics explored</span><span className="stat-icon cyan"><BookOpen size={16} /></span></div>
          <div className="stat-value">{masteredTopics}<small>/{topics.length}</small></div>
          <div className="stat-foot"><span className="positive"><Sparkles size={12} /> Nice momentum</span><span>review keeps it fresh</span></div>
        </div>
      </div>
      <div className="dashboard-grid">
        <Panel title="Upcoming deadlines" subtitle="Your next few priorities" action={<button className="text-button" onClick={() => onNavigate("Calendar")}>View calendar <ArrowRight size={14} /></button>} className="deadlines-panel">
          {upcoming.length ? <div className="task-list">{upcoming.map((task) => (
            <TaskRow key={task.id} task={task} subject={subjects.find((subject) => subject.id === task.subjectId)} onToggle={onToggleTask} compact />
          ))}</div> : <EmptyState title="All caught up" detail="Add a task whenever something new comes up." action={<Button onClick={onQuickAdd}>Add a task</Button>} />}
        </Panel>
        <Panel title="Weekly rhythm" subtitle="Your study focus this week" action={<span className="chart-period">This week <ChevronDown size={13} /></span>} className="rhythm-panel">
          {workspace.id === "workspace-cs" ? <>
          <div className="rhythm-summary"><strong>6.5 <small>hrs</small></strong><span><span className="positive"><ArrowUpRight size={12} /> 12%</span> vs last week</span></div>
          <div className="weekly-chart" aria-label="Study focus chart for the week">
            {days.map((item, index) => <div className="weekly-bar-wrap" key={`${item.day}-${index}`}><div className={`weekly-bar ${index === 3 ? "today" : ""}`} style={{ height: `${item.value}%` }} /><span>{item.day}</span></div>)}
          </div>
          <div className="chart-footnote"><span><i className="legend-dot" /> Study sessions</span><span>Demo activity</span></div>
          </> : <EmptyState icon={Clock3} title="Your study rhythm starts here" detail="Study activity will appear once you start recording sessions." />}
        </Panel>
        <Panel title="This semester" subtitle={currentSemester?.title ?? "Current term"} action={<button className="icon-button panel-more" aria-label="Open degree map" onClick={() => onNavigate("Degree Map")}><MoreHorizontal size={18} /></button>} className="semester-panel">
          <div className="semester-summary">
            <div className="semester-ring" style={{ "--progress": `${currentSemesterProgress}%` } as React.CSSProperties}><span>{currentSemesterProgress}<small>%</small></span></div>
            <div><strong>{currentSubjects.length} subjects</strong><span>{currentSubjects.reduce((sum, subject) => sum + subject.credits, 0)} credits this semester</span><Badge tone="purple">In progress</Badge></div>
          </div>
          <div className="semester-mini-list">{currentSubjects.slice(0, 3).map((subject) => (
            <button key={subject.id} onClick={() => onOpenSubject(subject.id)}><span className="mini-status" /><span>{subject.code}</span><strong>{subject.title}</strong><b>{subject.progress}%</b></button>
          ))}</div>
          <button className="panel-bottom-link" onClick={() => onNavigate("Workspace")}>Open semester <ArrowRight size={14} /></button>
        </Panel>
        <Panel title="Your career roadmap" subtitle="Personalized from your goals" className="career-roadmap-panel">
          <div className="career-roadmap-heading"><span className="roadmap-icon"><WandSparkles size={16} /></span><strong>{data.careerGoal || "Career exploration"}</strong></div>
          <p>{careerRoadmap.firstMilestone}</p>
          <div className="roadmap-preview-section"><strong>Skills to develop</strong><div className="roadmap-chip-list">{careerRoadmap.skills.slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div></div>
          <div className="roadmap-preview-section"><strong>Recommended practice</strong><RoadmapPlatforms platforms={careerRoadmap.platforms.slice(0, 3)} /></div>
          <div className="roadmap-gpa"><Target size={14} /><span>{gpaGuidance}</span></div>
          <Button variant="secondary" onClick={() => onNavigate("AI Mentor")} icon={<ArrowRight size={14} />}>Review with your mentor</Button>
          <span className="suggestion-note"><Sparkles size={12} /> Profile-based preview · Live AI not connected</span>
        </Panel>
      </div>
      <div className="demo-footnote"><span className="demo-indicator" /> Demo workspace · Sample activity is stored only in this browser</div>
    </div>
  );
}

export function DegreeMap({
  data, onNavigate, onOpenSubject, onAddSubject, onImport,
}: CommonPageProps & { onOpenSubject: (id: string) => void; onAddSubject: () => void; onImport: () => void }) {
  const workspace = currentWorkspace(data);
  const [mode, setMode] = useState<"Graph view" | "Semester view">("Graph view");
  const [filter, setFilter] = useState("All semesters");
  const [zoom, setZoom] = useState(100);
  const [collapsedSemesters, setCollapsedSemesters] = useState<Set<string>>(() => new Set());
  const semesters = data.semesters.filter((item) => item.workspaceId === workspace.id).sort((a, b) => a.sequence - b.sequence);
  const subjects = workspaceSubjects(data);
  const earned = subjects.filter((subject) => subject.status === "Completed").reduce((sum, subject) => sum + subject.credits, 0);
  const filteredSemesters = filter === "All semesters" ? semesters : semesters.filter((semester) => semester.status === filter);
  const toggleSemester = (semesterId: string) => {
    setCollapsedSemesters((previous) => {
      const next = new Set(previous);
      if (next.has(semesterId)) next.delete(semesterId);
      else next.add(semesterId);
      return next;
    });
  };
  return (
    <div className="page-content">
      <PageHeader eyebrow="YOUR ACADEMIC JOURNEY" title="Degree map" description="See the bigger picture, one semester at a time." actions={<><Button onClick={onImport} icon={<Upload size={14} />}>Import plan</Button><Button variant="primary" onClick={onAddSubject} icon={<Plus size={15} />}>Add subject</Button></>} />
      <div className="map-overview">
        <div><span className="eyebrow">PROGRAM</span><strong>{workspace.program}</strong><small>{workspace.institution}</small></div>
        <div className="map-overview-stat"><strong>{earned}<small> / {workspace.totalCredits}</small></strong><span>credits completed</span></div>
        <div className="map-overview-stat"><strong>{semesters.length}</strong><span>planned semesters</span></div>
        <div className="map-overview-stat"><strong>{percent(earned, workspace.totalCredits)}%</strong><span>degree progress</span></div>
        <div className="map-overview-progress"><ProgressBar value={percent(earned, workspace.totalCredits)} /><span>Every step moves you forward</span></div>
      </div>
      <div className="map-toolbar">
        <div className="segmented-control">
          {(["Graph view", "Semester view"] as const).map((item) => <button key={item} className={mode === item ? "selected" : ""} onClick={() => setMode(item)}>{item === "Graph view" ? <Layers3 size={14} /> : <ListChecks size={14} />}{item}</button>)}
        </div>
        <div className="map-toolbar-tools">
          {mode === "Graph view" && <div className="map-zoom-controls" role="group" aria-label="Degree map zoom">
            <button type="button" onClick={() => setZoom((value) => Math.max(60, value - 10))} disabled={zoom <= 60} aria-label="Zoom out" title="Zoom out"><ZoomOut size={14} /></button>
            <span className="map-zoom-value" aria-live="polite">{zoom}%</span>
            <button type="button" onClick={() => setZoom((value) => Math.min(150, value + 10))} disabled={zoom >= 150} aria-label="Zoom in" title="Zoom in"><ZoomIn size={14} /></button>
            <button type="button" onClick={() => setZoom(100)} disabled={zoom === 100} aria-label="Reset zoom" title="Reset zoom"><RotateCcw size={12} /></button>
          </div>}
          <label className="select-control"><Filter size={14} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All semesters</option><option>Completed</option><option>Current</option><option>Planned</option></select><ChevronDown size={13} /></label>
        </div>
      </div>
      <Panel className={`degree-map-panel ${mode === "Semester view" ? "semester-view" : ""}`}>
        {mode === "Graph view" ? <div className="degree-tree-scroll">
          <div className="degree-tree" role="region" aria-label="Degree pathway tree" style={{ zoom: zoom / 100 }}>
            <div className="degree-tree-root">
              <span className="degree-tree-root-icon"><GraduationCap size={18} /></span>
              <span className="degree-tree-root-copy">
                <small>DEGREE PROGRAM</small>
                <strong>{workspace.program}</strong>
                <span>{earned} of {workspace.totalCredits} credits · {percent(earned, workspace.totalCredits)}% complete</span>
              </span>
              <ProgressBar value={percent(earned, workspace.totalCredits)} />
            </div>
            <div className="degree-tree-branches">
              {filteredSemesters.map((semester) => {
                const items = subjects.filter((subject) => subject.semesterId === semester.id);
                const progress = averageProgress(items);
                const isCollapsed = collapsedSemesters.has(semester.id);
                return (
                  <section className={`degree-tree-semester semester-${semester.status.toLowerCase()}`} key={semester.id}>
                    <button
                      className="degree-tree-semester-node"
                      aria-expanded={!isCollapsed}
                      aria-controls={`degree-tree-subjects-${semester.id}`}
                      onClick={() => toggleSemester(semester.id)}
                    >
                      <span className="semester-index">{String(semester.sequence).padStart(2, "0")}</span>
                      <span className="degree-tree-semester-copy">
                        <small>SEMESTER {String(semester.sequence).padStart(2, "0")}</small>
                        <strong>{semester.title}</strong>
                        <span>{items.length} subjects · {items.reduce((sum, item) => sum + item.credits, 0)} credits</span>
                      </span>
                      <Badge tone={semester.status === "Current" ? "purple" : semester.status === "Completed" ? "green" : "neutral"}>{semester.status}</Badge>
                      <ChevronDown className={isCollapsed ? "degree-tree-chevron collapsed" : "degree-tree-chevron"} size={15} />
                      <ProgressBar value={progress} tone={semester.status === "Completed" ? "green" : "purple"} />
                    </button>
                    <div className={`degree-tree-subjects ${isCollapsed ? "collapsed" : ""}`} id={`degree-tree-subjects-${semester.id}`}>
                      {items.length ? items.map((subject) => {
                        const prerequisites = subject.prerequisites?.map((id) => data.subjects.find((item) => item.id === id)?.code ?? "Course");
                        return <button
                          className={`degree-tree-subject-node ${subject.status === "Completed" ? "subject-completed" : ""}`}
                          key={subject.id}
                          onClick={() => onOpenSubject(subject.id)}
                        >
                          <span className="degree-tree-subject-top"><strong>{subject.code}</strong><span>{subject.credits} credits</span></span>
                          <span className="degree-tree-subject-title">{subject.title}</span>
                          <span className="degree-tree-subject-status">
                            {prerequisites?.length ? <><Link2 size={11} /> Requires {prerequisites.join(", ")}</> : subject.status}
                          </span>
                          {subject.progress > 0 && <ProgressBar value={subject.progress} tone={subject.status === "Completed" ? "green" : "purple"} />}
                        </button>;
                      }) : <div className="degree-tree-empty">
                        <span>No subjects planned yet.</span>
                        <button className="add-semester-subject" onClick={onAddSubject}><Plus size={13} /> Add a subject</button>
                      </div>}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </div> : <div className="map-scroll">
          <div className="semester-track">
            {filteredSemesters.map((semester, index) => {
              const items = subjects.filter((subject) => subject.semesterId === semester.id);
              const progress = averageProgress(items);
              return (
                <article className={`semester-column semester-${semester.status.toLowerCase()}`} key={semester.id}>
                  <div className="semester-column-head">
                    <span className="semester-index">{String(semester.sequence).padStart(2, "0")}</span>
                    <div><strong>{semester.title}</strong><span>{items.length} subjects · {items.reduce((sum, item) => sum + item.credits, 0)} credits</span></div>
                    <Badge tone={semester.status === "Current" ? "purple" : semester.status === "Completed" ? "green" : "neutral"}>{semester.status}</Badge>
                  </div>
                  <div className="semester-column-progress"><ProgressBar value={progress} /><span>{progress}% avg. progress</span></div>
                  <div className="semester-subjects">
                    {items.length ? items.map((subject) => <button className={`map-subject-card ${subject.status === "Completed" ? "subject-completed" : ""}`} key={subject.id} onClick={() => onOpenSubject(subject.id)}>
                      <span className="map-card-top"><span>{subject.code}</span><span>{subject.credits} cr</span></span>
                      <strong>{subject.title}</strong>
                      {subject.prerequisites?.length ? <small><Link2 size={11} /> Prerequisite linked</small> : <small>{subject.status === "Completed" ? <><CheckCircle2 size={11} /> Complete</> : subject.status}</small>}
                      {subject.progress > 0 && <ProgressBar value={subject.progress} tone={subject.status === "Completed" ? "green" : "purple"} />}
                    </button>) : <div className="semester-empty">No subjects planned yet.</div>}
                    {!items.length && <button className="add-semester-subject" onClick={onAddSubject}><Plus size={13} /> Add a subject</button>}
                  </div>
                  {index !== filteredSemesters.length - 1 && <div className="semester-connector" aria-hidden="true"><span /></div>}
                </article>
              );
            })}
          </div>
        </div>}
        <div className="map-legend"><span><i className="legend-complete" /> Completed</span><span><i className="legend-current" /> In progress</span><span><i className="legend-planned" /> Planned</span><span className="map-legend-note"><Link2 size={12} /> Prerequisite relation</span></div>
      </Panel>
      <div className="map-note"><LockKeyhole size={15} /><span>Prerequisite and degree requirements are planning aids. Always verify official requirements with your institution.</span><button onClick={() => onNavigate("Help & plans")}>Learn more <ArrowRight size={13} /></button></div>
    </div>
  );
}

export function WorkspacePage({
  data, onNavigate, onOpenSubject, onAddSubject, onAddWorkspace, onToggleTask,
}: CommonPageProps & {
  onOpenSubject: (id: string) => void;
  onAddSubject: () => void;
  onAddWorkspace: () => void;
  onToggleTask: (id: string) => void;
}) {
  const workspace = currentWorkspace(data);
  const semesters = data.semesters.filter((item) => item.workspaceId === workspace.id).sort((a, b) => a.sequence - b.sequence);
  const subjects = workspaceSubjects(data);
  const [selectedSemester, setSelectedSemester] = useState(workspace.currentSemesterId);
  useEffect(() => setSelectedSemester(workspace.currentSemesterId), [workspace.currentSemesterId]);
  const semester = semesters.find((item) => item.id === selectedSemester) ?? semesters[0];
  const visibleSubjects = subjects.filter((subject) => subject.semesterId === semester?.id);
  const semesterProgress = averageProgress(visibleSubjects);
  const tasks = workspaceTasks(data).filter((task) => visibleSubjects.some((subject) => subject.id === task.subjectId));
  return (
    <div className="page-content">
      <PageHeader eyebrow="ACADEMIC HOME" title="Workspace" description="Keep your degree plan and subjects in one place." actions={<><Button onClick={onAddWorkspace} icon={<Plus size={15} />}>New workspace</Button><Button variant="primary" onClick={onAddSubject} icon={<Plus size={15} />}>Add subject</Button></>} />
      <div className="workspace-title-card">
        <div className="workspace-title-icon"><GraduationCap size={23} /></div>
        <div className="workspace-title-info"><span className="eyebrow">ACTIVE WORKSPACE</span><h2>{workspace.name}</h2><p>{workspace.program} <i /> {workspace.institution}</p></div>
        <div className="workspace-title-right"><Badge tone="purple">Demo workspace</Badge><button className="icon-button" aria-label="Workspace settings" onClick={() => onNavigate("Settings")}><MoreHorizontal size={19} /></button></div>
      </div>
      <div className="workspace-tabs">
        {semesters.map((item) => <button key={item.id} className={item.id === semester?.id ? "active" : ""} onClick={() => setSelectedSemester(item.id)}>{item.title}<span>{subjects.filter((subject) => subject.semesterId === item.id).length}</span></button>)}
        <button className="semester-add" onClick={onAddSubject}><Plus size={14} /> Add course</button>
      </div>
      <div className="workspace-content-grid">
        <div className="workspace-main">
          <Panel className="semester-detail-panel">
            <div className="semester-detail-head">
              <div><div className="eyebrow">{semester?.status === "Current" ? "CURRENT SEMESTER" : "SEMESTER PLAN"}</div><h2>{semester?.title ?? "Semester"}</h2><span>{visibleSubjects.length} courses <i /> {visibleSubjects.reduce((sum, subject) => sum + subject.credits, 0)} credits</span></div>
              <Badge tone={semester?.status === "Current" ? "purple" : semester?.status === "Completed" ? "green" : "neutral"}>{semester?.status}</Badge>
            </div>
            <div className="semester-detail-progress"><ProgressBar value={semesterProgress} /><span>{semesterProgress}% avg. progress</span></div>
            {visibleSubjects.length ? <div className="subject-lines">{visibleSubjects.map((subject) => <SubjectLine key={subject.id} subject={subject} onClick={onOpenSubject} />)}</div> : <EmptyState icon={BookOpen} title="Nothing planned here yet" detail="Add a subject to start shaping this semester." action={<Button variant="primary" onClick={onAddSubject} icon={<Plus size={14} />}>Add subject</Button>} />}
          </Panel>
          <Panel title="Tasks in this semester" subtitle="Coursework and study tasks">
            {tasks.length ? <div className="task-list">{tasks.slice(0, 4).map((task) => <TaskRow key={task.id} task={task} subject={subjects.find((subject) => subject.id === task.subjectId)} onToggle={onToggleTask} compact />)}</div> : <EmptyState icon={ListChecks} title="No linked tasks yet" detail="New tasks will appear here when linked to a course." />}
          </Panel>
        </div>
        <div className="workspace-side">
          <Panel title="Your degree" subtitle="A quick snapshot">
            <div className="degree-snapshot"><div className="semester-ring" style={{ "--progress": `${percent(subjects.filter((subject) => subject.status === "Completed").reduce((sum, item) => sum + item.credits, 0), workspace.totalCredits)}%` } as React.CSSProperties}><span>{percent(subjects.filter((subject) => subject.status === "Completed").reduce((sum, item) => sum + item.credits, 0), workspace.totalCredits)}<small>%</small></span></div><div><strong>{subjects.filter((subject) => subject.status === "Completed").reduce((sum, item) => sum + item.credits, 0)} credits</strong><span>of {workspace.totalCredits} total</span></div></div>
            <button className="panel-bottom-link" onClick={() => onNavigate("Degree Map")}>View degree map <ArrowRight size={14} /></button>
          </Panel>
          <Panel title="Your workspaces" subtitle="Your personal study tracks">
            <div className="workspace-list">{data.workspaces.map((item) => <button key={item.id} className={item.id === data.activeWorkspaceId ? "selected" : ""} onClick={() => window.dispatchEvent(new CustomEvent("gradus:workspace", { detail: item.id }))}><span className="workspace-list-icon"><GraduationCap size={16} /></span><span><strong>{item.name}</strong><small>{item.program}</small></span>{item.id === data.activeWorkspaceId && <Check size={14} />}</button>)}</div>
            <button className="panel-bottom-link" onClick={onAddWorkspace}><Plus size={14} /> Create a workspace</button>
          </Panel>
        </div>
      </div>
    </div>
  );
}

export function SubjectDetail({
  data, subjectId, onBack, onNavigate, onToggleTask, onMarkTopic,
}: CommonPageProps & {
  subjectId: string;
  onBack: () => void;
  onToggleTask: (id: string) => void;
  onMarkTopic: (id: string) => void;
}) {
  const subject = data.subjects.find((item) => item.id === subjectId);
  const workspace = currentWorkspace(data);
  if (!subject) return <div className="page-content"><EmptyState title="Subject not found" detail="This course may have been removed." action={<Button onClick={onBack}>Back to workspace</Button>} /></div>;
  const semester = data.semesters.find((item) => item.id === subject.semesterId);
  const topics = data.topics.filter((topic) => topic.subjectId === subject.id);
  const tasks = data.tasks.filter((task) => task.subjectId === subject.id);
  const [tab, setTab] = useState("Overview");
  return (
    <div className="page-content">
      <button className="back-link" onClick={onBack}><ChevronLeft size={15} /> Back to workspace</button>
      <PageHeader eyebrow={`${workspace.name.toUpperCase()}  /  ${semester?.title.toUpperCase() ?? "COURSE"}`} title={subject.title} description={`${subject.code} · ${subject.credits} credits`} actions={<Button variant="primary" onClick={() => onNavigate("Learn")} icon={<BookOpen size={15} />}>Study this subject</Button>} />
      <div className="subject-hero-stats">
        <div><span>STATUS</span><Badge tone={subject.status === "Completed" ? "green" : subject.status === "In progress" ? "purple" : "neutral"}>{subject.status}</Badge></div>
        <div><span>PROGRESS</span><strong>{subject.progress}%</strong></div>
        <div><span>GRADE</span><strong>{subject.grade ?? "Not entered"}</strong></div>
        <div><span>SEMESTER</span><strong>{semester?.title ?? "Unassigned"}</strong></div>
        {subject.prerequisites?.length && <div><span>PREREQUISITES</span><strong>{subject.prerequisites.map((id) => data.subjects.find((item) => item.id === id)?.code ?? "Course").join(", ")}</strong></div>}
      </div>
      <div className="subject-tabs">{["Overview", "Topics", "Tasks", "Notes & resources"].map((item) => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</div>
      {tab === "Overview" && <div className="subject-detail-grid">
        <Panel title="Learning progress" subtitle="Your progress is based on your topic status"><div className="subject-progress-large"><div className="subject-progress-number">{subject.progress}<small>%</small></div><div><ProgressBar value={subject.progress} /><span>Keep going at your own pace.</span></div></div><div className="subject-topic-summary"><span><CheckCircle2 size={14} /> {topics.filter((topic) => topic.status === "Mastered" || topic.status === "Reviewed").length} topics reviewed</span><span><Clock3 size={14} /> {topics.reduce((sum, topic) => sum + topic.minutes, 0)} min planned</span></div></Panel>
        <Panel title="Topics to explore" subtitle={`${topics.length} topics in this subject`} action={<button className="text-button" onClick={() => setTab("Topics")}>View all <ArrowRight size={14} /></button>}>{topics.slice(0, 4).map((topic) => <TopicRow key={topic.id} topic={topic} onToggle={onMarkTopic} />)}</Panel>
        <Panel title="Upcoming work" subtitle="Tasks for this subject" className="subject-tasks-panel">{tasks.length ? <div className="task-list">{tasks.map((task) => <TaskRow key={task.id} task={task} onToggle={onToggleTask} compact />)}</div> : <EmptyState icon={ListChecks} title="No tasks yet" detail="You're free to add coursework when you need it." />}</Panel>
        <Panel title="Study tools" subtitle="Keep your learning moving"><div className="subject-tool-actions"><button onClick={() => onNavigate("Learn")}><span className="tool-action-icon violet"><NotebookPen size={17} /></span><span><strong>Open study plan</strong><small>Topics, notes and sessions</small></span><ArrowRight size={14} /></button><button onClick={() => onNavigate("Practice")}><span className="tool-action-icon cyan"><Target size={17} /></span><span><strong>Practice questions</strong><small>Test your understanding</small></span><ArrowRight size={14} /></button></div></Panel>
      </div>}
      {tab === "Topics" && <Panel title="Topics & units" subtitle="Mark progress as you learn">{topics.length ? topics.map((topic) => <TopicRow key={topic.id} topic={topic} onToggle={onMarkTopic} expanded />) : <EmptyState icon={BookOpen} title="No topics added" detail="Topics can be added when you connect a backend." />}</Panel>}
      {tab === "Tasks" && <Panel title="Course tasks" subtitle="Assignments, exams and study work">{tasks.length ? tasks.map((task) => <TaskRow key={task.id} task={task} onToggle={onToggleTask} />) : <EmptyState icon={ListChecks} title="No tasks for this subject" detail="Create a task from Quick add and link it to this course." />}</Panel>}
      {tab === "Notes & resources" && <div className="subject-detail-grid"><Panel title="Subject notes" subtitle="Your private learning notes"><EmptyState icon={NotebookPen} title="Your notes start here" detail="Note editing will be connected to your account when the backend is added." /></Panel><Panel title="Resources" subtitle="References for this course"><EmptyState icon={Link2} title="No resources yet" detail="Save useful links and files here in a future connected version." /></Panel></div>}
    </div>
  );
}

function TopicRow({ topic, onToggle, expanded = false }: { topic: Topic; onToggle: (id: string) => void; expanded?: boolean }) {
  const icon = topic.status === "Mastered" || topic.status === "Reviewed" ? <Check size={12} /> : topic.status === "Studying" ? <span className="topic-dot" /> : <Circle size={12} />;
  const next = topic.status === "Not started" ? "Studying" : topic.status === "Studying" ? "Reviewed" : topic.status === "Reviewed" ? "Mastered" : "Not started";
  return <div className={`topic-row ${expanded ? "topic-row-expanded" : ""}`}>
    <button className={`topic-status status-${topic.status.toLowerCase().replace(" ", "-")}`} onClick={() => onToggle(topic.id)} aria-label={`Set ${topic.title} to ${next}`}>{icon}</button>
    <div className="topic-row-copy"><strong>{topic.title}</strong><small>{topic.minutes} min estimated study time {expanded && `· currently ${topic.status}`}</small></div>
    <Badge tone={topic.status === "Mastered" ? "green" : topic.status === "Reviewed" ? "cyan" : topic.status === "Studying" ? "purple" : "neutral"}>{topic.status}</Badge>
    <button className="icon-button topic-action" aria-label={`Study ${topic.title}`}><ArrowRight size={14} /></button>
  </div>;
}

export function LearnPage({
  data, onNavigate, onMarkTopic,
}: CommonPageProps & { onMarkTopic: (id: string) => void }) {
  const subjects = workspaceSubjects(data);
  const [subjectFilter, setSubjectFilter] = useState("All subjects");
  const [isStudying, setIsStudying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!isStudying) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isStudying]);
  const topics = data.topics.filter((topic) => subjects.some((subject) => subject.id === topic.subjectId) && (subjectFilter === "All subjects" || data.subjects.find((subject) => subject.id === topic.subjectId)?.id === subjectFilter));
  const activeTopic = topics.find((topic) => topic.status === "Studying") ?? topics.find((topic) => topic.status === "Not started") ?? topics[0];
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const finished = topics.filter((topic) => topic.status === "Mastered" || topic.status === "Reviewed").length;
  return (
    <div className="page-content">
      <PageHeader eyebrow="YOUR LEARNING SPACE" title="Learn" description="Build understanding, one focused session at a time." actions={<label className="select-control learn-filter"><Filter size={14} /><select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}><option>All subjects</option>{subjects.map((subject) => <option value={subject.id} key={subject.id}>{subject.code} · {subject.title}</option>)}</select><ChevronDown size={13} /></label>} />
      <div className="learn-grid">
        <Panel className="focus-panel">
          <div className="focus-top"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>{activeTopic?.title ?? "Choose a topic"}</h2><p>{data.subjects.find((subject) => subject.id === activeTopic?.subjectId)?.title ?? "Add subjects to begin your study plan."}</p></div><span className="focus-art"><BookOpen size={28} /></span></div>
          {activeTopic && <div className="focus-meta"><span><Clock3 size={14} /> {activeTopic.minutes} min suggested</span><Badge tone="purple">{activeTopic.status}</Badge></div>}
          <div className="focus-timer"><span><Timer size={15} /> Focus timer</span><strong>{time}</strong><button className={`timer-button ${isStudying ? "timer-active" : ""}`} onClick={() => setIsStudying(!isStudying)}>{isStudying ? "Pause session" : "Start a session"} {isStudying ? <span>Ⅱ</span> : <Play size={13} fill="currentColor" />}</button></div>
          <span className="demo-hint">Study timer runs in this tab only; sessions are not synced.</span>
        </Panel>
        <Panel title="Your learning path" subtitle={`${finished} of ${topics.length} topics reviewed`} action={<span className="path-count">{percent(finished, topics.length)}%</span>}>
          <div className="learning-path-progress"><ProgressBar value={percent(finished, topics.length)} /><span>Your progress, your pace</span></div>
          {topics.slice(0, 5).map((topic) => <TopicRow key={topic.id} topic={topic} onToggle={onMarkTopic} />)}
        </Panel>
        <Panel title="Suggested for you" subtitle="A gentle next step" className="learn-suggestion">
          <div className="learn-suggestion-art"><div><Sparkles size={19} /></div><span /></div>
          <strong>{activeTopic?.status === "Studying" ? "Continue your current topic" : "Start with a short review"}</strong>
          <p>Focus on one concept and take a quick practice set after.</p>
          <Button onClick={() => onNavigate("Practice")} icon={<ArrowRight size={14} />}>Try a practice set</Button>
        </Panel>
        <Panel title="Recent study activity" subtitle="Your latest sessions" className="study-activity">
          {[{ title: "Graph algorithms", subject: "Algorithms & Complexity", time: "Yesterday · 32 min", color: "violet" }, { title: "Usability heuristics", subject: "Human-Computer Interaction", time: "Nov 27 · 25 min", color: "cyan" }, { title: "Relational model", subject: "Database Systems", time: "Nov 26 · 40 min", color: "green" }].map((session) => <div className="activity-row" key={session.title}><div className={`activity-icon ${session.color}`}><BookOpen size={15} /></div><span><strong>{session.title}</strong><small>{session.subject}</small></span><time>{session.time}</time></div>)}
          <span className="demo-hint">Sample activity · Connect a backend to save real sessions.</span>
        </Panel>
      </div>
    </div>
  );
}

export function CalendarPage({
  data, onNavigate, onToggleTask, onQuickAdd,
}: CommonPageProps & { onToggleTask: (id: string) => void; onQuickAdd: () => void }) {
  const [monthOffset, setMonthOffset] = useState(0);
  const monthDate = new Date();
  monthDate.setDate(1);
  monthDate.setMonth(monthDate.getMonth() + monthOffset);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const start = (firstDay + 6) % 7;
  const tasks = workspaceTasks(data);
  const taskMap = new Map<string, Task[]>();
  tasks.forEach((task) => {
    const due = new Date(`${task.dueDate}T12:00:00`);
    if (due.getFullYear() === year && due.getMonth() === month) {
      const key = String(due.getDate());
      taskMap.set(key, [...(taskMap.get(key) ?? []), task]);
    }
  });
  const cells = [...Array(start).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  while (cells.length % 7) cells.push(null);
  const today = new Date();
  const monthName = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(monthDate);
  const upcoming = tasks.filter((task) => !task.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);
  return (
    <div className="page-content">
      <PageHeader eyebrow="STAY A LITTLE AHEAD" title="Calendar" description="Deadlines and study plans, all in one view." actions={<Button variant="primary" onClick={onQuickAdd} icon={<Plus size={15} />}>Add task</Button>} />
      <div className="calendar-layout">
        <Panel className="calendar-panel">
          <div className="calendar-head"><div><h2>{monthName}</h2><span>Academic deadlines and events</span></div><div className="calendar-nav"><button className="icon-button" onClick={() => setMonthOffset((value) => value - 1)} aria-label="Previous month"><ChevronLeft size={17} /></button><button className="icon-button" onClick={() => setMonthOffset(0)}>Today</button><button className="icon-button" onClick={() => setMonthOffset((value) => value + 1)} aria-label="Next month"><ChevronRight size={17} /></button></div></div>
          <div className="calendar-grid calendar-weekdays">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day}>{day}</span>)}</div>
          <div className="calendar-grid calendar-days">{cells.map((day, index) => {
            const dayTasks = day ? taskMap.get(String(day)) ?? [] : [];
            return <div className={`calendar-cell ${day ? "" : "calendar-cell-empty"} ${day === today.getDate() && monthOffset === 0 ? "calendar-today" : ""}`} key={`${day ?? "empty"}-${index}`}>
              {day && <><span className="calendar-date">{day}</span>{dayTasks.slice(0, 2).map((task) => <button title={task.title} className={`calendar-event event-${task.priority.toLowerCase()} ${task.completed ? "event-done" : ""}`} key={task.id} onClick={() => onToggleTask(task.id)}><span />{task.title}</button>)}{dayTasks.length > 2 && <small className="calendar-more">+{dayTasks.length - 2} more</small>}</>}
            </div>;
          })}</div>
          <div className="calendar-legend"><span><i className="event-dot high" /> High priority</span><span><i className="event-dot medium" /> Medium</span><span><i className="event-dot low" /> Low</span><span><i className="event-dot completed" /> Completed</span></div>
        </Panel>
        <div className="calendar-side">
          <Panel title="Coming up" subtitle="Your next deadlines">{upcoming.length ? upcoming.map((task) => <div className="calendar-upcoming" key={task.id}><span className={`upcoming-date ${task.priority.toLowerCase()}`}><strong>{new Date(`${task.dueDate}T12:00:00`).getDate()}</strong><small>{new Intl.DateTimeFormat(undefined, { month: "short" }).format(new Date(`${task.dueDate}T12:00:00`))}</small></span><span><strong>{task.title}</strong><small>{dueLabel(task.dueDate)} · {task.type}</small></span></div>) : <EmptyState title="No deadlines ahead" detail="Enjoy the breathing room." />}</Panel>
          <Panel title="Calendar sync" subtitle="External calendars"><div className="calendar-sync"><div className="calendar-sync-icon"><CalendarDays size={18} /></div><strong>Your schedule, together</strong><p>Connect Google Calendar and choose open tasks to sync from Tools & integrations.</p><Button onClick={() => onNavigate("Tools")}>Set up Google sync</Button><span className="demo-hint">You control each sync</span></div></Panel>
        </div>
      </div>
    </div>
  );
}

export function PracticePage({ data }: CommonPageProps) {
  type Question = { question: string; choices: string[]; answer: number; explanation: string; topic: string };
  const questions: Question[] = [
    { question: "What is the average-case time complexity of merge sort?", choices: ["O(n)", "O(n log n)", "O(log n)", "O(n²)"], answer: 1, explanation: "Merge sort divides the input into halves and merges each level in linear time, resulting in O(n log n).", topic: "Divide & conquer" },
    { question: "Which data structure is typically used to implement a breadth-first search?", choices: ["Stack", "Queue", "Heap", "Hash map"], answer: 1, explanation: "A queue processes neighboring nodes in the order they were discovered, which gives breadth-first search its level-by-level behavior.", topic: "Graph algorithms" },
    { question: "In a relational database, what does a foreign key represent?", choices: ["A unique identifier for every table", "A link to a key in another table", "An encrypted column", "A database index"], answer: 1, explanation: "A foreign key references a key in another table and helps preserve referential integrity.", topic: "Relational model" },
    { question: "Which usability heuristic recommends keeping users informed about system status?", choices: ["Consistency and standards", "Visibility of system status", "Error prevention", "Aesthetic design"], answer: 1, explanation: "Visibility of system status asks interfaces to provide timely, appropriate feedback about what is happening.", topic: "Usability heuristics" },
  ];
  const subjects = workspaceSubjects(data);
  const [stage, setStage] = useState<"setup" | "active" | "results">("setup");
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.id ?? "");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(questions.length).fill(null));
  const [showExplanation, setShowExplanation] = useState(false);
  const selectedQuestion = questions[questionIndex];
  const correctCount = answers.reduce<number>((count, answer, index) => count + (answer === questions[index].answer ? 1 : 0), 0);
  const currentSubject = data.subjects.find((subject) => subject.id === selectedSubject);
  const setAnswer = (choice: number) => {
    setAnswers((previous) => previous.map((answer, index) => index === questionIndex ? choice : answer));
    setShowExplanation(true);
  };
  if (stage === "active") return (
    <div className="page-content">
      <button className="back-link" onClick={() => setStage("setup")}><ChevronLeft size={15} /> Exit practice</button>
      <div className="practice-session-header"><div><span className="eyebrow">DEMO QUESTION SET · {currentSubject?.code}</span><h1>{currentSubject?.title ?? "Study practice"}</h1></div><Badge tone="purple">Question {questionIndex + 1} of {questions.length}</Badge></div>
      <div className="practice-progress"><ProgressBar value={percent(questionIndex + 1, questions.length)} /><span>{percent(questionIndex + 1, questions.length)}% complete</span></div>
      <Panel className="question-panel">
        <div className="question-meta"><span>QUESTION {String(questionIndex + 1).padStart(2, "0")}</span><Badge tone="cyan">Single answer</Badge></div>
        <h2>{selectedQuestion.question}</h2>
        <div className="answer-options">{selectedQuestion.choices.map((choice, index) => {
          const chosen = answers[questionIndex] === index;
          const right = showExplanation && index === selectedQuestion.answer;
          return <button key={choice} className={`answer-option ${chosen ? "answer-selected" : ""} ${right ? "answer-correct" : showExplanation && chosen ? "answer-wrong" : ""}`} onClick={() => !showExplanation && setAnswer(index)} disabled={showExplanation}><span className="answer-letter">{String.fromCharCode(65 + index)}</span>{choice}{right && <CheckCircle2 size={16} />}
          </button>;
        })}</div>
        {showExplanation && <div className="answer-explanation"><Sparkles size={15} /><span><strong>{answers[questionIndex] === selectedQuestion.answer ? "That's right!" : "Not quite — here's why."}</strong><small>{selectedQuestion.explanation}</small></span></div>}
        <div className="question-footer"><span>{selectedQuestion.topic} · Sample question</span><div><Button disabled={questionIndex === 0} onClick={() => { setQuestionIndex((index) => index - 1); setShowExplanation(answers[questionIndex - 1] !== null); }}>Previous</Button>{questionIndex < questions.length - 1 ? <Button variant="primary" onClick={() => { setQuestionIndex((index) => index + 1); setShowExplanation(answers[questionIndex + 1] !== null); }}>Next question <ArrowRight size={14} /></Button> : <Button variant="primary" onClick={() => setStage("results")}>Finish practice <Check size={14} /></Button>}</div></div>
      </Panel>
      <div className="demo-footnote"><span className="demo-indicator" /> Sample question set · Results are not synced or saved</div>
    </div>
  );
  if (stage === "results") return (
    <div className="page-content">
      <PageHeader eyebrow="PRACTICE COMPLETE" title="Nice work showing up." description="Every attempt is a chance to learn something new." />
      <div className="practice-results-layout"><Panel className="results-card"><span className="results-icon"><Target size={24} /></span><span className="eyebrow">YOUR RESULT</span><strong className="results-score">{correctCount}<small> / {questions.length}</small></strong><span className="results-label">{percent(correctCount, questions.length)}% correct · Sample practice</span><ProgressBar value={percent(correctCount, questions.length)} /><Button variant="primary" onClick={() => { setStage("setup"); setQuestionIndex(0); setAnswers(Array(questions.length).fill(null)); setShowExplanation(false); }}>Try another set <ArrowRight size={14} /></Button></Panel><Panel title="Review your answers" subtitle="A quick look at what you learned">{questions.map((question, index) => <div className="result-answer" key={question.question}><span className={answers[index] === question.answer ? "result-check right" : "result-check wrong"}>{answers[index] === question.answer ? <Check size={13} /> : <X size={13} />}</span><span><strong>{question.topic}</strong><small>{question.question}</small></span><Badge tone={answers[index] === question.answer ? "green" : "amber"}>{answers[index] === question.answer ? "Correct" : answers[index] === null ? "Skipped" : "Review"}</Badge></div>)}</Panel></div>
    </div>
  );
  return (
    <div className="page-content">
      <PageHeader eyebrow="ACTIVE RECALL" title="Practice" description="A low-pressure way to check what’s sticking." />
      <div className="practice-layout">
        <Panel className="practice-start-panel"><span className="practice-orb"><Target size={25} /></span><span className="eyebrow">QUICK PRACTICE</span><h2>Make learning<br />stick.</h2><p>Try a short, sample question set. You’ll get an explanation after each answer.</p>
          <label className="field-label">Choose a subject<select className="field-control" value={selectedSubject} onChange={(event) => setSelectedSubject(event.target.value)}>{subjects.map((subject) => <option value={subject.id} key={subject.id}>{subject.code} · {subject.title}</option>)}</select></label>
          <div className="practice-setup-details"><span><ListChecks size={14} /> 4 sample questions</span><span><Clock3 size={14} /> Untimed</span><span><Sparkles size={14} /> Immediate feedback</span></div>
          <Button variant="primary" className="button-wide" onClick={() => { setStage("active"); setQuestionIndex(0); setAnswers(Array(questions.length).fill(null)); setShowExplanation(false); }}>Start sample practice <ArrowRight size={14} /></Button>
          <div className="demo-hint"><Sparkles size={12} /> Clearly labeled sample questions · Not generated by AI</div>
        </Panel>
        <div className="practice-side">
          <Panel title="Practice history" subtitle="Your recent attempts"><EmptyState icon={Target} title="Your history starts here" detail="Completed sessions will appear here when practice history is connected." /></Panel>
          <Panel title="A little practice tip" className="practice-tip"><div className="tip-icon"><Sparkles size={17} /></div><strong>Try active recall</strong><p>Pause before revealing an answer and explain the idea in your own words.</p><span>Small tip · Study strategy</span></Panel>
        </div>
      </div>
    </div>
  );
}

type ChatMessage = GeminiTurn;

export function MentorPage({ data }: CommonPageProps) {
  const subjects = workspaceSubjects(data);
  const careerRoadmap = getCareerRoadmap(data.careerGoal, data.targetSkill);
  const gpaGuidance = getGpaGuidance(data.currentGpa, data.targetGpa, data.gpaScale);
  const openingMessage = `Hi ${data.profileName || "there"}! Your current direction is ${data.careerGoal || "choosing a career path"}, starting with ${careerRoadmap.skills[0]}. ${gpaGuidance}`;
  const [context, setContext] = useState("workspace");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", text: openingMessage }]);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const [providerStatus, setProviderStatus] = useState<AssistantProviderStatus>({
    configured: false,
    provider: "Google Gemini",
    model: "",
    source: "server",
    error: "",
  });
  useEffect(() => {
    let active = true;
    const refreshStatus = () => {
      void getAssistantProviderStatus()
        .then((status) => { if (active) setProviderStatus(status); })
        .catch((error: unknown) => {
          if (active) setProviderStatus({
            configured: false,
            provider: "AI provider",
            model: "",
            source: "server",
            error: error instanceof Error ? error.message : "Could not check the AI provider status.",
          });
        });
    };
    refreshStatus();
    window.addEventListener("gradus:ai-config-changed", refreshStatus);
    return () => {
      active = false;
      window.removeEventListener("gradus:ai-config-changed", refreshStatus);
    };
  }, []);

  const submit = async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || sending) return;
    const history = messages.slice(1).slice(-12);
    setChatError("");
    setSending(true);
    setInput("");
    setMessages((items) => [...items, { role: "user", text: trimmed }]);
    try {
      const subjectId = context === "workspace" ? undefined : context;
      const answer = await askStudyAssistant({
        message: trimmed,
        history,
        subjectId,
        systemContext: createAiStudyContext(data, subjectId),
      });
      setMessages((items) => [...items, { role: "assistant", text: answer }]);
    } catch (error) {
      setChatError(error instanceof Error ? error.message : "The mentor could not complete this request.");
    } finally {
      setSending(false);
    }
  };
  return (
    <div className="page-content">
      <PageHeader eyebrow="A STUDY COMPANION" title="AI Mentor" description="Get unstuck, make a plan, or explore a tricky idea." actions={<Badge tone={providerStatus.configured ? "green" : "amber"}><span className={`status-dot ${providerStatus.configured ? "" : "amber-dot"}`} /> {providerStatus.configured ? `${providerStatus.provider} · ${providerStatus.model}` : "AI setup needed"}</Badge>} />
      <div className="mentor-layout">
        <div className="mentor-chat">
          <div className="mentor-chat-head"><div className="mentor-identity"><div className="mentor-avatar"><img src="/assets/integrations/googlegemini.svg" alt="" /></div><span><strong>Gradus Mentor</strong><small><span className="online-dot" />{providerStatus.configured ? `${providerStatus.provider} ready` : "Provider setup required"}</small></span></div><Button disabled={sending} onClick={() => { setMessages([{ role: "assistant", text: openingMessage }]); setChatError(""); }}>New chat</Button></div>
          <div className="chat-context"><span>Context</span><label><BookOpen size={13} /><select value={context} onChange={(event) => { const nextContext = event.target.value; setContext(nextContext); setMessages([{ role: "assistant", text: openingMessage }]); setChatError(""); }}><option value="workspace">Whole workspace</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.title}</option>)}</select><ChevronDown size={12} /></label><small>Your profile and the chosen workspace or subject context go to the active provider.</small></div>
          <div className="chat-messages" aria-live="polite" aria-busy={sending}>{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${index}-${message.text.slice(0, 15)}`}>{message.role === "assistant" && <span className="chat-message-avatar"><Sparkles size={13} /></span>}<div><p>{message.text}</p>{message.role === "assistant" && index > 0 && <span className="ai-disclaimer"><Sparkles size={11} /> {providerStatus.provider} response · Verify academic advice</span>}</div></div>)}{sending && <p className="mentor-pending" role="status">AI is thinking…</p>}{chatError && <p className="mentor-chat-error" role="alert">{chatError}</p>}</div>
          <div className="chat-input-area"><div className="chat-suggestions">{["Help me prioritize", "Explain a topic", "Make a study plan"].map((suggestion) => <button key={suggestion} disabled={sending} onClick={() => void submit(suggestion)}>{suggestion}</button>)}</div><form className="chat-input" onSubmit={(event) => { event.preventDefault(); void submit(input); }}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask your mentor something..." aria-label="Message your mentor" maxLength={2000} /><button className="send-button" type="submit" disabled={!input.trim() || sending} aria-label="Send message"><Send size={16} /></button></form><span className="chat-disclaimer"><LockKeyhole size={11} />{providerStatus.error || (providerStatus.source === "browser" ? `Your prompt and chosen study context are sent directly to ${providerStatus.provider}; chat history is not saved.` : "Your message and chosen study context are sent to Gemini; chat history is not saved.")}</span></div>
        </div>
        <div className="mentor-side">
          <Panel title="Your targets" subtitle="From your study profile">
            <div className="mentor-target"><span>Career direction</span><strong>{data.careerGoal || "Not set"}</strong></div>
            <div className="mentor-target"><span>Top skill</span><strong>{data.targetSkill || careerRoadmap.skills[0]}</strong></div>
            <div className="mentor-target"><span>GPA progress</span><strong>{data.currentGpa === null ? "Current GPA not set" : formatGpa(data.currentGpa, data.gpaScale)} · target {data.targetGpa === null ? "not set" : formatGpa(data.targetGpa, data.gpaScale)}</strong></div>
            <RoadmapPlatforms platforms={careerRoadmap.platforms.slice(0, 3)} />
          </Panel>
          <Panel title="Try asking" subtitle="Choose a starting point">{[{ icon: BookOpen, title: "Explain a topic", text: "Break down a tricky idea" }, { icon: CalendarDays, title: "Make a study plan", text: "Plan around your deadlines" }, { icon: Target, title: "Create practice", text: "Review with sample questions" }, { icon: Sparkles, title: "Find my next step", text: "Choose what to focus on" }].map(({ icon: Icon, title, text }) => <button className="mentor-prompt" key={title} onClick={() => submit(title)}><span><Icon size={16} /></span><strong>{title}<small>{text}</small></strong><ArrowRight size={13} /></button>)}</Panel>
          <Panel className="mentor-notice"><span className="notice-shield"><LockKeyhole size={16} /></span><strong>Your context stays in your control</strong><p>Your prompt, recent chat history, and selected study context are sent to the active provider. Chat history is not saved by Gradus.</p><span>AI responses can be inaccurate; verify academic decisions with your institution.</span></Panel>
        </div>
      </div>
    </div>
  );
}

const defaultTools = [
  { name: "GitHub", description: "Explore code repositories and projects.", category: "Development", color: "github", initials: "GH", logoSrc: "/assets/integrations/github.svg", href: "https://github.com/" },
  { name: "Google Classroom", description: "Keep course materials close by.", category: "Learning", color: "classroom", initials: "GC", logoSrc: "/assets/integrations/googleclassroom.svg", href: "https://classroom.google.com/" },
  { name: "TryHackMe", description: "Practice cybersecurity in guided labs.", category: "Cybersecurity", color: "tryhackme", initials: "TH", logoSrc: "/assets/integrations/tryhackme.svg", href: "https://tryhackme.com/" },
  { name: "Hack The Box", description: "Hands-on security learning and labs.", category: "Cybersecurity", color: "htb", initials: "HB", logoSrc: "/assets/integrations/hackthebox.svg", href: "https://www.hackthebox.com/" },
  { name: "Google Drive", description: "Access your study documents.", category: "Storage", color: "drive", initials: "GD", logoSrc: "/assets/integrations/googledrive.svg", href: "https://drive.google.com/" },
  { name: "Notion", description: "Organize notes and ideas.", category: "Productivity", color: "notion", initials: "N", logoSrc: "/assets/integrations/notion.svg", href: "https://www.notion.so/" },
];

export type ClassroomAssignment = { externalId: string; title: string; course: string; dueDate: string };
type GoogleStatus = { configured: boolean; connected: boolean; account?: string | null; missing?: string[] };
type ApiResult = Record<string, unknown>;

function isApiResult(value: unknown): value is ApiResult {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function integrationRequest(path: string, init?: RequestInit): Promise<ApiResult> {
  let response: Response;
  try {
    response = await fetch(path, { credentials: "same-origin", ...init });
  } catch {
    throw new Error("Google services are temporarily unavailable. Please try again in a moment.");
  }
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error("Google services are temporarily unavailable. Please try again in a moment.");
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The integration service returned an unreadable response.");
  }
  if (!isApiResult(payload)) throw new Error("The integration service returned an unexpected response.");
  if (!response.ok) {
    throw new Error(typeof payload.error === "string" ? payload.error : "The integration request failed.");
  }
  return payload;
}

export function ToolsPage({
  data, onAddTool, onRemoveTool, onImportClassroom,
}: CommonPageProps & {
  onAddTool: () => void;
  onRemoveTool: (id: string) => void;
  onImportClassroom: (assignments: ClassroomAssignment[]) => void;
}) {
  const [category, setCategory] = useState("All tools");
  const [query, setQuery] = useState("");
  const [expandedTool, setExpandedTool] = useState<string | null>(null);
  const [googleStatus, setGoogleStatus] = useState<GoogleStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [integrationMessage, setIntegrationMessage] = useState("");
  const [recipient, setRecipient] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailText, setEmailText] = useState("");
  const tools = [...defaultTools.map((tool) => ({ ...tool, custom: false, id: tool.name })), ...data.customTools.map((tool) => ({ ...tool, initials: tool.name.slice(0, 2).toUpperCase(), color: "custom", logoSrc: null, href: tool.url, custom: true }))];
  const categories = ["All tools", ...new Set(tools.map((tool) => tool.category))];
  const filteredTools = tools.filter((tool) =>
    (category === "All tools" || tool.category === category)
    && `${tool.name} ${tool.description} ${tool.category}`.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("integration") === "google") {
      setIntegrationMessage(url.searchParams.get("result") === "connected"
        ? "Google account connected."
        : "Google connection was not completed. Review the OAuth setup and try again.");
      url.searchParams.delete("integration");
      url.searchParams.delete("result");
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }
    let active = true;
    void integrationRequest("/api/integrations/google/status")
      .then((result) => {
        if (active) setGoogleStatus({
          configured: result.configured === true,
          connected: result.connected === true,
          account: typeof result.account === "string" ? result.account : null,
          missing: Array.isArray(result.missing) ? result.missing.filter((item): item is string => typeof item === "string") : [],
        });
      })
      .catch((error: unknown) => {
        if (active) setIntegrationMessage(error instanceof Error ? error.message : "Could not check Google connection status.");
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => { active = false; };
  }, []);

  const importCoursework = async () => {
    setBusyAction("classroom");
    setIntegrationMessage("");
    try {
      const result = await integrationRequest("/api/integrations/google/classroom/import");
      if (!Array.isArray(result.assignments)) throw new Error("Google Classroom returned an unexpected assignment list.");
      const assignments = result.assignments.filter((item): item is ClassroomAssignment =>
        isApiResult(item)
        && typeof item.externalId === "string"
        && typeof item.title === "string"
        && typeof item.course === "string"
        && typeof item.dueDate === "string");
      onImportClassroom(assignments);
      const count = assignments.length;
      setIntegrationMessage(`${count} coursework item${count === 1 ? "" : "s"} imported. Existing imports are skipped.${result.truncated === true ? " Results were capped; import again to check for more." : ""}`);
    } catch (error) {
      setIntegrationMessage(error instanceof Error ? error.message : "Could not import Google Classroom coursework.");
    } finally {
      setBusyAction(null);
    }
  };

  const syncCalendar = async () => {
    const openTasks = data.tasks.filter((task) => task.workspaceId === data.activeWorkspaceId && !task.completed);
    setBusyAction("calendar");
    setIntegrationMessage("");
    let synced = 0;
    let created = 0;
    let updated = 0;
    try {
      for (let offset = 0; offset < openTasks.length; offset += 30) {
        const batch = openTasks.slice(offset, offset + 30);
        const result = await integrationRequest("/api/integrations/google/calendar/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tasks: batch.map((task) => ({
            id: task.id,
            title: task.title,
            dueDate: task.dueDate,
            subject: data.subjects.find((subject) => subject.id === task.subjectId)?.title,
            })),
          }),
        });
        synced += typeof result.synced === "number" ? result.synced : 0;
        created += typeof result.created === "number" ? result.created : 0;
        updated += typeof result.updated === "number" ? result.updated : 0;
      }
      setIntegrationMessage(`${synced} open task${synced === 1 ? "" : "s"} synced to Google Calendar (${created} created, ${updated} updated).`);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Could not sync Google Calendar.";
      setIntegrationMessage(synced ? `Partially synced ${synced} task${synced === 1 ? "" : "s"} before the error: ${detail}` : detail);
    } finally {
      setBusyAction(null);
    }
  };

  const disconnectGoogle = async () => {
    setBusyAction("disconnect");
    setIntegrationMessage("");
    try {
      await integrationRequest("/api/integrations/google/disconnect", { method: "POST" });
      setGoogleStatus((previous) => previous ? { ...previous, connected: false, account: null } : previous);
      setIntegrationMessage("Google account disconnected.");
    } catch (error) {
      setIntegrationMessage(error instanceof Error ? error.message : "Could not disconnect Google.");
    } finally {
      setBusyAction(null);
    }
  };

  const sendEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusyAction("gmail");
    setIntegrationMessage("");
    try {
      await integrationRequest("/api/integrations/google/gmail/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: recipient, subject: emailSubject, text: emailText }),
      });
      setIntegrationMessage(`Email sent to ${recipient}.`);
      setRecipient("");
      setEmailSubject("");
      setEmailText("");
    } catch (error) {
      setIntegrationMessage(error instanceof Error ? error.message : "Could not send the email.");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="page-content tools-page">
      <header className="plugins-heading">
        <div><span className="eyebrow">YOUR TOOLKIT</span><h1>Built-in plugins</h1><p>Inspect the tools Gradus brings together for your study workflow.</p></div>
        <Button variant="secondary" onClick={onAddTool} icon={<Plus size={15} />}>Add custom tool</Button>
      </header>
      <div className="plugins-toolbar">
        <label className="plugins-search"><Search size={16} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search plugins" aria-label="Search plugins" /></label>
      </div>
      <div className="plugins-section-heading">
        <span><strong><ChevronDown size={14} /> Session plugins</strong><small>Composed for this workspace</small></span>
        <label className="plugins-category-select"><span className="sr-only">Filter plugins by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={13} /></label>
      </div>
      <div className="tools-grid plugins-grid">{filteredTools.map((tool) => {
        const expanded = expandedTool === tool.id;
        return <article className={`tool-card plugin-card ${expanded ? "expanded" : ""}`} key={tool.id}>
          <button className="plugin-card-toggle" aria-expanded={expanded} onClick={() => setExpandedTool(expanded ? null : tool.id)}>
            <span className={`tool-logo ${tool.color}`}>{tool.logoSrc ? <img src={tool.logoSrc} alt="" /> : tool.initials}</span>
            <span className="plugin-card-title"><strong>{tool.name}</strong><small>{tool.description}</small></span>
            <span className="plugin-card-meta">{tool.custom ? <span className="plugin-status custom">Custom</span> : <span className="plugin-status">Not connected</span>}<ChevronDown size={14} className={expanded ? "rotated" : ""} /></span>
          </button>
          <span className="plugin-category">{tool.category}</span>
          {expanded && <div className="plugin-card-details">
            <p>{tool.description}</p>
            <div className="plugin-card-actions"><a className="button button-secondary button-small" href={tool.href} target="_blank" rel="noreferrer">Open tool <ExternalLink size={13} /></a>{tool.custom && <button className="icon-button" onClick={() => onRemoveTool(tool.id)} aria-label={`Remove ${tool.name}`}><X size={14} /></button>}</div>
          </div>}
        </article>;
      })}</div>
      {!filteredTools.length && <div className="plugins-empty"><Search size={17} /><span>No plugins match that search.</span></div>}
      <section className="connected-services">
      <div className="connected-services-heading"><h2>Connected services</h2><p>Manage Google Workspace actions for this account.</p></div>
      <section className="google-integration">
        <div className="google-integration-heading">
          <span className="integration-banner-icon google-brand-logo"><img src="/assets/integrations/google.svg" alt="" /></span>
          <span><strong>Google Workspace</strong><small>Classroom coursework, Calendar deadlines, and user-directed Gmail.</small></span>
          <Badge tone={googleStatus?.connected ? "green" : "amber"}>{statusLoading ? "Checking…" : googleStatus?.connected ? "Connected" : "Not connected"}</Badge>
        </div>
        {googleStatus?.connected
          ? <div className="google-connection-row"><span><strong>{googleStatus.account || "Google account"}</strong><small>Tokens are encrypted and stored server-side.</small></span><Button variant="secondary" disabled={busyAction !== null} onClick={disconnectGoogle}>Disconnect</Button></div>
          : <div className="google-connection-row"><span><strong>{googleStatus?.configured ? "Connect your Google account" : "Backend setup required"}</strong><small>{googleStatus?.configured ? "Google permission is requested securely; your credentials stay on the server." : "Configure the Vercel environment variables before connecting."}</small></span>{googleStatus?.configured && <a className="button button-primary button-small" href="/api/integrations/google/connect">Connect Google</a>}</div>}
        {!googleStatus?.configured && googleStatus?.missing && googleStatus.missing.length > 0 && <div className="google-setup-hint">Missing server configuration: {googleStatus.missing.join(", ")}</div>}
        <div className="google-action-grid">
          <article className="google-action-card">
            <span className="google-action-icon"><img src="/assets/integrations/googleclassroom.svg" alt="" /></span><h3>Google Classroom</h3>
            <p>Import coursework with due dates into this workspace. Duplicate assignments are skipped.</p>
            <Button disabled={!googleStatus?.connected || busyAction !== null} onClick={importCoursework}>{busyAction === "classroom" ? "Importing…" : "Import coursework"}</Button>
          </article>
          <article className="google-action-card">
            <span className="google-action-icon"><img src="/assets/integrations/googlecalendar.svg" alt="" /></span><h3>Google Calendar</h3>
            <p>Sync {data.tasks.filter((task) => task.workspaceId === data.activeWorkspaceId && !task.completed).length} open tasks from the active workspace. Re-sync updates matching events.</p>
            <Button disabled={!googleStatus?.connected || busyAction !== null || !data.tasks.some((task) => task.workspaceId === data.activeWorkspaceId && !task.completed)} onClick={syncCalendar}>{busyAction === "calendar" ? "Syncing…" : "Sync open tasks"}</Button>
          </article>
          <article className="google-action-card google-email-card">
            <span className="google-action-icon"><img src="/assets/integrations/gmail.svg" alt="" /></span><h3>Gmail</h3>
            <p>Send an email from your connected Google account. Submitting sends a real message.</p>
            <form className="google-email-form" onSubmit={(event) => void sendEmail(event)}>
              <label>To<input type="email" autoComplete="email" required maxLength={254} value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="name@example.com" /></label>
              <label>Subject<input required maxLength={160} value={emailSubject} onChange={(event) => setEmailSubject(event.target.value)} placeholder="Email subject" /></label>
              <label>Message<textarea required maxLength={6000} rows={3} value={emailText} onChange={(event) => setEmailText(event.target.value)} placeholder="Write your message" /></label>
              <Button variant="primary" disabled={!googleStatus?.connected || busyAction !== null}>{busyAction === "gmail" ? "Sending…" : "Send email"}</Button>
            </form>
          </article>
        </div>
        {integrationMessage && <p className="google-integration-message" role="status" aria-live="polite">{integrationMessage}</p>}
      </section>
      <div className="tools-footer-note"><LockKeyhole size={14} /> External catalog links open in a new tab. Google connection requires Vercel and Google Cloud configuration.</div>
      </section>
    </div>
  );
}

export function AnalyticsPage({ data }: CommonPageProps) {
  const workspace = currentWorkspace(data);
  const subjects = workspaceSubjects(data);
  const tasks = workspaceTasks(data);
  const completed = subjects.filter((subject) => subject.status === "Completed");
  const earned = completed.reduce((sum, subject) => sum + subject.credits, 0);
  const doneTasks = tasks.filter((task) => task.completed).length;
  const topicList = data.topics.filter((topic) => subjects.some((subject) => subject.id === topic.subjectId));
  const reviewedTopics = topicList.filter((topic) => topic.status === "Mastered" || topic.status === "Reviewed").length;
  const semData = data.semesters.filter((semester) => semester.workspaceId === workspace.id).map((semester) => {
    const semesterSubjects = subjects.filter((subject) => subject.semesterId === semester.id);
    return { semester, completion: semesterSubjects.length ? percent(semesterSubjects.filter((subject) => subject.status === "Completed").length, semesterSubjects.length) : 0, credits: semesterSubjects.reduce((sum, subject) => sum + subject.credits, 0) };
  });
  return (
    <div className="page-content">
      <PageHeader eyebrow="YOUR PROGRESS, IN PERSPECTIVE" title="Analytics" description="A clear picture of where you've been and where you're going." actions={<label className="select-control analytics-range"><span>Range</span><select defaultValue="All time"><option>All time</option><option>This semester</option></select><ChevronDown size={13} /></label>} />
      <div className="analytics-stats">
        <div><span>Credits completed</span><strong>{earned}<small> / {workspace.totalCredits}</small></strong><ProgressBar value={percent(earned, workspace.totalCredits)} /><small>Degree requirements are user-entered demo data</small></div>
        <div><span>Subjects completed</span><strong>{completed.length}<small> / {subjects.length}</small></strong><ProgressBar value={percent(completed.length, subjects.length)} tone="cyan" /><small>{subjects.length - completed.length} still planned or underway</small></div>
        <div><span>Tasks completed</span><strong>{doneTasks}<small> / {tasks.length}</small></strong><ProgressBar value={percent(doneTasks, tasks.length)} tone="green" /><small>Across your active workspace</small></div>
        <div><span>Topics reviewed</span><strong>{reviewedTopics}<small> / {topicList.length}</small></strong><ProgressBar value={percent(reviewedTopics, topicList.length)} tone="amber" /><small>Self-reported topic status</small></div>
      </div>
      <div className="analytics-grid">
        <Panel title="Degree progress by semester" subtitle="Completed subject share · demo data" className="analytics-semesters">
          <div className="semester-chart">{semData.map(({ semester, completion, credits }) => <div className="semester-chart-column" key={semester.id}><span className="semester-chart-value">{completion}%</span><div className="semester-chart-track"><span style={{ height: `${Math.max(completion, credits ? 5 : 0)}%` }} className={semester.status === "Current" ? "current-bar" : ""} /></div><span className={semester.status === "Current" ? "current-label" : ""}>{`S${semester.sequence}`}</span><small>{semester.status}</small></div>)}</div>
          <div className="chart-footnote"><span><i className="legend-dot" /> Subjects completed within each semester</span><span>Illustrative plan</span></div>
        </Panel>
        <Panel title="Subjects by status" subtitle="Your current workspace"><div className="status-chart">
          <div className="status-donut" style={{ "--completed": `${percent(completed.length, subjects.length)}%`, "--active": `${percent(subjects.filter((subject) => subject.status === "In progress").length, subjects.length)}%` } as React.CSSProperties}><span>{subjects.length}<small>subjects</small></span></div>
          <div className="status-legend"><span><i className="legend-complete" /> Completed <strong>{completed.length}</strong></span><span><i className="legend-current" /> In progress <strong>{subjects.filter((subject) => subject.status === "In progress").length}</strong></span><span><i className="legend-planned" /> Planned <strong>{subjects.filter((subject) => subject.status === "Planned").length}</strong></span></div>
        </div></Panel>
        <Panel title="Subject progress" subtitle="Your active learning" className="analytics-subject-list">{subjects.filter((subject) => subject.status !== "Completed").map((subject) => <div className="analytics-subject" key={subject.id}><div><span><strong>{subject.title}</strong><small>{subject.code} · {subject.credits} credits</small></span><b>{subject.progress}%</b></div><ProgressBar value={subject.progress} /></div>)}</Panel>
        <Panel title="Study insights" subtitle="From your demo workspace" className="insights-panel"><div className="insight-card"><span className="insight-icon violet"><Clock3 size={16} /></span><span><small>Study time</small><strong>6.5 hrs</strong><i>Sample weekly estimate</i></span></div><div className="insight-card"><span className="insight-icon cyan"><Target size={16} /></span><span><small>Practice accuracy</small><strong>—</strong><i>Complete a practice session to begin</i></span></div><div className="insight-card"><span className="insight-icon green"><Flame size={16} /></span><span><small>Study streak</small><strong>4 days</strong><i>Sample activity</i></span></div></Panel>
      </div>
      <div className="demo-footnote"><span className="demo-indicator" /> GPA goals are self-reported; official course-grade calculations are not connected.</div>
    </div>
  );
}

export function NotificationsPage({
  data, onMarkNotice, onMarkAll, onDismiss,
}: CommonPageProps & { onMarkNotice: (id: string) => void; onMarkAll: () => void; onDismiss: (id: string) => void }) {
  const [filter, setFilter] = useState("All");
  const notices = data.notices.filter((notice) => filter === "All" || (filter === "Unread" ? notice.unread : !notice.unread));
  return (
    <div className="page-content">
      <PageHeader eyebrow="YOUR UPDATES" title="Notifications" description="A calm place to catch up on what needs your attention." actions={<Button onClick={onMarkAll} disabled={!data.notices.some((notice) => notice.unread)} icon={<Check size={14} />}>Mark all read</Button>} />
      <Panel className="notification-panel">
        <div className="notification-filters">{["All", "Unread", "Read"].map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}{item === "Unread" && <span>{data.notices.filter((notice) => notice.unread).length}</span>}</button>)}</div>
        {notices.length ? <div className="notification-list">{notices.map((notice) => <NoticeRow key={notice.id} notice={notice} onMark={() => onMarkNotice(notice.id)} onDismiss={() => onDismiss(notice.id)} />)}</div> : <EmptyState icon={Bell} title="Nothing to see here" detail={filter === "Unread" ? "You're all caught up on unread updates." : "No notifications in this view."} /> }
        <div className="notification-demo-note"><span className="demo-indicator" /> These are sample notifications for the demo workspace.</div>
      </Panel>
    </div>
  );
}

function NoticeRow({ notice, onMark, onDismiss }: { notice: Notice; onMark: () => void; onDismiss: () => void }) {
  return <article className={`notification-row ${notice.unread ? "unread" : ""}`}><span className={`notification-icon ${notice.tone}`}>{notice.tone === "amber" ? <Clock3 size={17} /> : notice.tone === "green" ? <CheckCircle2 size={17} /> : notice.tone === "purple" ? <Sparkles size={17} /> : <BarChart3 size={17} />}</span><span className="notification-copy"><strong>{notice.title}</strong><p>{notice.detail}</p><small>{notice.time}</small></span>{notice.unread && <span className="unread-dot" title="Unread" />}<div className="notification-actions"><button className="icon-button" onClick={onMark} aria-label={notice.unread ? "Mark as read" : "Mark as unread"}><Check size={15} /></button><button className="icon-button" onClick={onDismiss} aria-label="Dismiss notification"><X size={15} /></button></div></article>;
}

export function SettingsPage({
  data, workspaceSync, workspaceSyncMessage, onProfileChange, onThemeChange, onTogglePreference, onExport, onReset,
}: CommonPageProps & {
  workspaceSync: "loading" | "online" | "offline" | "conflict";
  workspaceSyncMessage: string;
  onProfileChange: (profile: Pick<AppData, "profileName" | "currentGpa" | "targetGpa" | "gpaScale" | "careerGoal" | "targetSkill"> & { institution: string }) => void;
  onThemeChange: (theme: AppData["theme"]) => void;
  onTogglePreference: (key: "reducedMotion" | "compactLayout" | "deadlines" | "studyReminders" | "productUpdates", value: boolean) => void;
  onExport: () => void;
  onReset: () => void;
}) {
  const [tab, setTab] = useState("Profile");
  const [name, setName] = useState(data.profileName);
  const [institution, setInstitution] = useState(currentWorkspace(data).institution);
  const [careerGoal, setCareerGoal] = useState(data.careerGoal);
  const [targetSkill, setTargetSkill] = useState(data.targetSkill);
  const [currentGpa, setCurrentGpa] = useState(data.currentGpa === null ? "" : String(data.currentGpa));
  const [targetGpa, setTargetGpa] = useState(data.targetGpa === null ? "" : String(data.targetGpa));
  const [gpaScale, setGpaScale] = useState(data.gpaScale);
  const [browserAiSettings, setBrowserAiSettings] = useState<BrowserAiSettings>({ activeProvider: null, providers: {} });
  const [selectedProvider, setSelectedProvider] = useState<BrowserAiProvider>("gemini");
  const [providerModel, setProviderModel] = useState(defaultAiModels.gemini);
  const [providerBaseUrl, setProviderBaseUrl] = useState("");
  const [providerApiKey, setProviderApiKey] = useState("");
  const [providerFeedback, setProviderFeedback] = useState("");
  const [providerFeedbackType, setProviderFeedbackType] = useState<"success" | "error" | "">("");
  const [providerSettingsError, setProviderSettingsError] = useState("");
  const [testingProvider, setTestingProvider] = useState(false);
  useEffect(() => {
    setName(data.profileName);
    setInstitution(currentWorkspace(data).institution);
    setCareerGoal(data.careerGoal);
    setTargetSkill(data.targetSkill);
    setCurrentGpa(data.currentGpa === null ? "" : String(data.currentGpa));
    setTargetGpa(data.targetGpa === null ? "" : String(data.targetGpa));
    setGpaScale(data.gpaScale);
  }, [data.profileName, data.workspaces, data.activeWorkspaceId, data.careerGoal, data.targetSkill, data.currentGpa, data.targetGpa, data.gpaScale]);
  useEffect(() => {
    try {
      const settings = loadBrowserAiSettings();
      const provider = settings.activeProvider ?? "gemini";
      const config = settings.providers[provider];
      setBrowserAiSettings(settings);
      setSelectedProvider(provider);
      setProviderModel(config?.model ?? defaultAiModels[provider]);
      setProviderBaseUrl(config?.baseUrl ?? "");
    } catch (error) {
      setProviderSettingsError(error instanceof Error ? error.message : "Could not read the saved browser AI settings.");
    }
  }, []);
  const selectedProviderConfig = browserAiSettings.providers[selectedProvider];
  const getProviderFormConfig = (): BrowserAiProviderConfig => ({
    provider: selectedProvider,
    apiKey: providerApiKey.trim() || selectedProviderConfig?.apiKey || "",
    model: providerModel.trim(),
    ...(selectedProvider === "openai-compatible" ? { baseUrl: providerBaseUrl.trim() } : {}),
  });
  const changeSelectedProvider = (provider: BrowserAiProvider) => {
    const config = browserAiSettings.providers[provider];
    setSelectedProvider(provider);
    setProviderModel(config?.model ?? defaultAiModels[provider]);
    setProviderBaseUrl(config?.baseUrl ?? "");
    setProviderApiKey("");
    setProviderFeedback("");
    setProviderFeedbackType("");
  };
  const saveSelectedProvider = () => {
    try {
      const settings = saveBrowserAiConfig(getProviderFormConfig());
      setBrowserAiSettings(settings);
      setProviderApiKey("");
      setProviderFeedback(`${browserAiProviderLabels[selectedProvider]} is saved in this browser and active for the assistant.`);
      setProviderFeedbackType("success");
      setProviderSettingsError("");
    } catch (error) {
      setProviderFeedback(error instanceof Error ? error.message : "Could not save this AI provider.");
      setProviderFeedbackType("error");
    }
  };
  const activateSelectedProvider = () => {
    try {
      setBrowserAiSettings(activateBrowserAiProvider(selectedProvider));
      setProviderFeedback(`${browserAiProviderLabels[selectedProvider]} is now active for the assistant.`);
      setProviderFeedbackType("success");
    } catch (error) {
      setProviderFeedback(error instanceof Error ? error.message : "Could not activate this AI provider.");
      setProviderFeedbackType("error");
    }
  };
  const removeSelectedProvider = () => {
    try {
      setBrowserAiSettings(removeBrowserAiProvider(selectedProvider));
      setProviderApiKey("");
      setProviderFeedback(`${browserAiProviderLabels[selectedProvider]} settings were removed. The assistant will use server-side Gemini when available.`);
      setProviderFeedbackType("success");
    } catch (error) {
      setProviderFeedback(error instanceof Error ? error.message : "Could not remove this AI provider.");
      setProviderFeedbackType("error");
    }
  };
  const testSelectedProvider = async () => {
    setTestingProvider(true);
    setProviderFeedback("Testing the connection. No settings have been saved or changed.");
    setProviderFeedbackType("");
    try {
      await testBrowserAiConfig(getProviderFormConfig());
      setProviderFeedback(`${browserAiProviderLabels[selectedProvider]} connection succeeded. The current form settings have not been saved.`);
      setProviderFeedbackType("success");
    } catch (error) {
      setProviderFeedback(error instanceof Error ? error.message : "The AI provider connection test failed.");
      setProviderFeedbackType("error");
    } finally {
      setTestingProvider(false);
    }
  };
  const clearInvalidProviderSettings = () => {
    try {
      setBrowserAiSettings(clearBrowserAiSettings());
      setProviderSettingsError("");
      setProviderApiKey("");
      setProviderFeedback("Saved browser AI settings were cleared.");
      setProviderFeedbackType("success");
    } catch (error) {
      setProviderSettingsError(error instanceof Error ? error.message : "Could not clear the saved browser AI settings.");
    }
  };
  const currentGpaValue = currentGpa.trim() ? Number(currentGpa) : null;
  const targetGpaValue = targetGpa.trim() ? Number(targetGpa) : null;
  const validProfileGpas = [currentGpaValue, targetGpaValue].every((value) => value === null || (Number.isFinite(value) && value >= 0 && value <= gpaScale));
  const tabs = ["Profile", "Preferences", "Academic", "AI & privacy", "Data"];
  return (
    <div className="page-content">
      <PageHeader eyebrow="MAKE GRADUS YOURS" title="Settings" description="Your profile and preferences, all in one place." />
      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">{tabs.map((item) => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item === "Profile" ? <span className="avatar settings-avatar">A</span> : item === "Preferences" ? <Settings2 size={16} /> : item === "Academic" ? <GraduationCap size={16} /> : item === "AI & privacy" ? <LockKeyhole size={16} /> : <FileText size={16} />}{item}</button>)}</nav>
        <Panel className="settings-panel">
          {tab === "Profile" && <>
            <div className="settings-section-head"><h2>Profile and goals</h2><p>Your study profile shapes the roadmap and mentor preview.</p></div>
            <div className="profile-edit-card"><div className="avatar profile-large">{name.trim().charAt(0).toUpperCase() || "S"}</div><div><strong>{name || "Student"}</strong><span>Personal study profile</span></div></div>
            <label className="field-label">Display name<input className="field-control" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></label>
            <label className="field-label">University or institution<input className="field-control" autoComplete="organization" value={institution} onChange={(event) => setInstitution(event.target.value)} /></label>
            <label className="field-label">Future career goal<input className="field-control" value={careerGoal} onChange={(event) => setCareerGoal(event.target.value)} /></label>
            <label className="field-label">Top skill to build<input className="field-control" value={targetSkill} onChange={(event) => setTargetSkill(event.target.value)} /></label>
            <div className="form-two-col">
              <label className="field-label">GPA scale<select className="field-control" value={gpaScale} onChange={(event) => setGpaScale(Number(event.target.value))}><option value={4}>4.0 scale</option><option value={5}>5.0 scale</option><option value={10}>10.0 scale</option><option value={100}>Percentage</option></select></label>
              <label className="field-label">Current GPA (achieved)<input className="field-control" type="number" min="0" max={gpaScale} step="0.01" value={currentGpa} onChange={(event) => setCurrentGpa(event.target.value)} placeholder="Optional" /></label>
            </div>
            <label className="field-label">Target GPA<input className="field-control" type="number" min="0" max={gpaScale} step="0.01" value={targetGpa} onChange={(event) => setTargetGpa(event.target.value)} placeholder="Optional" /></label>
            {!validProfileGpas && <small className="settings-validation-error">Enter GPA values between 0 and {gpaScale}.</small>}
            <div className="settings-save-row"><span>Your profile is stored in this browser.</span><Button variant="primary" disabled={!name.trim() || !institution.trim() || !careerGoal.trim() || !validProfileGpas} onClick={() => onProfileChange({ profileName: name.trim(), institution: institution.trim(), careerGoal: careerGoal.trim(), targetSkill: targetSkill.trim(), currentGpa: currentGpaValue, targetGpa: targetGpaValue, gpaScale })}>Save profile</Button></div>
          </>}
          {tab === "Preferences" && <><div className="settings-section-head"><h2>Appearance & preferences</h2><p>Choose the feel of your study space.</p></div><div className="settings-option"><span><strong>Theme</strong><small>Choose the appearance of Gradus.</small></span><div className="theme-options">{(["dark", "light"] as const).map((theme) => <button key={theme} className={data.theme === theme ? "selected" : ""} onClick={() => onThemeChange(theme)}><span className={`theme-preview ${theme}`} />{theme === "dark" ? "Black" : "White"}{data.theme === theme && <Check size={13} />}</button>)}</div></div><div className="settings-option"><span><strong>Reduced motion</strong><small>Use fewer animations and transitions.</small></span><label className="switch"><input type="checkbox" checked={data.reducedMotion} onChange={(event) => onTogglePreference("reducedMotion", event.target.checked)} /><span /></label></div><div className="settings-option"><span><strong>Compact layout</strong><small>Bring more information into view.</small></span><label className="switch"><input type="checkbox" checked={data.compactLayout} onChange={(event) => onTogglePreference("compactLayout", event.target.checked)} /><span /></label></div><div className="settings-section-head settings-subsection"><h2>Notifications</h2><p>Choose which reminders you see in the app.</p></div>{([["Task deadlines", "deadlines"], ["Study reminders", "studyReminders"], ["Product updates", "productUpdates"]] as const).map(([item, key]) => <div className="settings-option" key={item}><span><strong>{item}</strong><small>In-app notification</small></span><label className="switch"><input type="checkbox" checked={data.notificationPreferences[key]} onChange={(event) => onTogglePreference(key, event.target.checked)} /><span /></label></div>)}</>}
          {tab === "Academic" && <><div className="settings-section-head"><h2>Academic preferences</h2><p>Personalize your academic planning workspace.</p></div><div className="settings-info-row"><span><GraduationCap size={16} /><strong>Default workspace</strong></span><Badge tone="purple">{currentWorkspace(data).name}</Badge></div><div className="settings-info-row"><span><CalendarDays size={16} /><strong>Academic calendar</strong></span><span>Semester-based · Demo</span></div><div className="settings-info-row"><span><BarChart3 size={16} /><strong>GPA scale</strong></span><span>{data.gpaScale === 100 ? "Percentage" : `${data.gpaScale}.0 scale`}</span></div><div className="settings-callout"><Target size={16} /><span><strong>Self-reported GPA goals</strong><small>{data.currentGpa === null ? "Add an achieved GPA when available." : `Current ${formatGpa(data.currentGpa, data.gpaScale)}.`} {data.targetGpa === null ? "Set a target in Profile settings." : `Target ${formatGpa(data.targetGpa, data.gpaScale)}.`} Gradus does not calculate official grades.</small></span></div></>}
          {tab === "AI & privacy" && <>
            <div className="settings-section-head"><h2>AI & privacy</h2><p>Connect an AI model directly from this browser, or keep using the server-side Gemini configuration.</p></div>
            <div className="ai-provider-active" role="status"><Sparkles size={15} /><span><strong>{browserAiSettings.activeProvider ? `${browserAiProviderLabels[browserAiSettings.activeProvider]} · ${browserAiSettings.providers[browserAiSettings.activeProvider]?.model ?? ""}` : "No browser provider active"}</strong><small>{browserAiSettings.activeProvider ? "The floating assistant and AI Mentor use this browser provider." : "The assistant uses server-side Gemini when it is configured."}</small></span></div>
            {providerSettingsError && <div className="ai-provider-feedback error" role="alert"><span><strong>Saved settings need attention</strong><small>{providerSettingsError}</small><Button variant="danger" onClick={clearInvalidProviderSettings}>Clear saved provider settings</Button></span></div>}
            <div className="ai-provider-security"><LockKeyhole size={15} /><span><strong>Browser storage is not a secure vault</strong><small>API keys are saved in this browser’s local storage and are not added to workspace data or sent to the Gradus database. To answer a prompt, the assistant sends your message, conversation history, and selected study context directly from this browser to the provider. The key is available to JavaScript running on this site. Use a restricted key with a low quota, review the provider’s terms and pricing, and rotate any key shared in chat or published in source code.</small></span></div>
            <div className="ai-provider-saved-list" aria-label="Saved AI providers">
              {(["gemini", "claude", "groq", "openai-compatible"] as const).filter((provider) => browserAiSettings.providers[provider]).map((provider) => <span className={browserAiSettings.activeProvider === provider ? "active" : ""} key={provider}><CheckCircle2 size={12} />{browserAiProviderLabels[provider]} · {browserAiSettings.providers[provider]?.model}</span>)}
            </div>
            <div className="ai-provider-form">
              <label className="field-label">Provider<select className="field-control" value={selectedProvider} onChange={(event) => { const provider = event.currentTarget.value; if (provider === "gemini" || provider === "claude" || provider === "groq" || provider === "openai-compatible") changeSelectedProvider(provider); }}><option value="gemini">Google Gemini</option><option value="claude">Anthropic Claude</option><option value="groq">Groq</option><option value="openai-compatible">OpenAI-compatible API</option></select></label>
              <label className="field-label">Model ID<input className="field-control" value={providerModel} onChange={(event) => setProviderModel(event.target.value)} placeholder="Enter the exact model ID" /></label>
              {selectedProvider === "openai-compatible" && <label className="field-label wide">API base URL<input className="field-control" type="url" value={providerBaseUrl} onChange={(event) => setProviderBaseUrl(event.target.value)} placeholder="https://api.example.com/v1" /></label>}
              <label className="field-label wide">API key<input className="field-control" type="password" autoComplete="new-password" value={providerApiKey} onChange={(event) => setProviderApiKey(event.target.value)} placeholder={selectedProviderConfig ? "Saved key is hidden — enter to replace" : "Paste provider API key"} /></label>
              <p className="ai-provider-help">{selectedProvider === "gemini" ? <>Create a key in <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">Google AI Studio</a> and ensure it is enabled for the Gemini API. If it has website/referrer restrictions, allow this exact origin: <code>{window.location.origin}</code>. Use a model ID available to your API project.</> : selectedProvider === "claude" ? <>Create a key in <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">Anthropic Console</a>. Claude browser access is explicitly enabled; this exposes the key to browser code, and Anthropic or browser CORS policies may restrict requests.</> : selectedProvider === "groq" ? <>Create a key in the <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer">Groq Console</a>. The default model is <code>{defaultAiModels.groq}</code>; you can change it to another model enabled for your Groq account. Usage limits and pricing depend on your Groq plan.</> : "Enter an OpenAI-compatible provider’s API base URL and exact model ID. Free tiers and browser CORS support vary by provider; only use services you trust."} Testing sends a short connection-check prompt to the selected provider.</p>
            </div>
            <div className="ai-provider-actions">
              <Button variant="primary" onClick={saveSelectedProvider}>Save & use this provider</Button>
              <Button onClick={testSelectedProvider} disabled={testingProvider}>{testingProvider ? "Testing…" : "Test connection"}</Button>
              {selectedProviderConfig && browserAiSettings.activeProvider !== selectedProvider && <button type="button" onClick={activateSelectedProvider}>Use saved setup</button>}
              {selectedProviderConfig && <button type="button" onClick={removeSelectedProvider}>Remove saved key</button>}
            </div>
            {providerFeedback && <div className={`ai-provider-feedback ${providerFeedbackType}`} role={providerFeedbackType === "error" ? "alert" : "status"}><span>{providerFeedback}</span></div>}
          </>}
          {tab === "Data" && <>
            <div className="settings-section-head"><h2>Your data</h2><p>Export or reset this browser's demo data.</p></div>
            <div className={`settings-sync-status ${workspaceSync}`} role={workspaceSync === "conflict" ? "alert" : "status"}>
              <span><strong>Workspace cloud sync</strong><small>{workspaceSync === "online"
                ? "Your changes are syncing securely to Neon."
                : workspaceSync === "conflict"
                  ? workspaceSyncMessage || "Workspace data changed in another session. Export this tab's changes before reloading."
                  : workspaceSync === "loading"
                    ? "Checking your cloud connection."
                    : "Changes are saved in this browser only. Configure the Vercel backend and DATABASE_URL to enable cloud sync."}</small></span>
              <Badge tone={workspaceSync === "online" ? "green" : workspaceSync === "conflict" ? "amber" : "neutral"}>{workspaceSync === "online" ? "Synced" : workspaceSync === "conflict" ? "Conflict" : workspaceSync === "loading" ? "Checking" : "Local only"}</Badge>
            </div>
            <div className="data-action-card"><span className="data-action-icon"><FileText size={17} /></span><span><strong>Export your workspace</strong><small>Download a JSON copy of your current demo data.</small></span><Button onClick={onExport}>Export data <ArrowDownRight size={14} /></Button></div>
            <div className="data-action-card"><span className="data-action-icon danger-icon"><X size={17} /></span><span><strong>Reset demo data</strong><small>Restore the original sample workspace and tasks.</small></span><Button variant="danger" onClick={onReset}>Reset demo</Button></div>
          </>}
        </Panel>
      </div>
    </div>
  );
}

export function HelpPage({ onNavigate }: CommonPageProps) {
  const [open, setOpen] = useState<number | null>(0);
  const faqs = [
    ["Can I connect my university account?", "Not in this frontend demo. University and LMS integrations require a supported API, your consent, and a connected backend."],
    ["Are these subjects and deadlines real?", "No. This workspace is seeded with clearly illustrative demo data. You can try local interactions, but nothing syncs to a server."],
    ["Does the AI Mentor use a real AI model?", "Yes, when configured. Choose Gemini, Claude, Groq, or an OpenAI-compatible provider in Settings → AI & privacy, or configure server-side Gemini on Vercel."],
    ["Where are browser AI keys stored?", "Browser provider keys are saved in this browser's local storage, not Gradus workspace data. Prompts and selected study context go directly to the configured provider. Local storage is not a secure vault; use restricted keys and review provider pricing."],
    ["Can I export my data?", "Yes. Open Settings → Data to download your current browser demo state as JSON."],
  ];
  return <div className="page-content"><PageHeader eyebrow="HERE WHEN YOU NEED US" title="Help & plans" description="A little guidance for your Gradus workspace." /><div className="help-layout"><div><Panel title="Frequently asked" subtitle="A few helpful answers">{faqs.map(([question, answer], index) => <div className="faq-item" key={question}><button onClick={() => setOpen(open === index ? null : index)}><strong>{question}</strong><ChevronDown size={15} className={open === index ? "rotated" : ""} /></button>{open === index && <p>{answer}</p>}</div>)}</Panel><Panel title="Need a hand?" subtitle="We’re happy to help"><p className="help-copy">Gradus is being built as your academic home base. Account support will be available when sign-in is implemented.</p><Button onClick={() => onNavigate("Settings")} icon={<ArrowRight size={14} />}>Open settings</Button></Panel></div><div className="help-side"><Panel className="plan-card"><span className="plan-spark"><Sparkles size={17} /></span><span className="eyebrow">GRADUS PREVIEW</span><h2>Your academic journey,<br />with room to grow.</h2><p>Everything you see here is a frontend preview. Plans and billing aren't available yet.</p><Badge tone="purple">Demo · No billing</Badge></Panel><Panel title="About Gradus"><div className="about-row"><span>Product</span><strong>Gradus</strong></div><div className="about-row"><span>Version</span><strong>Frontend preview · 0.1.0</strong></div><div className="about-row"><span>Storage</span><strong>This browser only</strong></div></Panel></div></div></div>;
}
