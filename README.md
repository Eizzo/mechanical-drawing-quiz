# 机械工程制图 · 课件联动版

基于 Eizzo/mechanical-drawing-quiz 的 main 快照（207701ac88afe068337adc6ab5550cf33822c1bf）；未变更题库答案、题图、判分规则。知识点按章节和题库文件名匹配，尚未逐题人工校对。主站保留原先的浏览器学习记录键。

## 本地构建

要求 Python 3，校验另需 Node.js 22 或以上。无需安装项目依赖。

    python3 scripts/build_pages.py --output dist
    node scripts/check_site.mjs dist
    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

打开 http://127.0.0.1:8080/ 即可验证。也可直接打开生成的 dist/index.html。输出目录需不存在，以免覆盖用户文件。

课件 PDF 来自 ME21–ME25，保留完整页数，点击标签打开相应页；下载可从「下载课件」操作。与这套题库无直接对应的其余课件不进站点。可选离线构建：给构建命令加 --originals-dir <原课件目录>，站点包会同时提供这五份原 PPTX 下载。原件最大超过普通 Git 的单文件限制，不要把原 PPTX 或离线完整版压缩包加进公开仓库。

## GitHub Pages

仅在确认拥有这五份课件的公开分发授权后，才将本目录的源码和课件提交 PR。公开 Pages 与仓库内的 PDF 都能被访问和下载。若没有公开分发权限，不要提交 PDF；应改为指向有访问权限的校内存储或只使用离线版本。

1. 仓库管理员把 Settings → Pages → Build and deployment → Source 设置为 GitHub Actions。
2. 合并至 main 后自动构建、检查、上传并部署。PR 只做构建和校验，不部署；也可在 main 手动运行工作流。
3. 工作流仅上传构建出来的 dist，不上传源码、机器路径或原课件目录。访问地址以部署任务输出为准。

## 示例

第 58 题「向视图」→ ME24 第 7 页；第 349 题「斜剖视图」→ ME24 第 50 页；第 556 题「相贯螺纹孔」→ ME25 第 34 页。模拟考试作答时不显示课件标签，交卷回顾时恢复。

GitHub 文档：https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
