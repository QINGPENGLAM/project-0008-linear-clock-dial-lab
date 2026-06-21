# 晚间复盘器

这是当前项目的最新方向：一个无需构建、纯前端、可本地保存，也可以选配最小云同步的夜间记录工具。

你不需要先写完整日记，只需要填几句关于今天的碎片：

1. 今天发生了什么
2. 最想记住的一个瞬间
3. 今天做成了什么 / 卡住了什么
4. 明天最想稳住的一件事

然后它会自动帮你生成：

- 一篇“今晚日记”
- 一组“复盘摘录”
- 一句“明日锚点”
- 并按日期保存在浏览器本地
- 如果接上 Supabase，还能在手机和电脑之间同步

## 文件结构

```text
life-dial-demo/
├── index.html
├── styles.css
├── app.js
├── sync-config.js
├── supabase-schema.sql
├── manifest.webmanifest
├── sw.js
├── icons/
│   ├── apple-touch-icon.png
│   ├── icon-192.png
│   └── icon-512.png
└── README.md
```

## 运行方式

这是一个纯静态页面，不需要安装依赖。

任选一种方式：

1. 直接用浏览器打开 `index.html`
2. 或在当前目录起静态服务，例如：

```bash
python3 -m http.server 4174
```

然后访问：

```text
http://127.0.0.1:4174/
```

注意：

- 如果你想测试“安装到主屏幕”或离线缓存，尽量用 `http://127.0.0.1` / `localhost` 或上线后的 `https` 地址，不要直接双击 `file://` 打开
- 如果还没配置 Supabase，数据默认只存在当前设备浏览器的 `localStorage` 里

## 现在能做什么

- 用几个简短输入生成一篇完整一点的晚间日记
- 切换 `温柔陪伴 / 清醒拆解 / 真实碎碎念` 三种写作口吻
- 给出四个复盘视角：亮点、卡点、情绪底色、给明天的话
- 按日期保存记录，支持回看最近几晚
- 一键复制整篇内容
- 部署到 HTTPS 后可安装到手机主屏幕，像一个轻量 app 一样打开
- 可选邮箱魔法链接登录，把整份日记状态快照同步到云端

## 最小云同步怎么接

当前云同步方案：

- 前端仍然是静态页面
- 登录方式是邮箱 magic link
- 存储策略是“整份状态快照 + last-write-wins”
- 后端用 Supabase，一张表就够

### 1. 创建 Supabase 项目

建好项目后，先拿到两项配置：

- `Project URL`
- `anon public key`

### 2. 执行表结构 SQL

把 [supabase-schema.sql](./supabase-schema.sql) 里的 SQL 贴到 Supabase SQL Editor 里执行。

它会创建一张 `journal_state_snapshots` 表，并加上只允许用户读写自己数据的 RLS 策略。

### 3. 填 `sync-config.js`

把 [sync-config.js](./sync-config.js) 改成下面这样：

```js
window.APP_SYNC_CONFIG = {
  provider: "supabase",
  supabaseUrl: "https://YOUR_PROJECT.supabase.co",
  supabaseAnonKey: "YOUR_SUPABASE_ANON_KEY",
  redirectTo: "https://your-domain.com/index.html",
};
```

说明：

- `redirectTo` 要填你实际上线后的地址
- 这个地址也要加到 Supabase Auth 允许的 Redirect URLs 里
- `anon key` 本来就是前端可公开使用的 key，真正的数据权限靠 RLS 控制

### 4. 手机上怎么同步

1. 在电脑或手机上打开部署后的 HTTPS 地址
2. 在“云同步”栏输入邮箱，点“发登录链接”
3. 去邮箱里点链接
4. 登录后可以：
   - `推送到云端`
   - `恢复云端记录`
5. 之后本地改动会自动做轻量推送

### 5. 当前同步规则

- 现在不是逐条合并，而是整份状态快照覆盖
- 也就是谁后保存，云端就以谁为准
- 这对 MVP 最简单，但如果以后需要多人协作或精细合并，就要升级成逐条 entry 同步

## 设计取舍

- 先不接真实 LLM API，优先验证“碎片输入 -> 自动写作 -> 留档回看”这条交互是否有价值
- 默认历史记录先走 `localStorage`，没有配置云同步时也能完全独立运行
- 云同步先存整份状态快照，不引入复杂冲突合并
- 当前更适合先走 PWA 路线，而不是一开始就包成原生 iOS / Android App
- 引导问题设计成低负担输入，避免用户面对一整页空白日记时卡住

## 适合作为下一步升级的方向

- 接真实模型 API，让文案更像你的个人风格
- 把当前的整份快照同步升级成按单晚记录合并
- 增加周复盘、月回看、关键词云或主题趋势
- 支持导出 Markdown / TXT，或者同步到别的笔记系统
