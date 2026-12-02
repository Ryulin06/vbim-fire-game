// VBIM 多裝置共用庫存資訊（所有抽獎結果仍由 Supabase 伺服器決定）
// 這裡只有公開的 publishable key，沒有資料庫管理密鑰或獎品決策邏輯。
(()=>{
  const api='https://buooutovicnviclxpmzz.supabase.co/functions/v1/game-api';
  const key='sb_publishable_hcA3WBQnNJLKNPaf6iRk_w_P4SKPO3u';
  const style=document.createElement('style');
  style.textContent=`
  .cloud-stock{margin:14px 0 18px;padding:13px 16px;background:linear-gradient(135deg,#fffef9,#ffefd2);border:1px solid #f8d7a4;border-radius:17px;color:#81431f;box-shadow:0 8px 22px #ae6e2b19}
  .cloud-stock strong{display:block;font-size:15px;margin-bottom:5px}
  .cloud-stock .cloud-detail{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:13px;line-height:1.7}
  .cloud-stock .cloud-detail span{background:#fff;border-radius:999px;padding:3px 10px;font-weight:700}
  .cloud-stock button{border:0;border-radius:999px;padding:4px 12px;background:#e78126;color:#fff;font-weight:800;cursor:pointer;font-size:12px}
  .cloud-stock .cloud-note{font-size:11px;opacity:.75;margin-top:4px}
  @media(max-width:600px){.cloud-stock{margin:12px 0;padding:12px}.cloud-stock .cloud-detail{gap:6px}}
  `;
  document.head.append(style);
  const wrap=document.createElement('div');wrap.className='cloud-stock';
  wrap.innerHTML='<strong>☁️ 多手機共用獎品庫存</strong><div class="cloud-detail" id="vbim-stock-details"><span>連接雲端資料庫中…</span></div><div class="cloud-note">以伺服器實際抽獎紀錄為準；重新整理或更換手機不會重置庫存。</div>';
  const home=document.querySelector('#home .hero-copy');
  if(home && !document.getElementById('vbim-stock-details')){const cta=home.querySelector('.hero-cta');if(cta)cta.before(wrap);else home.append(wrap)}
  const draw=document.querySelector('#draw .draw-copy');
  if(draw && !document.getElementById('vbim-stock-details-draw')){const clone=wrap.cloneNode(true);clone.querySelector('#vbim-stock-details').id='vbim-stock-details-draw';const btn=draw.querySelector('#spin');if(btn)btn.before(clone);else draw.append(clone)}
  const nodes=()=>[document.getElementById('vbim-stock-details'),document.getElementById('vbim-stock-details-draw')].filter(Boolean);
  let last=0,loading=null;
  const escape=(s)=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  async function refresh(force=false){
    if(loading)return loading;
    if(!force&&Date.now()-last<15000)return;
    loading=(async()=>{
      try{
        const rsp=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json','apikey':key},body:JSON.stringify({action:'stock'}),cache:'no-store'});
        const json=await rsp.json();
        if(!rsp.ok||json.error)throw Error(json.error||'連線暫時失敗');
        last=Date.now();
        const chips='<span>全場剩餘 '+Number(json.remaining)+' / '+Number(json.total)+' 份</span>'+json.prizes.map(p=>'<span>'+escape(p.name)+' '+Number(p.remaining)+' 份</span>').join('')+'<button type="button" data-vbim-refresh>更新庫存</button>';
        nodes().forEach(n=>n.innerHTML=chips);
      }catch(e){nodes().forEach(n=>{n.textContent='雲端庫存暫時無法更新，請稍後再試。';const b=document.createElement('button');b.type='button';b.textContent='重試';b.onclick=()=>refresh(true);n.append(b)})}
      finally{loading=null}
    })();
    return loading;
  }
  document.addEventListener('click',ev=>{if(ev.target.closest('[data-vbim-refresh]'))refresh(true)});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(true)});
  document.getElementById('start')?.addEventListener('click',()=>refresh(true));
  document.getElementById('go-draw')?.addEventListener('click',()=>refresh(true));
  document.getElementById('spin')?.addEventListener('click',()=>setTimeout(()=>refresh(true),2300));
  document.addEventListener('vbim-stock-refresh',()=>refresh(true));
  refresh(true);
  setInterval(()=>{if(!document.hidden)refresh()},45000);
})();
