import { app, BrowserWindow, ipcMain, safeStorage } from 'electron';
import path from 'node:path';
import fs from 'node:fs';
import OpenAI from 'openai';

type Settings = { encryptedApiKey?: string; baseURL?: string; model?: string };
type Workflow = { id: string; name: string; prompt: string; createdAt: string; updatedAt: string; lastRunAt?: string; lastResult?: string };
const workflowsPath = () => path.join(app.getPath('userData'), 'workflows.json');
function readWorkflows(): Workflow[] { try { const value = JSON.parse(fs.readFileSync(workflowsPath(), 'utf8')); return Array.isArray(value) ? value : []; } catch { return []; } }
function writeWorkflows(items: Workflow[]) { fs.mkdirSync(app.getPath('userData'), { recursive: true }); fs.writeFileSync(workflowsPath(), JSON.stringify(items, null, 2), { mode: 0o600 }); }
const settingsPath = () => path.join(app.getPath('userData'), 'settings.json');
function readSettings(): Settings {
  try { return JSON.parse(fs.readFileSync(settingsPath(), 'utf8')) as Settings; }
  catch { return {}; }
}
function writeSettings(settings: Settings) {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  fs.writeFileSync(settingsPath(), JSON.stringify(settings, null, 2), { mode: 0o600 });
}
let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180, height: 780, minWidth: 900, minHeight: 620,
    title: 'AI WorkFlow',
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  if (process.env.ELECTRON_RENDERER_URL) void mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  else void mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
}

ipcMain.handle('settings:get', () => ({
  configured: Boolean(readSettings().encryptedApiKey),
  baseURL: readSettings().baseURL ?? 'https://api.openai.com/v1',
  model: readSettings().model ?? 'gpt-4o-mini'
}));

ipcMain.handle('settings:save', (_event, input: { apiKey: string; baseURL: string; model: string }) => {
  if (!input.apiKey.trim()) throw new Error('API Key 不能为空');
  if (!safeStorage.isEncryptionAvailable()) throw new Error('当前系统不支持安全加密存储，暂不保存密钥');
  writeSettings({
    encryptedApiKey: safeStorage.encryptString(input.apiKey.trim()).toString('base64'),
    baseURL: input.baseURL.trim() || 'https://api.openai.com/v1',
    model: input.model.trim() || 'gpt-4o-mini'
  });
  return { ok: true };
});

ipcMain.handle('workflows:list', () => readWorkflows());
ipcMain.handle('workflows:save', (_event, input: { id?: string; name: string; prompt: string }) => {
  const name = String(input.name ?? '').trim().slice(0, 100);
  const prompt = String(input.prompt ?? '').trim().slice(0, 10000);
  if (!name || !prompt) throw new Error('工作流名称和任务说明不能为空');
  const items = readWorkflows(); const now = new Date().toISOString();
  const existing = input.id ? items.find(x => x.id === input.id) : undefined;
  if (existing) { existing.name = name; existing.prompt = prompt; existing.updatedAt = now; }
  else items.unshift({ id: crypto.randomUUID(), name, prompt, createdAt: now, updatedAt: now });
  writeWorkflows(items); return items;
});
ipcMain.handle('workflows:delete', (_event, id: string) => { const items = readWorkflows().filter(x => x.id !== id); writeWorkflows(items); return items; });
ipcMain.handle('workflows:run', async (_event, id: string) => {
  const items = readWorkflows(); const item = items.find(x => x.id === id); if (!item) throw new Error('找不到该工作流');
  const settings = readSettings(); if (!settings.encryptedApiKey) throw new Error('请先配置 API Key');
  const apiKey = safeStorage.decryptString(Buffer.from(settings.encryptedApiKey, 'base64'));
  const client = new OpenAI({ apiKey, baseURL: settings.baseURL });
  const response = await client.chat.completions.create({ model: settings.model ?? 'gpt-4o-mini', messages: [{ role: 'system', content: '你是 AI WorkFlow 的任务执行助手。只生成结果，不声称执行了外部系统操作。' }, { role: 'user', content: item.prompt }] });
  item.lastRunAt = new Date().toISOString(); item.lastResult = response.choices[0]?.message?.content ?? '模型没有返回文本。'; item.updatedAt = item.lastRunAt; writeWorkflows(items); return { workflow: item, items };
});

ipcMain.handle('ai:chat', async (_event, prompt: string) => {
  const settings = readSettings();
  const encrypted = settings.encryptedApiKey;
  if (!encrypted) throw new Error('请先在“模型设置”中配置 API Key');
  const apiKey = safeStorage.decryptString(Buffer.from(encrypted, 'base64'));
  const client = new OpenAI({ apiKey, baseURL: settings.baseURL });
  const response = await client.chat.completions.create({
    model: settings.model ?? 'gpt-4o-mini',
    messages: [
      { role: 'system', content: '你是 AI WorkFlow 的中文工作助手。回答清晰、准确；不要声称已经执行了未实际执行的操作。' },
      { role: 'user', content: prompt }
    ]
  });
  return response.choices[0]?.message?.content ?? '模型没有返回文本。';
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
