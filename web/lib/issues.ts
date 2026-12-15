export type Priority = "High" | "Medium" | "Low";

export type Issue = {
  id: number;
  title: string;
  description: string;
  labels: string[];
  priority: Priority | null;
  createdAt: string;
  updatedAt: string;
};

export const PRIORITIES: Priority[] = ["High", "Medium", "Low"];

const API_URL = process.env.API_URL ?? "http://127.0.0.1:3000";

export async function getIssues(): Promise<Issue[]> {
  const response = await fetch(`${API_URL}/issues`);
  if (!response.ok) {
    throw new Error(`GET /issues failed with ${response.status}`);
  }
  return response.json();
}

export function formatIssueId(id: number) {
  return `ISS-${id}`;
}

/** "just now", "5m ago", "2h ago", "3d ago" */
export function timeAgo(iso: string, now: number) {
  const minutes = Math.floor((now - Date.parse(iso)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
