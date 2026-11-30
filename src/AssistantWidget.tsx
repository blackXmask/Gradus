import { useEffect, useRef, useState } from "react";
import {
  Bot, MessageCircle, Send, Settings2, ShieldCheck, Sparkles, X,
} from "lucide-react";
import { askGemini, getGeminiStatus, type GeminiTurn } from "./backend";
import type { AppData } from "./types";

type Message = GeminiTurn;
export type AssistantPromptRequest = { id: number; prompt: string };

export function AssistantWidget({ data, promptRequest, onPromptHandled, showLauncher }: {
  data: AppData;
  promptRequest: AssistantPromptRequest | null;
  onPromptHandled: () => void;
  showLauncher: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [model, setModel] = useState("");
  const [aiConfigured, setAiConfigured] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messageError, setMessageError] = useState("");
  const [messages, setMessages] = useState<Message[]>([{
    role: "assistant",
    text: `Hi ${data.profileName || "there"}! Ready to make progress toward ${data.careerGoal || "your next learning goal"}? I can help plan around deadlines, work toward your GPA goal, or choose what to focus on next.`,
  }]);
  const messageListRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    void getGeminiStatus()
      .then((status) => {
        if (!active) return;
        setAiConfigured(status.configured);
        setModel(status.model);
      })
      .catch((error: unknown) => {
        if (active) setStatusError(error instanceof Error ? error.message : "Could not check Gemini status.");
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, settingsOpen, sending, messageError]);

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

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setInput("");
    setMessageError("");
    setSending(true);
    setMessages((previous) => [...previous, { role: "user", text: trimmed }]);
    try {
      const history = messages.slice(1).slice(-12);
      const answer = await askGemini({ message: trimmed, history });
      setMessages((previous) => [...previous, { role: "assistant", text: answer }]);
    } catch (error) {
      setMessageError(error instanceof Error ? error.message : "The assistant could not complete this request.");
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (!promptRequest) return;
    setSettingsOpen(false);
    setOpen(true);
    void sendMessage(promptRequest.prompt);
    onPromptHandled();
  }, [promptRequest, onPromptHandled]);

  const closeAssistant = () => {
    setOpen(false);
    setSettingsOpen(false);
  };

  return (
    <div className="assistant-widget">
      {open && <section className="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title">
        <header className="assistant-panel-head">
          <span className="assistant-brand-icon"><img src="/assets/integrations/googlegemini.svg" alt="" /></span>
          <span className="assistant-brand-copy"><strong id="assistant-title">Gradus assistant</strong><small><i className={aiConfigured ? "ready" : ""} /> {aiConfigured ? "Gemini connected" : "Gemini setup needed"}</small></span>
          <button className={`assistant-icon-button ${settingsOpen ? "active" : ""}`} onClick={() => setSettingsOpen((value) => !value)} aria-label={settingsOpen ? "Back to chat" : "Assistant settings"} title={settingsOpen ? "Back to chat" : "Assistant settings"}>
            {settingsOpen ? <MessageCircle size={17} /> : <Settings2 size={17} />}
          </button>
          <button className="assistant-icon-button" onClick={closeAssistant} aria-label="Close assistant"><X size={18} /></button>
        </header>

        {settingsOpen ? <div className="assistant-settings">
          <div className="assistant-settings-intro">
            <span className="assistant-settings-icon"><ShieldCheck size={17} /></span>
            <strong>Secure AI setup</strong>
            <p>Gradus sends requests to Gemini from the Vercel backend. Your API key is never entered or stored in this browser.</p>
          </div>
          <div className={`assistant-key-status ${aiConfigured ? "" : "assistant-status-missing"}`} role="status">
            {aiConfigured ? <><Sparkles size={13} /> Ready · {model}</> : <>{statusError || "Add GEMINI_API_KEY to Vercel Environment Variables, then redeploy."}</>}
          </div>
          <div className="assistant-security-note"><ShieldCheck size={15} /><span><strong>Choose what you share</strong><small>Your message and active study context are sent to Google Gemini to generate a response. Avoid sharing passwords, access tokens, or other sensitive information.</small></span></div>
        </div> : <>
          <div className="assistant-context"><Bot size={14} /><span>Using your active workspace</span><span className="assistant-demo-badge">{aiConfigured ? "GEMINI" : "SETUP"}</span></div>
          <div className="assistant-messages" ref={messageListRef} role="log" aria-live="polite" aria-relevant="additions text" aria-busy={sending}>
            {messages.map((message, index) => <div className={`assistant-message ${message.role}`} key={`${index}-${message.text.slice(0, 18)}`}>
              {message.role === "assistant" && <span className="assistant-message-icon"><Sparkles size={12} /></span>}
              <div>{message.text}</div>
            </div>)}
            {sending && <div className="assistant-pending" role="status">Gemini is thinking…</div>}
            {messageError && <p className="assistant-form-error" role="alert">{messageError}</p>}
          </div>
          {messages.length === 1 && <div className="assistant-prompts">
            {["What should I focus on?", "Upcoming deadlines", "Degree progress"].map((prompt) => <button key={prompt} disabled={sending} onClick={() => void sendMessage(prompt)}>{prompt}</button>)}
          </div>}
          <form className="assistant-compose" onSubmit={(event) => { event.preventDefault(); void sendMessage(input); }}>
            <input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about your study plan..." aria-label="Message the Gradus assistant" maxLength={2000} />
            <button type="submit" disabled={!input.trim() || sending} aria-label="Send message"><Send size={15} /></button>
          </form>
          <div className="assistant-disclaimer">Gemini receives your message and active workspace context · Do not share secrets</div>
        </>}
      </section>}
      {showLauncher && <button
        className={`assistant-launcher ${open ? "open" : ""}`}
        onClick={() => { if (open) closeAssistant(); else setOpen(true); }}
        aria-label={open ? "Close Gradus assistant" : "Open Gradus assistant"}
        aria-expanded={open}
        title="Gradus assistant"
      >
        {open ? <X size={21} /> : <img src="/assets/robot_icon_transparent.png" alt="" aria-hidden="true" />}
      </button>}
    </div>
  );
}
