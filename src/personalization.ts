export interface CareerRoadmap {
  track: string;
  firstMilestone: string;
  skills: string[];
  platforms: string[];
}

const roadmapTemplates: Array<{
  matches: RegExp;
  track: string;
  firstMilestone: string;
  skills: string[];
  platforms: string[];
}> = [
  {
    matches: /cyber|security|penetration|soc\b|ethical hack/i,
    track: "Cybersecurity",
    firstMilestone: "Build a foundation in networking and Linux, then practice safely in guided labs.",
    skills: ["Networking fundamentals", "Linux and scripting", "Web security"],
    platforms: ["TryHackMe", "PortSwigger Academy", "CTFs and hackathons"],
  },
  {
    matches: /software|developer|engineer|program/i,
    track: "Software engineering",
    firstMilestone: "Choose one language and build a small, finished project you can explain.",
    skills: ["Programming fundamentals", "Data structures", "APIs and Git"],
    platforms: ["GitHub", "LeetCode", "Hackathons"],
  },
  {
    matches: /data|machine learning|artificial intelligence|\bai\b/i,
    track: "Data and AI",
    firstMilestone: "Practice Python, SQL, and statistics on a small real-world dataset.",
    skills: ["Python and SQL", "Statistics", "Machine learning basics"],
    platforms: ["Kaggle", "GitHub", "Data challenges"],
  },
  {
    matches: /design|ux|ui|product/i,
    track: "Product and UX design",
    firstMilestone: "Study one user problem and turn your findings into a simple prototype.",
    skills: ["User research", "Wireframing", "Prototyping and critique"],
    platforms: ["Figma Community", "Design challenges", "Hackathons"],
  },
];

const platformLinks: Record<string, string> = {
  "TryHackMe": "https://tryhackme.com/",
  "PortSwigger Academy": "https://portswigger.net/web-security",
  "CTFs and hackathons": "https://ctftime.org/",
  "GitHub": "https://github.com/",
  "LeetCode": "https://leetcode.com/",
  "Hackathons": "https://devpost.com/hackathons",
  "Kaggle": "https://www.kaggle.com/",
  "Data challenges": "https://www.kaggle.com/competitions",
  "Figma Community": "https://www.figma.com/community/",
};

export function getCareerRoadmap(goal: string, targetSkill = ""): CareerRoadmap {
  const template = roadmapTemplates.find((item) => item.matches.test(goal));
  const skills = template?.skills ?? ["Study fundamentals", "Build practical projects", "Share and review your work"];

  return {
    track: template?.track ?? (goal.trim() || "Career exploration"),
    firstMilestone: template?.firstMilestone ?? "Pick one skill to practice, then build a small project that demonstrates it.",
    skills: targetSkill.trim()
      ? [targetSkill.trim(), ...skills.filter((skill) => skill.toLowerCase() !== targetSkill.trim().toLowerCase())]
      : skills,
    platforms: template?.platforms ?? ["GitHub", "Project challenges", "Hackathons"],
  };
}

export function getPlatformUrl(platform: string) {
  return platformLinks[platform];
}

export function formatGpa(value: number, scale: number) {
  return `${Number.isInteger(value) ? value : value.toFixed(2)} / ${scale}`;
}

export function getGpaGuidance(currentGpa: number | null, targetGpa: number | null, scale: number) {
  if (currentGpa === null) {
    if (targetGpa === null) {
      return "Add your current and target GPA when you know them to track progress alongside your study plan.";
    }
    return `Your target is ${formatGpa(targetGpa, scale)}. Set a steady weekly study rhythm and review your grades each term.`;
  }
  if (targetGpa === null) {
    return `Your current GPA is ${formatGpa(currentGpa, scale)}. Add a target whenever you're ready to track a specific goal.`;
  }
  if (currentGpa >= targetGpa) {
    return `Your current GPA (${formatGpa(currentGpa, scale)}) is at or above your target. Keep your routine sustainable and check in each term.`;
  }
  const gap = Number((targetGpa - currentGpa).toFixed(2));
  return `Your current GPA is ${formatGpa(currentGpa, scale)} and your target is ${formatGpa(targetGpa, scale)} (${gap} points apart). Prioritize upcoming coursework and review progress with each term's results.`;
}
