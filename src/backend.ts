import type { AppData } from "./types";

type ApiRecord = Record<string, unknown>;
export type GeminiTurn = { role: "user" | "assistant"; text: string };
export type WorkspaceSnapshot = { data: AppData | null; revision: number | null };
export type GeminiStatus = { configured: boolean; model: string };
const serviceUnavailableMessage = "Gradus services are temporarily unavailable. Please try again in a moment.";

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function requestJson(path: string, init?: RequestInit): Promise<ApiRecord> {
  let response: Response;
  try {
    response = await fetch(path, {
      credentials: "same-origin",
      signal: AbortSignal.timeout(10_000),
      ...init,
    });
  } catch {
    throw new Error(serviceUnavailableMessage);
  }
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error(serviceUnavailableMessage);
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Gradus could not read the service response. Please try again.");
  }
  if (!isRecord(payload)) throw new Error("Gradus received an unexpected service response. Please try again.");
  if (!response.ok) {
    throw new Error(typeof payload.error === "string" ? payload.error : "Gradus could not complete this request.");
  }
  return payload;
}

function isAppData(value: unknown): value is AppData {
  return isRecord(value)
    && Array.isArray(value.workspaces)
    && Array.isArray(value.semesters)
    && Array.isArray(value.subjects)
    && Array.isArray(value.tasks)
    && Array.isArray(value.topics)
    && Array.isArray(value.notices)
    && Array.isArray(value.customTools)
    && typeof value.activeWorkspaceId === "string"
    && typeof value.profileName === "string"
    && typeof value.onboardingComplete === "boolean"
    && (value.currentGpa === null || typeof value.currentGpa === "number")
    && (value.targetGpa === null || typeof value.targetGpa === "number")
    && typeof value.gpaScale === "number"
    && typeof value.careerGoal === "string"
    && typeof value.targetSkill === "string"
    && (value.theme === "dark" || value.theme === "light")
    && typeof value.reducedMotion === "boolean"
    && typeof value.compactLayout === "boolean"
    && isRecord(value.notificationPreferences);
}

export async function getWorkspaceSnapshot(): Promise<WorkspaceSnapshot> {
  const result = await requestJson("/api/workspace");
  const data = result.data;
  const revision = result.revision;
  if ((data !== null && !isAppData(data))
    || (revision !== null && (typeof revision !== "number" || !Number.isInteger(revision)))) {
    throw new Error("The saved workspace has an invalid format. It was not loaded.");
  }
  return { data: data === null ? null : data, revision: revision === null ? null : revision };
}

export async function saveWorkspaceSnapshot(data: AppData, revision: number | null): Promise<number> {
  const result = await requestJson("/api/workspace", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data, revision }),
  });
  if (typeof result.revision !== "number" || !Number.isInteger(result.revision)) {
    throw new Error("The backend did not confirm the workspace revision.");
  }
  return result.revision;
}

export async function getGeminiStatus(): Promise<GeminiStatus> {
  const result = await requestJson("/api/ai/status");
  if (typeof result.configured !== "boolean" || typeof result.model !== "string") {
    throw new Error("Gemini status returned an invalid response.");
  }
  return { configured: result.configured, model: result.model };
}

export async function askGemini(input: {
  message: string;
  history: GeminiTurn[];
  subjectId?: string;
}): Promise<string> {
  const result = await requestJson("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (typeof result.text !== "string" || !result.text.trim()) {
    throw new Error("Gemini did not return a response.");
  }
  return result.text;
}
