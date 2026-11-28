# 咯咯好朋友 · Coop & Company

给 Ellen、老李和袁的二十周年小鸡农场。

**公开试玩：https://coop-and-company.jamesbonds520.chatgpt.site**

把小鸡拖进围栏，再拖玉米喂食，最后摸摸头，完成一份友谊订单。照顾好的小鸡跑出小院，下一只编号小鸡登场；一局共 20 只，每只一单。全部完成后解锁周年合照，可生成 1200 × 1200 PNG。没有倒计时、饥饿、失败、广告、账号或付费 API。独立于 Pore & Peace。

## 本地运行

需要 Python 3；Node.js 仅用于可选语法检查。无依赖安装或构建步骤。

```sh
git clone https://github.com/Jameslovecs/coop-and-company.git
cd coop-and-company
python3 -m http.server 4174 --bind 127.0.0.1 --directory dist
```

访问 http://127.0.0.1:4174 。也可使用 `npm run dev`；`npm run check` 检查 JavaScript 语法；`npm test` 验证步骤顺序、20 单上限、存档恢复和拖拽区域。

## 玩法与无障碍

- 小鸡依次登场，沿用 Ellen、老李、袁的三种配色。拖动小鸡进入大围栏，边缘有 16px 容错。拖偏了回位，不扣分。
- 玉米支持拖进围栏，也可轻点喂食；喂食后轻点小鸡或「摸摸头」完成订单。
- 「抱进围栏」是点击/键盘辅助入口；Tab、Enter、空格可完成全程。只有当前有效步骤可操作，离场动画期间锁定输入，防止重复计数。
- 中断拖拽、窗口失焦、切换场景或调整窗口时取消拖动。
- 日间/日落场景，Web Audio 合成音效开关，减少动画偏好，屏幕阅读器进度播报。
- 本局订单数、当前照顾步骤、累计完成订单数、音效和场景保存在当前浏览器 localStorage 的 `coop-company-orders-v2`。旧版 `coop-company-v1` 保留，仅迁移音效和场景偏好；旧版收蛋进度不计入新玩法。无跨设备同步；禁用存储时仍可游玩，刷新丢失进度。
- 重开确认只清空本局；累计收获保留。完成后可以重新查看合照。
- 所有美术为原创 SVG/CSS，字体来自系统，无第三方资源请求。静态主机仍接收正常访问请求。

## 目录与修改

- `dist/index.html`：中文游戏页面、旅行路线、帮助/完成/重开弹窗。
- `dist/style.css`：响应式小院、动画、焦点与减少动画样式。
- `dist/game.js`：拖拽、交互、人物 SVG、存储、音效及纪念图片生成。
- `dist/orders.js`：订单状态与拖拽区域判定。
- `tests/orders.test.js`：核心状态回归测试。
- `.openai/hosting.json`：独立 Sites 身份及 `dist` 静态部署目录，不含凭证。
- `QA.md`：实际测试结果与限制。

修改姓名、配色与友谊短句时编辑 game.js，同时保持 index.html 中的路线和合照文案一致。

## 发布与维护

当前为公开 Sites 静态网站，GitHub 是公开源码镜像。更新时读取 `.openai/hosting.json`，复用此项目 ID 和 public 访问范围。按 Sites 技能使用 source workflow 同步精确源码提交及打包，保存版本后部署，并确认部署成功。GitHub push 本身不触发 Sites 发布。

不得提交 token、`.env` 或凭证。Sites 临时凭证仅经隐藏 stdin 交给官方 helper。也可将 `dist/` 内容上传任意静态主机；所有资源使用相对路径。

未启用任何付费功能，无服务端、数据库或分析服务。MIT License。
