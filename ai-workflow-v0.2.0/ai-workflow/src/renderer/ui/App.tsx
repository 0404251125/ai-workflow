import { useEffect, useState } from 'react';

type Tab = 'home' | 'chat' | 'workflows' | 'settings';
type Message = { role: 'user' | 'assistant'; content: string };

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [configured, setConfigured] = useState(false);
  const [baseURL, setBaseURL] = useState('https://api.openai.com/v1');
  const [model, setModel] = useState('gpt-4o-mini');
  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [workflows, setWorkflows] = useState<WorkflowRecord[]>([]);
  const [workflowName, setWorkflowName] = useState('');
  const [workflowPrompt, setWorkflowPrompt] = useState('');
  const [runningId, setRunningId] = useState('');

  useEffect(() => { window.workflow.getSettings().then(s => { setConfigured(s.configured); setBaseURL(s.baseURL); setModel(s.model); }).catch(e => setNotice(String(e))); window.workflow.listWorkflows().then(setWorkflows).catch(e => setNotice(String(e))); }, []);

  async function saveSettings() {
    try {
      await window.workflow.saveSettings({ apiKey, baseURL, model });
      setConfigured(true); setApiKey(''); setNotice('设置已安全保存到本机。');
    } catch (e) { setNotice(e instanceof Error ? e.message : String(e)); }
  }

  async function send() {
    if (!prompt.trim() || busy) return;
    const question = prompt.trim(); setPrompt('');
    setMessages(prev => [...prev, { role: 'user', content: question }]); setBusy(true); setNotice('');
    try { const answer = await window.workflow.chat(question); setMessages(prev => [...prev, { role: 'assistant', content: answer }]); }
    catch (e) { setNotice(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brandIcon">✳</div><div><b>AI WorkFlow</b><small>智能工作流平台</small></div></div>
      <div className="navLabel">工作空间</div>
      <button className={tab === 'home' ? 'nav active' : 'nav'} onClick={() => setTab('home')}>⌂ <span>概览</span></button>
      <button className={tab === 'chat' ? 'nav active' : 'nav'} onClick={() => setTab('chat')}>◉ <span>AI 助手</span></button>
      <button className={tab === 'workflows' ? 'nav active' : 'nav'} onClick={() => setTab('workflows')}>⌘ <span>自动化工作流</span></button>
      <div className="navLabel">系统</div>
      <button className={tab === 'settings' ? 'nav active' : 'nav'} onClick={() => setTab('settings')}>⚙ <span>模型设置</span></button>
      <div className="sidebarBottom"><span className={configured ? 'dot green' : 'dot'} />{configured ? 'AI 模型已配置' : '尚未配置 AI 模型'}<small>版本 0.1.0 · 本地运行</small></div>
    </aside>
    <main className="main">
      <header><div><span className="crumb">工作空间</span><span className="slash">/</span><b>{({home:'概览',chat:'AI 助手',workflows:'自动化工作流',settings:'模型设置'})[tab]}</b></div><div className="topRight"><span className="statusDot" />本地桌面环境</div></header>
      <section className="content">
        {tab === 'home' && <>
          <div className="welcome"><div><div className="eyebrow">YOUR AI WORKSPACE</div><h1>让重复工作自动化。</h1><p>从一个 AI 助手开始，逐步构建属于你的自动化工作流。</p><button className="primary" onClick={() => setTab('chat')}>开始使用 AI 助手 <span>→</span></button></div><div className="orb">✳</div></div>
          <div className="sectionTitle">工作空间</div><div className="cards">
            <button className="feature" onClick={() => setTab('chat')}><div className="featureIcon purple">✧</div><h3>AI 助手</h3><p>输入问题、整理信息、生成内容，让 AI 协助处理日常任务。</p><span>打开助手 →</span></button>
            <button className="feature" onClick={() => setTab('workflows')}><div className="featureIcon blue">⌘</div><h3>自动化工作流</h3><p>将多个步骤组织成可重复运行的任务流程。</p><span>查看工作流 →</span></button>
            <button className="feature" onClick={() => setTab('settings')}><div className="featureIcon amber">⚙</div><h3>模型设置</h3><p>配置模型服务商、API 地址和本地密钥。</p><span>配置模型 →</span></button>
          </div>
          <div className="callout"><b>第一步：连接 AI 模型</b><p>配置 API Key 后，即可在 AI 助手中发送真实请求。API 使用费用由你所选的模型服务商决定。</p><button className="textButton" onClick={() => setTab('settings')}>前往模型设置 →</button></div>
        </>}
        {tab === 'chat' && <div className="panel chatPanel"><div className="panelHead"><div><h2>AI 助手</h2><p>通过自然语言处理问题和生成内容。</p></div><span className="pill">{configured ? '模型已连接' : '等待配置'}</span></div><div className="chatBody">{messages.length === 0 ? <div className="empty"><div className="emptyIcon">✧</div><h3>今天有什么任务？</h3><p>例如：帮我制定一个每周工作计划，或整理一份产品介绍。</p></div> : messages.map((m,i) => <div key={i} className={'message '+m.role}><b>{m.role === 'user' ? '你' : 'AI 助手'}</b><p>{m.content}</p></div>)}{busy && <div className="message assistant"><b>AI 助手</b><p>正在思考…</p></div>}</div><div className="composer"><textarea value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }} placeholder="输入你想完成的任务…（Enter 发送，Shift + Enter 换行）"/><button className="send" disabled={busy || !prompt.trim()} onClick={() => void send()}>发送 ↑</button></div></div>}
        {tab === 'workflows' && <div className="panel"><div className="panelHead"><div><h2>自动化工作流</h2><p>创建可重复运行的 AI 任务。当前执行范围仅限生成文本结果，不会操作外部应用。</p></div><span className="pill">本地保存</span></div><div className="workflowForm"><label>工作流名称<input value={workflowName} onChange={e => setWorkflowName(e.target.value)} placeholder="例如：生成每周营销计划" /></label><label>任务说明<textarea value={workflowPrompt} onChange={e => setWorkflowPrompt(e.target.value)} placeholder="描述每次运行时 AI 需要完成的任务…" /></label><button className="primary" disabled={!workflowName.trim() || !workflowPrompt.trim()} onClick={async () => { try { const next = await window.workflow.saveWorkflow({ name: workflowName, prompt: workflowPrompt }); setWorkflows(next); setWorkflowName(''); setWorkflowPrompt(''); setNotice('工作流已保存到本机。'); } catch (e) { setNotice(String(e)); } }}>保存工作流</button></div><div className="workflowList">{workflows.length === 0 ? <div className="empty"><h3>还没有工作流</h3><p>创建第一条工作流后，它会保存在本机。</p></div> : workflows.map(w => <article className="workflowCard" key={w.id}><div className="workflowCardHead"><b>{w.name}</b><div className="workflowActions"><button className="textButton" disabled={!!runningId} onClick={async () => { if (!window.confirm(`运行“${w.name}”？这会向已配置的 AI 服务发送任务内容并产生 API 费用。`)) return; setRunningId(w.id); setNotice(''); try { const result = await window.workflow.runWorkflow(w.id); setWorkflows(result.items); setNotice(`运行完成：${w.name}`); } catch (e) { setNotice(e instanceof Error ? e.message : String(e)); } finally { setRunningId(''); } }}>{runningId === w.id ? '运行中…' : '运行'}</button><button className="textButton dangerText" onClick={async () => { if (!window.confirm(`删除“${w.name}”？`)) return; setWorkflows(await window.workflow.deleteWorkflow(w.id)); }}>删除</button></div></div><p>{w.prompt}</p>{w.lastResult && <div className="workflowResult"><b>最近一次结果</b><p>{w.lastResult}</p></div>}</article>)}</div><div className="securityNote">运行前会二次确认。当前工作流只调用已配置的模型生成文本，不会自动发送消息、删除文件或控制电脑。</div></div>}
        {tab === 'settings' && <div className="panel settingsPanel"><div className="panelHead"><div><h2>模型设置</h2><p>配置兼容 OpenAI API 的模型服务。密钥通过系统安全存储加密保存在本机。</p></div><span className="pill">本地加密</span></div><label>API Base URL<input value={baseURL} onChange={e => setBaseURL(e.target.value)} placeholder="https://api.openai.com/v1"/></label><label>模型名称<input value={model} onChange={e => setModel(e.target.value)} placeholder="gpt-4o-mini"/></label><label>API Key<input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder={configured ? '已保存密钥；输入新密钥可替换' : '粘贴你的 API Key'}/></label><button className="primary save" onClick={() => void saveSettings()}>保存模型设置</button><div className="securityNote">注意：API Key 不要发送给他人，也不要提交到 GitHub。请确认你使用的服务商、API 地址和计费规则。</div></div>}
        {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')}>×</button></div>}
      </section>
    </main>
  </div>;
}
