export type PageId =
  | "Welcome"
  | "Onboarding"
  | "Home"
  | "Degree Map"
  | "Calendar"
  | "Learn"
  | "Practice"
  | "AI Mentor"
  | "Tools"
  | "Analytics"
  | "Notifications"
  | "Workspace"
  | "Settings"
  | "Help & plans";

export type SubjectStatus = "Completed" | "In progress" | "Planned";

export interface Workspace {
  id: string;
  name: string;
  program: string;
  institution: string;
  totalCredits: number;
  currentSemesterId: string;
}

export interface Semester {
  id: string;
  workspaceId: string;
  title: string;
  sequence: number;
  status: "Completed" | "Current" | "Planned";
}

export interface Subject {
  id: string;
  workspaceId: string;
  semesterId: string;
  title: string;
  code: string;
  credits: number;
  status: SubjectStatus;
  progress: number;
  grade?: string;
  nextTask?: string;
  prerequisites?: string[];
}

export interface Task {
  id: string;
  workspaceId: string;
  subjectId?: string;
  title: string;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  type: "Assignment" | "Exam" | "Study" | "Personal";
  completed: boolean;
}

export interface Topic {
  id: string;
  subjectId: string;
  title: string;
  status: "Mastered" | "Reviewed" | "Studying" | "Not started";
  minutes: number;
}

export interface Notice {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  tone: "purple" | "cyan" | "green" | "amber";
}

export interface CustomTool {
  id: string;
  name: string;
  description: string;
  url: string;
  category: string;
}

export interface AppData {
  workspaces: Workspace[];
  semesters: Semester[];
  subjects: Subject[];
  tasks: Task[];
  topics: Topic[];
  notices: Notice[];
  customTools: CustomTool[];
  activeWorkspaceId: string;
  profileName: string;
  onboardingComplete: boolean;
  currentGpa: number | null;
  targetGpa: number | null;
  gpaScale: number;
  careerGoal: string;
  targetSkill: string;
  theme: "dark" | "light";
  reducedMotion: boolean;
  compactLayout: boolean;
  notificationPreferences: {
    deadlines: boolean;
    studyReminders: boolean;
    productUpdates: boolean;
  };
}

const dateInDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

