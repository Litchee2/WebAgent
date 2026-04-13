# WebAgent

专职 **Web 自动化** 的 agent 包装层，复用现有的 `gstack browse`（浏览器引擎），提供更聚焦的流程与更少的工作流噪音。

## 你会得到什么

- 一个 **技能（skill）**：`web-automation/SKILL.md`  
  用于让 AI 只做浏览器自动化（导航、找元素、点击/输入、截图、控制台/网络取证、导出证据），不掺杂 QA 报告模板、修 bug、遥测、升级提示等。
- 一个 **技能（skill）**：`web-qa-triage/SKILL.md`  
  融合 `qa` + `qa-only` 的“缺陷分诊”版：会做浏览器取证，并允许读取源码追踪根因，但**绝不改代码**。最终输出 **Markdown + JSON** 两份结构化缺陷报告单。
- 一个 **CLI**：`web-agent`  
  只是一个薄封装，用来验证/定位 `browse`，并提供少量快捷命令（例如：确保 browse 可用、打印状态）。

## 前置条件

- 需要你的机器上已安装/可用 `gstack browse` 二进制：
  - 常见位置：`~/.claude/skills/gstack/browse/dist/browse`
  - 或者在你当前 repo 的 vendored 安装：`.claude/skills/gstack/browse/dist/browse`

## 使用（Skill）

把 `web-automation/SKILL.md` 放到你的 skill 搜索路径里（按你当前使用的 agent/IDE 机制）。  
然后运行 `/web-automation`（或对应名字）并给出目标 URL 和任务。

缺陷分诊（会读源码、但不改代码）用：`web-qa-triage/SKILL.md`，运行 `/web-qa-triage`。

## 使用（CLI）

安装依赖（可选，仅用于运行 CLI）：

```bash
npm install
```

查看 browse 可用性：

```bash
npm run web-agent -- status
```

## 设计原则

- **只做浏览器自动化**：导航、交互、取证、导出。
- **先 snapshot 再 act**：永远用 `snapshot -i` 得到 `@e1/@e2...` 引用后再点。
- **证据优先**：每个关键步骤输出截图/console/network 证据。
- **缺陷分诊允许读源码**：`/web-qa-triage` 可以用 `Read/Glob/Grep` 追踪根因，但不做任何修改。

