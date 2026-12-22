(function(root){
'use strict';
const clamp=(n,min=0,max=100)=>Math.min(max,Math.max(min,n));
const times=['朝','昼','夕方','夜'], hours=['08:00','12:00','17:30','21:00'];
const weekdays=['月','火','水','木','金','土','日'];
const labels={joy:'自分の幸福',herJoy:'彼女の幸福',trust:'信頼',close:'親密さ',freedom:'自分の自由',herFreedom:'彼女の自由',friends:'友情',energy:'自分の体力',herEnergy:'彼女の体力',chores:'家事の残り'};
const furniture=[
{id:'lamp',name:'間接照明',icon:'💡',cost:7200,desc:'夜の休息と会話で、体力・親密さが少し回復する。'},
{id:'vacuum',name:'ロボット掃除機',icon:'🧹',cost:38000,desc:'毎晩、自動で家事を14減らす。'},
{id:'sofa',name:'ふたり掛けソファ',icon:'🛋️',cost:48000,desc:'一緒に過ごす夜がより心地よくなる。'},
{id:'washer',name:'乾燥機付き洗濯機',icon:'🧺',cost:88000,desc:'洗濯・掃除の効果を高める。'},
{id:'theater',name:'ホームシアター',icon:'📽️',cost:65000,desc:'映画を観る時間の満足度を高める。'},
{id:'table',name:'ダイニングセット',icon:'🍽️',cost:32000,desc:'一緒の食事で幸福度と親密さが上がりやすくなる。'},
{id:'bed',name:'快適な寝具',icon:'🛏️',cost:42000,desc:'毎晩の体力回復量が増える。'},
{id:'desk',name:'趣味のワークスペース',icon:'🎮',cost:26000,desc:'一人の趣味の時間で自由度がより回復する。'}
];
const goals=[
{id:'balance',name:'自分も二人も大切に',desc:'二人時間3回・一人時間2回',test:w=>w.couple>=3&&w.solo>=2},
{id:'home',name:'暮らしを整える',desc:'家事を4回・手料理を2回',test:w=>w.house>=4&&w.cook>=2},
{id:'friends',name:'友達とのつながり',desc:'友達と2回過ごす・二人時間2回',test:w=>w.friend>=2&&w.couple>=2},
{id:'rest',name:'ゆとりのある暮らし',desc:'休息を3回・二人時間2回',test:w=>w.rest>=3&&w.couple>=2},
{id:'saving',name:'お金を大切に',desc:'今週の自由支出を12,000円以下に',test:w=>w.spent<=12000}
];
function initial(seed=Date.now()){
 const s={version:6,day:1,slot:0,seed:(seed>>>0)||1,money:138000,food:4,leave:8,joy:70,herJoy:70,trust:72,close:67,freedom:68,herFreedom:68,friends:68,energy:82,herEnergy:82,chores:32,owned:[],memories:[],log:[],ledger:[],history:[],week:{couple:0,solo:0,house:0,cook:0,friend:0,rest:0,spent:0},goal:'balance',goalsDone:0,report:null,ending:null,pending:null,promise:null,misses:0,fulfilled:0,eventDays:{},lastAction:null,lastEvent:null,lastCouple:0,lastFriend:0,worked:0,plan:[],dayActions:[],partnerNotes:[],mood:'normal',lastMessage:'今日から、二人の新しい暮らしが始まる。',lastDelta:{},streak:0};
 startDay(s);return s;
}
function rand(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function pick(s,a){return a[Math.floor(rand(s)*a.length)]}
const weekend=s=>(s.day-1)%7>=5;
const have=(s,id)=>s.owned.includes(id);
const available=s=>['home','free'].includes(s.plan[s.slot]);
function apply(s,fx){for(const [k,v] of Object.entries(fx||{})){if(k in labels)s[k]=clamp(s[k]+v);else if(k==='food')s.food=clamp(s.food+v,0,12);}}
function addLog(s,text,type='life'){s.log.unshift({day:s.day,slot:s.slot,text,type});s.log=s.log.slice(0,220)}
function charge(s,n,label,kind='optional'){s.money+=n;s.ledger.unshift({day:s.day,name:label,amount:n,kind});s.ledger=s.ledger.slice(0,180);if(n<0&&kind==='optional')s.week.spent-=n}
function memory(s,id,title,icon){if(s.memories.some(x=>x.id===id))return;s.memories.push({id,title,icon,day:s.day});addLog(s,'思い出：'+title,'memory')}
function startDay(s){
 s.slot=0;s.dayActions=[];s.partnerNotes=[];s.worked=0;s.pending=null;s.lastEvent=null;
 let p=rand(s),q=rand(s),r=rand(s);
 s.plan=weekend(s)?['home',p<.23?'friends':p<.40?'errands':'free',q<.20?'hobby':'free',r<.14?'friends':'home']:['home','work',p<.23?'overtime':p<.32?'friends':p<.43?'errands':'home',q<.16?'hobby':'home'];
 if(s.promise?.day===s.day)s.plan[s.promise.slot]='free';
 if(s.herEnergy<30&&s.plan[2]!=='overtime')s.plan[2]='rest';
 if(s.promise?.day===s.day)s.plan[s.promise.slot]='free';
}
const planNames={home:'家で過ごす',free:'予定なし',work:'仕事',overtime:'残業',friends:'友達と会う',errands:'買い物・用事',hobby:'自分の趣味',rest:'休息'};
const A=[
{id:'breakfast',name:'一緒に朝ごはん',icon:'☕',cat:'couple',slots:[0],with:true,cost:0,fx:{joy:2,herJoy:3,close:3},desc:'朝の時間を二人で。'},
{id:'chore',name:'洗濯・掃除',icon:'🧺',cat:'house',slots:[0,1,2,3],cost:0,fx:{chores:-30,energy:-10,herJoy:2,trust:2},desc:'家を整えて負担を減らす。'},
{id:'work',name:'仕事に行く',icon:'💼',cat:'work',slots:[1],weekday:true,cost:0,fx:{energy:-17,joy:-1},desc:'平日の勤務。給料は月末に。'},
{id:'overtime',name:'残業する',icon:'💻',cat:'work',slots:[2],weekday:true,cost:0,fx:{energy:-16,joy:-2,freedom:-2},desc:'手当2,500円。帰宅は遅くなる。',need:s=>s.worked===1},
{id:'leave',name:'有休を取る',icon:'🌤️',cat:'rest',slots:[1],weekday:true,cost:0,fx:{energy:14,joy:4,freedom:3},desc:'仕事を休み、体力を回復。',need:s=>s.leave>0},
{id:'cook',name:'夕食を作る',icon:'🍳',cat:'house',slots:[2,3],cost:0,fx:{energy:-5,chores:-6,herJoy:4,trust:2},desc:'食材を1つ使う。',need:s=>s.food>0},
{id:'grocery',name:'食材の買い出し',icon:'🛒',cat:'house',slots:[0,1,2],cost:3600,fx:{food:6,energy:-5,chores:-5,trust:1},desc:'食材6つを補充。',need:s=>s.food<=6},
{id:'dateCafe',name:'カフェ・散歩',icon:'🌿',cat:'couple',slots:[0,1,2],with:true,cost:2400,fx:{joy:5,herJoy:6,close:5,energy:-4,herEnergy:-3},desc:'気軽に二人でお出かけ。',mem:'カフェでの午後'},
{id:'dateMovie',name:'映画館デート',icon:'🎬',cat:'couple',slots:[1,2],with:true,cost:4600,fx:{joy:7,herJoy:6,close:5,energy:-6,herEnergy:-4},desc:'好きな映画を一緒に。',mem:'二人で映画館'},
{id:'dateAqua',name:'水族館デート',icon:'🐠',cat:'couple',slots:[1,2],with:true,cost:7800,unlock:8,fx:{joy:8,herJoy:8,close:7,energy:-9,herEnergy:-8},desc:'少し贅沢な休日。',mem:'青い水槽の前で'},
{id:'dateTrip',name:'日帰り温泉旅行',icon:'♨️',cat:'couple',slots:[1],with:true,weekend:true,cost:16000,unlock:29,fx:{joy:12,herJoy:11,close:9,energy:2,herEnergy:4},desc:'昼と夕方を使う小旅行。',mem:'温泉での休日',need:s=>['home','free'].includes(s.plan[2]),duration:2},
{id:'homeFilm',name:'家で映画・ドラマ',icon:'📺',cat:'couple',slots:[1,2,3],with:true,cost:0,fx:{joy:4,herJoy:4,close:4,energy:4,herEnergy:4},desc:'二人の好きな作品を選ぶ。'},
{id:'talk',name:'ゆっくり話す',icon:'💬',cat:'couple',slots:[0,2,3],with:true,cost:0,fx:{joy:2,herJoy:3,trust:4,close:4},desc:'最近の気持ちや予定を話す。'},
{id:'friends',name:'友達と遊ぶ',icon:'👥',cat:'friend',slots:[1,2,3],cost:2500,fx:{joy:6,freedom:7,friends:9,energy:-5},desc:'友情も大切にする。'},
{id:'drink',name:'友達と飲み会',icon:'🍻',cat:'friend',slots:[2,3],cost:4500,fx:{joy:7,freedom:8,friends:10,energy:-12},desc:'久々の集まりに参加。'},
{id:'hobby',name:'ゲーム・趣味',icon:'🎮',cat:'solo',slots:[0,1,2,3],cost:0,fx:{joy:5,freedom:7,energy:2},desc:'自分の好きなことをする。'},
{id:'soloWalk',name:'一人で外出',icon:'🎧',cat:'solo',slots:[0,1,2],cost:600,fx:{joy:5,freedom:6,energy:3},desc:'気分転換の散歩。'},
{id:'rest',name:'のんびり休む',icon:'🌙',cat:'rest',slots:[0,1,2,3],cost:0,fx:{energy:19,joy:2,freedom:3},desc:'疲れた時は無理しない。'},
{id:'gift',name:'小さなプレゼント',icon:'🎁',cat:'couple',slots:[2,3],with:true,cost:2000,unlock:4,fx:{herJoy:5,joy:2,close:2},desc:'日頃の感謝を伝える。'}
];
function actions(s){if(s.pending||s.report)return[];return A.filter(a=>a.slots.includes(s.slot)&&(!a.weekday||!weekend(s))&&(!a.weekend||weekend(s))&&(!a.unlock||s.day>=a.unlock)&& (weekend(s)||s.slot!==1||['work','leave'].includes(a.id))).map(a=>({...a,reason:a.with&&!available(s)?'彼女は'+planNames[s.plan[s.slot]]:a.cost>s.money&&a.cost>0?'残高不足':a.need&&!a.need(s)?(a.id==='cook'?'食材がない':a.id==='grocery'?'食材が十分ある':a.id==='leave'?'有休残数がない':a.id==='dateTrip'?'夕方まで予定が空いていない':'今日は勤務していない'):''}));}
function partner(s,a,slot=s.slot){
 const p=s.plan[slot];
 if(a.with&&['home','free'].includes(p)){s.partnerNotes.push(times[slot]+': '+a.name+'（二人で）');return}
 let fx={},note='';
 if(p==='work'){fx={herEnergy:-15,herJoy:-1};note='仕事に行った'}
 if(p==='overtime'){fx={herEnergy:-15,herJoy:-2};note='残業になった'}
 if(p==='friends'){fx={herEnergy:-6,herJoy:5,herFreedom:8};note='友達と過ごした'}
 if(p==='hobby'){fx={herJoy:4,herFreedom:7,herEnergy:3};note='自分の趣味を楽しんだ'}
 if(p==='errands'){fx={herEnergy:-5,herFreedom:3,chores:-8};note='用事や買い物を済ませた'}
 if(p==='rest'){fx={herEnergy:15,herJoy:2};note='ゆっくり休んだ'}
 if(['home','free'].includes(p)){if(s.chores>=35&&s.herEnergy>=28&&a.cat!=='house'){fx={chores:-18,herEnergy:-7};note='家事を片付けた'}else if(s.herEnergy<45){fx={herEnergy:12,herJoy:1};note='家で休息した'}else{fx={herFreedom:3,herJoy:2,herEnergy:3};note='自由に過ごした'}}
 apply(s,fx);s.partnerNotes.push(times[slot]+': '+note);
}
function promiseFor(s){const day=s.day+1,slot=(day-1)%7>=5?1:3;s.promise={day,slot};addLog(s,'明日の'+times[slot]+'に二人の時間を約束した','promise')}
function promiseCheck(s,a,slot=s.slot){
 if(s.promise?.day!==s.day||s.promise.slot!==slot)return;
 if(a.with){apply(s,{trust:5,herJoy:3,close:2});s.fulfilled++;addLog(s,'二人の約束を守った','promise');memory(s,'promise','約束を守った日','🤝')}
 else{apply(s,{trust:-8,herJoy:-6});s.misses++;addLog(s,'約束していた時間を過ごせなかった','promise')}
 s.promise=null;
}
function choice(text,reply,fx,extra){return {text,reply,fx,extra}}
const events=[
{id:'invite',title:'次の休日のこと',when:(s,a)=>s.day>=3&&a.cat==='couple'&&!s.promise,body:'「今度、二人でどこか行かない？ 最近、楽しみが欲しくて。」',mood:'happy',choices:[choice('明日、二人で過ごそう','「いいね。楽しみにしてる！」',{trust:2,herJoy:3},'promise'),choice('予定を確認してから決めよう','「うん、無理なく決めようね。」',{trust:1,herJoy:1}),choice('今週は一人の時間も大切にしたい','「そっか。私も自分の予定を考えてみるね。」',{freedom:4,herFreedom:3,herJoy:-1})]},
{id:'friends',title:'友達との予定',when:(s,a)=>a.cat==='friend'&&s.day>=3&&s.day-s.lastCouple>=2,body:'「楽しんできてね。でも最近、二人でゆっくりする時間が少ない気がする。」',mood:'anxious',choices:[choice('寂しかったんだね。明日、一緒に過ごそう','「うん。明日は楽しみにしてるね。」',{trust:3,close:2,herJoy:2},'promise'),choice('友達も大切だから、お互いの予定を相談したい','「そうだね。私の希望も聞いてもらえると嬉しい。」',{trust:2,freedom:5,herFreedom:2}),choice('帰ったら少し話そう。今日は楽しんでくる','「分かった。帰ったら話したいな。」',{joy:2,herJoy:-2,close:1})]},
{id:'house',title:'家事の分担',when:(s,a)=>s.chores>=55&&a.cat!=='house'&&available(s),body:'「洗濯物、結構たまってきたね。最近ちょっと私ばかりやってる気がする。」',mood:'upset',choices:[choice('どの家事が負担？ 一緒に分担を考えよう','「聞いてくれてありがとう。決めておけると安心する。」',{trust:5,herJoy:3,chores:-5}),choice('次の時間にできることを引き受けるね','「助かる。私もできることをやるね。」',{trust:3,herJoy:2}),choice('今日は疲れているから、明日やろう','「分かった。今日は私も休むね。」',{energy:3,herEnergy:3,herJoy:-1})]},
{id:'fatigue',title:'仕事帰りの彼女',when:(s,a)=>s.herEnergy<=40&&s.slot>=2&&available(s),body:'「今日は本当に疲れちゃった。何も考えずに過ごしたいな。」',mood:'upset',choices:[choice('今日は休もう。自分もゆっくりするね','「うん、ありがとう。こういう日も必要だね。」',{herEnergy:13,energy:6,herJoy:4}),choice('話したくなったら聞くよ','「ちょっと落ち着いたら話すね。」',{trust:4,herEnergy:5}),choice('ご飯だけ一緒に食べて、後は別々に休もう','「それなら気楽かも。」',{herEnergy:9,energy:3,freedom:2,herFreedom:2})]},
{id:'yourFatigue',title:'自分の疲れ',when:(s,a)=>s.energy<=28&&s.slot>=2&&available(s),body:'「最近ちょっと疲れてない？ 無理してるように見えるよ。」',mood:'anxious',choices:[choice('今日は休みたい。家事は明日やるね','「うん。今日は休んでね。」',{energy:12,trust:2,freedom:3}),choice('仕事のことを少し聞いてほしい','「聞くよ。どうしたの？」',{joy:4,close:4,energy:4}),choice('一人で気持ちを落ち着かせたい','「分かった。ゆっくりしてて。」',{energy:8,freedom:5})]},
{id:'budget',title:'今月の家計',when:(s,a)=>s.money<28000&&s.slot>=2&&available(s),body:'「今月、使えるお金があと少しだね。どうやって過ごそうか？」',mood:'anxious',choices:[choice('しばらく家で楽しめることを探そう','「家で映画を観るのもいいね。」',{trust:4,herJoy:2}),choice('二人で優先したい支出を決めよう','「それなら安心して使えるね。」',{trust:5,close:2}),choice('無理な節約はせず、今月は大きな買い物だけ控えよう','「そうしよう。必要なものは買おうね。」',{joy:2,herJoy:1,trust:2})]},
{id:'free',title:'それぞれの時間',when:(s,a)=>s.freedom<46&&a.cat==='couple'&&!s.promise,body:'「最近、ずっと一緒だね。やりたいこと、我慢してない？」',mood:'normal',choices:[choice('自分の趣味の時間も少し作りたい','「言ってくれて良かった。私も好きなことをするね。」',{freedom:9,herFreedom:6,trust:3}),choice('今日は二人で、明日はそれぞれ自由に過ごそう','「いいね、自分の予定も大切にしよう。」',{freedom:6,herFreedom:5,close:2}),choice('今は一緒にいることが楽しいよ','「私も。でも無理はしないでね。」',{close:4,herJoy:3})]},
{id:'hobby',title:'好きな作品',when:(s,a)=>['hobby','homeFilm'].includes(a.id)&&s.slot>=2&&available(s),body:'「最近気になってる作品があるんだ。今度一緒に見ない？」',mood:'happy',choices:[choice('どんな作品？ おすすめを教えて','「やった。ちょっと話していい？」',{close:4,herJoy:3}),choice('明日の夜に一緒に観よう','「楽しみ！」',{herJoy:3,trust:2},'promise'),choice('今日は自分の趣味を楽しむ日にしよう','「じゃあ私も好きなことをするね。」',{freedom:4,herFreedom:4})]},
{id:'kind',title:'ささやかな感謝',when:(s,a)=>['cook','chore'].includes(a.id)&&s.chores<35&&available(s),body:'「今日、家のことやってくれてありがとう。帰ってきてホッとした。」',mood:'happy',choices:[choice('いつもありがとう。二人で分けてやろう','「うん。私もやるね。」',{trust:4,herJoy:3}),choice('今日、頑張ったからちょっと休むね','「お疲れさま。ゆっくりして。」',{energy:8,joy:2}),choice('一緒にご飯を食べよう','「そうしよ。今日はゆっくり食べたいな。」',{close:4,herJoy:2})]},
{id:'future',title:'これからの暮らし',when:(s,a)=>s.day>=21&&a.id==='talk',body:'「この先も、どんな暮らしができたらいいかなって、たまに考えるんだ。」',mood:'normal',choices:[choice('それぞれのやりたいことも応援できる関係がいい','「うん。そういう二人でいたいね。」',{trust:6,freedom:3,herFreedom:3}),choice('旅行や趣味、楽しい思い出を増やしたい','「行きたいところ、色々あるね。」',{close:6,herJoy:3}),choice('焦らず、今の生活を大事にしたい','「それも素敵だね。」',{joy:3,herJoy:3,trust:3})]},
{id:'late',title:'帰宅が遅くなった夜',when:(s,a)=>a.id==='overtime'&&s.day>=4,body:'「お疲れさま。今日は遅かったね。ご飯、どうする？」',mood:'normal',choices:[choice('待たせてごめんね。先に食べてて大丈夫だよ','「うん、無理せず帰ってきてね。」',{trust:3,herFreedom:2}),choice('今日は簡単なご飯にして休もう','「そうしよう。お互いお疲れさま。」',{energy:6,herEnergy:5}),choice('週末にゆっくりしよう。明日の予定も相談したい','「うん、相談して決めよう。」',{close:3,trust:2})]},
{id:'friendOwn',title:'彼女の予定',when:(s,a)=>s.plan[s.slot]==='friends'&&s.slot>=2,body:'「友達に誘われたから行ってくるね。久しぶりに会えるんだ。」',mood:'happy',choices:[choice('楽しんできて！ 自分も好きなことするね','「ありがとう。帰ったら話すね！」',{herFreedom:5,freedom:4,trust:2}),choice('何時ごろ帰る予定？ お互い予定を共有しよう','「遅くなりそうなら連絡するね。」',{trust:4}),choice('今日は一緒に過ごしたかったけど、また今度ね','「じゃあ次の休みに何かしようね。」',{close:2,herJoy:1})]},
{id:'distance',title:'少しすれ違った日々',when:(s,a)=>s.day>=5&&s.day-s.lastCouple>=3&&s.slot===3&&available(s),body:'「忙しいのは分かってるけど、最近ちょっと寂しいな。」',mood:'anxious',choices:[choice('そう感じさせてたんだね。次の時間を一緒に考えよう','「ちゃんと話せて良かった。」',{trust:4,close:4},'promise'),choice('無理なく続けられる過ごし方を二人で探そう','「うん、私の希望も話すね。」',{trust:4,freedom:2,herFreedom:2}),choice('今日は疲れているから、明日ゆっくり話そう','「明日なら話せる？ 待ってるね。」',{energy:4,herJoy:-2},'promise')]},
{id:'food',title:'今日の献立',when:(s,a)=>s.food===0&&s.slot>=2&&available(s),body:'「冷蔵庫が空っぽだね。夕飯、どうする？」',mood:'normal',choices:[choice('明日は一緒に買い出ししよう','「明日、献立も考えようね。」',{close:2,trust:2}),choice('今日は簡単に済ませて、ゆっくり休もう','「それがいいかも。」',{energy:5,herEnergy:5}),choice('食費について、週末に相談しよう','「うん。無理なくやっていこう。」',{trust:3})]}
];
function maybeEvent(s,a){
 const candidates=events.filter(e=>e.when(s,a)&&(s.eventDays[e.id]===undefined||s.day-s.eventDays[e.id]>=(e.id==='distance'?3:5)));
 if(!candidates.length||s.lastEvent||s.day===1||rand(s)>.56)return;
 const e=pick(s,candidates);s.eventDays[e.id]=s.day;s.pending={id:e.id,duration:a.duration||1};s.lastEvent=e.id;s.mood=e.mood;
}
function statusMood(s){return s.herEnergy<28?'upset':s.herJoy<40?'anxious':s.herJoy>76?'happy':'normal'}
function act(s,id){
 const a=actions(s).find(x=>x.id===id);if(!a||a.reason)return false;
 if(a.cost)charge(s,-a.cost,a.name);
 const before=Object.fromEntries(Object.keys(labels).map(k=>[k,s[k]]));before.money=s.money+(a.cost||0);let fx={...a.fx};
 if((a.cat==='couple'||a.cat==='solo'||a.cat==='friend')&&s.lastAction===a.id){fx.joy=(fx.joy||0)-2;if(a.with)fx.herJoy=(fx.herJoy||0)-2;}
 if(s.energy<24&&a.cat!=='rest'){fx.joy=(fx.joy||0)-2;}
 if(a.with&&s.herEnergy<30){fx.herJoy=(fx.herJoy||0)-2;}
 if(a.cat==='couple'){s.lastCouple=s.day;s.week.couple++;fx.freedom=(fx.freedom||0)-1;fx.herFreedom=(fx.herFreedom||0)-1;if(have(s,'sofa')&&a.id==='homeFilm'){fx.joy+=2;fx.herJoy+=2}if(have(s,'theater')&&a.id==='homeFilm'){fx.close+=3;fx.joy+=2}if(have(s,'table')&&a.id==='breakfast'){fx.joy+=2;fx.close+=2}if(have(s,'lamp')&&a.id==='talk'){fx.close+=2;fx.herEnergy=2}}
 if(a.cat==='house'){s.week.house++;if(a.id==='chore'&&have(s,'washer'))fx.chores-=14}
 if(a.cat==='friend'){s.lastFriend=s.day;s.week.friend++}
 if(a.cat==='solo'){s.week.solo++;if(have(s,'desk')&&a.id==='hobby')fx.freedom+=3}
 if(a.cat==='rest'){s.week.rest++;if(a.id==='rest'&&have(s,'lamp'))fx.energy+=3}
 if(a.id==='cook'){fx.food=-1;s.week.cook++;if(have(s,'table')){fx.herJoy+=2;fx.joy=2}}
 if(a.id==='leave'){s.leave--;s.worked=2}
 if(a.id==='work')s.worked=1;
 if(a.id==='overtime')charge(s,2500,'残業手当','income');
 apply(s,fx);s.dayActions.push({slot:s.slot,id:a.id,name:a.name});s.lastAction=a.id;
 const descriptions={breakfast:'二人で朝ごはんを食べた。',chore:'洗濯と掃除をして部屋を整えた。',work:'今日の仕事を終えた。',overtime:'残業をして手当を受け取った。',leave:'有休を使い、ゆっくり過ごした。',cook:'夕食を作り、食材を1つ使った。',grocery:'食材を6つ補充した。',dateCafe:'二人でカフェと散歩を楽しんだ。',dateMovie:'二人で映画を観に行った。',dateAqua:'水族館でゆっくり過ごした。',dateTrip:'二人で日帰り温泉旅行を楽しんだ。',homeFilm:'家で映画やドラマを楽しんだ。',talk:'二人でゆっくり話した。',friends:'友達と遊んで気分転換した。',drink:'友達との飲み会を楽しんだ。',hobby:'一人で趣味を楽しんだ。',soloWalk:'一人で外出して気分転換した。',rest:'のんびり休んで体力を回復した。',gift:'日頃の感謝を込めてプレゼントを渡した。'};const message=descriptions[a.id]||a.name;s.lastMessage=message;addLog(s,message);
 if(a.mem)memory(s,a.id,a.mem,a.icon);
 partner(s,a);promiseCheck(s,a);
 if(a.duration===2){partner(s,a,s.slot+1);promiseCheck(s,a,s.slot+1);s.dayActions.push({slot:s.slot+1,id:a.id,name:a.name+'（続き）'})}
 s.mood=statusMood(s);maybeEvent(s,a);
 s.lastDelta=Object.fromEntries(Object.entries(before).filter(([k,v])=>s[k]!==v).map(([k,v])=>[k,s[k]-v]));if(!s.pending)advance(s,a.duration||1);return true;
}
function resolve(s,i){if(!s.pending)return false;const e=events.find(x=>x.id===s.pending.id),c=e?.choices[i];if(!c)return false;const before=Object.fromEntries(Object.keys(labels).map(k=>[k,s[k]]));apply(s,c.fx);s.lastDelta=Object.fromEntries(Object.entries(before).filter(([k,v])=>s[k]!==v).map(([k,v])=>[k,s[k]-v]));if(c.extra==='promise'&&!s.promise)promiseFor(s);const duration=s.pending.duration;s.pending=null;s.lastMessage=c.reply;s.mood=statusMood(s);addLog(s,e.title+'：'+c.reply,'event');advance(s,duration);return true}
function advance(s,n){s.slot+=n;if(s.slot>=4)endDay(s)}
function endDay(s){
 const together=s.dayActions.some(a=>A.find(x=>x.id===a.id)?.cat==='couple'),solo=s.dayActions.some(a=>['solo','friend','rest'].includes(A.find(x=>x.id===a.id)?.cat));
 if(!together)apply(s,{close:-2,herJoy:s.day-s.lastCouple>=2?-2:0});
 if(!solo)apply(s,{freedom:-4,joy:-1});
 if(s.dayActions.filter(a=>A.find(x=>x.id===a.id)?.cat==='couple').length>=3)apply(s,{herFreedom:-6});
 apply(s,{joy:-1,herJoy:-1});
 if(!together&&s.day-s.lastCouple>=3)apply(s,{trust:-2});
 if(s.day-s.lastFriend>=4)apply(s,{friends:-2});
 apply(s,{chores:16-(have(s,'vacuum')?14:0),energy:have(s,'bed')?25:19,herEnergy:have(s,'bed')?25:19});
 if(s.chores>70)apply(s,{herJoy:-3,joy:-2,herEnergy:-3});
 if(s.food>0)s.food--;else charge(s,-900,'当日の食費','essential');
 if(s.day%28===0){charge(s,310000,'二人の給料','income');charge(s,-115000,'家賃・光熱費・固定費','essential');}
 if(s.day===365){const balanced=Math.min(s.joy,s.herJoy,s.freedom,s.herFreedom,s.trust);const title=balanced>=65?'それぞれを尊重する二人':s.trust>=70&&s.close>=65?'未来を一緒に考える二人':s.joy<45||s.herJoy<45||s.freedom<40?'暮らし方を見直す二人':s.trust<42?'新しい距離を考える二人':'穏やかな毎日を重ねる二人';s.ending={title,day:s.day,joy:s.joy,herJoy:s.herJoy,trust:s.trust,freedom:s.freedom,herFreedom:s.herFreedom,close:s.close};memory(s,'year','同棲生活 一周年','🎉')}
 if(s.day%7===0){const g=goals.find(x=>x.id===s.goal),ok=!!g?.test(s.week);if(ok){s.goalsDone++;memory(s,'week-'+s.day,'週間目標：'+g.name,'🌱')}s.report={day:s.day,week:{...s.week},goal:s.goal,ok,money:s.money,joy:s.joy,herJoy:s.herJoy,trust:s.trust};s.history.push({day:s.day,joy:s.joy,herJoy:s.herJoy,trust:s.trust,close:s.close,freedom:s.freedom,money:s.money});s.history=s.history.slice(-65)}
 if(s.day===7)memory(s,'firstweek','はじめての一週間','🏡');
 s.day++;if((s.day-1)%365===0)s.leave=8;if((s.day-1)%7===0)s.week={couple:0,solo:0,house:0,cook:0,friend:0,rest:0,spent:0};startDay(s);
}
function buy(s,id){let f=furniture.find(x=>x.id===id);if(!f||have(s,id)||s.money<f.cost||s.pending||s.report)return false;charge(s,-f.cost,f.name);s.owned.push(id);apply(s,{joy:2,herJoy:2});memory(s,'buy-'+id,f.name+'を迎えた',f.icon);addLog(s,f.name+'を購入した。','money');return true}
function routine(s){
 if(s.pending||s.report)return 0;const day=s.day;let count=0;
 while(s.day===day&&!s.pending&&!s.report&&count<4){
 const opts=actions(s).filter(a=>!a.reason),find=id=>opts.find(a=>a.id===id);
 const wantPromise=s.promise?.day===s.day&&s.promise.slot===s.slot;
 let a=(wantPromise&&opts.find(x=>x.with&&x.cost===0))||find('work')||(s.energy<35&&find('rest'))||(s.food<=1&&find('grocery'))||(s.chores>48&&find('chore'))||(s.slot===2&&find('cook'))||(s.slot===0&&find('breakfast'))||(s.day-s.lastFriend>=4&&find('friends'))||(s.slot===3&&s.day-s.lastCouple>=1&&find('homeFilm'))||(s.freedom<60&&find('hobby'))||find('rest')||opts[0];
 if(!a||!act(s,a.id))break;count++;
 }return count;
}
function setGoal(s,id){if(!goals.some(x=>x.id===id))return false;s.goal=id;return true}
function clearReport(s,goal){if(!s.report)return false;s.report=null;if(goal)setGoal(s,goal);return true}
function valid(s){if(!s||s.version!==6||!Number.isInteger(s.day)||s.day<1||!Number.isInteger(s.slot)||s.slot<0||s.slot>3||!Number.isFinite(s.money)||!Number.isFinite(s.food)||!Array.isArray(s.plan)||s.plan.length!==4)return false;for(const k of Object.keys(labels))if(!Number.isFinite(s[k])||s[k]<0||s[k]>100)return false;for(const k of ['owned','memories','log','ledger','history','dayActions','partnerNotes'])if(!Array.isArray(s[k]))return false;return !!s.week&&!!s.eventDays&&(!s.pending||events.some(e=>e.id===s.pending.id))}
const engine={initial,actions,act,resolve,routine,buy,setGoal,clearReport,valid,weekend,available,labels,times,hours,weekdays,planNames,furniture,goals,events,A,statusMood};
if(typeof module!=='undefined')module.exports=engine;else root.Life=engine;
})(globalThis);
