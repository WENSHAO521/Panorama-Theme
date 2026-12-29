# Panorama

OJS 3.5 的網站主題，供 Panorama Scholarly Group 的 24 本期刊使用。

## 安裝和升級

1. 在 [Releases](https://github.com/WENSHAO521/Panorama-Theme/releases) 下載最新的 `panorama-x.x.x.x.tar.gz`。
2. 在 OJS 後台的「外掛」頁上傳安裝，已經裝過的選升級。
3. 每本期刊在「外觀」選用 Panorama。

主題依賴 OJS 的 Bootstrap 3 主題，要先安裝。

## 發行新版

1. 改 `version.xml` 的版號和日期。
2. 在 `CHANGELOG.md` 最上面加一段 `## 版號`，這段就是發行頁的文字。
3. 合併到 `main`。檢查通過後，GitHub 會自動打包並發到 Releases。

## 檔案

- `PanoramaPlugin.php`：把每本期刊的設計放進頁面。
- `journals/base-*.html`：五個系列的共用設計。
- `journals/<期刊>.json`：這本期刊用共用設計的哪些行，以及自己的部分。改了共用設計的行數，這裡的行號也要跟著改。
- `journals/viewer.html`、`viewer.json`：PDF 閱讀器和各期刊的顏色、字體。
