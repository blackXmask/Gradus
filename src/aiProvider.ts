import { askGemini, getGeminiStatus, type GeminiTurn } from "./backend";
import type { AppData } from "./types";

export type BrowserAiProvider = "gemini" | "claude" | "groq" | "openai-compatible";
export type BrowserAiProviderConfig = {
  provider: BrowserAiProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
};
export type BrowserAiSettings = {
  activeProvider: BrowserAiProvider | null;
  providers: Partial<Record<BrowserAiProvider, BrowserAiProviderConfig>>;
};
export type AssistantProviderStatus = {
  configured: boolean;
  provider: string;
  model: string;
  source: "browser" | "server";
  error: string;
};
type ProviderTurn = { role: "user" | "assistant"; text: string };
type AiRequest = {
  message: string;
  history: GeminiTurn[];
  subjectId?: string;
  systemContext?: string;
};
type JsonRecord = Record<string, unknown>;

const storageKey = "gradus-browser-ai-settings-v1";
const providers: BrowserAiProvider[] = ["gemini", "claude", "groq", "openai-compatible"];
const serverUnavailableMessage = "Gradus services are temporarily unavailable. Please try again in a moment.";
const serverSetupGuidance = "Server-side Gemini is unavailable. Configure a browser provider in Settings → AI & privacy, or check the Vercel deployment.";

export const browserAiProviderLabels: Record<BrowserAiProvider, string> = {
  gemini: "Google Gemini",
  claude: "Anthropic Claude",
  groq: "Groq",
  "openai-compatible": "OpenAI-compatible API",
};

export const defaultAiModels: Record<BrowserAiProvider, string> = {
  gemini: "gemini-3.6-flash",
  claude: "claude-sonnet-5-5",
  groq: "openai/gpt-oss-20b",
  "openai-compatible": "",
};

const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function formatServerError(error: unknown): Error {
  if (error instanceof Error && error.message === serverUnavailableMessage) return new Error(serverSetupGuidance);
  return error instanceof Error ? error : new Error("The AI provider request failed.");
}

function isBrowserAiProvider(value: unknown): value is BrowserAiProvider {
  return typeof value === "string" && providers.some((provider) => provider === value);
}

function validateCustomBaseUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Enter a valid HTTPS API base URL.");
  }
  const isLocalhost = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
  if ((url.protocol !== "https:" && !(url.protocol === "http:" && isLocalhost))
    || url.username || url.password || url.search || url.hash) {
    throw new Error("Use an HTTPS API URL (HTTP is allowed only for localhost), without credentials or query parameters.");
  }
  return url.toString().replace(/\/+$/, "");
}

function validateConfig(value: unknown, expectedProvider?: BrowserAiProvider): BrowserAiProviderConfig {
  if (!isRecord(value) || !isBrowserAiProvider(value.provider)
    || (expectedProvider && value.provider !== expectedProvider)
    || typeof value.apiKey !== "string" || !value.apiKey.trim() || value.apiKey.length > 4096
    || typeof value.model !== "string" || !value.model.trim() || value.model.length > 200) {
    throw new Error("The AI provider settings are incomplete or invalid. Check the provider, API key, and model.");
  }
  const config: BrowserAiProviderConfig = {
    provider: value.provider,
    apiKey: value.apiKey.trim(),
    model: value.model.trim(),
  };
  if (value.provider === "openai-compatible") {
    if (typeof value.baseUrl !== "string" || !value.baseUrl.trim()) {
      throw new Error("Enter the base URL for your OpenAI-compatible provider.");
    }
    config.baseUrl = validateCustomBaseUrl(value.baseUrl);
  }
  return config;
}

function parseSettings(value: unknown): BrowserAiSettings {
  if (!isRecord(value) || value.format !== "gradus-browser-ai-settings" || value.version !== 1
    || !isRecord(value.providers)
    || !(value.activeProvider === null || isBrowserAiProvider(value.activeProvider))) {
    throw new Error("Saved AI settings have an unrecognized format. Remove the saved provider settings and configure them again.");
  }
  if (Object.keys(value.providers).some((provider) => !isBrowserAiProvider(provider))) {
    throw new Error("Saved AI settings contain an unsupported provider. Remove the saved provider settings and configure them again.");
  }
  const savedProviders: BrowserAiSettings["providers"] = {};
  for (const provider of providers) {
    const config = value.providers[provider];
    if (config !== undefined) savedProviders[provider] = validateConfig(config, provider);
  }
  if (value.activeProvider && !savedProviders[value.activeProvider]) {
    throw new Error("The active AI provider has no saved configuration. Choose or configure a provider in Settings.");
  }
  return { activeProvider: value.activeProvider, providers: savedProviders };
}

