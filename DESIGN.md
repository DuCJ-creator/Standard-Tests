---
version: alpha
colors:
  primary: "#F39A48"
  space: "#070B25"
  orbit: "#0D1235"
  panel: "#141A3A"
  cyan: "#4EE6F4"
  jupiter: "#F39A48"
  jupiterDeep: "#C84D2F"
  readingSurface: "#F5F6FA"
  text: "#F7F9FF"
  muted: "#9FA8C7"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Avenir Next, sans-serif"
  chinese:
    fontFamily: "Noto Serif TC, Iowan Old Style, serif"
rounded:
  portal: "27px"
  stage: "20px"
  tab: "12px"
spacing:
  portalGap: "8px"
  tabGap: "7px"
components:
  testTab:
    height: "72px"
  stageBar:
    height: "58px"
---

# Standard Tests — Jupiter Design Context

## Overview

Jupiter 是 Teacher Shirley 太空首頁中的「Standard Tests」第一層目的地。這個 repository 的唯一工作，是讓學生在一個頁面中切換 CAP、GSAT 與 TOEFL Junior 的八個完整測驗工作區，同時保留每套原始測驗的試卷、音訊、答題、批改與筆記功能。

視覺概念是「軌道測驗控制台」：Jupiter 只在頁首出現一次；內容導覽先區分 CAP、GSAT、TOEFL Junior 三套考試系統，再顯示該系統的練習種類，不再重複使用星球。最重要的記憶點是橘紅色 Jupiter 紋理標記與清楚的兩層考試索引。

## Colors

入口沿用 Teacher Shirley 的深藍太空底色與青色介面訊號。Jupiter 使用橘紅色 `#F39A48`／`#C84D2F`，對應總網頁中 Jupiter 的暖橙色，而不是 Saturn 的金黃色。各測驗僅用低面積色條協助辨識；白色內容舞台讓原始測驗頁保有自己的視覺世界。

## Typography

Bricolage Grotesque 用於英文、代碼與介面；Noto Serif TC 用於中文標題。原始測驗頁維持各自既有字體，不強制套用入口頁字體。

## Layout

版面順序為：緊湊導覽列 → 小型 Jupiter 身分列 → 三種考試類型 → 所選考試的練習索引 → 單一內容舞台。任何畫面都不把八個練習一字排開；窄螢幕保留三種考試類型，練習索引則改為可水平滑動，不縮小文字或把測驗改成星球卡片。

## Elevation & Depth

深度只用於入口外框、選中狀態與內容舞台。原始測驗頁的陰影與層次由各頁自行管理；入口不覆蓋或重新包裝其內部元件。

## Shapes

Jupiter 標記是唯一的圓形天體。測驗索引使用 12px 圓角矩形，內容舞台使用 20px 圓角；所有互動元件保留清楚的鍵盤焦點。

## Components

- Exam tab：第一層只顯示 CAP、GSAT、TOEFL Junior，包含完整名稱與練習數量。
- Test tab：第二層只顯示目前考試類型的練習；選中狀態以左側色條及背景變化表達。
- Stage bar：顯示目前測驗代碼、名稱與所屬考試。
- Content stage：在同一頁載入原始測驗；保留固定的載入與錯誤空間，避免跳動。
- Legacy notice：原始頁需要提示時使用非阻塞、具 live-region 的通知，不使用瀏覽器 alert。

網址以 `?exam=` 與 `?test=` 保存目前考試類型及測驗，並支援瀏覽器上一頁／下一頁。兩層索引各自支援方向鍵、Home 與 End；動態內容同源載入並自動調整高度。所有 CSV、JSON、PDF、MP3 均由本 repository 的相對路徑提供。

## Do's and Don'ts

- Do：保留八個測驗工作區的原始設計與功能。
- Do：先選考試類型，再顯示該考試的練習項目。
- Do：Jupiter 只作為第一層入口識別，測驗使用扁平索引。
- Do：新資料放入 `data/`，新試卷或音訊放入對應的 `assets/` 子資料夾。
- Don't：不要重新連回 Teacher-Shirley、TFJ-Mock、Google Sheet 或 Google Docs Viewer 取得測驗內容。
- Don't：不要把原始測驗簡化成單一題卡或統一視覺模板。
- Don't：不要把 CAP、GSAT 與 TOEFL Junior 的練習混在同一排。
