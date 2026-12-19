# 自然拼读进阶训练营 · 配套音频站（Level 5–7）

面向 4—6 岁儿童及家长的独立轻量静态音频站，配合纸质版《自然拼读进阶训练营》（15 天）使用，与 L1 音频站完全独立。

## 音频命名规则（放入 `audio/` 目录）
- 数字后缀：`1` = 单词和读音，`2` = 开口说句子，`3` = 单词小火车
- 15 天对应前缀（兼容大小写，支持 `.mp3` / `.m4a`）：
  - **Level 5（Magic e）**：`a_e`、`i_e`、`o_e`、`u_e`
  - **Level 6（Vowel Teams）**：`ai ay`、`ee ea`、`oa ow`、`igh y`、`oo长`（Day 09 长音）、`oo短`（Day 10 短音）
  - **Level 7（R-controlled）**：`ar`、`or`、`er`、`ir`、`ur`

## 更新音频步骤
1. 将新的或替换的音频文件放入 `audio/` 文件夹；
2. 运行资源清单脚本（无需修改任何网页代码）：
   ```bash
   python scripts/generate-manifest.py
   ```
3. 重新推送至 GitHub Pages 即可生效。

## URL 参数直达（方便制作一课一码）
- 首页默认 Day 01：`index.html`
- 直达某一天：`index.html?day=1` 至 `index.html?day=15`（例如 `?day=9` 为 `oo (长音)`，`?day=10` 为 `oo (短音)`）

## 本地预览
```bash
python -m http.server 8081
```
浏览器打开 `http://localhost:8081`。
