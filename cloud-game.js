(()=>{'use strict';
const API='https://buooutovicnviclxpmzz.supabase.co/functions/v1/game-api';
const KEY='sb_publishable_hcA3WBQnNJLKNPaf6iRk_w_P4SKPO3u';
const $=id=>document.getElementById(id);
let qs=[],idx=0,score=0,token='',locked=false,drawn=false;
async function api(action,data={}) {
 const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','apikey':KEY},body:JSON.stringify({action,...data}),cache:'no-store'});
 const j=await r.json();if(!r.ok||j.error)throw Error(j.error||'連線失敗');return j;
}
function page(id){document.querySelectorAll('.screen').forEach(e=>e.classList.toggle('active',e.id===id));scrollTo(0,0)}
function notify(s){let el=$('vbim-cloud-alert');if(!el){el=document.createElement('p');el.id='vbim-cloud-alert';el.style='color:#a33b22;font-weight:bold';$('home').querySelector('.hero-copy').append(el)}el.textContent=s}
async function start(){ $('start').disabled=true;notify('正在連接雲端題庫…');try{const r=await api('start');qs=r.questions;token=r.token;idx=score=0;sessionStorage.setItem('vbimToken',token);sessionStorage.removeItem('vbimDone');notify('');page('quiz');render()}catch(e){notify(e.message)}finally{$('start').disabled=false}}
function render(){locked=false;const q=qs[idx];$('counter').textContent='第 '+(idx+1)+' 題／共 '+qs.length+' 題';$('current-score').textContent='目前 '+score+' 分';$('bar').style.width=(idx/qs.length*100)+'%';$('question').textContent=q.question;$('feedback').className='feedback';$('feedback').textContent='';$('next').disabled=true;$('choices').replaceChildren();q.options.forEach((v,i)=>{let b=document.createElement('button');b.className='choice';b.type='button';b.innerHTML='<span class="letter">'+('ABCD'[i])+'</span>';let s=document.createElement('span');s.textContent=v;b.append(s);b.onclick=()=>answer(i);$('choices').append(b)});}
async function answer(i){if(locked)return;locked=true;[...$('choices').children].forEach(b=>b.disabled=true);try{let r=await api('answer',{token,answer:i});score=r.score;$('current-score').textContent='目前 '+score+' 分';[...$('choices').children].forEach((b,j)=>{if(j===r.correctIndex)b.classList.add('correct');else if(j===i)b.classList.add('wrong')});$('feedback').textContent=(r.correct?'✅ 答對了！ ':'📖 答題說明：')+r.explanation;$('feedback').classList.add('visible');$('next').disabled=false}catch(e){locked=false;$('feedback').textContent=e.message;$('feedback').classList.add('visible');[...$('choices').children].forEach(b=>b.disabled=false)}}
function finish(){sessionStorage.setItem('vbimDone','1');$('total').textContent=score;const r=$('result-score-inline');if(r)r.textContent=score+' 分';$('comment').textContent='已完成雲端問答，請前往扭蛋抽獎。';page('result')}
function drawPage(){token=token||sessionStorage.getItem('vbimToken')||'';if(!token||sessionStorage.getItem('vbimDone')!=='1'){page('home');notify('請先完成五題問答');return}drawn=false;$('spin').disabled=false;$('machine').disabled=false;$('spin').style.display='';$('paper').classList.remove('show');$('draw-instruction').textContent='請輸入工作人員發放的一次性資格碼。';$('claim-show').hidden=true;page('draw')}
async function spin(){if(drawn||$('spin').disabled)return;const ticket=$('ticket-cloud').value.trim();if(ticket.length<10){$('draw-instruction').textContent='請先輸入有效的抽獎資格碼。';return}$('spin').disabled=true;$('machine').disabled=true;$('draw-instruction').textContent='雲端核對資格與庫存中…';try{const r=await api('draw',{token,ticket});drawn=true;$('machine').classList.add('rolling');setTimeout(()=>{$('machine').classList.remove('rolling');$('draw-heading').textContent='恭喜抽中！';$('draw-instruction').textContent='請向工作人員出示核銷碼';$('prize-name').textContent=r.name;$('prize-detail').textContent='由全場共用庫存扣除';$('claim-show').textContent='核銷碼：'+r.claimCode;$('claim-show').hidden=false;$('spin').style.display='none';$('paper').classList.add('show');document.dispatchEvent(new Event('vbim-stock-refresh'))},1200)}catch(e){$('draw-instruction').textContent='抽獎失敗：'+e.message;$('spin').disabled=false;$('machine').disabled=false}}
const label=document.createElement('label');label.style='display:block;font-weight:800;margin:18px 0';label.innerHTML='一次性抽獎資格碼 <input id="ticket-cloud" autocomplete="off" placeholder="現場工作人員發放" style="box-sizing:border-box;width:100%;display:block;padding:12px;margin-top:8px;border:1px solid #e5b58b;border-radius:12px;font:inherit">';$('spin').before(label);
const claim=document.createElement('div');claim.id='claim-show';claim.hidden=true;claim.style='font-size:22px;font-weight:900;color:#8c4518;margin:15px';$('paper').append(claim);
$('start').removeAttribute('onclick');$('start').onclick=start;
$('next').onclick=()=>{if(!locked)return;idx++;if(idx<qs.length)render();else finish()};
$('replay').removeAttribute('onclick');$('replay').onclick=start;
$('go-draw').onclick=drawPage;$('spin').onclick=spin;$('machine').onclick=spin;
if($('open-settings')){$('open-settings').onclick=()=>alert('雲端管理員設定尚待啟用；目前不允許本機修改獎品庫存。')}
const note=document.querySelector('.note');if(note)note.textContent='消防署｜數位雙生智能火場鑑識輔助系統｜雲端共用庫存版（每組抽獎資格碼限使用一次）';
page('home');
})();