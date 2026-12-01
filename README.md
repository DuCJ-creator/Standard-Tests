# Standard Tests · Jupiter

Jupiter 的單一標準測驗入口。CAP、GSAT 與 TOEFL Junior 共八個測驗工作區在同一頁切換；原始試卷、音訊、答題與批改介面完整保留。

## Repository 結構

```text
standard-tests/
├── index.html                 # Jupiter 主入口
├── app.js                     # 測驗切換、網址狀態與 iframe 高度協調
├── styles.css                 # Jupiter 入口視覺與響應式版面
├── cap/                       # CAP 三個測驗頁
├── gsat/                      # GSAT 四個測驗頁
├── toefl-junior/              # TOEFL Junior 三回模擬測驗
├── data/                      # 所有 CSV / JSON 題庫與答案
├── assets/
│   ├── cap/                   # CAP PDF 與 MP3
│   ├── gsat/                  # GSAT PDF
│   └── toefl-junior/          # TOEFL Junior PDF 與 MP3
├── shared/                    # 原測驗頁共用的非阻塞通知
├── content-manifest.json      # 原始網址、本地頁面與依賴清單
└── DESIGN.md                  # Jupiter 設計與互動規格
```

## 八個測驗入口

| 分類 | 測驗 | 本地頁面 |
| --- | --- | --- |
| CAP | Vocabulary & Grammar | `cap/vocabulary-grammar.html` |
| CAP | Listening | `cap/listening.html` |
| CAP | Reading | `cap/reading.html` |
| GSAT | Vocabulary | `gsat/vocabulary.html` |
| GSAT | Comprehensive | `gsat/comprehensive.html` |
| GSAT | Cloze | `gsat/cloze.html` |
| GSAT | Reading | `gsat/reading.html` |
| TOEFL Junior | Mock Tests 1–3 | `toefl-junior/index.html` |

## 使用方式

所有題庫與媒體均使用 repository 內的相對路徑。由於 CSV / JSON 透過 `fetch()` 載入，請使用 GitHub Pages 或本機網站伺服器開啟，不要直接雙擊 `index.html`。

GitHub Pages 可在 repository 的 Settings → Pages 選擇由 `main` branch 根目錄部署。

## 容量說明

Repository 約 140 MB，主要來自官方試卷音訊。單一檔案均低於 GitHub 100 MB 的一般檔案上限，不需要 Git LFS。
