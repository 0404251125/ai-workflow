export {};
declare global {
  interface WorkflowRecord { id: string; name: string; prompt: string; createdAt: string; updatedAt: string; lastRunAt?: string; lastResult?: string }
  interface Window {
    workflow: {
      getSettings(): Promise<{ configured: boolean; baseURL: string; model: string }>;
      saveSettings(input: { apiKey: string; baseURL: string; model: string }): Promise<{ ok: boolean }>;
      chat(prompt: string): Promise<string>;
      listWorkflows(): Promise<WorkflowRecord[]>;
      saveWorkflow(input: { id?: string; name: string; prompt: string }): Promise<WorkflowRecord[]>;
      deleteWorkflow(id: string): Promise<WorkflowRecord[]>;
      runWorkflow(id: string): Promise<{ workflow: WorkflowRecord; items: WorkflowRecord[] }>;

    };
  }
}
