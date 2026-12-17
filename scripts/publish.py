from pathlib import Path

src=Path("index.html").read_text(encoding="utf-8")
assert 'id="start"' in src and 'id="spin"' in src, "Incorrect source HTML"
assert '<div class="hero-cta">' in src, "Home CTA missing"
assert 'id="prize-name"' in src, "Prize display missing"

card = """<div class="cloud-stock" aria-label="多手機共用獎品庫存">
<strong>☁️ 多手機共用獎品庫存</strong>
<div class="cloud-detail" id="vbim-stock-details"><span>正在讀取雲端庫存…</span></div>
<div class="cloud-note">全場共用同一份獎品庫存。抽獎結果以 Supabase 伺服器為準。</div>
</div>"""
card_draw=card.replace('id="vbim-stock-details"', 'id="vbim-stock-details-draw"')
src=src.replace('<div class="hero-cta">',card+'\n<div class="hero-cta">',1)
marker='<button class="btn primary" id="spin"'
assert marker in src, "Draw button not found"
src=src.replace(marker,card_draw+'\n'+marker,1)

style="""<style id="vbim-stock-permanent-style">
.cloud-stock{display:block!important;margin:14px 0 18px;padding:13px 16px;background:linear-gradient(135deg,#fffef9,#ffefd2);border:1px solid #f8d7a4;border-radius:17px;color:#81431f;box-shadow:0 8px 22px #ae6e2b19}
.cloud-stock strong{display:block;font-size:16px;margin-bottom:5px}
.cloud-stock .cloud-detail{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:13px;line-height:1.7}
.cloud-stock .cloud-detail span{background:#fff;border-radius:999px;padding:3px 10px;font-weight:700}
.cloud-stock .cloud-note{font-size:11px;opacity:.75;margin-top:5px}
.cloud-stock button{border:0;border-radius:999px;padding:4px 12px;background:#e78126;color:#fff;font-weight:800;cursor:pointer;font-size:12px}
@media(max-width:600px){.cloud-stock{margin:12px 0;padding:12px}}
</style>"""
src=src.replace('</head>',style+'\n</head>',1)

release='<meta name="vbim-release" content="direct-draw-2026-12-17" />'
src=src.replace('</head>',release+'\n</head>',1)
# Keep the current inline direct-draw game, including administrator settings.
assert "game-api-direct" in src and "api('draw',{token})" in src
assert '一次性抽獎資格碼' not in src and 'ticket-cloud' not in src
src=src.replace("ensureTicketInput();", "")
src=src.replace("function ensureTicketInput(){", "function ensureDirectStockPanel(){")
# The inline game uses stock-live; provide its expected element inside the existing card.
src=src.replace('id="vbim-stock-details-draw"', 'id="vbim-stock-details-draw"',1)
src=src.replace(marker,'<p id="stock-live" hidden></p>'+marker,1)
assert 'id="stock-live"' in src
src=src.replace("confetti();api('stock')", "confetti();document.dispatchEvent(new Event('vbim-stock-refresh'));api('stock')")
src=src.replace('</body>', '<script defer src="./multi-device.js?v=20261217-direct"></script>\n</body>',1)
out=Path('dist')
out.mkdir(exist_ok=True)
(out/'index.html').write_text(src,encoding='utf-8')
(out/'.nojekyll').touch()
stock=Path('multi-device.js').read_text(encoding='utf-8').replace('/functions/v1/game-api\'', '/functions/v1/game-api-direct\'')
(out/'multi-device.js').write_text(stock,encoding='utf-8')
# Keep old cached script URLs harmless on new releases.
(out/'cloud-game.js').write_text('// Obsolete; direct game is included in index.html.\n',encoding='utf-8')
assert 'cloud-game.js' not in src and 'ticket-cloud' not in src
assert 'id="vbim-stock-details"' in src and 'id="vbim-stock-details-draw"' in src
print("Validated direct quiz-to-draw release without ticket input or old game script.")
