# AI WorkFlow

跨平台 AI 自动化桌面应用，目标平台为 macOS 与 Windows。当前版本提供中文桌面界面、兼容 OpenAI Chat Completions API 的模型配置、AI 对话，以及本地保存和运行的文本生成工作流。

## 当前能力（0.2.0）

- Electron + React + TypeScript 桌面应用框架。
- API Key 通过 Electron `safeStorage` 加密后保存在本机用户数据目录。
- AI 对话。
- 工作流创建、列表、本地持久化、删除、运行和最近结果展示。
- 运行工作流前二次确认；当前执行范围仅为向已配置模型发送文本提示并显示结果，不会控制外部应用或修改文件。
- GitHub Actions 分别在 macOS 和 Windows runner 上构建安装包。

## 技术栈

- Electron 33
- React 18
- TypeScript 5
- electron-vite
- OpenAI Node SDK
- electron-builder

## 开发环境

需要 Node.js 22 和 npm。

```bash
npm ci
npm run dev
```

## 检查与打包

```bash
npm run typecheck
npm run build -- --mac
npm run build -- --win
```

请在对应操作系统上构建对应安装包。跨平台发布可推送 `v*` 标签，或在 GitHub Actions 中手动运行 `Build desktop installers`。构建产物会作为 workflow artifacts 上传。

## 配置模型

在应用「模型设置」中填写兼容 OpenAI Chat Completions API 的 Base URL、模型名称和 API Key。API 使用可能产生费用，费用由模型服务商和账户套餐决定。不要将密钥提交到 Git 仓库或发送给他人。

## 本地数据

设置和工作流保存在 Electron `app.getPath('userData')` 对应目录。API Key 使用操作系统支持的 Electron `safeStorage` 加密；如果系统不支持安全存储，应用会拒绝保存密钥。

## 安全边界

工作流当前只执行模型文本生成。它不会执行任意 shell 命令、读取任意文件、发送消息或控制其他应用。未来增加系统自动化能力时，应采用最小权限、逐项授权、执行预览和审计日志。

## 项目状态

早期开发版本（0.2.0）。尚未完成真实 macOS/Windows 安装包构建验证，也未进行正式安全审计。欢迎通过 Issues 报告问题；贡献前请先讨论变更范围。

## License

尚未选择开源许可证。公开发布前请由项目所有者确认许可证及第三方依赖许可。