function storeSettings(settings: BrowserAiSettings): BrowserAiSettings {
  localStorage.setItem(storageKey, JSON.stringify({
    format: "gradus-browser-ai-settings",
    version: 1,
    activeProvider: settings.activeProvider,
    providers: settings.providers,
  }));
  window.dispatchEvent(new Event("gradus:ai-config-changed"));
  return settings;
}

export function loadBrowserAiSettings(): BrowserAiSettings {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return { activeProvider: null, providers: {} };
  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch {
    throw new Error("Saved AI settings could not be read. Remove the saved provider settings and configure them again.");
  }
  return parseSettings(parsed);
}

export function clearBrowserAiSettings(): BrowserAiSettings {
  localStorage.removeItem(storageKey);
  window.dispatchEvent(new Event("gradus:ai-config-changed"));
  return { activeProvider: null, providers: {} };
}

export function saveBrowserAiConfig(value: unknown): BrowserAiSettings {
  const config = validateConfig(value);
  const settings = loadBrowserAiSettings();
  return storeSettings({
    activeProvider: config.provider,
    providers: { ...settings.providers, [config.provider]: config },
  });
}

export function activateBrowserAiProvider(provider: BrowserAiProvider): BrowserAiSettings {
  const settings = loadBrowserAiSettings();
  if (!settings.providers[provider]) {
    throw new Error(`Save a ${browserAiProviderLabels[provider]} configuration before activating it.`);
  }
  return storeSettings({ ...settings, activeProvider: provider });
}

export function removeBrowserAiProvider(provider: BrowserAiProvider): BrowserAiSettings {
  const settings = loadBrowserAiSettings();
  const remainingProviders = { ...settings.providers };
  delete remainingProviders[provider];
  return storeSettings({
    activeProvider: settings.activeProvider === provider ? null : settings.activeProvider,
    providers: remainingProviders,
  });
}

export async function getAssistantProviderStatus(): Promise<AssistantProviderStatus> {
  const settings = loadBrowserAiSettings();
  const config = settings.activeProvider ? settings.providers[settings.activeProvider] : undefined;
  if (config) {
    return {
      configured: true,
      provider: browserAiProviderLabels[config.provider],
      model: config.model,
      source: "browser",
      error: "",
    };
  }
  try {
    const status = await getGeminiStatus();
    return {
      configured: status.configured,
      provider: "Google Gemini via Vercel",
      model: status.model,
      source: "server",
      error: "",
    };
  } catch (error) {
    return {
      configured: false,
      provider: "Google Gemini",
      model: "",
      source: "server",
      error: formatServerError(error).message,
    };
  }
}

export function createAiStudyContext(data: AppData, subjectId?: string): string {
  const workspace = data.workspaces.find((item) => item.id === data.activeWorkspaceId) ?? data.workspaces[0];
  if (!workspace) return "You are Gradus, a supportive study-planning assistant. Give concise, careful guidance.";
  const selectedSubject = subjectId
    ? data.subjects.find((subject) => subject.id === subjectId && subject.workspaceId === workspace.id)
    : undefined;
  const tasks = data.tasks
    .filter((task) => task.workspaceId === workspace.id && !task.completed
      && (!selectedSubject || task.subjectId === selectedSubject.id))
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate))
    .slice(0, 5);
  const details = [
    `Student: ${data.profileName || "Student"}.`,
    `Program: ${workspace.program} at ${workspace.institution}.`,
    `Career goal: ${data.careerGoal || "not set"}; target skill: ${data.targetSkill || "not set"}.`,
    `GPA: ${data.currentGpa === null ? "not provided" : `${data.currentGpa}/${data.gpaScale}`} current; ${data.targetGpa === null ? "no target set" : `${data.targetGpa}/${data.gpaScale} target`}.`,
  ];
  if (selectedSubject) {
    details.push(`Selected subject: ${selectedSubject.code} ${selectedSubject.title}, ${selectedSubject.status}, ${selectedSubject.progress}% progress.`);
  } else {
    details.push(`Active workspace: ${workspace.name}.`);
  }
  if (tasks.length) {
    details.push(`Upcoming tasks: ${tasks.map((task) => `${task.title} (due ${task.dueDate})`).join("; ")}.`);
  }
  return [
    "You are Gradus, a supportive academic planning assistant. Be clear, practical, and honest about uncertainty. Do not claim to change the student's data or perform actions.",
    ...details,
  ].join("\n");
}

