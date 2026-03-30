export interface Language {
  id: string; name: string; key: string; fileName: string;
  template: string; version?: string; sortOrder: number;
}

export type RunStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'COMPILE_ERROR' | 'RUNTIME_ERROR' | 'TIMEOUT' | 'FAILED';

export interface Run {
  id: string; status: RunStatus; stdout?: string; stderr?: string;
  compileOutput?: string; runtimeMs?: number; memoryKb?: number;
  exitCode?: number; languageKey: string; createdAt: string; updatedAt?: string; code?: string;
}

export interface Snippet {
  id: string; title: string; code: string; languageKey: string;
  stdin?: string; isPublic: boolean; shareSlug?: string; isPinned: boolean;
  createdAt: string; updatedAt: string;
}

export interface User {
  id: string; email: string; name?: string; createdAt: string;
}

export interface ExecuteRequest {
  language: string; code: string; stdin?: string; timeout?: number;
}

export interface ExecuteResponse {
  runId: string; jobId: string; status: RunStatus;
}
