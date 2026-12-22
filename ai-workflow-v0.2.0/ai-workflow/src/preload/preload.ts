import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('workflow', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (input: { apiKey: string; baseURL: string; model: string }) => ipcRenderer.invoke('settings:save', input),
  chat: (prompt: string) => ipcRenderer.invoke('ai:chat', prompt),
  listWorkflows: () => ipcRenderer.invoke('workflows:list'),
  saveWorkflow: (input: { id?: string; name: string; prompt: string }) => ipcRenderer.invoke('workflows:save', input),
  deleteWorkflow: (id: string) => ipcRenderer.invoke('workflows:delete', id),
  runWorkflow: (id: string) => ipcRenderer.invoke('workflows:run', id)
});