async function postJson(url: string, init: RequestInit, providerName: string): Promise<JsonRecord> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, signal: AbortSignal.timeout(45_000) });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new Error(`${providerName} did not respond within 45 seconds. Check the network and try again.`);
    }
    const cause = error instanceof Error ? ` Browser error: ${error.message}` : "";
    const providerHint = providerName === "Google Gemini"
      ? ` If the key uses website restrictions, allow ${window.location.origin} and make sure the key is enabled for the Gemini API.`
      : " Check that the provider allows browser requests from this site.";
    throw new Error(`Could not connect to ${providerName} from this browser.${cause}${providerHint}`);
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`${providerName} returned an unreadable response. Check the provider API URL and try again.`);
  }
  if (!isRecord(payload)) throw new Error(`${providerName} returned an unexpected response.`);
  if (!response.ok) {
    const apiError = payload.error;
    const message = typeof apiError === "string" ? apiError
      : isRecord(apiError) && typeof apiError.message === "string" ? apiError.message
        : "";
    throw new Error(message || `${providerName} rejected the request (HTTP ${response.status}). Check the key, model, quota, and provider permissions.`);
  }
  return payload;
}

function getHistory(history: GeminiTurn[]): ProviderTurn[] {
  return history.slice(-12).map(({ role, text }) => ({ role, text }));
}

function extractText(content: unknown): string {
  if (typeof content === "string") return content.trim();
  if (!Array.isArray(content)) return "";
  return content
    .filter((part): part is JsonRecord & { text: string } => isRecord(part) && typeof part.text === "string")
    .map((part) => part.text)
    .join("")
    .trim();
}

async function requestProvider(config: BrowserAiProviderConfig, input: AiRequest): Promise<string> {
  const history = getHistory(input.history);
  if (config.provider === "gemini") {
    const contents = [...history, { role: "user" as const, text: input.message }]
      .map((turn) => ({ role: turn.role === "assistant" ? "model" : "user", parts: [{ text: turn.text }] }));
    const result = await postJson(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": config.apiKey },
        body: JSON.stringify({
          contents,
          ...(input.systemContext ? { systemInstruction: { parts: [{ text: input.systemContext }] } } : {}),
          generationConfig: { maxOutputTokens: 1200 },
        }),
      },
      "Google Gemini",
    );
    const candidates = Array.isArray(result.candidates) ? result.candidates : [];
    const firstCandidate = candidates[0];
    const content = isRecord(firstCandidate) && isRecord(firstCandidate.content) ? firstCandidate.content : null;
    const parts = content && Array.isArray(content.parts) ? content.parts : [];
    const text = parts
      .filter((part): part is JsonRecord & { text: string } => isRecord(part) && typeof part.text === "string")
      .map((part) => part.text)
      .join("")
      .trim();
    if (!text) throw new Error("Gemini returned no text. Check the model and try a different prompt.");
    return text;
  }

  if (config.provider === "claude") {
    const result = await postJson("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 1200,
        messages: [...history, { role: "user" as const, text: input.message }]
          .map((turn) => ({ role: turn.role, content: turn.text })),
        ...(input.systemContext ? { system: input.systemContext } : {}),
      }),
    }, "Anthropic Claude");
    const text = extractText(result.content);
    if (!text) throw new Error("Claude returned no text. Check the model and try a different prompt.");
    return text;
  }

  const baseUrl = config.provider === "groq"
    ? "https://api.groq.com/openai/v1"
    : validateCustomBaseUrl(config.baseUrl ?? "");
  const endpoint = baseUrl.endsWith("/chat/completions") ? baseUrl : `${baseUrl}/chat/completions`;
  const result = await postJson(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        ...(input.systemContext ? [{ role: "system", content: input.systemContext }] : []),
        ...history.map((turn) => ({ role: turn.role, content: turn.text })),
        { role: "user", content: input.message },
      ],
      ...(config.provider === "groq" ? { max_completion_tokens: 1200 } : { max_tokens: 1200 }),
    }),
  }, browserAiProviderLabels[config.provider]);
  const choices = Array.isArray(result.choices) ? result.choices : [];
  const firstChoice = choices[0];
  const message = isRecord(firstChoice) && isRecord(firstChoice.message) ? firstChoice.message : null;
  const text = message ? extractText(message.content) : "";
  if (!text) throw new Error("The custom provider returned no text. Check the model and try a different prompt.");
  return text;
}

export async function askStudyAssistant(input: AiRequest): Promise<string> {
  const settings = loadBrowserAiSettings();
  const config = settings.activeProvider ? settings.providers[settings.activeProvider] : undefined;
  if (!config) {
    try {
      return await askGemini({ message: input.message, history: input.history, subjectId: input.subjectId });
    } catch (error) {
      throw formatServerError(error);
    }
  }
  return requestProvider(config, input);
}

export async function testBrowserAiConfig(config: BrowserAiProviderConfig): Promise<void> {
  await requestProvider(validateConfig(config), {
    message: "Reply with the single word connected.",
    history: [],
    systemContext: "This is a connection test. Reply with the single word connected.",
  });
}
