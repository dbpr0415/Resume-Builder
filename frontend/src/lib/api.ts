import axios from "axios";
import { createClient } from "./supabase/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add Supabase auth token to requests
api.interceptors.request.use(async (config) => {
  if (typeof window !== "undefined") {
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();
      if (data.session?.access_token) {
        config.headers.Authorization = `Bearer ${data.session.access_token}`;
      }
    } catch {
      // Ignore - request will go without token
    }
  }
  return config;
});

// --- AI endpoints (Phase 4) ---

export interface SummaryRequest {
  role?: string;
  experience_bullets?: string[];
}
export interface SummaryResponse {
  summary: string;
}
export async function aiSummary(body: SummaryRequest): Promise<SummaryResponse> {
  const { data } = await api.post<SummaryResponse>("/api/ai/summary", body);
  return data;
}

export interface ImproveRequest {
  text: string;
  context?: string;
}
export interface ImproveResponse {
  improved_text: string;
}
export async function aiImprove(body: ImproveRequest): Promise<ImproveResponse> {
  const { data } = await api.post<ImproveResponse>("/api/ai/improve", body);
  return data;
}

export interface SuggestSkillsRequest {
  role?: string;
  current_skills?: string[];
}
export interface SuggestSkillsResponse {
  skills: string[];
}
export async function aiSuggestSkills(body: SuggestSkillsRequest): Promise<SuggestSkillsResponse> {
  const { data } = await api.post<SuggestSkillsResponse>("/api/ai/suggest-skills", body);
  return data;
}
