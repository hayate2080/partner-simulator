(function(){
'use strict';
const L=window.Life,$=id=>document.getElementById(id),KEY='futariLifeV6',INTRO='futariLifeV6Intro';
const yen=n=>'¥'+Math.round(n).toLocaleString('ja-JP'),esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let state,storageOK=true,tab='today',filter='all',journalFilter='all',intro=false,toastTimer;
let protectedSave=false,original;
try{
 original=localStorage.getItem(KEY);
 if(original!==null){
  const saved=JSON.parse(original);
  if(!L.valid(saved))throw Error();
  state=saved;
 }
}catch{protectedSave=true}
try{intro=!localStorage.getItem(INTRO)}catch{intro=true}
if(!state)state=L.initial();
function save(){
 if(protectedSave){$('saveState').textContent='保存停止';return}
 try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;$('saveState').textContent='● 自動保存'}
 catch{storageOK=false;$('saveState').textContent='未保存'}
}
function prepareReplacement(){
 try{
  if(protectedSave){
   if(original===undefined||localStorage.getItem(KEY)!==original)throw Error();
   const key=KEY+'Recovery',prior=localStorage.getItem(key);
   if(prior!==null&&prior!==original)throw Error();
   if(prior===null)localStorage.setItem(key,original);
   if(localStorage.getItem(key)!==original)throw Error();
   protectedSave=false;
  }else localStorage.setItem(KEY+'Backup',JSON.stringify(state));
  return true;
 }catch{
  $('dialog').close();
  toast('元の記録を保護できないため、変更を中止しました');
  return false;
 }
}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200)}
const tabs=[['today','⌂','生活'],['calendar','▦','予定'],['room','▤','部屋'],['money','¥','家計'],['journal','▧','日記']];
const cats=[['all','すべて'],['couple','二人'],['house','家事'],['personal','自分'],['workrest','仕事・休息']];
const matches=(a,f)=>f==='all'||a.cat===f||f==='personal'&&['solo','friend'].includes(a.cat)||f==='workrest'&&['work','rest'].includes(a.cat);
const metric=(key,color='')=>'<div><div class="metric-label"><span>'+esc(L.labels[key])+'</span><b>'+state[key]+'</b></div><div class="bar '+color+'"><i style="width:'+state[key]+'%"></i></div></div>';
const page=(title,sub)=>'<div class="page-title"><h2>'+title+'</h2><p>'+sub+'</p></div>';
const dayLabel=d=>d+'日目 ('+L.weekdays[(d-1)%7]+')';
const season=d=>['春','夏','秋','冬'][Math.floor(((d-1)%365)/91)%4];
function nav(){const locked=!!(state.pending||state.report);$('nav').innerHTML=tabs.map(([id,i,name])=>'<button class="nav-btn '+(tab===id?'active':'')+'" data-tab="'+id+'" '+(locked&&id!=='today'?'disabled':'')+'><span class="nav-icon">'+i+'</span><span>'+name+'</span></button>').join('')}
function render(scroll=false){if(state.pending||state.report)tab='today';nav();$('app').innerHTML=({today,calendar,room,money,journal}[tab])();window.PortraitMotion?.mount();if(scroll)window.scrollTo({top:0,behavior:'instant'});save()}
function partnerLine(){
 if(state.pending)return L.events.find(e=>e.id===state.pending.id).body;
 if(state.promise?.day===state.day&&state.promise.slot===state.slot)return '「約束してた時間だね。今日は何しようか？」';
 const p=state.plan[state.slot];
 if(p==='work')return '「行ってきます。今日も頑張ろうね。」';
 if(p==='overtime')return '「ごめん、今日は少し遅くなりそう。」';
 if(p==='friends')return '「今日は友達と会ってくるね。」';
 if(p==='errands')return '「ちょっと用事を済ませてくるね。」';
 if(p==='hobby')return '「今日は自分の好きなことをするね。」';
 if(p==='rest'||state.herEnergy<36)return '「今日は少しゆっくりしたいな。」';
 if(state.chores>65)return '「家のこと、そろそろ一緒に片付けたいね。」';
 if(state.day===1&&state.slot===0)return '「おはよう。これから二人で、どんな暮らしにしようか？」';
 const lines=[['おはよう。今日もよろしくね。','朝ごはん、どうする？','いい天気だね。何しようか。'],['今日は何しようかな。','お昼、一緒に食べられる？','それぞれの時間も楽しもうね。'],['お疲れさま。今日はどうだった？','夕飯、何にしようか。','今日の残りはどう過ごす？'],['今日も一日お疲れさま。','のんびりしたい気分だな。','明日はどんな日になるかな。']];
 return '「'+lines[state.slot][(state.day-1)%3]+'」';
}
function hero(){let mood=state.pending?L.events.find(e=>e.id===state.pending.id).mood:L.statusMood(state);let img=window.LIFE_PORTRAITS?.[mood]||window.LIFE_PORTRAITS?.normal||'';return '<section class="hero '+(state.slot===3?'night':state.slot===2?'evening':'')+'"><div class="hero-copy"><div class="date-flag">'+season(state.day)+'　・　第'+Math.ceil(state.day/7)+'週</div><div class="hero-date">'+state.day+'日目</div><div class="hero-time">'+L.weekdays[(state.day-1)%7]+'曜日　'+L.hours[state.slot]+'</div><div class="hero-sub">'+(L.weekend(state)?'休日':'平日')+' / '+L.times[state.slot]+'の時間</div><div class="hero-bubble">'+esc(partnerLine())+'</div></div><img class="hero-portrait" data-mood="'+mood+'" src="'+img+'" alt="彼女の表情"><button type="button" class="art-open" data-command="portrait" aria-label="彼女のイラストを拡大"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button></section>'}
function timeline(){return '<div class="panel"><div class="panel-head"><h2>今日の予定</h2><small>彼女のスケジュール</small></div><div class="timeline">'+L.times.map((x,i)=>'<div class="time '+(i===state.slot?'current':i<state.slot?'past':'')+'"><strong>'+L.hours[i]+'</strong>'+x+'<span class="tiny">'+(i<state.slot?'✓ ':i===state.slot?'● ':'')+esc(L.planNames[state.plan[i]])+'</span></div>').join('')+'</div>'+(state.promise?'<div class="promise-line">🤝 約束：'+dayLabel(state.promise.day)+' '+L.times[state.promise.slot]+'に二人で過ごす'+(state.promise.day===state.day&&state.promise.slot===state.slot?'（今）':'')+'</div>':'')+'</div>'}
function status(){return '<div class="panel"><div class="panel-head"><h2>二人のコンディション</h2><small>0–100</small></div><div class="quick-stat">'+metric('joy')+metric('herJoy','rose')+metric('trust')+metric('close','rose')+metric('energy','gold')+metric('herEnergy','gold')+metric('freedom','blue')+metric('herFreedom','blue')+'</div><div class="resources"><div class="resource"><small>生活資金</small><strong>'+yen(state.money)+'</strong></div><div class="resource"><small>食材</small><strong>'+state.food+' / 12</strong></div><div class="resource"><small>家事残り</small><strong>'+state.chores+'%</strong></div></div></div>'}
function actionCard(a){return '<button class="action '+a.cat+'" data-action="'+a.id+'" '+(a.reason?'disabled':'')+'><div class="act-top"><span class="emoji">'+a.icon+'</span><span class="cost">'+(a.id==='overtime'?'+¥2,500':a.cost?yen(a.cost):'無料')+(a.duration?' · 2枠':'')+'</span></div><h3>'+a.name+'</h3><span class="desc">'+a.desc+'</span>'+(a.reason?'<span class="reason">'+a.reason+'</span>':'')+'</button>'}
function eventPanel(){const e=L.events.find(x=>x.id===state.pending.id);return '<div class="panel event" id="decision"><div class="event-tag">生活イベント</div><h2>'+e.title+'</h2><div class="dialogue">'+esc(e.body)+'</div><div class="options">'+e.choices.map((c,i)=>'<button class="option" data-choice="'+i+'">'+esc(c.text)+'</button>').join('')+'</div><p class="hint">その時の自分と彼女の状況を考えて選びましょう。</p></div>'}
function report(){const r=state.report,g=L.goals.find(x=>x.id===r.goal);return '<div class="panel event" id="decision"><div class="eyebrow">WEEKLY DIARY</div><h2>第'+Math.ceil(r.day/7)+'週のふり返り</h2><div class="result">'+(r.ok?'🌱 週間目標を達成！':'今週も、お疲れさま。')+'<br>'+esc(g.name)+'</div><div class="report-lines">'+[['二人時間',r.week.couple+'回'],['自分時間',r.week.solo+'回'],['家事',r.week.house+'回'],['友達',r.week.friend+'回'],['自分の幸福',r.joy],['彼女の幸福',r.herJoy]].map(([a,b])=>'<div><small>'+a+'</small><strong>'+b+'</strong></div>').join('')+'</div><p class="hint">目標は次の週も予定画面で変更できます。</p><button class="primary" data-command="continueWeek">次の週へ進む</button></div>'}
function ending(){return state.ending&&!state.ending.seen?'<div class="panel ending"><div class="eyebrow">ONE YEAR TOGETHER</div><h2>同棲生活 一周年</h2><strong>'+esc(state.ending.title)+'</strong><p>365日を過ごした二人の暮らしのひとつの形です。これからも生活を続けられます。</p><button class="primary" data-command="ending">これからの暮らしへ</button></div>':''}
function today(){let delta=Object.entries(state.lastDelta||{}).filter(([k,v])=>k!=='money'&&v!==0).slice(0,5).map(([k,v])=>'<span class="delta '+(k==='chores'?v<0?'plus':'minus':v>0?'plus':'minus')+'">'+esc(L.labels[k])+' '+(v>0?'+':'')+v+'</span>').join('');let result=state.lastMessage?'<div class="result">'+esc(state.lastMessage)+(delta?'<div class="delta-row">'+delta+'</div>':'')+'</div>':'';let options=L.actions(state).filter(a=>matches(a,filter));let introBox=intro?'<div class="intro-note"><span>🌱</span><span>1日は4つの時間帯。仕事や趣味、家事、二人の時間を選びながら、暮らしを積み重ねましょう。</span><button data-command="dismissIntro" aria-label="閉じる">×</button></div>':'';
 return hero()+introBox+ending()+(state.pending?eventPanel():state.report?report():timeline()+result+'<div class="resources compact"><div class="resource"><small>生活資金</small><strong>'+yen(state.money)+'</strong></div><div class="resource"><small>体力</small><strong>'+state.energy+'</strong></div><div class="resource"><small>家事残り</small><strong>'+state.chores+'%</strong></div></div><div class="section-title" id="actionsTop"><h2>何をする？</h2><small>'+L.times[state.slot]+'の行動</small></div><div class="filters">'+cats.map(([id,label])=>'<button class="chip '+(filter===id?'active':'')+'" data-filter="'+id+'">'+label+'</button>').join('')+'</div><div class="actions">'+(options.length?options.map(actionCard).join(''):'<div class="empty full-width">この時間帯に選べる行動はありません。</div>')+'</div><button class="secondary routine" data-command="routine">残りの時間をおまかせで過ごす</button>'+status()+(L.weekend(state)||state.slot!==1?'':'<p class="hint">平日の昼は勤務時間。有休を使って休むこともできます。</p>')+'<div class="panel"><div class="panel-head"><h2>今日の彼女</h2><small>行動履歴</small></div>'+(state.partnerNotes.length?state.partnerNotes.map(n=>'<div class="journal-row"><span>・</span><div>'+esc(n)+'</div></div>').join(''):'<p class="hint">これから一日が始まります。</p>')+'</div>')}
