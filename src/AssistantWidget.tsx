import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Bot, Check, KeyRound, MessageCircle, Send, Settings2, ShieldCheck, Sparkles, X,
} from "lucide-react";
import type { AppData } from "./types";
import { dueLabel } from "./types";
import { getCareerRoadmap, getGpaGuidance } from "./personalization";

type Provider = "Google Gemini" | "Anthropic Claude" | "OpenAI-compatible";
type Message = { role: "assistant" | "user"; text: string };
export type AssistantPromptRequest = { id: number; prompt: string };

function assistantReply(prompt: string, data: AppData) {
  const workspace = data.workspaces.find((item) => item.id === data.activeWorkspaceId);
  const subjects = data.subjects.filter((item) => item.workspaceId === data.activeWorkspaceId);
  const tasks = data.tasks
    .filter((item) => item.workspaceId === data.activeWorkspaceId && !item.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const query = prompt.toLowerCase();

  if (/\b(gpa|grades?|academic results?)\b/.test(query)) {
    return `${getGpaGuidance(data.currentGpa, data.targetGpa, data.gpaScale)} I can help organize a study routine, but this preview can't predict or guarantee grades.`;
  }

  if (/\b(career|roadmap|skills?|portfolio|hackathon|tryhackme|platform)\b/.test(query)) {
    const roadmap = getCareerRoadmap(data.careerGoal, data.targetSkill);
    return `For ${data.careerGoal || "your career exploration"}, start with ${roadmap.firstMilestone} Focus on ${roadmap.skills.slice(0, 3).join(", ")}. Suggested places to practice: ${roadmap.platforms.join(", ")}. This is profile-based sample guidance; a live AI provider isn't connected.`;
  }

  if (/\b(deadlines?|due|tasks?|assignments?|exams?)\b/.test(query)) {
    if (!tasks.length) return "You're all caught up on open tasks. Add a task whenever a new deadline comes up.";
    return `Your next priorities are ${tasks.slice(0, 3).map((task) => `${task.title} (${dueLabel(task.dueDate).toLowerCase()})`).join("; ")}. I’d start with the earliest one and break it into a short study session.`;
  }

  if (/\b(plan|priorit\w*|focus|study|studying)\b/.test(query)) {
    const nextTask = tasks[0];
    if (!nextTask) return "You have no open deadlines right now. Pick one subject and schedule a short review session to keep your momentum.";
    const subject = subjects.find((item) => item.id === nextTask.subjectId);
    return `A good next step is ${nextTask.title}${subject ? ` for ${subject.code} · ${subject.title}` : ""}, due ${dueLabel(nextTask.dueDate).toLowerCase()}. Try a 25-minute focused session, then take a short break.`;
  }

  if (/\b(degree|credits?|courses?|subjects?|semesters?|progress)\b/.test(query)) {
    if (!workspace) return "Choose a workspace first and I can help you review its study plan.";
    const earned = subjects.filter((item) => item.status === "Completed").reduce((total, item) => total + item.credits, 0);
    const percentage = Math.round((earned / Math.max(1, workspace.totalCredits)) * 100);
    const currentSemester = data.semesters.find((item) => item.id === workspace.currentSemesterId);
    return `${workspace.name} is at ${percentage}% progress, with ${earned} of ${workspace.totalCredits} credits completed. ${currentSemester ? `${currentSemester.title} is your current semester.` : ""} You have ${subjects.length} subjects in this workspace.`;
  }

  return "I can help you review upcoming deadlines, check degree progress, or choose a study task. Try one of the prompts below.";
}

export function AssistantWidget({ data, promptRequest, onPromptHandled }: {
  data: AppData;
  promptRequest: AssistantPromptRequest | null;
  onPromptHandled: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [provider, setProvider] = useState<Provider>("Google Gemini");
  const [apiKey, setApiKey] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [keyConfigured, setKeyConfigured] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([{
    role: "assistant",
    text: `Hi ${data.profileName}! I can help with deadlines, GPA goals, and your path toward ${data.careerGoal || "your next learning goal"}. This is a local preview; no AI provider is connected.`,
  }]);
  const messageListRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, settingsOpen]);

  useEffect(() => {
    if (!open || settingsOpen) return;
    inputRef.current?.focus();
  }, [open, settingsOpen]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAssistant();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((previous) => [
      ...previous,
      { role: "user", text: trimmed },
      { role: "assistant", text: assistantReply(trimmed, data) },
    ]);
    setInput("");
  };

  useEffect(() => {
    if (!promptRequest) return;
    setSettingsOpen(false);
    setOpen(true);
    sendMessage(promptRequest.prompt);
    onPromptHandled();
  }, [promptRequest, onPromptHandled]);

  const closeAssistant = () => {
    setOpen(false);
    setSettingsOpen(false);
    setApiKey("");
    setKeyConfigured(false);
  };

  const saveSettings = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSettingsError("");
    if (!apiKey.trim()) {
      setSettingsError("Enter an API key to configure this preview.");
      return;
    }
    if (provider === "OpenAI-compatible") {
      let parsed: URL;
      try {
        parsed = new URL(endpoint);
      } catch {
        setSettingsError("Enter a valid API endpoint URL.");
        return;
      }
      if (!["http:", "https:"].includes(parsed.protocol)) {
        setSettingsError("The endpoint must use HTTP or HTTPS.");
        return;
      }
    }
    setKeyConfigured(true);
  };

  const changeProvider = (value: Provider) => {
    setProvider(value);
    setApiKey("");
    setKeyConfigured(false);
    setSettingsError("");
  };

  return (
    <div className="assistant-widget">
      {open && <section className="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title">
        <header className="assistant-panel-head">
          <span className="assistant-brand-icon"><Sparkles size={17} /></span>
          <span className="assistant-brand-copy"><strong id="assistant-title">Gradus assistant</strong><small><i /> Local preview</small></span>
          <button className={`assistant-icon-button ${settingsOpen ? "active" : ""}`} onClick={() => setSettingsOpen((value) => !value)} aria-label={settingsOpen ? "Back to chat" : "Assistant settings"} title={settingsOpen ? "Back to chat" : "Assistant settings"}>
            {settingsOpen ? <MessageCircle size={17} /> : <Settings2 size={17} />}
          </button>
          <button className="assistant-icon-button" onClick={closeAssistant} aria-label="Close assistant"><X size={18} /></button>
        </header>

        {settingsOpen ? <form className="assistant-settings" onSubmit={saveSettings}>
          <div className="assistant-settings-intro">
            <span className="assistant-settings-icon"><KeyRound size={17} /></span>
            <strong>Provider settings</strong>
            <p>Choose a provider for a future secure backend connection.</p>
          </div>
          <label className="assistant-field">AI provider
            <select value={provider} onChange={(event) => changeProvider(event.target.value as Provider)}>
              <option>Google Gemini</option>
              <option>Anthropic Claude</option>
              <option>OpenAI-compatible</option>
            </select>
          </label>
          {provider === "OpenAI-compatible" && <label className="assistant-field">API endpoint
            <input type="url" value={endpoint} onChange={(event) => setEndpoint(event.target.value)} placeholder="https://api.example.com/v1" />
          </label>}
          <label className="assistant-field">API key
            <input type="password" autoComplete="new-password" value={apiKey} onChange={(event) => { setApiKey(event.target.value); setKeyConfigured(false); }} placeholder="Enter your provider API key" />
          </label>
          {settingsError && <p className="assistant-form-error" role="alert">{settingsError}</p>}
          <div className="assistant-key-actions">
            <button type="submit" className="assistant-save-button"><Check size={14} /> Keep for this session</button>
            {keyConfigured && <button type="button" className="assistant-clear-button" onClick={() => { setApiKey(""); setKeyConfigured(false); }}>Clear key</button>}
          </div>
          {keyConfigured && <div className="assistant-key-status" role="status"><Check size={13} /> Key is held in memory only. Provider requests are not enabled.</div>}
          <div className="assistant-security-note"><ShieldCheck size={15} /><span><strong>Frontend demo only</strong><small>Your key is not saved or sent anywhere, and will be cleared when you close or refresh this page. Never put production API keys in a deployed frontend; connect providers through a secure backend.</small></span></div>
        </form> : <>
          <div className="assistant-context"><Bot size={14} /><span>Using your active workspace</span><span className="assistant-demo-badge">DEMO</span></div>
          <div className="assistant-messages" ref={messageListRef} role="log" aria-live="polite" aria-relevant="additions text">
            {messages.map((message, index) => <div className={`assistant-message ${message.role}`} key={`${index}-${message.text.slice(0, 18)}`}>
              {message.role === "assistant" && <span className="assistant-message-icon"><Sparkles size={12} /></span>}
              <div>{message.text}</div>
            </div>)}
          </div>
          {messages.length === 1 && <div className="assistant-prompts">
            {["What should I focus on?", "Upcoming deadlines", "Degree progress"].map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}</button>)}
          </div>}
          <form className="assistant-compose" onSubmit={(event) => { event.preventDefault(); sendMessage(input); }}>
            <input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about your study plan..." aria-label="Message the Gradus assistant" />
            <button type="submit" disabled={!input.trim()} aria-label="Send message"><Send size={15} /></button>
          </form>
          <div className="assistant-disclaimer">Sample replies from local workspace data · No AI provider is connected</div>
        </>}
      </section>}
      <button
        className={`assistant-launcher ${open ? "open" : ""}`}
        onClick={() => { if (open) closeAssistant(); else setOpen(true); }}
        aria-label={open ? "Close Gradus assistant" : "Open Gradus assistant"}
        aria-expanded={open}
        title="Gradus assistant"
      >
        {open ? <X size={21} /> : <img src="/assets/robot_icon_transparent.png" alt="" aria-hidden="true" />}
      </button>
    </div>
  );
}