export function createDemoData(): AppData {
  const ws = "workspace-cs";
  const semesterIds = ["sem-1", "sem-2", "sem-3", "sem-4", "sem-5", "sem-6"];
  return {
    workspaces: [
      {
        id: ws,
        name: "BS Computer Science",
        program: "Bachelor of Science · Computer Science",
        institution: "Northstar University",
        totalCredits: 128,
        currentSemesterId: "sem-3",
      },
      {
        id: "workspace-design",
        name: "Product Design",
        program: "Personal learning track",
        institution: "Independent",
        totalCredits: 48,
        currentSemesterId: "design-sem-1",
      },
    ],
    semesters: [
      ...semesterIds.map((id, index) => ({
        id,
        workspaceId: ws,
        title: `Semester ${index + 1}`,
        sequence: index + 1,
        status: (index < 2 ? "Completed" : index === 2 ? "Current" : "Planned") as Semester["status"],
      })),
      {
        id: "design-sem-1",
        workspaceId: "workspace-design",
        title: "Foundations",
        sequence: 1,
        status: "Current",
      },
    ],
    subjects: [
      {
        id: "sub-1",
        workspaceId: ws,
        semesterId: "sem-1",
        title: "Introduction to Programming",
        code: "CS101",
        credits: 4,
        status: "Completed",
        progress: 100,
        grade: "A",
      },
      {
        id: "sub-2",
        workspaceId: ws,
        semesterId: "sem-1",
        title: "Discrete Mathematics",
        code: "MATH110",
        credits: 4,
        status: "Completed",
        progress: 100,
        grade: "A−",
      },
      {
        id: "sub-3",
        workspaceId: ws,
        semesterId: "sem-2",
        title: "Data Structures",
        code: "CS202",
        credits: 4,
        status: "Completed",
        progress: 100,
        grade: "A",
        prerequisites: ["sub-1"],
      },
      {
        id: "sub-4",
        workspaceId: ws,
        semesterId: "sem-2",
        title: "Computer Systems",
        code: "CS204",
        credits: 4,
        status: "Completed",
        progress: 100,
        grade: "B+",
      },
      {
        id: "sub-5",
        workspaceId: ws,
        semesterId: "sem-3",
        title: "Algorithms & Complexity",
        code: "CS301",
        credits: 4,
        status: "In progress",
        progress: 68,
        nextTask: "Problem set 4",
        prerequisites: ["sub-3"],
      },
      {
        id: "sub-6",
        workspaceId: ws,
        semesterId: "sem-3",
        title: "Database Systems",
        code: "CS315",
        credits: 4,
        status: "In progress",
        progress: 42,
        nextTask: "ER diagram",
      },
      {
        id: "sub-7",
        workspaceId: ws,
        semesterId: "sem-3",
        title: "Human-Computer Interaction",
        code: "CS330",
        credits: 3,
        status: "In progress",
        progress: 81,
        nextTask: "Design critique",
      },
      {
        id: "sub-8",
        workspaceId: ws,
        semesterId: "sem-4",
        title: "Operating Systems",
        code: "CS401",
        credits: 4,
        status: "Planned",
        progress: 0,
        prerequisites: ["sub-4"],
      },
      {
        id: "sub-9",
        workspaceId: ws,
        semesterId: "sem-4",
        title: "Software Engineering",
        code: "CS420",
        credits: 4,
        status: "Planned",
        progress: 0,
      },
      {
        id: "design-sub-1",
        workspaceId: "workspace-design",
        semesterId: "design-sem-1",
        title: "Design Foundations",
        code: "PD101",
        credits: 3,
        status: "In progress",
        progress: 36,
      },
      {
        id: "design-sub-2",
        workspaceId: "workspace-design",
        semesterId: "design-sem-1",
        title: "Visual Systems",
        code: "PD112",
        credits: 3,
        status: "Planned",
        progress: 0,
      },
    ],
    tasks: [
      {
        id: "task-1",
        workspaceId: ws,
        subjectId: "sub-5",
        title: "Algorithms problem set 4",
        dueDate: dateInDays(1),
        priority: "High",
        type: "Assignment",
        completed: false,
      },
      {
        id: "task-2",
        workspaceId: ws,
        subjectId: "sub-6",
        title: "Database ER diagram",
        dueDate: dateInDays(2),
        priority: "Medium",
        type: "Assignment",
        completed: false,
      },
      {
        id: "task-3",
        workspaceId: ws,
        subjectId: "sub-7",
        title: "HCI design critique",
        dueDate: dateInDays(4),
        priority: "Low",
        type: "Study",
        completed: false,
      },
      {
        id: "task-4",
        workspaceId: ws,
        subjectId: "sub-5",
        title: "Algorithms midterm",
        dueDate: dateInDays(7),
        priority: "High",
        type: "Exam",
        completed: false,
      },
      {
        id: "task-5",
        workspaceId: ws,
        subjectId: "sub-6",
        title: "Read database normalization notes",
        dueDate: dateInDays(-1),
        priority: "Medium",
        type: "Study",
        completed: true,
      },
    ],
    topics: [
      { id: "topic-1", subjectId: "sub-5", title: "Asymptotic analysis", status: "Mastered", minutes: 25 },
      { id: "topic-2", subjectId: "sub-5", title: "Divide & conquer", status: "Reviewed", minutes: 40 },
      { id: "topic-3", subjectId: "sub-5", title: "Dynamic programming", status: "Studying", minutes: 50 },
      { id: "topic-4", subjectId: "sub-5", title: "Graph algorithms", status: "Not started", minutes: 35 },
      { id: "topic-5", subjectId: "sub-6", title: "Relational model", status: "Reviewed", minutes: 30 },
      { id: "topic-6", subjectId: "sub-6", title: "Normalization", status: "Studying", minutes: 45 },
      { id: "topic-7", subjectId: "sub-7", title: "Usability heuristics", status: "Mastered", minutes: 25 },
    ],
    notices: [
      {
        id: "notice-1",
        title: "A deadline is coming up",
        detail: "Algorithms problem set 4 is due tomorrow.",
        time: "12 min ago",
        unread: true,
        tone: "amber",
      },
      {
        id: "notice-2",
        title: "Weekly progress is ready",
        detail: "You completed 3 study sessions this week.",
        time: "2 hours ago",
        unread: true,
        tone: "cyan",
      },
      {
        id: "notice-3",
        title: "You reached a study milestone",
        detail: "Dynamic programming is now in progress.",
        time: "Yesterday",
        unread: false,
        tone: "green",
      },
    ],
    customTools: [],
    activeWorkspaceId: ws,
    profileName: "Abdullah",
    onboardingComplete: true,
    currentGpa: 3.4,
    targetGpa: 3.8,
    gpaScale: 4,
    careerGoal: "Software Engineer",
    targetSkill: "Full-stack engineering",
    theme: "dark",
    reducedMotion: false,
    compactLayout: false,
    notificationPreferences: {
      deadlines: true,
      studyReminders: true,
      productUpdates: true,
    },
  };
}

const storageKey = "gradus-frontend-demo-v1";

export function loadAppData(): AppData {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<AppData>;
      const defaults = createDemoData();
      return {
        ...defaults,
        ...parsed,
        onboardingComplete: parsed.onboardingComplete ?? true,
        currentGpa: "currentGpa" in parsed ? parsed.currentGpa ?? null : defaults.currentGpa,
        targetGpa: "targetGpa" in parsed ? parsed.targetGpa ?? null : defaults.targetGpa,
      };
    }
  } catch (error) {
    console.error("Could not load saved Gradus demo data.", error);
  }
  return { ...createDemoData(), onboardingComplete: false };
}

export function saveAppData(data: AppData) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch (error) {
    console.error("Could not save Gradus demo data.", error);
  }
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat(undefined, options).format(new Date(`${date}T12:00:00`));
}

export function dueLabel(date: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${date}T00:00:00`);
  const difference = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (difference < 0) return `${Math.abs(difference)}d overdue`;
  if (difference === 0) return "Today";
  if (difference === 1) return "Tomorrow";
  return `In ${difference} days`;
}
