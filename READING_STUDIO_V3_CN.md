# 爻间 YAO LAB：云端解读与阅读界面 V3
基线：ylliua1116/yao-lab 的 main，1d426accf738287ac43312bca9c31b6cee798710。本包覆盖同名文件，新建 `reading-studio.css`，保留其他文件。站点域名、原典、几何、许可证和 API 公开地址均保留。

## 已确认的问题
- Cloudflare 的[停用公告](https://developers.cloudflare.com/changelog/post/2026-11-05-planned-model-deprecations/)规定，自 2026-11-20 起，旧 Worker 写死的 `@cf/qwen/qwen3-30b-a3b-fp8` 返回 HTTP 410 / 5028。线上 /health 返回 HTTP 200、协议版本为 2、配置字段就绪；原站跨域 OPTIONS 返回 HTTP 204。健康检查只查绑定存在，不能证明能生成；Groq 密钥被配置不代表 Groq 请求成功，也不能据此判断是限额还是网络。
- 旧前端同页第二次非缓存请求 reset 原 Turnstile widget，但 callback 仍闭包引用第一次已结束的 Promise，可一直等到验证超时。新版每轮创建、清理并绑定自己的回调；没有减弱真实线上验证、CORS 或限流。
- 旧主模型没有 Worker 侧等待上限；后面可能再等备用，而旧前端 60 秒就放弃等响应头，且未限制读取响应体。新版主模型等待 24 秒，备用等待最多 18 秒，验证约 8 秒，两次限流检查各最多 1.75 秒。前端另限整次 API 请求（含读取响应体）60 秒。网络和调度无法保证固定的全链路时间；前置人机交互另算。

## 部署（必须动两处，先 Worker 后网页）
1. Cloudflare → **Workers & Pages → yao-lab-ai**。保存生产旧版本供回滚。用本包 **cloudflare-worker/worker.js** 更新当前 Worker 的代码并部署；根目录 worker.js 是供旧部署流程使用的相同镜像。若已用 Wrangler 管理本项目，从自己的已认证环境部署，并先核对账号、Worker 名称、现有绑定与生产变量；不要用示例配置覆盖生产变量。保留 `AI`、`RATE_LIMITER`、`TURNSTILE_SECRET`、`TURNSTILE_EXPECTED_HOSTNAME=ylliua1116.github.io`、`ALLOWED_ORIGIN=https://ylliua1116.github.io`。已启用 Groq 时保留现有 Worker secret；非默认模型仍走原兼容选项。不要复制密钥到 GitHub 或聊天。不会自动开通付费服务；已有计划的额度、超额计费按各账户设置。
2. 打开 [Worker 健康检查](https://yao-lab-ai.ylliua1116.workers.dev/health)。应见 `protocol=reading-3`、`primaryModel=@cf/qwen/qwen3.8-27b`、`checksInference=false`，以及前三项安全配置为 true。在版本 2 时刷新网页没用，先确认部署的是这个 Worker。
3. 把包内对应文件覆盖至 yao-lab 仓库并提交（新建 reading-studio.css）。可直接上传包内目录内容，不要把外层目录或 ZIP 当成网站。现有 .nojekyll、原典和几何模块不用动。更新 HTML 和版本化 JS/CSS 文件应在同一次提交。
4. Pages 发布后，按下例做真实验收：先写“下周复习我应该先补什么？”，手动输入 `7 9 8 8 8 6`，得到临 → 颐，再点击“云端 AI 深度解读”，自行完成站点人机验证。应显示供应商标签、结构化阅读笺，且复制的是云端正文。改一两个字后再生成一次（必须是不同问题，绕开同页缓存），检查二次验证可用。同问题在 5 分钟内再次提交应复用本页结果，不产生第二次推理。
5. 若失败，截图“验证前 / 验证后”提示并留下请求号，去 Cloudflare Observability 或实时日志按请求号定位 `PRIMARY_TIMEOUT`、`PRIMARY_MODEL_UNAVAILABLE`、`PRIMARY_QUOTA_OR_RATE` 或备用错误。启用 Groq 后仍可能因额度/模型可用性失败，打开 Groq 控制台查日志；仅有 health 绿灯不能代替此步骤。没有请求号通常是尚未收到 Worker 的 JSON。日志只记录阶段、耗时、结果码、请求号，不记录提问和密钥。
6. 要回退界面可以撤销该 GitHub 提交，并保留已修 Worker（旧网页仍能解析 JSON）。不要把已停用的模型作为长期回退版本。

## 局部验收
`node tests/test-reading.mjs`（Node 22+）不访问真实模型，覆盖经文 provenance、拒绝无效卦象/来源/人机验证、主云端故障转备用、下架模型诊断以及超时路径。流量和日志必须以生产端的真实验收为准。主动取消是停止浏览器等待，不能承诺已经发出的云端推理或计费一定撤销。

另可运行 `node tests/test-cloud-ui.mjs`：使用本地测试替身验证拒绝上传、不同问题二次验证、缓存、复制、取消和离线提示。

## V3.1：网页小图标
仓库根目录 `index.html` 的 head 显式引用站内六爻小图标。只修小图标时，上传 yao-icon.svg、yao-icon-32.png、yao-touch-icon.png 三个文件，并只将包内 index.html 的三条图标 link 加到现版 index.html 的 head，不必覆盖整个页面，也不必更新 Worker。原有页头 Logo 未动。个人主页的图标也不用改。部署后若仍显示旧头像，在新隐私窗口验证；手机已有网页快捷方式可能需要重新添加。