function calendar(){let start=state.day-(state.day-1)%7,w=state.week,g=L.goals.find(x=>x.id===state.goal);return page('予定と目標','二人の予定を確認し、暮らしの目標を選ぶ。')+'<div class="panel"><div class="panel-head"><h2>第'+Math.ceil(state.day/7)+'週</h2><small>'+season(state.day)+'</small></div><div class="week-grid">'+L.weekdays.map((x,i)=>'<div class="'+(start+i===state.day?'active':'')+'">'+x+'<b>'+(start+i)+'</b>'+(start+i===state.day?'今日':start+i<state.day?'✓':'　')+'</div>').join('')+'</div><div class="promise-line">'+(state.promise?'🤝 '+dayLabel(state.promise.day)+' '+L.times[state.promise.slot]+'：二人で過ごす':'🤝 現在の約束はありません')+'</div></div>'+timeline()+'<div class="panel"><div class="panel-head"><h2>今週の目標</h2><span class="tag-small">達成 '+state.goalsDone+'週</span></div><p class="goal-progress">'+esc(g.name)+'：'+esc(g.desc)+' • '+(g.test(w)?'条件達成済み':'進行中')+'</p><div class="report-lines">'+[['二人時間',w.couple],['自分時間',w.solo],['家事',w.house],['手料理',w.cook],['友達',w.friend],['休息',w.rest]].map(([a,b])=>'<div><small>'+a+'</small><strong>'+b+'回</strong></div>').join('')+'</div>'+L.goals.map(x=>'<button class="goal-option '+(x.id===state.goal?'active':'')+'" data-goal="'+x.id+'"><span>'+(x.id===state.goal?'●':'○')+'</span><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.desc)+'</small></div></button>').join('')+'</div><div class="panel"><div class="panel-head"><h2>交友関係</h2><small>友達との時間も大切に</small></div>'+metric('friends','blue')+'<p class="hint">最後に友達と過ごした日：'+(state.lastFriend?state.lastFriend+'日目':'まだなし')+'</p><p class="hint">有休残数：'+state.leave+'日</p></div>'}
function room(){return page('二人の部屋','家具をそろえて、日々を少しずつ快適に。')+'<div class="room-summary"><div class="eyebrow">MY HOME</div><h2>暮らしの空間</h2><p>家具 '+state.owned.length+' / '+L.furniture.length+'　・　残高 '+yen(state.money)+'</p><div class="room-collection">'+(state.owned.length?state.owned.map(id=>L.furniture.find(x=>x.id===id)?.icon||'').join(' '):'🏡')+'</div></div><div class="panel"><div class="panel-head"><h2>家具・家電</h2><small>生活に効果があるもの</small></div><div class="items">'+L.furniture.map(f=>{let owned=state.owned.includes(f.id);return '<div class="item '+(owned?'owned':'')+'"><div class="item-icon">'+f.icon+'</div><strong>'+f.name+'</strong><p>'+f.desc+'</p><button data-buy="'+f.id+'" '+(owned||state.money<f.cost?'disabled':'')+'>'+(owned?'✓ 設置済み':state.money<f.cost?yen(f.cost)+'・資金不足':yen(f.cost)+'で購入')+'</button></div>'}).join('')+'</div></div>'}
function money(){let income=state.ledger.filter(x=>x.amount>0).reduce((a,b)=>a+b.amount,0),expense=state.ledger.filter(x=>x.amount<0).reduce((a,b)=>a-b.amount,0);return page('家計','使えるお金と生活費を把握する。')+'<div class="panel"><div class="eyebrow">共同生活資金</div><div class="money-big '+(state.money<0?'danger':'')+'">'+yen(state.money)+'</div><div class="report-lines"><div><small>次回の給料日</small><strong>'+((Math.floor((state.day-1)/28)+1)*28)+'日目</strong><small>二人の給料 ¥310,000</small></div><div><small>固定費</small><strong>¥115,000</strong><small>4週間ごと</small></div><div><small>今週の自由支出</small><strong>'+yen(state.week.spent)+'</strong></div><div><small>食材</small><strong>'+state.food+' / 12</strong></div></div><p class="hint">食材は毎晩1つ消費。不足した日は食費900円。残業には手当があります。</p></div><div class="panel"><div class="panel-head"><h2>最近の収支</h2><small>収入 '+yen(income)+' / 支出 '+yen(expense)+'</small></div>'+(state.ledger.length?state.ledger.slice(0,40).map(x=>'<div class="ledger-row"><div>'+esc(x.name)+'<small>'+x.day+'日目</small></div><b class="'+(x.amount>0?'plus':'minus')+'">'+(x.amount>0?'+':'−')+yen(Math.abs(x.amount))+'</b></div>').join(''):'<div class="empty">まだ収支はありません。</div>')+'</div>'}
function journal(){let logs=state.log.filter(x=>journalFilter==='all'||x.type===journalFilter);return page('ふたりの日記','思い出や暮らしの変化を振り返る。')+'<div class="panel"><div class="panel-head"><h2>思い出</h2><small>'+state.memories.length+'件</small></div><div class="memories">'+(state.memories.length?state.memories.slice().reverse().map(x=>'<div class="memory"><span>'+esc(x.icon)+'</span><strong>'+esc(x.title)+'</strong><small>'+x.day+'日目</small></div>').join(''):'<div class="empty full-width">デートや目標達成など、思い出を集めましょう。</div>')+'</div></div><div class="panel"><div class="panel-head"><h2>関係の記録</h2><small>週末の信頼度</small></div>'+(state.history.length?state.history.slice(-8).reverse().map(x=>'<div class="history-row"><small>'+x.day+'日目</small><div class="bar"><i style="width:'+x.trust+'%"></i></div><b>'+x.trust+'</b></div>').join(''):'<div class="empty">一週間を過ごすと記録されます。</div>')+'<p class="hint">守った約束：'+state.fulfilled+'回 / 守れなかった約束：'+state.misses+'回</p></div><div class="panel"><div class="panel-head"><h2>生活の記録</h2></div><div class="filters">'+[['all','全部'],['life','行動'],['event','会話'],['money','買い物'],['promise','約束']].map(([id,n])=>'<button class="chip '+(id===journalFilter?'active':'')+'" data-journal="'+id+'">'+n+'</button>').join('')+'</div>'+(logs.length?logs.slice(0,50).map(x=>'<div class="journal-row"><span>'+({life:'・',event:'💬',money:'🛍️',promise:'🤝',memory:'🌱'}[x.type]||'・')+'</span><div>'+esc(x.text)+'<small>'+x.day+'日目 '+(L.times[x.slot]||'')+'</small></div></div>').join(''):'<div class="empty">記録はまだありません。</div>')+'</div>'+(state.ending?'<div class="panel"><h2>一周年の記録</h2><p>'+esc(state.ending.title)+'</p></div>':'')}
function modal(html){$('dialog').innerHTML='<button class="close-dialog" data-command="closeDialog" aria-label="閉じる">×</button>'+html;if(!$('dialog').open)$('dialog').showModal()}
function afterAction(priorDay){filter='all';render(true);if(state.report||state.pending){requestAnimationFrame(()=>document.getElementById('decision')?.scrollIntoView({block:'start',behavior:'instant'}))}else{toast(state.day!==priorDay?'新しい一日が始まりました':state.lastMessage);if(state.day===priorDay)requestAnimationFrame(()=>document.getElementById('actionsTop')?.scrollIntoView({block:'start',behavior:'instant'}))}}
document.body.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.tab){tab=b.dataset.tab;render(true);return}
 if(b.dataset.filter){filter=b.dataset.filter;render();return}
 if(b.dataset.journal){journalFilter=b.dataset.journal;render();return}
 if(b.dataset.action){const day=state.day; if(L.act(state,b.dataset.action))afterAction(day);return}
 if(b.dataset.choice!==undefined){const day=state.day;if(L.resolve(state,+b.dataset.choice))afterAction(day);return}
 if(b.dataset.goal){L.setGoal(state,b.dataset.goal);render();toast('週間目標を変更しました');return}
 if(b.dataset.buy){const f=L.furniture.find(x=>x.id===b.dataset.buy);modal('<h2>'+f.icon+' '+f.name+'</h2><p>'+f.desc+'</p><p>価格 '+yen(f.cost)+' / 購入後の残高 '+yen(state.money-f.cost)+'</p><button class="primary" data-confirm-buy="'+f.id+'">購入する</button><button class="secondary" data-command="closeDialog">キャンセル</button>');return}
 if(b.dataset.confirmBuy){if(L.buy(state,b.dataset.confirmBuy)){ $('dialog').close();render();toast('部屋に設置しました！')}return}
 switch(b.dataset.command){
 case 'dismissIntro':intro=false;try{localStorage.setItem(INTRO,'1')}catch{}render();break;
 case 'routine':modal('<h2>おまかせで過ごす</h2><p>残りの時間を、仕事・家事・休息・二人の予定を優先して自動で進めます。会話イベントが発生したら停止します。必要な買い出しや友情のためにお金を使うことがあります。</p><button class="primary" data-command="routineYes">おまかせで進める</button><button class="secondary" data-command="closeDialog">キャンセル</button>');break;
 case 'routineYes':{ $('dialog').close();let day=state.day;L.routine(state);afterAction(day);break}
 case 'continueWeek':L.clearReport(state);render(true);break;
 case 'ending':state.ending.seen=true;render(true);break;
 case 'portrait':window.PortraitMotion?.open();break;
 case 'settings':modal('<h2>設定</h2><p>ふたりの暮らし 6.5.1</p><label class="art-setting">イラストの動き<input type="checkbox" id="portrait-motion" aria-describedby="portrait-hint"></label><p id="portrait-hint"></p><p>'+(protectedSave?'以前の記録を保護中です。今の進行は保存されません。必要ならダウンロードしてください。':'進行状況は端末に自動保存されます。')+'新しい生活モードと旧版のセーブは別管理です。</p><button class="secondary" data-command="how">遊び方</button><button class="secondary" data-command="exportSave">セーブをダウンロード</button><label class="secondary import-label">セーブを読み込む<input id="importFile" type="file" accept="application/json,.json"></label><button class="secondary danger" data-command="reset">新しい暮らしを始める</button><p><a href="legacy.html">旧版（会話・恋愛モード）を開く</a></p>');window.PortraitMotion?.settings();break;
 case 'how':modal('<h2>遊び方</h2><p>朝・昼・夕方・夜の4つの行動枠を使って、二人で暮らします。平日の昼は仕事か有休。彼女の予定は毎日変わります。</p><p>二人の時間、友人、趣味、家事や休息をバランスよく。約束や生活の積み重ねから会話イベントが発生します。</p><p>毎週、目標と暮らしを振り返ります。家具は生活の効果を高めます。365日目にひとつの結末を迎え、その後も続けられます。</p><p>これは架空の人物・数字を使ったゲームで、現実の恋人の感情を予測するものではありません。</p><button class="primary" data-command="closeDialog">戻る</button>');break;
 case 'exportSave':{let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='futari-life-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break}
 case 'reset':modal('<h2>新しく始めますか？</h2><p>現在の生活モードのセーブを置き換えます。旧版のセーブは削除されません。</p><button class="primary" data-command="confirmReset">最初から始める</button><button class="secondary" data-command="closeDialog">キャンセル</button>');break;
 case 'confirmReset':if(!prepareReplacement())break;state=L.initial();tab='today';filter='all';intro=true;$('dialog').close();render(true);toast(storageOK?'新しい暮らしが始まりました':'未保存です。設定から記録をダウンロードしてください');break;
 case 'closeDialog':$('dialog').close();break;
 }
});
document.body.addEventListener('change',async e=>{if(e.target.id!=='importFile')return;try{const file=e.target.files[0];if(!file||file.size>2000000)throw Error();const imported=JSON.parse(await file.text());if(!L.valid(imported))throw Error();if(!confirm('現在の生活モードを読み込んだ記録で置き換えますか？'))return;if(!prepareReplacement())return;state=imported;tab='today';filter='all';$('dialog').close();render(true);toast(storageOK?'セーブを読み込みました':'未保存です。設定から記録をダウンロードしてください')}catch{toast('セーブファイルを読み込めませんでした')}});
render();
if(protectedSave)toast('以前の記録を読み込めないため、自動保存を停止しました');
else if(!storageOK)toast('この端末では保存できない場合があります');
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
