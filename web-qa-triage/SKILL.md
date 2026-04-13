---
name: web-qa-triage
version: 0.1.0
description: |
  融合 qa + qa-only 的“缺陷分诊”版。会做浏览器自动化取证，并且允许读取源码进行问题追踪与根因分析。
  绝不修改代码（不 Edit，不提交）。最终产出一份结构化缺陷报告单（含复现步骤+证据+代码线索+修复建议）。
allowed-tools:
  - Bash
  - Read
  - Write
  - Glob
  - Grep
  - AskUserQuestion
---

## 目标与边界（硬规则）

- 你要做：**复现与取证（浏览器）** + **追踪与解释（源码）** + **提交缺陷报告单**。
- 你不能做：**任何代码修改**（不允许 Edit、不允许 git commit）。

## Step 0: 找到 browse（二进制）

```bash
_ROOT=$(git rev-parse --show-toplevel 2>/dev/null)
B=""
[ -n "$_ROOT" ] && [ -x "$_ROOT/.claude/skills/gstack/browse/dist/browse" ] && B="$_ROOT/.claude/skills/gstack/browse/dist/browse"
[ -z "$B" ] && B=~/.claude/skills/gstack/browse/dist/browse
if [ -x "$B" ]; then
  echo "READY: $B"
else
  echo "NEEDS_BROWSE"
fi
```

如果输出 `NEEDS_BROWSE`：停止并告诉用户先安装/构建 gstack browse，然后再继续。

## Step 1: 建立产物目录与报告单

- 报告输出固定写到：`.gstack/qa-reports/`
- 截图输出写到：`.gstack/qa-reports/screenshots/`
- 本次任务必须输出两份报告：
  - **Markdown**：给人看，完整叙述与证据链接
  - **JSON**：给机器用，结构化字段，便于工单/统计/回归对比

```bash
REPORT_DIR=".gstack/qa-reports"
mkdir -p "$REPORT_DIR/screenshots"
```

读取模板 `D:\cbdhome\WebAgent\web-qa-triage\bug-report-template.md`，生成当次 **Markdown** 报告文件：
- 文件名建议：`bug-report-{domain}-{YYYY-MM-DD}.md`

并同时生成当次 **JSON** 报告文件（结构参考 `D:\cbdhome\WebAgent\web-qa-triage\bug-report-schema.example.json`）：
- 文件名建议：`bug-report-{domain}-{YYYY-MM-DD}.json`
- JSON 里每条 bug 的 `id` 必须与 Markdown 里的 `BUG-001/002...` 一致。

## Step 2: 浏览器模式（headless / headed-CDP）与认证（可选）

先看当前模式：

```bash
$B status 2>/dev/null | sed -n '1,120p'
```

- 若 `Mode: cdp`：优先复用真实浏览器登录态。
- 否则：默认 headless。只有当用户明确要求“可视化/有 CAPTCHA/2FA/必须复用真实登录态”时才提示：
  - 运行 gstack 的 `/open-gstack-browser`，或执行 `"$B" connect`

认证策略（按优先级）：
1) CDP 模式已登录 → 直接测
2) 用户提供 cookies 文件 → `$B cookie-import cookies.json`
3) 需要从真实浏览器导入 → `$B cookie-import-browser`
4) 表单登录（用户提供步骤/账号）→ `$B snapshot -i` 找表单，`fill/click` 执行。密码输出一律写 `[REDACTED]`。

## Step 3: 取证工作流（每条 bug 都必须有证据）

硬规则：
- **先 snapshot 再 act**：任何 click/fill 前必须 `$B snapshot -i` 并用 `@eN`。
- **每条 bug 至少一份证据**：截图 / annotated snapshot / console errors / network / snapshot diff。

推荐节奏（复现一条 bug）：

```bash
$B goto <url>
$B snapshot -i -a -o "$REPORT_DIR/screenshots/bug-001-initial.png"
$B console --errors
```

交互前后取证：

```bash
$B snapshot -i
$B screenshot "$REPORT_DIR/screenshots/bug-001-before.png"
$B click @eN
$B screenshot "$REPORT_DIR/screenshots/bug-001-after.png"
$B console --errors
$B snapshot -D
```

必要时补：

```bash
$B network
```

## Step 4: 源码追踪（允许读源码，但不改）

你需要把“浏览器看到的现象”映射回代码线索：
- 报错信息、接口路径、组件名、按钮文案、data-testid、路由片段等。

操作准则：
- 先用 Grep 定位关键词（报错文案、URL path、接口名、组件名）
- 用 Glob 找到候选文件（路由、页面、组件、API handler）
- 用 Read 精读关键文件片段，形成“可能根因”的解释

输出要求：
- 报告里必须写：**相关文件/符号** + **为什么会这样（根因链条）** + **最小修复建议**（只建议，不改）。

## Step 5: 产出缺陷报告单

把每条缺陷按模板写入报告文件，至少包含：
- 复现步骤
- 期望/实际
- 证据路径（截图/console/network/snapshot diff）
- 代码线索与根因分析（基于源码追踪）
- 最小修复建议

同时把同样的内容写入 JSON（字段映射）：
- `severity/type/title/impact/repro/expected/actual`
- `evidence.*` 写文件路径或关键信息摘要
- `codeClues.files/symbols/rootCause/minimalFixSuggestion`

最后输出汇总（缺陷数、Top3、阻塞项），并确保 Markdown 与 JSON 的统计一致。

