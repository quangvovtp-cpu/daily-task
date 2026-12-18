export type ID = string;
export type TaskStatus = "todo" | "doing" | "done";
export interface Category { id: ID; name: string; color: string; }
export interface Subtask { id: ID; title: string; done: boolean; }
export interface TimeEntry { startedAt: string; endedAt?: string; }
export interface Task {
  id: ID; categoryId: ID; title: string; note?: string;
  status: TaskStatus; priority: "low"|"medium"|"high";
  date?: string; startTime?: string; dueAt?: string; estimateMin: number;
  subtasks: Subtask[]; dependsOn: ID[]; timeEntries: TimeEntry[];
  createdAt: string; updatedAt: string;
}
export interface Result {
  id: ID; taskId: ID; categoryId: ID;
  outcome: "completed"|"partial"|"cancelled"; completedAt: string;
  estimateMin: number; actualMin: number; onTime: boolean; note?: string;
}
export type Consequence =
  | { type: "overdue"; taskId: ID; lateMin: number }
  | { type: "dependency"; taskId: ID; lateTaskIds: ID[] }
  | { type: "overload"; date: string; plannedMin: number; limitMin: number };
export interface AppData { categories: Category[]; tasks: Task[]; results: Result[]; settings: { dailyLimitMin: number }; }

export interface HealthLog {
  id: ID; date: ISODate;
  sleepHours: number; sleepQuality: 1|2|3|4|5;
  steps: number; exerciseMin: number;
  waterMl: number; mealsQuality: 1|2|3|4|5;
  mood: 1|2|3|4|5; stress: 1|2|3|4|5;
  createdAt: ISODateTime;
}

export interface Task {
  energyCost?: 1|2|3|4|5;
  circadianSlot?: "peak"|"trough"|"recovery";
  habitStack?: string;
  nextAction?: string;
}

export type ISODate = string;
export type ISODateTime = string;

export type SpendCategory = "food" | "transport" | "health" | "work" | "fun" | "other";
export interface SpendEntry {
  id: ID; date: ISODate; label: string; category: SpendCategory;
  amount: number; kind: "expense" | "income"; note?: string; order: number;
  createdAt: ISODateTime; updatedAt: ISODateTime;
}

export interface HealthLog { caloriesKcal?: number; mealsCount?: number; }

export interface Workspace { id: string; nickname: string; kind: "owner" | "guest"; createdAt: string; lastSeen: string;
  tasks?: number; health?: number; spends?: number; results?: number; }
export interface RequestRec { id: string; ts: string; method: string; path: string; ws: string; feature: string; category: string; status: number; ms: number; origin?: string; }

export interface Workspace { key?: string; }

export interface AuditRec { id: string; ts: string; ws: string; nickname: string; feature: string; category: string; method: string; path: string; status: number; ms: number; body: any; }
export interface ConnectionHop { name: string; ok: boolean; ms: number; detail: string; }
export interface ConnectionProbe { milestones: { name: string; ts: string }[]; hops: ConnectionHop[]; uptimeSec: number; node: string; db: string; probeMs: number; }
export interface UserData { workspace: any; tasks: any[]; healthlogs: any[]; spends: any[]; results: any[]; }

export interface AuditRec { id: string; ts: string; ws: string; nickname: string; feature: string; category: string; method: string; path: string; status: number; ms: number; body: any; }
export interface ConnectionHop { name: string; ok: boolean; ms: number; detail: string; }
export interface ConnectionProbe { milestones: { name: string; ts: string }[]; hops: ConnectionHop[]; uptimeSec: number; node: string; db: string; probeMs: number; }
export interface UserData { workspace: any; tasks: any[]; healthlogs: any[]; spends: any[]; results: any[]; }
