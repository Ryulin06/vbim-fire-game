# VBIM 數位雙生消防問答抽獎遊戲

正式網站使用 GitHub Pages + Supabase 共用資料庫，不使用 Netlify。

## 網站發布
1. 將最新版 `index.html` 放在儲存庫根目錄（main 分支）。
2. Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save。
3. 網址預計為 https://ryulin06.github.io/vbim-fire-game/

## 遊戲
- 五題問答透過後端判分。
- 工作人員發放一次性抽獎資格碼，每組限用一次。
- Supabase 伺服器端同步庫存、處理抽獎、發給核銷碼。
- 管理員登入後可以設定獎品數量、產生資格碼及核銷。

## 管理員第一次使用
在 Supabase Authentication → Users 新增 Email/密碼帳號，再用 SQL 將其 UUID 加入 `public.vbim_admins`；舊版示範密碼無效。具體步驟請參閱新版 ZIP 中的「部署說明.txt」。
