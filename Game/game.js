
'use strict';
const cv=wx.createCanvas(),c=cv.getContext('2d');
let width,height,ratio,zoom,left,top,awake=true;
function fit(){
 const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync();
 width=info.windowWidth||info.screenWidth; height=info.windowHeight||info.screenHeight;
 ratio=Math.min(info.pixelRatio||1,2.5,1440/width);
 cv.width=Math.round(width*ratio);cv.height=Math.round(height*ratio);
 const safe=info.safeArea||{},rot=height>width;
 const w=rot?height:width,h=rot?width:height;
 const pad=rot?0:Math.max(safe.left||0,width-(safe.right||width));
 zoom=Math.min((w-2*pad)/1000,h/540);left=(w-1000*zoom)/2;top=(h-540*zoom)/2
}
fit();
function backdrop(){
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#20283d';c.fillRect(0,0,cv.width,cv.height);
 if(height>width)c.setTransform(0,zoom*ratio,-zoom*ratio,0,(width-top)*ratio,left*ratio);else c.setTransform(zoom*ratio,0,0,zoom*ratio,left*ratio,top*ratio);
 c.save();c.beginPath();c.rect(0,0,1000,540);c.clip()
}
function roundBox(x,y,w,h,r){
 const rr=typeof r==='number'?[r,r,r,r]:r;
 const radii=rr.map(v=>Math.min(v,w/2,h/2));
 const a=radii[0],b=radii[1],q=radii[2],d=radii[3];
 c.moveTo(x+a,y);c.lineTo(x+w-b,y);c.quadraticCurveTo(x+w,y,x+w,y+b);
 c.lineTo(x+w,y+h-q);c.quadraticCurveTo(x+w,y+h,x+w-q,y+h);
 c.lineTo(x+d,y+h);c.quadraticCurveTo(x,y+h,x,y+h-d);
 c.lineTo(x,y+a);c.quadraticCurveTo(x,y,x+a,y);c.closePath()
}
function ellipse(x,y,w,h){
 const a=w*.55228475,b=h*.55228475;
 c.moveTo(x+w,y);c.bezierCurveTo(x+w,y+b,x+a,y+h,x,y+h);
 c.bezierCurveTo(x-a,y+h,x-w,y+b,x-w,y);c.bezierCurveTo(x-w,y-b,x-a,y-h,x,y-h);
 c.bezierCurveTo(x+a,y-h,x+w,y-b,x+w,y);c.closePath()
}
const voices={};
function beep(f,d=.1,delay=0){
 if(!db.sound||!awake)return;
 const pitch=[78,130,210,300,390,520,660,850,1050].reduce((a,b)=>Math.abs(f-a)<Math.abs(f-b)?a:b);
 const play=()=>{if(!awake||!db.sound)return;
  try{
   let sound=voices[pitch];
   if(!sound){sound=wx.createInnerAudioContext();voices[pitch]=sound;sound.volume=.33;sound.src='audio/'+pitch+'.wav'}
   else sound.stop();
   sound.play()
  }catch(e){}
 };
 if(delay)setTimeout(play,delay*1000);else play()
}

const TAU=Math.PI*2,ink='#542e29',cream='#fff4d4',green='#167764',gold='#ffbd38',red='#c74538';
const foods=['橡果','奶酪','曲奇','草莓','胡萝卜','花生','蓝莓','牛角包','甜甜圈','黄金梨','宝石糖','皇冠布丁','铜铃铛','银茶壶','迷你唱片','羽毛笔','珐琅勺','星轨怀表','月光相机','夜航船','琥珀化石','雪景球','黄金钥匙','反抗猫手册'];
const tiers=['普通','精良','稀有','史诗','传说'];
const rarity=i=>[0,0,0,1,1,1,2,2,2,3,3,4,2,2,2,2,2,3,3,3,3,4,4,4][i];
const tones=['#845032','#137051','#1958b2','#8433ba','#ab4c00'];
const rims=['#fff3d9','#4de49e','#54baff','#cf85ff','#ffcf23'];
const pales=['#fff4df','#ccf7da','#cdeaff','#f0dbff','#ffe583'];
const worth=i=>[10,25,60,150,500][rarity(i)];
const points=()=>sum(bag.map(worth)),stored=()=>sum(db.stock.map((n,i)=>n*worth(i)));
const sum=a=>a.reduce((v,w)=>v+w,0),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const key='acornAlley.save.1',total=foods.length;
const blanks=()=>Array(total).fill(0);
let db={stock:blanks(),found:blanks(),display:blanks(),runs:0,level:0,sound:true},saved=true;
try{
 const d=JSON.parse(wx.getStorageSync(key)||"null");
 if(d&&[d.stock,d.found].every(a=>Array.isArray(a)&&[12,total].includes(a.length)&&a.every(n=>Number.isSafeInteger(n)&&n>=0))&&[0,1,2,3].includes(d.level)){
  db={...db,...d,stock:Object.assign(blanks(),d.stock),found:Object.assign(blanks(),d.found),display:blanks().map((_,i)=>i>=6&&d.display&&d.display[i]===1&&d.found[i]?1:0)}
 }
}catch{saved=false}
const titles=foods.slice();titles[23]='《学习如何反抗猫》';
const lines=[
 '无花果树下捡来的第一颗橡果。','切下一角，也能闻见浓浓奶香。','一枚适合两只仓鼠分享的曲奇。',
 '叶片下面还有一点水珠。','松软地里刚挖出的胡萝卜。','里面住着两个小胖子。','轻轻一捏，爪子就会变蓝。','躺在袋子里，像一弯酥脆的月亮。','谁先吃掉了中间那一口？',
 '外皮能照出一双圆圆的小耳朵。','对着光看，糖纸上有一片小星空。','给今晚最勇敢的小家伙留的。','猫走过的时候，它总是抢先打招呼。','倒出来的茶，带着一股柠檬香。','A 面是雨声，B 面是呼噜声。','笔尖还留着一点蓝墨水。','长柄刚好够到饼干罐底。','每天傍晚六点，指针会打个盹。','底片里拍到一只偷偷练舞的猫。','船帆用主人丢失的手帕做成。','一片小叶子，把整个秋天留了下来。','轻轻一摇，橡果巷就下雪了。','没有一扇门承认自己和它是一对。','第一章，别和猫比跑步。第二章，带猫粮。'
];
const locations=[
 '厨房','厨房','厨房','厨房','厨房','厨房','厨房','餐厅','餐厅','厨房','餐厅','厨房','玄关','餐厅','客厅','书房','厨房','玄关','客厅','客厅','书房','客厅','玄关','书房'
];
// Room-specific highlights. Fill the other slots at or below the rolled quality.
const pools=[
 [[0,1,2],[3,4,5],[6,16],[9],[11]],
 [[0,1,2],[3,5],[7,8,13],[10],[11]],
 [[0,2],[3,5],[8,14],[18,19],[21]],
 [[0,1],[4,5],[6,12],[17],[22]],
 [[0,2],[3,5],[12,15],[17,20],[23]]
];
function contents(z,type){
 const odds=type===14?[10,35,100,100]:[[1,4,21,61],[2,10,41,80],[4,18,57,89],[3,15,55,87],[6,25,71,94]][z];
 const pick=a=>a[Math.floor(Math.random()*a.length)],pool=pools[z];
 let u=Math.random()*100,top=u<odds[0]?4:u<odds[1]?3:u<odds[2]?2:u<odds[3]?1:0;
 const list=[pick(pool[top])];
 for(let n=1;n<3;n++){
  let r=Math.random(),q=Math.min(top,r<(type===14 ? .52 : .14)?2:r<.6?1:0);
  let eligible=pool[q].filter(i=>!list.includes(i));
  if(!eligible.length)eligible=[].concat(...pool.slice(0,q+1)).filter(i=>!list.includes(i));
  list.push(pick(eligible.length?eligible:pool[q]))
 }
 return list.sort((a,b)=>worth(b)-worth(a))
}
const rareCount=()=>db.found.slice(6).filter(Boolean).length;
let shield=0,shields=1,bait=null,baits=1,stockPage=0,wing=2,chosen=6,returnTo='gallery',earned='';
const duration=()=>rareCount()>=6?4.5:2.8;
const hp=()=>rareCount()>=3?4:3;
const feeds=()=>rareCount()>=10?2:1;
function protect(){if(hidden)return;
 if(screen!=='play'||shield>0)return;
 if(!shields){toast('护盾已用完，下局恢复');return}
 shields--;shield=duration();beep(700,.2);beep(940,.25,.09);toast('护盾挡猫，记得避开鞋印',1.3)
}
function scatter(){if(hidden)return;
 if(screen!=='play'||bait)return;
 if(!baits){toast('猫粮已用完，下局恢复');return}
 baits--;bait={x:p.x,y:p.y,left:6};
 for(let a of cats)if(dist(a,bait)<=600){a.mode='feed';a.way=null}
 beep(255,.12);beep(410,.13,.1);toast('放下猫粮 · 附近的猫会被引开 6 秒',1.2)
}
function goodies(dt){
 shield=Math.max(0,shield-dt);
 if(bait&&(bait.left-=dt)<=0){bait=null;for(let a of cats)if(a.mode==='feed'){a.mode='patrol';a.way=null;a.cd=.9}}
}
function lureArt(){
 if(!bait)return;
 at(bait.x,bait.y,1,()=>{
  oval(0,8,30,13,'rgba(103,53,52,0.333)');box(-25,-8,50,22,9,'#47799e',ink,2);oval(0,-8,25,9,cream,ink);
  for(let j=0;j<9;j++)oval(j%5*8-16,-7-6*Math.floor(j/5),4,4,'#ca7644',ink,1.2);
  txt('♥',0,-32+2*Math.sin(t*4),21,'#fd6570',3);
  arc(0,0,35,-Math.PI/2,-Math.PI/2+TAU*bait.left/6,'#fff0a9',3)
 })
}
function skillButtons(){
 function chip(x,f,label,fn){
  box(x,635,103,49,18,f,ink,2.5);box(x+8,640,87,3,2,'rgba(255,255,255,0.278)');
  txt(label,x+51,660,16,'#fff7e5');buttons.push({x,y:632,w:103,h:56,fn})
 }
 chip(13,shield>0?'#218e9e':shields?'#315783':'#675961',shield>0?'盾 '+shield.toFixed(1)+'s':'护盾 ×'+shields,protect);
 chip(364,bait?'#a34660':baits?'#85405d':'#675961',bait?'引猫 '+bait.left.toFixed(1)+'s':'猫粮×'+baits,scatter)
}

function save(){try{wx.setStorageSync(key,JSON.stringify(db));saved=true}catch{saved=false}}
const cap=()=>8+db.level*2,known=()=>db.found.filter(Boolean).length;

const sunNames=['晨光','夕照','月色'];
let sky=0,prevSky=-1;
function nextLight(){
 if(![1,2,3].includes(db.light))return (prevSky<0?db.runs:prevSky+1)%3;
 return db.light-1
}
function switchSun(){
 db.light=((db.light||0)+1)%4;save();beep(562,.15);
 toast(db.light?'已固定为'+sunNames[db.light-1]:'每局自动切换光线',.95)
}
function atmosphere(X,Y){
 let g=c.createLinearGradient(-X,-Y+115,-X+1000,-Y+680);
 let stops=[['rgba(255,245,185,0.133)','rgba(248,255,247,0.024)','rgba(158,220,188,0.090)'],['rgba(255,146,108,0.286)','rgba(255,180,85,0.082)','rgba(157,86,100,0.231)'],['rgba(24,28,86,0.333)','rgba(56,85,146,0.192)','rgba(38,29,83,0.298)']][sky];
 stops.forEach((f,i)=>g.addColorStop(i*.5,f));
 box(-X,-Y,1000,540,0,g);
 if(sky===0)return;
 c.save();
 for(let [x,y] of [[280,1735],[1100,1115],[2106,1579],[713,660],[2199,346],[1207,294],[1818,744]]){
  if(Math.abs(x-p.x)>1200||Math.abs(y-p.y)>700)continue;
  let light=c.createRadialGradient(x,y,6,x,y,198);light.addColorStop(0,sky===2?'rgba(255,240,183,0.278)':'rgba(255,203,114,0.220)');light.addColorStop(1,'rgba(255,231,174,0.000)');
  oval(x,y,200,200,light)
 }
 c.restore()
}
function draw(fill,line,w=2.5){if(fill){c.fillStyle=fill;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}}
function box(x,y,w,h,r,f,s,l){c.beginPath();roundBox(x,y,w,h,r);draw(f,s,l)}
function oval(x,y,w,h,f,s,l){c.beginPath();ellipse(x,y,w,h);draw(f,s,l)}
function path(arr,f,s,w){c.beginPath();for(let i=0;i<arr.length;i+=2)c.lineTo(arr[i],arr[i+1]);if(f)c.closePath();draw(f,s,w)}
function arc(x,y,r,a,b,s,w){c.beginPath();c.arc(x,y,r,a,b);draw(null,s,w)}
function txt(v,x,y,n,f=ink,s=0,align='center',stroke=ink){c.textAlign=align;c.textBaseline='middle';c.font='bold '+n+'px sans-serif';if(s&&c.strokeText){c.strokeStyle=stroke;c.lineWidth=s;c.strokeText(v,x,y)}c.fillStyle=f;c.fillText(v,x,y)}
function at(x,y,k,fn,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fn();c.restore()}
function spark(x,y,k,f=cream){at(x,y,k,()=>path([0,-12,3,-3,10,0,3,3,0,12,-3,3,-10,0,-3,-3],f))}
function leaf(x,y,k,r){at(x,y,k,()=>{oval(0,0,5,11,'#7dbd4f','#385538',1.7);path([0,7,0,-2],null,'#385538',1.5)},r)}
function food(i,x,y,k=1,r=0){at(x,y,k,()=>{
switch(i){
case 0:oval(0,3,12,15,'#da7e32',ink);box(-15,-11,30,11,6,'#975030',ink);path([0,-11,3,-18],null,ink,4);leaf(9,-14,.7,1.1);oval(-6,7,2,5,'#ffbe58');break;
case 1:path([-17,-3,7,-15,17,-6,17,11,-17,15],'#ffa619',ink);path([-17,-3,7,-15,17,-6,-17,1],'#ffe676',ink,2);for(let [x,y]of [[-8,7],[9,3],[4,-8]])oval(x,y,3,2.6,'#d67c22');break;
case 2:oval(0,1,16,16,'#b06130',ink);oval(0,-1,16,15,'#f6b152',ink);for(let [x,y]of [[0,1],[9,5],[-7,-7],[6,-9],[-7,8]])oval(x,y,2.8,3,ink);break;
case 3: c.beginPath();c.moveTo(0,18);c.bezierCurveTo(-8,18,-27,-12,-5,-13);c.bezierCurveTo(26,-18,11,18,0,18);draw('#ff5252',ink);for(let j=-1;j<=1;j++){leaf(j*6,-13,.72,j*1.1);oval(j*7,-1,1.2,2,cream)}oval(1,8,1,2,cream);break;
case 4:path([-12,-9,11,-9,0,20],'#ff8c23',ink);for(let j=-1;j<=1;j++)leaf(j*4,-14,.7,j*.6);path([-7,-2,0,-2],null,'#bf5524',2);break;
case 5:for(let j of [-1,1])oval(j*4,j*7,10,11,'#eaa860',ink);oval(0,0,8,7,'#eaa860');for(let j=-1;j<=1;j++)path([j*4-3,j*8+2,j*4+3,j*8-2],null,'#bc7539',2);break;
case 6:for(let j of [-1,1,0]){let y=j?4:-7;oval(j*8,y,9,10,'#6375cc',ink);oval(j*8-3,y-4,2.5,2,'#c0cdfa')}leaf(9,-12,.7,.8);break;
case 7:for(let j of [-1,1]){path([j*7,-9,j*18,11,j*5,7],'#df8329',ink);oval(j*8,-1,6,10,'#ffa83d',ink,2)}box(-6,-14,12,20,4,'#ffd06d',ink,2);break;
case 8:oval(0,2,17,15,'#e3934b',ink);oval(0,-1,17,14,'#ff8abb',ink,2);oval(0,-1,6,5,ink);for(let j=0;j<6;j++)oval(Math.cos(j)*11,Math.sin(j)*9-2,2,1.3,j%2?cream:'#48d9dc');break;
case 9:oval(0,3,15,15,'#ffb400',ink);oval(1,-6,9,9,'#ffdd32');leaf(6,-14,.8,1);spark(-5,3,.7);break;
case 10:for(let j of [-1,1])path([j*7,0,j*19,-9,j*19,9],'#60dfcd',ink);oval(0,0,12,12,'#9e65ed',ink);spark(-3,-3,.7);break;
case 11:path([-16,13,-10,-7,10,-7,16,13],'#ffd14a',ink);oval(0,-5,11,4,'#ce6320',ink,2);path([-8,-10,-10,-19,-4,-15,0,-21,4,-15,10,-19,8,-10],gold,ink,2);oval(-6,4,2,4,cream);break;
case 12:oval(0,-13,6,6,gold,ink);oval(0,0,15,15,gold,ink);box(-16,-7,32,6,3,'#ffa425',ink,1.8);oval(0,6,3,3,ink);path([0,6,0,14],null,ink,2);break;
case 13:oval(12,2,7,9,null,ink,4);path([-8,0,-20,-6,-13,7,-4,8],'#cee4e8',ink);oval(0,3,13,11,'#97bccc',ink);oval(-3,1,6,7,'#e3f7ff');box(-10,-11,20,5,2,gold,ink,2);oval(0,-14,3,3,gold,ink,2);break;
case 14:oval(0,0,17,17,'#262139',ink);for(let j of [10,13])oval(0,0,j,j,null,'#534e73',1);oval(0,0,7,7,'#f47765');oval(0,0,2,2,cream);arc(0,0,14,3.5,4.25,'#fff3c9',2);break;
case 15:path([-8,9,-6,-6,5,-15,16,-17,12,-3,5,3,7,-2,1,7],'#75e5c2',ink);path([-15,17,10,-11],null,ink,2.4);box(-12,9,8,5,2,gold,ink,1);break;
case 16:at(0,0,.94,()=>{box(-3,-8,6,30,3,'#64b39c',ink,2);oval(0,-10,9,12,'#91cfed',ink);oval(-1,-10,5,7,cream);spark(-2,-13,.4)},.66);break;
case 17:oval(0,-16,5,5,null,ink,2);oval(0,1,15,16,gold,ink);oval(0,1,11,12,cream,ink,1.7);path([0,-7,0,2,6,5],null,ink,2.6);break;
case 18:box(-9,-15,18,9,3,'#55688a',ink,2);box(-19,-10,38,26,5,'#446181',ink);box(-17,-8,34,6,2,'#dcece6');oval(1,3,11,11,'#94d9eb',ink);oval(1,3,7,7,'#344068');oval(-2,0,2.5,2.5,cream);break;
case 19:path([-18,7,18,7,11,15,-10,15],'#d46e40',ink);path([0,4,0,-18,-16,4],cream,ink,2);path([3,-12,15,4,3,4],'#ff8563',ink,2);break;
case 20:path([-15,-6,-5,-17,10,-13,16,4,7,15,-12,12],'#f69520',ink);path([-11,-4,-4,-11,6,-9,10,4,5,9,-9,8],'#ffcd50');leaf(0,0,.74,-.69);spark(-8,-7,.58);break;
case 21:oval(0,-3,15,15,'#93d5ef',ink);path([-11,5,-4,-9,2,0,6,-5,12,6],cream,'#6683bd',1);box(-14,9,28,8,3,'#754784',ink);spark(7,-9,.5);spark(-8,-6,.38);break;
case 22:at(0,0,.94,()=>{box(-3,-2,6,24,1,gold,ink,2);box(-2,14,13,7,1,gold,ink,2);oval(0,-8,11,11,gold,ink);oval(0,-8,5,5,'#fc858e',ink,1.5);spark(-5,-15,.5)},.68);break;
case 23:box(-15,-16,30,35,3,'#f5cc8a',ink,2);box(-15,-19,30,34,3,'#a63d44',ink);path([-9,-17,-9,13],null,gold,2);path([-5,-4,-5,-12,0,-8,5,-8,10,-12,10,-4],gold,ink,1.5);oval(3,-3,8,6,gold,ink,1.5);oval(0,-3,1,1,ink);oval(6,-3,1,1,ink);path([-4,8,9,8],null,cream,1.6);break;

} },r)}
function hamster(x,y,k=1,face=1,walk=0){at(x,y,k,()=>{
c.scale(face,1);const fur='#efa050',milk='#fff1cd';oval(-26,13,9,8,milk,ink);
box(-32,-6,28,32,9,'#429e86',ink);
oval(-3,12,28,25,fur,ink);oval(4,16,20,19,milk);
for(let j of [-1,1]){oval(14*j,32+j*walk,9,5,'#f59777',ink);oval(22*j,-26,12,12,fur,ink);oval(22*j,-26,7,7,'#f58173')}
oval(2,-6,34,28,fur,ink);oval(6,4,29,18,milk);oval(7,-11,9,20,milk);
for(let j of [-1,1]){oval(7+15*j,-6,4,5,ink);oval(6+15*j,-8,1.5,1.5,'white');oval(6+21*j,3,5,3,'#ff957f');arc(7+3*j,1,3,0,Math.PI,ink,1.5)}
oval(7,-1,3,2,ink);food(0,6,22,.76,-.2);for(let j of [-1,1])oval(5+13*j,21,6,5,milk,ink,2)
})}
function cat(x,y,dir,t,angry){at(x,y,angry?1.56:1.26,()=>{
c.scale(dir,1);arc(-22,3,18,Math.PI*.6,Math.PI*1.75,ink,12);arc(-22,3,18,Math.PI*.6,Math.PI*1.75,'#7f829a',7);
oval(-6,6,23,17,'#73758b',ink);for(let j of [-1,1])oval(j*13,19+j*Math.sin(t*12)*3,7,5,cream,ink);
path([-15,-8,-15,-30,5,-19,22,-30,25,-5],'#8788a0',ink);oval(5,-5,23,17,'#8788a0',ink);oval(6,2,13,8,cream);for(let j of [-1,1]){oval(6+j*10,-6,5,5,angry?"#ff6547":gold,ink,1.6);oval(6+j*10,-6,1.6,4,ink);path([6+j*16,2,6+j*26,0],null,ink,2)}if(angry)for(let j of [-1,1])path([6+j*3,-8,6+j*16,-15],null,ink,3);oval(6,0,3,2,'#b04c4c');oval(5,14,5,5,gold,ink,1.5)
})}
let screen='home',t=0,p,bag,loot,cats,secs,life,immune,notice='',until=0,buttons=[],stick=null,keys={},fresh=[],endReason='',lastPick=0;
const W=2480,H=1980,home={x:372,y:1850};
const regions=[
 [0,1130,860,850,0],[860,820,980,1160,1],[0,0,1520,820,2],[0,820,860,310,2],[1840,945,640,1035,3],[1520,0,960,820,4],[1520,820,320,125,4],[1840,820,640,125,4]
];
const names=['厨房','餐厅','客厅','玄关','书房'];
const zone=(x,y)=>x<860?(y>1130?0:2):x>=1520&&y<945?4:y<820?2:x<1840?1:3;
const walls=[];
function block(x,y,w,h,style='wall',type=-1){walls.push({x,y,w,h,style,type})}
block(0,1116,146,28);block(369,1116,505,28);block(846,806,28,90);block(846,1085,28,390);block(846,1714,28,266);
block(860,806,238,28);block(1340,806,180,28);block(1506,0,28,350);block(1506,592,28,365);
block(1520,931,438,28);block(2215,931,265,28);block(1826,944,28,297);block(1826,1460,28,520);
// Kitchen, dining room and serving aisle
block(235,1540,280,120,'drawer',0);block(489,1192,280,120,'cold',1);
block(25,1370,110,249,'stove');block(635,1770,148,102,'basket',4);
block(40,1870,91,78,'plant');
block(1075,1190,412,232,'table',5);block(1390,1665,280,120,'cake',2);
block(1498,997,241,92,'sideboard',6);block(948,1759,126,145,'plant');block(1039,912,70,72,'stool');
// Lounge
block(99,89,132,141,'plant');block(390,42,343,98,'tv',7);
block(388,365,278,124,'coffee',8);block(166,332,122,322,'seat');
block(166,654,538,114,'sofa',9);block(66,948,159,92,'basket',4);
block(941,442,150,142,'record',10);block(1240,101,200,117,'fish');block(1210,630,91,86,'plant');
// Entry
block(2280,1110,145,300,'shoes',11);block(1977,1530,169,127,'parcel',12);
block(2323,1782,99,111,'plant');
// Study
block(1616,36,344,123,'books',13);block(2185,118,202,158,'safe',14);
block(1846,415,369,175,'desk',15);block(1650,713,155,134,'chair');
block(2282,761,120,113,'plant');
const kinds=['零食抽屉','冷藏柜','糕点柜','珍藏箱','野餐篮','餐桌果盘','餐边柜','电视柜','茶几','沙发缝','唱片箱','鞋柜','快递盒','藏书架','保险箱','书桌抽屉'];
const times=[.8,1.05,1.25,1.8,.78,.95,1.1,1.25,1.35,1.05,1.45,.97,1.3,1.4,1.2,1.55];
const colors=['#d57a35','#237b81','#ad5470','#714490'];
const hold=2.5,sight=324,fov=1.04,hearing=93;
let gate=0,dashLeft=0,dashCool=0,heading,dashDir,alarm=0,pulse=0,damage=0,searching=null,progress=0;
const routes=[
 [[773,1463],[944,1582],[1307,1545],[1654,1330],[1185,1001],[768,978],[285,1010],[272,1320],[579,1435],[650,1660],[346,1714],[175,1354],[259,1024],[939,980],[968,1555]],
 [[1997,330],[2295,385],[2318,662],[2045,774],[2055,1230],[2202,1501],[2163,1044],[2082,679],[1732,470],[1397,439],[1172,295],[817,331],[943,215],[1391,408],[1751,501],[1698,239]]
].map(r=>r.map(([x,y])=>({x,y})));
const ownerPath=[[2058,735],[2083,939],[2087,1150],[2010,1335],[1808,1348],[1635,1353],[1604,1170],[1415,1140],[1225,1035],[1181,823],[1108,690],[874,603],[781,421],[717,223],[516,238],[317,237],[519,238],[761,251],[952,271],[1146,305],[1310,385],[1496,446],[1692,446],[1803,303],[2024,270],[2218,344],[2326,463],[2300,651],[2086,699]].map(([x,y])=>({x,y}));
let impactAt=-20,foot,stepIndex,trail,noise,lock,clutter,ownerWatch;
const getX=()=>500-clamp(p.x,474,W-474),getY=()=>270-clamp(p.y,200,H-190);
function fillKitchen(){
 searching=null;progress=0;impactAt=-20;lock=null;noise=null;ownerWatch=0;trail=[];stepIndex=7;foot=null;
 clutter=[[555,1384],[870,1608],[1295,1510],[1625,1170],[737,854],[377,258],[1438,513],[1916,347],[2263,638],[2135,1120],[2184,1731]].map(([x,y])=>({x,y,cd:0}));
 const r=(a,n)=>a+Math.floor(Math.random()*n);
 for(let b of walls.filter(o=>o.type>=0)){
  let z=zone(b.x+b.w/2,b.y+b.h/2),type=b.type,items=contents(z,type);
  let code=[];while(code.length<3){let k=r(0,4);if(k!==code[code.length-1])code.push(k)}
  loot.push({...b,z,items:items.sort((a,b)=>worth(b)-worth(a)),opened:false,code})
 }
}
function soundAt(radius){
 noise={x:p.x,y:p.y,radius,life:.9,heard:false};
 for(let a of cats){
  if(dist(a,p)>radius||a.mode==='feed'||a.mode==='dazed'||pursuit(a))continue;
  a.mode='listen';a.goal={x:p.x,y:p.y};a.way=null;a.timer=4.2;a.wait=.28;noise.heard=true
 }
 if(noise.heard){beep(230,.18);beep(290,.14,.1)}
}
function beginLock(o){lock={o,clock:0,entered:0};keys={};stick=null;until=0;beep(492,.13)}
function symbol(k){
 if(!lock||lock.clock<2.1||screen!=='play')return;
 const o=lock.o;
 if(o.code[lock.entered]!==k){
  lock=null;searching=null;progress=0;ownerWatch=3;soundAt(1020);beep(105,.45);toast('警铃响了！先躲开，再试一次',1.6);return
 }
 beep(580+lock.entered*116,.15);
 if(++lock.entered===3){
  lock=null;o.opened=true;searching=null;progress=0;
  toast('开锁成功！取走物资后快走',1.5);soundAt(540);beep(1120,.24,.2)
 }
}
const covers=walls.filter(b=>['plant','table','seat','sofa','desk','chair','shoes','stove','tv','sideboard'].includes(b.style));
const coverNames={plant:'叶丛',table:'桌下',seat:'扶手后',sofa:'沙发底',desk:'书桌下',chair:'椅子下',shoes:'鞋柜底',stove:'灶台底',tv:'电视柜底',sideboard:'柜子底'};
let hidden=null,breath=0,recover=0,combo=0,quiet=0;
function refuge(){
 let best=null,d=82;
 for(let b of covers){let q=reach(b);if(q<d){d=q;best=b}}
 return best
}
function leave(){
 if(!hidden)return;
 hidden=null;recover=6;immune=Math.max(immune,.56);breath=0
}
function sneak(){
 if(screen!=='play')return;
 if(hidden){leave();return}
 const b=refuge();
 if(!b||recover>0||gate||dashLeft>0){toast(!b?'靠近绿色「藏」标记':recover>0?'还需要喘口气':'稍后再躲',.9);return}
 abortSearch();until=0;hidden=b;breath=5;keys={};stick=null;
 beep(355,.12);beep(269,.12,.09);
 for(let a of cats)if(pursuit(a)||a.mode==='listen'){
  a.mode='listen';a.timer=2.15;a.wait=.05;
  a.goal={x:p.x,y:p.y};a.way=null
 }
}
function hideMark(b){
 let active=refuge()===b;
 let x=b.x+28,y=b.y+20;
 if(b.w>128)x=clamp(42-getX(),b.x+28,b.x+b.w-28);
 y=clamp(238-getY(),b.y+20,b.y+b.h-22);
 if(b.w>128&&Math.abs(x-b.x-b.w/2)<80)x=b.x+b.w-28;
 if(x+getX()>970)x=clamp(964-getX(),b.x+24,b.x+b.w-24);
 if(active&&Math.abs(p.x-x)<45&&Math.abs(p.y-y)<42)y=b.y+b.h-24;
 oval(x,y,active?21:17,active?21:17,recover>0?'#616063':'#096353',cream,2);
 txt('藏',x,y,active?18:15,'white');
 if(active&&!hidden)arc(x,y,24,0,TAU,'#b2ffbd',2)
}
function covert(){
 let b=hidden||refuge();
 if(!b||gate)return;
 let label=hidden?'离开  '+breath.toFixed(1)+'s':recover>0?'喘气  '+recover.toFixed(1)+'s':'躲进'+coverNames[b.style];
 btn(157,634,166,48,label,sneak,recover>0?'#71585b':green,17)
}
const wind=1.12,bootW=111,bootH=172;
function insideFoot(a,b){
 let dx=b.x-a.x,dy=b.y-a.y,cs=Math.cos(a.r),sn=Math.sin(a.r);
 return ((dx*cs+dy*sn)/bootW)**2+((dy*cs-dx*sn)/bootH)**2<=1
}
function ownerTick(dt){
 ownerWatch-=dt;quiet-=dt;trail=trail.filter(s=>(s.fade-=dt)>0);
 if(!foot||foot.age>=wind+.38){
  let prev=foot;
  if(foot)trail.push({...foot,fade:2.6});
  let a=ownerPath[stepIndex],prior=ownerPath[(stepIndex+ownerPath.length-1)%ownerPath.length];
  const active=!hidden&&secs<148&&dist(p,home)>185;
  if(active&&!combo&&(ownerWatch>0||quiet<=0||dist(a,p)<300&&quiet<2)){
   combo=zone(p.x,p.y)===4||ownerWatch>0?3:2;
   ownerWatch=0
  }
  let focus=active&&combo>0;
  if(focus){
   prior=prev||prior;
   a={x:p.x,y:p.y};
   if(p.walk&&Math.abs(p.walk)>.01){
    const v=ray(p,heading.x,heading.y,43,18);
    a.x=clamp(a.x+v*heading.x,26,W-26);a.y=clamp(a.y+v*heading.y,26,H-26)
   }
   if(--combo===0)quiet=zone(p.x,p.y)===4?6:8
  }else{
   if(combo){combo=0;quiet=6}
   stepIndex=(stepIndex+1)%ownerPath.length
  }
  let u=Math.atan2(a.y-prior.y,a.x-prior.x)+Math.PI/2;
  foot={x:a.x,y:a.y,r:u,age:0,left:!(prev&&prev.left),focus};
  if(dist(foot,p)<470){beep(153,.19);beep(110,.2,.21);beep(86,.22,.55)}
 }
 const s=foot;s.age+=dt;
 if(s.age>=wind&&!s.landed){
  s.landed=true;if(dist(p,s)<520){beep(64,.55);beep(92,.26,.03)}
  if(!hidden&&insideFoot(s,p)&&clear(s,p)){impactAt=t;finish(false,'没躲开机械重踏');return true}
 }
 return false
}
function footDraw(a,old=false){
 if(dist(a,p)>880)return;
 const f=Math.min(1,a.age/wind);
 at(a.x,a.y,1,()=>{
  if(old||a.landed){
   c.globalAlpha=old? 0.44*a.fade/2.6:.72;
   oval(0,0,bootW,bootH,'#432533','#211b29',6);
   for(let j=-3;j<=3;j++){let w=87-5*j*j;path([-w,j*40-10,0,j*40+5,w,j*40-10],null,'#120f1b',14)}
   for(let i=0;i<11;i++)at(0,0,1,()=>path([0,118,9,155,-5,176,13,185+i%3*12],null,'#341f27',4),TAU*i/11)
   return
  }
  oval(0,0,bootW,bootH,'rgba(132,0,24,'+(.38+f*.36)+')','#640d26',10);
  oval(0,0,bootW,bootH,null,'#ff4624',6);
  if(c.setLineDash)c.setLineDash([12,9]);oval(0,0,bootW-9,bootH-9,null,'#ffe59d',3);if(c.setLineDash)c.setLineDash([]);
  at(0,0,1,()=>{c.scale(bootW/bootH,1);arc(0,0,bootH,-Math.PI/2,-Math.PI/2+TAU*f,'#fff89d',9)});
  oval(0,0,25+65*(1-f),37+101*(1-f),'rgba(25,14,40,0.502)','#ff7555',3);
  for(let i of [-1,1])for(let j of [-1,0,1]){
   let q=i*(97-32*f);path([q,j*31-10,q-i*11,j*31,q,j*31+10],null,'#ffe29c',5)
  }
 },a.r);
 if(!old&&!a.landed){box(a.x-66,a.y-19,132,38,12,'#990e25','#fff2af',2);txt('重踏 '+(wind-a.age).toFixed(1)+'s',a.x,a.y,19,cream)}
}
function crusher(a,elapsed){
 if(dist(a,p)>850)return;
 let f=a.landed?1:a.age/wind;
 if(f<.52)return;
 const drop=clamp((f-.52)/.48,0,1),lift=a.landed?Math.max(0,(elapsed-.23)/.18):0;
 const y=a.y-620*(1-drop*drop)-550*lift*lift;
 const steel='#202136',edge='#101529',rim='#becada',fire='#ff6b26';
 at(a.x,y,1,()=>{
  const plate=(x,y,w,h,r,col)=>box(x,y,w,h,r,col,edge,5);
  for(let j of [-1,1]){
   plate(j*47-21,-650,42,636,8,'#5f7287');box(j*47-12,-645,10,592,3,rim);
   plate(j*47-28,-262,56,194,10,'#314358');
   for(let n=0;n<5;n++)box(j*47-21,-246+n*27,42,11,3,n===4?fire:'#8194a5')
  }
  at(0,0,1,()=>{
   plate(-93,-139,186,289,61,steel);plate(-91,-150,182,277,58,'#788fa4');
   plate(-80,-140,160,258,47,'#334157');
   for(let j of [-1,1]){
    plate(j*85-19,-76,38,148,10,'#a5432d');
    for(let k=-2;k<=2;k++)box(j*85-11,k*26-6,22,12,3,'#ffbe4d');
    for(let k of [-1,1]){oval(j*53,k*96,11,11,rim,edge,3);oval(j*53,k*96,4,4,steel)}
   }
   for(let k=-1;k<=1;k++){
    let x=k*51;plate(x-24,69,48,75,14,'#de6430');box(x-18,82,36,10,4,'#ffca63');box(x-17,115,34,17,4,steel)
   }
   plate(-64,-117,128,38,8,'#fbb735');
   for(let i=-58;i<40;i+=29)path([i,-84,i+16,-111],null,steel,12)
  },a.r);
  plate(-73,-110,146,171,38,'#495771');
  oval(0,-23,66,66,steel,rim,5);oval(0,-23,49,49,'#990f24',edge,6);
  oval(0,-23,35,35,fire,'#ffb826',5);oval(0,-23,21,21,'#fff6aa');
  for(let i=0;i<8;i++)at(0,-23,1,()=>oval(0,57,4,4,rim),i*TAU/8)
 },0);
 if(a.landed){
  c.save();let z=clamp(elapsed/.38,0,1);c.globalAlpha=1-z;
  oval(a.x,a.y,110+190*z,106+154*z,'rgba(255,157,40,0.169)','#fff0a4',10);
  for(let j=0;j<24;j++){
   let r=114+z*(92+j%5*25),u=j*TAU/24;
   at(a.x+Math.cos(u)*r,a.y+Math.sin(u)*r-55*Math.sin(z*Math.PI),1,()=>{
    oval(0,0,11+z*18,8+z*12,'rgba(247,206,147,0.620)');path([-6,0,4,-9,10,4,0,8],j%3?'#734033':'#ffcf52',ink,2)
   },u+z*4)
  }c.restore()
 }
}
function reach(o){
 return Math.hypot(p.x-clamp(p.x,o.x,o.x+o.w),p.y-clamp(p.y,o.y,o.y+o.h))
}
function nearby(){
 let target=null,best=Infinity;
 for(const o of loot){
  let d=reach(o);if(d>78)continue;
  let score=d+(o.items.length?0:100);
  if(score<best){best=score;target=o}
 }
 return target
}
function abortSearch(){
 if(!searching)return;
 lock=null;searching=null;progress=0;toast('搜索中断，物品还在原处',1.15)
}
function interact(o=nearby()){
 if(hidden)return;
 if(screen!=='play'||gate||dashLeft>0||searching)return;
 if(!o||reach(o)>78){toast('靠近带放大镜的柜子再搜索',1.15);return}
 if(!o.items.length){toast('已经搜空了',.8);return}
 if(o.opened){takeItems(o);return}
 searching=o;progress=0;soundAt(o.type===14?420:195+o.z*27);until=0;beep(310,.1);beep(420,.08,.1)
}
function scan(dt,motion){
 if(!searching)return;
 if(motion||reach(searching)>78){abortSearch();return}
 const o=searching;
 if(lock){lock.clock+=dt;return}
 progress+=dt;
 if(progress<times[o.type])return;
 if(o.type===14){beginLock(o);return}
 o.opened=true;searching=null;progress=0;
 const r=rarity(o.items[0]);
 beep(490,.14);beep(650+r*60,.19,.10);if(r>=3)beep(1070,.24,.19);
 toast((r>=3?'发现'+tiers[r]+'物品！':'搜到 '+o.items.length+' 件物品')+' · 点选或全部收取',1.45)
}
function takeItems(o,index=-1){if(hidden)return;
 if(screen!=='play'||!o||!o.opened||reach(o)>78||!o.items.length||index>=o.items.length)return;
 let space=cap()-bag.length;
 if(!space){toast('背包满了，点顶部物品腾出空位',1.4);return}
 const got=index===-1?o.items.splice(0,space):o.items.splice(index,1);
 bag.push(...got);lastPick=t;
 const r=rarity(got[0]);
 beep(530+r*68,.12);beep(690+r*68,.14,.09);
 let label=got.length===1?tiers[r]+' · '+foods[got[0]]:'装入 '+got.length+' 件物品';
 toast(label+'  +'+sum(got.map(worth))+' 分'+(bag.length===cap()?'  /  背包已满':''),1.15);
 buttons=[]
}


function start(){
 hidden=null;breath=recover=combo=0;quiet=8;
 sky=nextLight();prevSky=sky;p={...home,face:1};heading={x:0,y:-1};bag=[];life=hp();immune=0;shield=0;shields=1;baits=feeds();bait=null;earned="";secs=155;loot=[];fresh=[];lastPick=-2;
 gate=dashLeft=dashCool=alarm=pulse=damage=0;
 cats=routes.map((path,i)=>({
  path,at:1,...path[0],dir:i?-1:1,v:152+i*18,angle:i?Math.PI:0,speed:219+i*13,mode:'patrol',timer:0,cd:0,memory:0,goal:null
 }));
 fillKitchen();change('play');toast(sunNames[sky]+'  /  靠近「藏」点躲藏键 躲避',2.4)
}
function change(s){screen=s;buttons=[];keys={};stick=null;until=0}
function toast(v,d=1.6){notice=v;until=t+d}
function near(){return dist(p,home)<=80}
function finish(win,reason=''){
if(screen!=='play')return;
if(win){if(!near()||!bag.length||gate<hold)return;
const old=rareCount();for(let i of bag){if(!db.found[i])fresh.push(i);db.stock[i]++;db.found[i]++}
earned=[[3,'生命 +1'],[6,'护盾延长'],[10,'猫粮 +1']].filter(([n])=>old<n&&n<=rareCount()).map(x=>x[1]).join(' · ');db.runs++;save();[440,554,660,880].forEach((v,i)=>beep(v,.35,i*.1))}
else {endReason=reason;beep(155,.4)}
change(win?'won':'lost')}
function cost(){return [[0,2],[1,2],[2,2]].map(([i,n])=>[i,n+db.level])}
function upgrade(){if(db.level>=3)return;if(cost().some(([i,n])=>db.stock[i]<n)){toast('材料还不够，去厨房找一找');return}
for(let [i,n]of cost())db.stock[i]-=n;db.level++;save();change('store');beep(880,.35);toast('扩容成功！现在能装 '+cap()+' 件')}
function blocked(x,y){return walls.some(b=>x>b.x-19&&y>b.y-19&&x<b.x+b.w+19&&y<b.y+b.h+19)}
// A ray is measured against the same rectangular kitchen counters used by movement.
function ray(a,ux,uy,len,pad=0){
 for(const b of walls){
  let x0=b.x-pad-a.x,x1=x0+b.w+2*pad,y0=b.y-pad-a.y,y1=y0+b.h+2*pad;
  if(!ux&&(x0>0||x1<0)||!uy&&(y0>0||y1<0))continue;
  let l=ux?x0/ux:-Infinity,r=ux?x1/ux:Infinity,b0=uy?y0/uy:-Infinity,b1=uy?y1/uy:Infinity;
  if(l>r)[l,r]=[r,l];if(b0>b1)[b0,b1]=[b1,b0];
  let start=Math.max(0,l,b0);
  if(start<=Math.min(r,b1,len))len=start
 }
 return len
}
function clear(a,b,pad=0){return ray(a,b.x-a.x,b.y-a.y,1,pad)>=1}
const nodes=[].concat(...walls.map(b=>[].concat(...[b.x-21,b.x+b.w+21].map(x=>[b.y-21,b.y+b.h+21].map(y=>({x,y})))))).filter(n=>n.x>=25&&n.y>=25&&n.x<=W-25&&n.y<=H-25&&!blocked(n.x,n.y));
const costs=nodes.map(a=>nodes.map(b=>clear(a,b,18.95)?dist(a,b):Infinity));
for(let k=0;k<nodes.length;k++)for(let row of costs)for(let j=0;j<row.length;j++)
 row[j]=Math.min(row[j],row[k]+costs[k][j]);
// Go around counters only en route to the last observed spot or the patrol lane.
function waypoint(a,b){
 if(clear(a,b,18.95)){a.way=null;return b}
 if(a.way&&dist(a,a.way)>1&&clear(a,a.way,18.95))return a.way;
 let best=Infinity,next=b;
 let ends=nodes.map(n=>clear(n,b,18.95)?dist(n,b):Infinity);
 nodes.forEach((n,i)=>{
  if(dist(a,n)<1||!clear(a,n,18.95))return;
  for(let j=0;j<nodes.length;j++){
   let score=dist(a,n)+costs[i][j]+ends[j];
   if(score<best){best=score;next=n}
  }
 });return a.way=next
}
function move(a,dx,dy){
 let x=clamp(a.x+dx,25,W-25),y=clamp(a.y+dy,25,H-25);
 if(!blocked(x,a.y))a.x=x;if(!blocked(a.x,y))a.y=y
}
function turn(a,u){a.angle=u;if(Math.abs(Math.cos(u))>.02)a.dir=Math.sign(Math.cos(u))}
function walkTo(a,b,s){
 let q=waypoint(a,b),u=Math.atan2(q.y-a.y,q.x-a.x),d=Math.min(s,dist(a,q));
 turn(a,u);move(a,Math.cos(u)*d,Math.sin(u)*d)
}
function pursuit(a){return ['alert','chase','aim','leap'].includes(a.mode)}
function alertCat(a,spot){
 a.mode='alert';a.timer=.24;a.goal={x:spot.x,y:spot.y};a.memory=2.1;a.way=null;
 turn(a,Math.atan2(spot.y-a.y,spot.x-a.x));beep(376,.13);beep(486,.17,.095)
}
function extraction(){
 if(hidden||screen!=='play'||gate||!near()||!bag.length)return;
 gate=.0001;beep(560,.21);toast('留在绿圈内，碰到猫会中断',1.4);
 const a=cats.reduce((a,b)=>dist(a,home)<dist(b,home)?a:b);
 if(immune<=0&&a.mode!=="feed"&&dist(a,home)<410&&!pursuit(a)&&a.mode!=='dazed')alertCat(a,home)
}
function aimInput(){
 let dx=+(keys.ArrowRight||keys.KeyD||0)-(keys.ArrowLeft||keys.KeyA||0),dy=+(keys.ArrowDown||keys.KeyS||0)-(keys.ArrowUp||keys.KeyW||0);
 if(stick){dx=(stick.x-stick.a)/25;dy=(stick.y-stick.b)/25}
 let l=Math.hypot(dx,dy);if(l>.09)heading={x:dx/l,y:dy/l};
 return l>.09?Math.min(1,l):0
}
function dash(){
 if(dashCool>0||screen!=='play')return;
 leave();aimInput();abortSearch();soundAt(445);dashDir={...heading};dashLeft=.20;dashCool=3.6;beep(740,.15)
}
function updateCat(a,dt){
 if(bait&&(a.mode==='feed'||dist(a,bait)<=600)){
   if(a.mode!=='feed'){a.way=null;a.mode='feed'}
   if(dist(a,bait)>32)walkTo(a,bait,dt*208);
   else turn(a,Math.atan2(bait.y-a.y,bait.x-a.x));return
 }
 let d=dist(a,p),u=Math.atan2(p.y-a.y,p.x-a.x),visible=!hidden&&d<435&&clear(a,p);
 a.timer-=dt;a.cd-=dt;
 if(a.mode==='dazed'){
  if(a.timer<=0){a.mode='patrol';a.way=null}
  return
 }
 if(a.mode==='patrol'||a.mode==='listen'){
  if(immune<=0&&visible&&(d<hearing||(d<sight&&Math.cos(u-a.angle)>Math.cos(fov)))){
   alertCat(a,p);return
  }
  if(a.mode==='listen'){
   if(a.wait>0){a.wait-=dt;turn(a,Math.atan2(a.goal.y-a.y,a.goal.x-a.x));return}
   if(dist(a,a.goal)>4)walkTo(a,a.goal,dt*201);else turn(a,a.angle+dt*3.4);
   if(a.timer<=0){a.mode='patrol';a.way=null}
   return
  }
  let target=a.path[a.at];
  if(dist(a,target)<4){a.at=(a.at+1)%a.path.length;a.way=null}
  else walkTo(a,target,dt*a.v);
  return
 }

 if(a.mode==='aim'){
  if(a.timer<=0){a.mode='leap';a.timer=.345;beep(193,.14)}
  return
 }
 if(a.mode==='leap'){
  let s=Math.min(650*dt,a.range);
  move(a,Math.cos(a.angle)*s,Math.sin(a.angle)*s);a.range-=s;
  if(a.range<.01||a.timer<=0){a.mode='dazed';a.timer=.33;a.cd=1.45;a.way=null}
  return
 }
 if(visible){a.goal={x:p.x,y:p.y};a.memory=3.45;a.way=null}else a.memory-=dt;
 if(a.mode==='alert'&&a.timer>0)return;
 if(a.memory<=0||(!visible&&dist(a,a.goal)<3)){
  a.mode='listen';a.wait=.08;a.timer=2.35;a.way=null;return
 }
 a.mode='chase';
 if(visible&&d<198&&d>62&&a.cd<=0){
  turn(a,u);a.mode='aim';a.timer=.33;
  a.range=ray(a,Math.cos(u),Math.sin(u),218,19);
  beep(265,.16);return
 }
 walkTo(a,a.goal,dt*(a.speed+(d>223?28:0)+(secs<30?18:0)))
}
function step(dt){
 goodies(dt);secs-=dt;immune-=dt;damage-=dt;dashCool-=dt;pulse-=dt;
 if(secs<=0)return finish(false,'全屋关灯了');
 let l=aimInput(),drive=dashLeft>0?dashDir:heading,delta=dashLeft>0?Math.min(dt,dashLeft)*605:dt*(226-bag.length/cap()*47)*l;
 recover=Math.max(0,recover-dt);
 if(hidden){
  breath-=dt;
  if(l>0||breath<=0){leave();if(!l)toast('出来透气，快找掩护！',1)}
 }
 dashLeft-=dt;p.walk=delta>0?Math.sin(t*16)*3:0;
 if(delta&&Math.abs(drive.x)>.1)p.face=Math.sign(drive.x);
 move(p,delta*drive.x,delta*drive.y);
 if(noise&&(noise.life-=dt)<=0)noise=null;
 for(let b of clutter){b.cd-=dt;if(b.cd<=0&&dist(b,p)<39){b.cd=6;soundAt(680);beep(890,.18);beep(370,.25,.12);toast('碰翻响罐了！快换条路',1.2)}}
 if(ownerTick(dt))return;
 if(gate&&!near()){gate=0;toast('已离开绿圈，撤离中断',1.3)}
 for(let a of cats){
  updateCat(a,dt);
  if(!hidden&&shield<=0&&immune<=0&&dashLeft<=0&&a.mode!=='feed'&&a.mode!=='dazed'&&dist(a,p)<41&&clear(a,p)){
   abortSearch();immune=2.05;damage=.35;life--;beep(118,.36);
   if(!life)return finish(false,'被巡逻猫抓住了');
   toast(gate?'撤离被打断！躲开后重新开始':'被猫抓住！短暂无敌，快跑',1.5);gate=0;
   for(let b of cats)if(dist(b,p)<240){
    b.mode='dazed';b.timer=.6;b.cd=3.2;b.way=null
   }
  }
 }
 alarm=cats.filter(pursuit).length;
 if(alarm&&pulse<=0){beep(108,.14);beep(93,.14,.14);pulse=cats.some(a=>pursuit(a)&&dist(a,p)<170)? 0.44:.69}
 scan(dt,delta>0);
 if(gate){
  gate+=dt;
  if(gate>=hold)return finish(true)
 }
}


function btn(x,y,w,h,label,fn,color=green,n=20){box(x,y+5,w,h,18,ink,ink);box(x,y,w,h,18,color,ink,3);box(x+6,y+4,w-12,5,3,'rgba(255,255,255,0.212)');txt(label,x+w/2,y+h/2+1,n,color===cream||color===gold?ink:'#fffaf0');buttons.push({x,y,w,h:h+5,fn})}
function floor(x,y,w,h){box(x,y,w,h,0,'#edb36e');for(let j=0;j<h/56;j++){if(w>1100&&Math.abs(j*56-p.y)>500)continue;for(let i=-1;i<w/156;i++){if(w>1100&&Math.abs(i*156-p.x)>1160)continue;let a=x+i*156+(j%2)*78,b=y+j*56;box(a,b,156,56,3,['#ffd591','#ffdba1','#ffcf87'][Math.abs(i*7+j)%3],'#ecb172',1.8);box(a+24,b+13,47,3,2,'rgba(217,151,83,0.184)');box(a+102,b+43,33,3,2,'rgba(217,151,83,0.184)')}}}
function ovalRug(x,y,w,h,f,s){
 oval(x,y,w,h,f,ink,3);oval(x,y,w-9,h-9,null,s,4);oval(x,y,w-22,h-22,null,s,2);
 for(let i=0;i<24;i++)spark(x+(w-34)*Math.cos(i*Math.PI/12),y+(h-34)*Math.sin(i*Math.PI/12),.65,s)
}
function ground(X,Y){
 const base=['#86baab','#b5825a','#826988','#658691','#484358'];
 for(let [x,y,w,h,z] of regions){
  if(x+X>1000||x+w+X<0||y+Y>540||y+h+Y<0)continue;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();box(x,y,w,h,0,base[z]);
  let a=[84,135,187,94,67][z],b=[84,51,63,94,181][z];
  for(let i=Math.floor(-X/a)-1;i<(1000-X)/a+1;i++)for(let j=Math.floor(-Y/b)-1;j<(540-Y)/b+1;j++){
   let mx=i*a+(z===2||z===1?(j%2)*a*.48:0),my=j*b+(z===4?(i%2)*b*.55:0);
   let f=['#afe1cc','#efc690','#c7adbc','#acd1d7','#877993'][z];
   box(mx+1,my+1,a-2,b-2,4,(z===0||z===3)&&(i+j)%2?(z?'#95bbcd':'#f6f2d9'):f);
   if(!z||z===3){box(mx+5,my+4,a-10,3,2,'rgba(255,255,255,0.318)');if(z===3)at(mx,my,1,()=>box(-9,-9,18,18,2,'#577889'),.785)}
   else{box(mx+12,my+10,a*.35,3,2,'rgba(130,64,35,0.110)');box(mx+a*.41,my+b-15,a*.4,2,1,'rgba(130,64,35,0.149)')}
  }
  c.restore()
 }
 if(p.y<1440&&p.x<1700){
  ovalRug(585,455,340,238,'#735996','#e6bace');
  ovalRug(1065,500,156,135,'#77465e','#e4b59a');
  box(77,860,590,140,52,'#846d88',cream,4);
  for(let i=0;i<7;i++)spark(116+i*85,928,2,'#ebab77')
 }
 if(p.x>1100&&p.y<1410){box(1702,287,601,477,34,'#20485b','#333448',5);
  for(let d of [12,24])box(1702+d,287+d,601-d*2,477-d*2,25,null,'#daae73',3);
  for(let j=0;j<5;j++)for(let i=0;i<7;i++)at(1760+80*i,350+88*j,.75,()=>path([0,-19,14,0,0,19,-14,0],'#407879','#ccae6e',2))}
 if(p.x>1530&&p.y>455){
  box(1916,1753,337,164,18,'#935952',ink,3);box(1927,1764,315,142,14,null,'#ffc987',4);txt('WELCOME',2084,1832,34,'#ffc987')
 }
 if(p.x<1190&&p.y>720){box(156,1695,430,62,12,'#be614f',ink,2);
  for(let i=0;i<17;i++)box(167+24*i,1702,12,48,5,'#f5b577')}
 if(p.y>330&&p.x>520&&p.x<2220){
  ovalRug(1279,1311,321,224,'#617d60','#f7db9b');
  for(let x of [1060,1510])for(let y of [1222,1345])box(x-34,y-16,60,72,18,'#a05d3d',ink,3);
 }
 // warm window light
 for(let [x,y] of [[0,1320],[15,440],[600,66],[1560,180],[1870,1170],[1265,1520]]){
  for(let j=0;j<3;j++)path([x+j*85,y,x+j*85+72,y,x+j*85+195,y+244,x+j*85+123,y+244],'rgba(255,244,220,0.114)')
 }
}
function deco(b){
 let {x,y,w,h,style:s}=b;
 at(x,y,1,()=>{
 box(3,9,w,h,Math.min(17,w/3),'rgba(71,36,32,0.216)');
 if(s==='wall'){
  box(0,0,w,h,6,'#833e2e',ink,3);box(1,-9,w-2,h,6,'#e69a61',ink,2);
  box(4,-6,w-8,h-9,4,'#ffe1a5');for(let i=0;i<2;i++)box(1+i*(w-26),-9+i*(h-25),25,25,5,'#bd6046',ink,2);return
 }
 if(s==='plant'){
  oval(w/2,h*.65,w*.47,h*.43,'#ca6742',ink,4);
  oval(w/2,h*.52,w*.44,h*.35,'#753c2c',ink,3);
  for(let i=0;i<10;i++)at(w/2+Math.cos(i*2.51)*w*.24,h*.48+Math.sin(i*2.51)*h*.28,Math.min(w,h)/83,()=>{
   oval(0,0,15,27,['#50934a','#84c357','#339069'][i%3],'#2c613c',2);path([0,23,0,-15],null,'#c6e479',2)
  },i*2.51+Math.PI/2);return
 }
 if(s==='stove'){
  box(0,0,w,h,14,'#ffefce',ink,3);
  for(let yy of [61,158]){oval(54,yy,43,43,'#575369',ink,3);oval(54,yy,32,32,null,'#95879a',3);oval(54,yy,19,19,null,ink,4)}
  for(let j=0;j<3;j++)oval(24+j*31,222,10,10,red,ink,2);return
 }
 if(s==='chair'||s==='seat'||s==='sofa'||s==='stool'){
  let green=s==='seat'||s==='sofa';
  box(0,0,w,h,25,green?'#236e6b':'#9c4b38',ink,4);
  let n=green?3:1;
  for(let j=0;j<n;j++){let ww=(w-16)/(s==='sofa'?n:1),hh=(h-16)/(s==='seat'?n:1);
   box(8+j*(s==='sofa'?ww:0),7+j*(s==='seat'?hh:0),ww-2,hh-2,19,green?'#5bb3a2':'#ed925d',ink,2)}
  if(s==='seat'||s==='chair')box(-3,4,31,h-8,18,green?'#38998d':'#cf6b49',ink,3);
  else box(5,h-28,w-10,28,15,green?'#38998d':'#cf6b49',ink,3);
  if(green)at(69,47,1,()=>{box(-36,-34,72,68,15,gold,ink,2);spark(0,0,1.6,cream)},.29);
  return
 }
 if(s==='fish'){
  box(0,0,w,h,13,'#3787a2',ink,4);box(6,5,w-12,h-15,11,'#89d7e3',ink,2);
  for(let i=0;i<3;i++)at(46+i*49,42+i%2*35,1,()=>{path([-12,0,-25,-10,-25,10],'#ee733d',ink,2);oval(1,0,15,9,gold,ink,2);oval(9,-2,2,2,ink)},(i-1)*.6);return
 }
 if(s==='basket'){
  box(0,0,w,h,24,'#c37436',ink,3);
  for(let j=8;j<h-9;j+=13)box(4,j,w-8,8,4,'#f5b359');
  for(let j=18;j<w-10;j+=27)box(j,3,8,h-7,4,'rgba(255,228,166,0.345)');
  arc(w/2,39,49,Math.PI,TAU,ink,12);arc(w/2,39,49,Math.PI,TAU,'#e39243',7);return
 }
 if(s==='safe'){
  box(0,0,w,h,17,'#253247',ink,4);box(7,-5,w-14,h-8,15,'#44516a',ink,3);
  box(17,7,w-34,h-33,12,'#303d55',gold,3);
  for(let i of [32,w-32])for(let j of [22,h-39])oval(i,j,6,6,gold,ink,2);
  oval(w/2,54,33,33,'#9c7243',ink,4);oval(w/2,54,26,26,gold,cream,2);
  for(let j=0;j<12;j++)at(w/2,54,1,()=>path([0,-19,0,-24],null,ink,2),j*Math.PI/6);
  oval(w/2,54,11,11,ink);spark(w/2,54,.8);return
 }
 if(s==='parcel'){
  box(0,0,w,h,9,'#d98c4a',ink,3);box(0,-5,w,h-16,7,'#f0b969',ink,3);
  box(w*.37,-4,w*.26,h-17,2,'#fee5a7');path([0,38,w,38],null,'#ac613a',3);return
 }
 if(s==='table'){
  box(0,0,w,h,55,'#995131',ink,4);box(0,-9,w,h,53,'#f6c075',ink,3);
  for(let x of [77,w-77])for(let y of [49,h-66]){oval(x,y,37,37,cream,ink,2);oval(x,y,27,27,null,'#75958b',2);path([x+46,y-22,x+46,y+22],null,ink,3)}
  box(142,-12,128,h+12,6,'#c94a45',ink,2);
  for(let i=0;i<6;i++)box(149+20*i,-9,9,h+7,2,'rgba(255,255,255,0.227)');
  for(let i=0;i<11;i++)box(144,20*i,123,10,1,'rgba(255,255,255,0.227)');
  oval(w/2,56,47,36,cream,ink,3);food(3,184,53);food(6,215,59);food(9,204,43);return
 }
 box(0,0,w,h,17,'#944426',ink,3);
 box(2,-6,w-4,h-13,14,'#cf7e46',ink,3);
 box(9,0,w-18,h-26,12,'#e6a261');
 if(s==='record'){
  oval(66,55,47,47,'#343447',ink,3);oval(66,55,39,39,null,'#777186');oval(66,55,16,16,'#ea7553');
  path([127,14,118,56,99,75],null,cream,7)
 }else if(s==='tv'){
  box(15,-28,w-30,76,12,'#242947',ink,4);box(23,-19,w-46,59,7,'#4c6084');
  for(let j=0;j<3;j++)spark(60+j*96,8,1);oval(w-31,46,3,3,'#82ff74')
 }else if(s==='shoes'){
  for(let j=0;j<3;j++)for(let q=0;q<2;q++){let a=42+q*61;box(a-20,12+j*90,40,78,18,[green,red,gold][j],ink,2);oval(a,60+j*90,13,19,ink);box(a-18,27+j*90,36,9,5,cream)}
 }else if(s==='books'){
  for(let i=0;i<18;i++){let q=18+i*17;box(q,7+i%4*4,17,77-i%4*4,3,[green,red,'#44526c',gold][i%4],ink,2);box(q+2,34,13,5,2,cream)}
 }else if(s==='desk'){
  box(130,6,96,106,2,cream,ink,2);for(let j=0;j<6;j++)box(145,23+j*13,58,2,1,'#ba8563');
  for(let j=0;j<3;j++)at(68,48+j*13,1,()=>box(-43,-22,86,46,5,[red,green,'#425389'][j],ink,2),j*.09);
  oval(w-58,57,38,33,'#885c32',ink,3);oval(w-58,26,39,32,'#8cb666',ink,3);oval(w-58,24,22,16,'#d2df83')
 }else{
  oval(48,37,31,28,cream,ink);oval(48,37,22,19,'#75432c',ink);food(2,w-46,34)
 }
 })}
function furnishing(o,active){
 if(o.type<3){cabinet(o,active);return}
 if(active&&o.items.length)box(o.x-5,o.y-10,o.w+10,o.h+15,21,'rgba(255,247,186,0.549)','#fff396',6);
 deco(o);
 let full=o.items.length,busy=searching===o,x=o.x+o.w/2,y=o.y+o.h*(o.style==='shoes'? 0.46:.69);
 const label=!full?'已搜空':busy?(lock?'记忆锁':'搜索中'):o.opened?'剩 '+full+' 件':kinds[o.type];
 let w=Math.min(o.w-4,130);
 box(x-w/2,y-17,w,34,16,!full?'#e9ccb3':active?'#ffefa5':cream,ink,2.5);
 if(!o.opened)lens(x-w/2+19+(busy?Math.sin(t*17)*4:0),y,.73);else txt('✓',x-w/2+19,y,16,green);
 txt(label,x+12,y+1,16,o.type===14?red:ink);
 if(o.type===14&&!o.opened)for(let j of [-1,1])spark(x+80*j,y-34,1+.22*Math.sin(t*4))
}
function lockPanel(){
 const symbols=['★','●','◆','♥'],seq=lock.o.code,show=lock.clock<2.1;
 box(6,701,334,98,15,'#43283b');
 const j=Math.min(2,Math.floor(lock.clock/.7));
 txt(show?'记住亮起顺序':'按顺序点图案',74,719,15,cream);
 for(let i=0;i<3;i++){
  const visible=show?i===j:i<lock.entered;
  txt(visible?symbols[seq[i]]:'?',172+56*i,719,21,visible?gold:'#ad887e')
 }
 for(let i=0;i<4;i++)btn(13+i*82,739,74,47,symbols[i]+' '+(i+1),()=>symbol(i),show?(seq[j]===i?gold:'#866151'):cream,19)
}

function signals(){
 for(let b of clutter){
  at(b.x,b.y,1,()=>{
   oval(0,0,33,33,'rgba(255,113,53,0.216)','#c0512c',1.5);box(-12,-19,24,38,5,b.cd>0?'#bf8767':'#f46643',ink,2);
   box(-12,-16,24,5,2,cream);box(-12,11,24,5,2,cream);txt('!',0,0,19,cream)
  },b.cd>0?1.5:.36)
 }
 if(noise){
  let z=1-noise.life/.9;
  c.save();c.globalAlpha=1-z;
  for(let j=0;j<2;j++){let r=24+z*145+j*16;oval(noise.x,noise.y,r,r,null,noise.heard?'#ef3122':'#fffcdf',4)}
  c.restore()
 }
}
function status(){
 let z=zone(p.x,p.y),urgent=foot&&!foot.landed&&dist(p,foot)<275,alert=cats.some(a=>a.mode==='listen');
 box(14,136,112,38,16,'rgba(73,48,43,0.925)',cream,1.5);txt(names[z]+' · 地图',70,156,15,cream);
 buttons.push({x:10,y:128,w:122,h:55,fn:()=>change('map')});
 if(alarm||urgent||alert){
  let text=urgent?(hidden?'已躲好':'重踏 '+Math.max(.1,wind-foot.age).toFixed(1)+' 秒'):alarm?'猫在追你！':'猫正在搜寻';
  box(315,136,151,38,15,alarm||urgent?'#be322b':'#984921',cream,1.5);txt(text,390,156,16,cream)
 }
}
function atlas(){
 c.fillStyle='#563431';c.fillRect(0,0,480,800);
 txt('橡果巷 · 住宅地图',240,49,27,cream);
 txt('已暂停   /   当前在'+names[zone(p.x,p.y)]+'   /   搜过 '+loot.filter(o=>o.opened).length+' 个',240,91,16,'#ffd68c');
 const scale=438/W,paint=(x,y,fn)=>at(21+x*scale,127+y*scale,1,fn);
 box(16,122,448,H*scale+10,10,cream,ink,4);
 for(let [x,y,w,h,z] of regions)paint(x,y,()=>box(0,0,w*scale+.5,h*scale+.5,0,['#b9e8ce','#f9d99a','#c6a6cb','#9fc9d7','#a898bc'][z]));
 for(let b of walls)paint(b.x,b.y,()=>box(0,0,b.w*scale,b.h*scale,2,b.style==='wall'?ink:'rgba(101,56,50,0.490)'));
 for(let b of loot)paint(b.x+b.w/2,b.y+b.h/2,()=>{oval(0,0,6,6,!b.items.length?'#846153':b.type===14?gold:b.opened?green:cream,ink,1.6);if(b.type===14)spark(0,0,1,'#fff19d')});
 for(let [x,y,id]of [[397,1440,0],[1263,1519,1],[651,265,2],[2180,1444,3],[1792,310,4]])paint(x,y,()=>txt(names[id],0,0,16,cream,4));
 paint(home.x,home.y,()=>txt('家',0,-18,15,cream,4,'center',green));
 for(let a of cats)paint(a.x,a.y,()=>txt('猫',0,0,13,cream,4,'center',red));
 for(let b of covers)paint(b.x+b.w/2,b.y+b.h/2,()=>txt('藏',0,-10,11,cream,3,'center',green));
 if(foot)paint(foot.x,foot.y,()=>at(0,0,1,()=>oval(0,0,19,30,'rgba(188,20,46,0.600)',red,2),foot.r));
 paint(p.x,p.y,()=>oval(0,0,7,7,'#0a7bd3','white',3));
 let legend=[['你','#0a7bd3'],['未搜',cream],['有剩余',green],['已空','#846153'],['保险箱',gold]];
 legend.forEach(([v,f],i)=>{oval(31+i*83,504,6,6,f,cream,1);txt(v,46+i*83,505,14,cream,0,'left')});
 txt('绕开响罐，冲刺和翻找也会惊动猫。',240,556,17,cream);
 txt('靠近「藏」点躲藏键 可躲猫和重踏，限 5 秒。',240,590,17,cream);
 txt('保险箱最高品质  ·  传说 10%   史诗 25%   稀有 65%',240,624,15,'#ffd68c');
 txt('回厨房绿圈撤离，带回物品才能入库。',240,658,17,cream);
 btn(65,702,350,59,'继续探索',()=>change('play'))
}

function lens(x,y,r=1){
 at(x,y,r,()=>{path([5,5,13,13],null,ink,6);path([6,6,12,12],null,gold,3);oval(-2,-2,10,10,'#cbf6ff',ink,3);path([-7,-3,-3,-7],null,'white',3)})
}
function cabinet(o,active){
 let type=o.type,open=o.opened,empty=!o.items.length,busy=searching===o;
 const line=empty?'#876553':colors[type],large=type!==3;
 const mid=o.w/2;
 at(o.x,o.y,1,()=>{
 if(active&&!empty){
  box(-6,-9,o.w+12,o.h+16,19,'rgba(255,237,121,0.239)','#fff19c',5);
  box(-3,-6,o.w+6,o.h+10,17,null,'#ffb020',3)
 }
 box(0,8,o.w,o.h,13,'rgba(97,44,44,0.251)');
 if(large){
  box(0,0,280,120,14,line,ink,3);
  if(type===0){
   box(4,6,272,108,12,'#cd7741');
   for(let i=0;i<3;i++){
    let a=7+i*90;
    box(a,67,85,45,7,'#75372b',ink,2);
    if(open)box(a+2,69,81,19,5,'#4c2b28');
    box(a,open?83:68,85,open?35:42,6,'#f4a752',ink,2);
    box(a+26,open?92:81,33,9,4,'#ffe298',ink,2)
   }
   box(-2,-6,284,77,12,'#ffdd98',ink,3);
   box(3,-1,274,67,9,'#ec8b5e');
   for(let j=0;j<14;j++)box(j*20+4,0,9,65,2,'rgba(255,247,220,0.325)');
   for(let j=0;j<3;j++)box(4,8+j*21,272,9,2,'rgba(255,247,220,0.325)');
  }else if(type===1){
   box(4,0,272,111,12,'#6ab9b5');
   box(0,0,280,90,12,'#c5ebe4',ink,3);
   for(let j=0;j<2;j++){
    let a=5+136*j;
    box(a,4,134,80,10,open?'#34676d':'#82d1d3',line,2);
    box(a+(j?0:open?26:0),5,open?107:134,77,9,'#b2e8e9',line,2);
    for(let i=0;i<3;i++)at(39+j*202,42,1,()=>{path([0,-16,0,16],null,'white',3)},Math.PI*i/3)
   }
   for(let j=0;j<11;j++)box(21+j*10,96,5,10,2,'#296c6b');
   oval(253,101,5,5,open?'#acff9c':cream,ink,1.6)
  }else{
   box(4,10,272,101,12,'#e58b94');
   box(7,20,266,72,9,open?'#783950':'#ffdfbf',ink,2);
   for(let i=0;i<10;i++){let a=12+i*26;
    box(a,55,20,open?3:27,4,'#f6a861',ink,1.5);
    if(!open)box(a,51,20,7,3,'#cf596b',ink,1.5)
   }
   box(4,11,272,79,9,'rgba(255,219,222,0.290)',ink,2);
   for(let i=0;i<10;i++)box(i*27+5,-4,27,open?17:33,7,i%2?'#fff6dd':'#ff889a',ink,1.6);
   box(110,96,60,9,4,'#ffce6c',ink,1.8)
  }
 }else{
  box(0,0,150,43,10,line,ink,3);
  box(3,open?-15:0,144,open?17:23,7,'#a161b1',ink,2);
  for(let x of [8,129])box(x,0,12,42,4,'#f6bb49',ink,2);
  if(!open){spark(-8,19,1+.2*Math.sin(t*3));spark(158,19,.9)}
 }
 let y=[32,42,53,22][type],w=large?156:106;
 let label=empty?'已搜空':busy?'搜索中':open?'剩 '+o.items.length+' 件':kinds[type];
 box(mid-w/2,y-18,w,38,17,active&&!empty?'#fff7b4':empty?'#ead0b6':cream,ink,2.5);
 if(!open)lens(mid-w/2+20+(busy?Math.sin(t*18)*5:0),y,large? 0.9:.72);
 else txt(empty?'✓':'●',mid-w/2+18,y+1,16,empty?'#826253':green);
 txt(label,mid+11,y+1,large?17:15,empty?'#89624f':line);
 if(busy){
  box(mid-w/2,y+22,w,9,4,ink);
  box(mid-w/2+2,y+24,(w-4)*progress/times[type],5,3,gold)
 }
 if(active&&!empty&&!open&&!busy){
  at(mid,y-32+Math.sin(t*6)*3,.8,()=>path([-11,-6,11,-6,0,6],gold,ink,3))
 }
 })
}
function searchPanel(o){
 const n=o.items.length,space=cap()-bag.length;
 if(searching){
  let sec=times[o.type];
  box(13,714,322,66,15,'#7f5945');
  box(13,714,Math.max(8,322*progress/sec),66,15,green);
  txt('翻找'+kinds[o.type]+'   '+(sec-progress).toFixed(1)+' 秒',174,735,19,cream);
  txt('移动可中断',174,762,15,cream);
  return
 }
 if(!n){
  txt('这里已经搜空了',174,733,19,cream);
  txt('换一个柜子试试',174,763,15,'#ffdb9d');return
 }
 if(!o.opened){
  btn(14,714,321,64,'搜索'+kinds[o.type]+'   '+times[o.type]+' 秒',()=>interact(o),green,19);
  return
 }
 for(let j=0;j<n;j++){
  let x=10+j*80,i=o.items[j],r=rarity(i);
  box(x,705,75,88,11,pales[r],rims[r],2);
  box(x+2,707,71,20,7,tones[r]);txt(tiers[r]+' '+worth(i),x+37,718,12,'white');
  food(i,x+37,748,1,-.17);txt(foods[i],x+37,779,i===23?12:14);
  if(r>=3)spark(x+60,739,.68,tones[r]);
  buttons.push({x,y:704,w:76,h:90,fn:()=>takeItems(o,j)})
 }
 if(n<3){let x=10+80*n+(3-n)*40;
  txt(space?'点物品':'点背包',x,737,15,cream);
  txt(space?'装入':'腾位置',x,761,15,cream)
 }
 btn(254,714,81,64,!space?'已满':space>=n?'全拿':'拿高分',()=>takeItems(o),space?green:'#81554c',17)
}

let slot=0;
function sector(a,L,angle,fill,line){
 const pts=[a.x,a.y];
 for(let j=0;j<=46;j++){
  let u=a.angle-angle+j*2*angle/46,dx=Math.cos(u),dy=Math.sin(u);
  let r=ray(a,dx,dy,L);
  pts.push(a.x+r*dx,a.y+r*dy)
 }
 path(pts,fill,line,1.4)
}
function danger(a){if(a.mode==='feed')return;
 if(a.mode==='dazed')return;
 if(a.mode==='aim'||a.mode==='leap'){
  at(a.x,a.y,1,()=>{
   box(0,-23,a.range+18,46,18,'rgba(239,33,49,0.541)','#fff1ca',2);
   for(let x=16;x<a.range;x+=35)path([x,-10,x+9,0,x,10],null,'#fff2d0',4)
  },a.angle)
 }else if(!pursuit(a)){
  sector(a,hearing,Math.PI,'rgba(246,88,50,0.110)','rgba(220,85,51,0.396)');
  sector(a,sight,fov,'rgba(232,44,53,0.243)','rgba(190,24,41,0.745)')
 }else {
  oval(a.x,a.y,43,43,'rgba(255,48,48,0.322)',red,2)
 }
}
function hunter(a){
 let hot=pursuit(a);if(a.mode==='feed')txt('♥',a.x,a.y-47+Math.sin(t*3)*3,23,'#ff776d',3);
 oval(a.x,a.y+22,36,12,'rgba(81,37,36,0.259)');
 cat(a.x,a.y,a.dir,a.mode==='dazed'?0:t*(hot?1.65:1),hot);
 if(hot){for(let k=-1;k<=1;k++)at(a.x,a.y,1,()=>path([-46,k*12,-63-Math.sin(t*18)*6,k*13],null,'#af2635',3),a.angle)}
 if(hot||a.mode==='dazed'||a.mode==='listen'){
  const y=a.y-56+Math.sin(t*9)*2;
  oval(a.x,y,15,15,hot?'#d8302c':'#735a49',cream,2);
  txt(a.mode==='listen'?'?':a.mode==='dazed'?'…':a.mode==='aim'?'!!':a.mode==='alert'?'!':'追',a.x,y,16,cream);
 }
}

function view(){
 let X=getX(),Y=getY();
 let hitTime=foot&&foot.landed?(screen==='lost'?t-impactAt:foot.age-wind):2;
 let shake=dist(p,foot||home)<540?Math.max(0,1-hitTime/.32)**2:0;
 X+=shake*10*Math.sin(t*101);Y+=shake*15*Math.cos(t*91);
 c.fillStyle='#704337';c.fillRect(0,0,1000,540);c.save();c.translate(X,Y);
 box(-14,-14,W+28,H+28,12,'#ffd396',ink,5);
 c.save();c.beginPath();c.rect(0,0,W,H);c.clip();ground(X,Y);signals();
 const shown=cats.filter(a=>a.x+X>-280&&a.x+X<1280&&a.y+Y>-280&&a.y+Y<1080);
 shown.forEach(danger);c.restore();
 const target=searching||nearby();
 const on=o=>o.x+X<1050&&o.x+o.w+X>-50&&o.y+o.h+Y>-30&&o.y+Y<840;
 for(let b of walls)if(b.type<0&&on(b))deco(b);
 for(let o of loot)if(on(o))furnishing(o,o===target);
 at(home.x,home.y,1,()=>{
  oval(0,0,80,80,gate?'rgba(81,218,170,0.659)':'rgba(119,212,173,0.471)',green,4);
  if(c.setLineDash)c.setLineDash([7,7]);oval(0,0,73,73,null,cream,2);if(c.setLineDash)c.setLineDash([]);
  box(-42,22,84,58,[40,40,0,0],'#905032',ink);box(-31,33,62,46,[30,30,0,0],ink);
  txt('家',0,55,18,cream);if(gate)arc(0,0,80,-Math.PI/2,TAU*gate/hold-Math.PI/2,gold,9)
 });
 atmosphere(X,Y);for(let b of covers)if(on(b))hideMark(b);for(let a of trail)footDraw(a,true);if(foot)footDraw(foot);
 lureArt();shown.forEach(hunter);
 if(dashLeft>0)for(let j=1;j<=3;j++){
  let x=p.x-dashDir.x*j*19,y=p.y-dashDir.y*j*19;
  oval(x,y,24-j*4,24-j*4,'rgba(255,249,214,0.522)')
 }
 if(shield>0){oval(p.x,p.y,43,43,'rgba(158,252,255,0.392)','#276d91',3);arc(p.x,p.y,43,-Math.PI/2,TAU*shield/duration()-Math.PI/2,'#e3ffff',5);spark(p.x+29,p.y-25,.91,'white')}
 if(immune>0)oval(p.x,p.y,35,35,'rgba(137,255,255,0.357)','#f9ffff',3);
 if(hidden){oval(p.x,p.y,35,17,'rgba(17,46,41,0.788)',cream,2);for(let j of [-1,1])oval(p.x+j*9,p.y,4,6,cream);arc(p.x,p.y,38,-Math.PI/2,TAU*breath/5-Math.PI/2,'#7affbd',5)}else if(immune<=0||Math.sin(t*11)>-.86)hamster(p.x,p.y,.75,p.face,p.walk);
 if(foot)crusher(foot,hitTime);
 c.restore();
 if(alarm||damage>0){
  let col=damage>0?'rgba(246,52,48,0.682)':'rgba(210,21,16,'+(.16+.035*Math.sin(t*3))+')';
  for(let j of [0,1]){let x=j*1000,g=c.createLinearGradient(x,0,j?938:62,0);g.addColorStop(0,col);g.addColorStop(1,'rgba(239,48,48,0.000)');box(j?938:0,0,62,540,0,g)}
 }
 if(!near()&&(home.x+X<30||home.x+X>970||home.y+Y>470||home.y+Y<80)){
  let toward=waypoint(p,home),u=Math.atan2(toward.y-p.y,toward.x-p.x);
  let dx=Math.cos(u),dy=Math.sin(u),cx=p.x+X,cy=p.y+Y;
  let k=Math.min(192,(dx>=0?960-cx:cx-40)/Math.max(.0001,Math.abs(dx)),(dy>=0?460-cy:cy-90)/Math.max(.0001,Math.abs(dy)));
  at(clamp(cx+dx*k,40,960),clamp(cy+dy*k,90,452),1,()=>{
   oval(0,0,18,18,green,cream,2);at(0,0,1,()=>path([30,0,17,-9,17,9],cream),u);txt('家',0,0,16,cream)
  })
 }
 for(let a of cats)if(pursuit(a)&&(a.x+X<0||a.x+X>1000||a.y+Y<66||a.y+Y>505)){
  let x=clamp(a.x+X,22,978),y=clamp(a.y+Y,80,482);
  oval(x,y,15,15,red,cream,2);txt('!',x,y,20,'white')
 }

 box(14,12,342,48,16,cream,ink,3);
 txt('♥'.repeat(life),80,37,21,red);txt(Math.ceil(secs)+' 秒',181,37,19,secs<20?red:ink);
 txt('背包 '+bag.length+'/'+cap(),284,37,17);
 btn(750,12,60,44,'Ⅱ',()=>change('pause'));
 dock(346,-65,1,()=>{box(14,79,376,45,14,'rgba(73,48,43,0.949)');let gap=360/cap();
 for(let j=0;j<cap();j++){
  let a=23+gap*(j+.5),size=Math.min(18,gap*.435);
  if(j>=bag.length){oval(a,102,size,size,'rgba(255,255,255,0.125)');continue}
  let i=bag[j],r=rarity(i);
  oval(a,102,size,size,pales[r],rims[r],3);
  buttons.push({x:a-gap/2,y:76,w:gap,h:53,fn:()=>{slot=j;change('drop')}});
  food(i,a,102,Math.min(.82,gap/44)*(j===bag.length-1&&t-lastPick<.16?1.25:1))
 }

 });
 dock(0,-64,1,status);
 txt(points()+'分',181,92,18,cream,3);
 if(!hidden){
 btn(764,362,102,52,shield>0?'盾 '+shield.toFixed(1):'护盾 ×'+shields,protect,'#35587f',17);
 btn(874,339,110,52,bait?'引猫 '+bait.left.toFixed(1):'猫粮×'+baits,scatter,'#994b61',17)
 }
 dock(445,-280,1,covert);
 if(!stick){oval(110,425,71,71,'rgba(55,26,34,0.349)','rgba(255,247,220,0.596)',3);oval(110,425,33,33,'rgba(255,242,203,0.722)','#633331',3)}
 dock(414,-264,1,()=>{box(1,700,342,99,18,'rgba(57,35,49,0.929)');

 if(hidden){
   txt(coverNames[hidden.style]+' · 藏身中',177,732,20,'#9afad4');
   txt('移动或点离开，时间仍在走',177,763,15,cream)
 }else if(gate){
  box(15,717,319,62,16,'#754738');box(15,717,Math.max(10,319*gate/hold),62,16,green);
  txt('撤离中   '+(hold-gate).toFixed(1)+' 秒',174,748,21,cream)
 }else if(near()&&bag.length){
  btn(15,715,319,63,'开始撤离   ·   守住 2.5 秒',extraction,green,19)
 }else if(lock){lockPanel()}else if(target){searchPanel(target)}else{
  let msg=bag.length===cap()?'背包满了，点物品整理':!bag.length?'靠近柜子，点搜索':'书房保险箱有机会出传说';
  txt(alarm?'警报！'+alarm+' 只猫正在追你':msg,175,733,19,alarm?'#ff9a7b':cream);
  txt(alarm?'绕柜子，躲开红线':bag.length?'回绿圈撤离  ·  点按冲刺':'拖动屏幕移动',175,763,15,'#ffdb9d')
 }
 });
 btn(850,425,132,95,dashCool>0?dashCool.toFixed(1)+' s':'冲刺',dash,dashCool>0?'#835f56':gold,21);
 if(stick&&stick.b<694){let dx=stick.x-stick.a,dy=stick.y-stick.b,k=Math.min(1,38/Math.max(.01,Math.hypot(dx,dy)));oval(stick.a,stick.b,46,46,'rgba(84,51,47,0.271)',cream);oval(stick.a+dx*k,stick.b+dy*k,19,19,cream,ink)}
}

function wallpaper(){
let wash=c.createLinearGradient(0,0,0,525);wash.addColorStop(0,'#9ad7cc');wash.addColorStop(1,'#fff0bf');c.fillStyle=wash;c.fillRect(0,0,480,800);for(let j=0;j<18;j++)for(let i=0;i<9;i++)spark(i*64+(j%2)*32,j*50,.49,'#ffea9f');
floor(0,528,480,275);box(-8,508,496,24,5,'#d47942',ink,3)}
function dock(x,y,k,fn){
 let n=buttons.length;at(x,y,k,fn);
 for(let b of buttons.slice(n)){b.x=x+b.x*k;b.y=y+b.y*k;b.w*=k;b.h*=k}
}
function lobby(){
 let g=c.createLinearGradient(0,0,0,540);g.addColorStop(0,'#81cdc7');g.addColorStop(.79,'#ffedb7');g.addColorStop(1,'#ed984b');box(0,0,1000,540,0,g);
 for(let j=0;j<8;j++)for(let i=0;i<15;i++)spark(i*74+j%2*37,j*59,.5,'#fff7bb');
 floor(0,408,1000,150);box(-5,395,1010,19,4,'#d47942',ink,3);
 oval(253,423,197,41,'#b76833');oval(253,415,199,41,'#4ca68a',ink,4);oval(253,414,173,32,null,cream,2);
 hamster(251,283+Math.sin(t*2.5)*4,3.9);
 for(let j of [-1,1]){food(j===1?23:21,246+j*180,191+Math.sin(t*2+j)*9,2,.33*j);spark(245+j*163,109,1.45);spark(244+j*190,298,1.6)}
 food(17,94,389,1.85,.4);food(0,396,391,2,-.4)
}
function menu(){
 lobby();btn(24,22,182,42,(db.light?'光线 · ':'轮换 · ')+sunNames[nextLight()]+'  ↻',switchSun,cream,17);
 btn(224,22,105,42,db.sound?'声音 开':'声音 关',()=>{db.sound=!db.sound;save()},cream,16);
 at(712,145,1,()=>{[...'仓鼠大撤离'].forEach((s,i)=>{let y=Math.abs(i-2)*5;txt(s,(i-2)*86,y+7,79,ink,13);txt(s,(i-2)*86,y,79,i<2?'#fff6d4':'#ff973c',10)})},-.055);
 box(580,212,266,41,20,red,ink);txt('危机四伏  ·  住宅潜行',713,233,18,'#fff6cd');
 btn(505,288,421,72,'出发搜索   ›',start,green,29);
 btn(505,383,136,58,'仓库 '+sum(db.stock),()=>change('store'),cream,18);
 btn(649,383,136,58,'收藏室',()=>change('gallery'),'#435076',19);
 btn(793,383,133,58,'技能',()=>change('skills'),'#885065',19);
 txt(saved?'成功撤离 '+db.runs+' 次    /    背包 '+cap()+' 格    /    本机存档':'存档不可用，关闭后进度可能丢失',715,483,17,saved?ink:red)
}
function choose(i){
 returnTo=screen;chosen=i;change('inspect')
}
function place(){
 let i=chosen;
 if(screen!=='inspect'||i<6||!db.found[i])return;
 if(db.display[i]){db.display[i]=0;db.stock[i]++}
 else if(db.stock[i]>0){db.display[i]=1;db.stock[i]--}
 else return;
 save();beep(810,.22);beep(1024,.22,.12);
 change(returnTo);toast(db.display[i]?'已入展 · '+foods[i]:'已取回 · '+foods[i],1.2)
}
function velvet(){
 let g=c.createLinearGradient(0,0,0,800);g.addColorStop(0,'#18253f');g.addColorStop(.62,'#314767');g.addColorStop(1,'#151f3a');box(0,0,480,800,0,g);
 for(let i=0;i<47;i++)spark((181*i+79)%483,(107*i+15)%813,.25+i%4*.075,'rgba(239,209,155,0.380)');
 for(let j of [7,473])box(j,0,2,800,0,'rgba(206,168,114,0.447)')
}
function badge(i,x,y,scale,show){
 let r=rarity(i);
 at(x,y,scale,()=>{
  let glow=c.createRadialGradient(0,0,1,0,0,58);glow.addColorStop(0,show?'rgba(255,218,146,.6)':'rgba(160,187,239,.12)');glow.addColorStop(1,'rgba(250,230,210,0)');
  oval(0,0,60,60,glow);
  oval(0,33,52,11,'#131c30');
  box(-49,29,98,10,5,'#684643','#201d30',1.4);
  oval(0,29,49,9,'#573953',show?rims[r]:'#867588',2);
  box(-44,-49,88,80,[42,42,8,8],show?'rgba(227,245,255,0.137)':'rgba(24,32,56,0.533)',show?'#ffffed':'rgba(150,160,181,0.490)',1.6);
  arc(0,-5,37,3.62,4.28,'rgba(255,250,241,0.490)',3);
  if(show){
   food(i,0,-5+Math.sin(t*1.7+i)*2,1.77,-.11);
   spark(32,-32,.66,cream);spark(-34,7,.49,rims[r])
  }else if(db.stock[i]){food(i,0,-6,1.43,-.15);oval(32,17,11,11,green,cream,1.4);txt('+',32,16,18,'white')}
  else{txt('?',0,-5,31,'#9ba7ba')}
 })
}
function gallery(){
 velvet();btn(20,20,82,41,'返回',()=>change('home'),cream,16);txt('收藏室',240,41,30,cream);
 txt('已展出 '+sum(db.display)+' / 18 件    ·    '+sum(db.display.map((n,i)=>n*worth(i)))+' 分',240,90,17,'#ffdb9b');
 const ids=foods.map((_,i)=>i).filter(i=>rarity(i)===wing);
 for(let r of [2,3,4]){
  const set=foods.map((_,i)=>i).filter(i=>rarity(i)===r);
  btn(22+(r-2)*148,121,140,45,tiers[r]+' '+set.filter(i=>db.display[i]).length+'/'+set.length,()=>{wing=r},wing===r?gold:'#455570',17)
 }
 for(let j=0;j<Math.ceil(ids.length/3);j++){
  let y=253+160*j;
  box(24,y+33,432,15,6,'#633d35',ink,2);box(22,y+31,436,9,4,'#d79658','#ffc687',1.3);
  let slots=ids.slice(3*j,3*j+3);
  slots.forEach((i,k)=>{
   let x=240+(k-(slots.length-1)/2)*143;
   badge(i,x,y,.97,!!db.display[i]);
   txt(foods[i],x,y+65,16,cream);
   txt(db.display[i]?'展出中':db.stock[i]?'点击摆上展架':locations[i]+' · 未收集',x,y+86,13,db.display[i]?rims[wing]:db.stock[i]?'#9ef5d3':'#c4c7da');
   buttons.push({x:x-64,y:y-59,w:128,h:154,fn:()=>choose(i)})
  })
 }
 if(wing>2){
  box(38,550,404,94,16,'rgba(255,255,255,0.067)','rgba(234,188,120,0.220)',1.5);
  txt(wing===4?'书房 · 记忆保险箱':'收藏提示',240,578,20,'#ffda91');
  txt(wing===4?'每箱最高品质  传说 10%   史诗 25%   稀有 65%':'餐厅找宝石糖，客厅找相机和帆船。',240,615,15,cream)
 }
 txt('点展位看线索 · 展品可随时取回',240,699,16,'#e9d6ba');
 btn(31,724,198,48,'仓库  '+sum(db.stock),()=>change('store'),'#455570',17);
 btn(248,724,202,48,'技能成长  '+rareCount()+'/18',()=>change('skills'),green,17)
}
function inspection(){
 let i=chosen,r=rarity(i);
 velvet();btn(20,20,86,45,'返回',()=>change(returnTo),cream,17);
 txt('藏品档案',240,43,26,cream);
 txt(tiers[r]+'   /   '+worth(i)+' 分',240,128,20,rims[r]);
 badge(i,240,264,2.35,!!(db.stock[i]||db.display[i]));
 txt(titles[i],240,414,27,cream);
 txt(lines[i],240,459,16,'#ffe0bb');
 txt('搜寻地点   ·   '+(i===23?'书房的书架、书桌或保险箱':locations[i]),240,519,18,rims[r]);
 txt('库存 '+db.stock[i]+'    /    展出 '+db.display[i]+'    /    累计带回 '+db.found[i],240,569,16,cream);
 txt('一次转移一件，不会消耗藏品',240,621,16,'#cfd8e6');
 let owned=db.stock[i]||db.display[i];
 btn(65,671,350,65,db.display[i]?'从展架取回仓库':owned?'放入收藏室':'还未带回 · 返回',owned?place:()=>change(returnTo),owned?gold:'#56637d',21)
}
function skills(){
 velvet();btn(20,20,84,45,'返回',()=>change('home'),cream,17);txt('探险技能',240,43,28,cream);
 const count=rareCount();
 txt('累计发现 '+count+' / 18 种稀有及以上物品',240,110,20,'#ffe2a1');
 box(48,141,384,12,6,'#131c34');if(count)box(48,141,384*count/18,12,6,gold);
 for(let [j,label,hint,icon] of [[0,'护盾  ·  每局 1 次','挡住猫爪 '+duration()+' 秒，仍要躲开主人的脚。','盾'],[1,'猫粮  ·  每局 '+feeds()+' 次','把猫粮留在脚下，吸引附近的猫 6 秒。','鱼']]){
  let y=185+115*j;
  box(27,y,426,99,20,'rgba(237,246,255,0.071)','rgba(255,242,206,0.341)',1.3);
  oval(76,y+49,30,30,j?'#9f5371':'#3d7899',cream,2);
  txt(icon,76,y+49,21,cream);txt(label,125,y+32,19,cream,0,'left');txt(hint,125,y+68,15,'#deddee',0,'left')
 }
 txt('永久升级',240,451,22,cream);
 for(let [j,need,msg] of [[0,3,'每局生命 3 → 4'],[1,6,'护盾时长 2.8 → 4.5 秒'],[2,10,'猫粮从 1 份变为 2 份']]){
  let y=501+j*52;txt(need+' 种',55,y,17,'#ffd589',0,'left');txt(msg,135,y,16,cream,0,'left');txt(count>=need?'已解锁':'差 '+(need-count)+' 种',418,y,15,count>=need?'#91e7be':'#c3cede',0,'right')
 }
 txt('成功带回后自动升级，无需消耗库存',240,666,16,'#cbd5e3');
 btn(65,708,350,58,'去收藏室',()=>change('gallery'),green,20)
}

function store(){
wallpaper();btn(20,20,85,46,'返回',()=>change('home'),cream,18);txt('我的仓库',240,48,30);btn(363,20,99,46,'收藏室',()=>change('gallery'),'#38496b',16);
btn(22,87,209,42,'食物   '+sum(db.stock.slice(0,12))+' 件',()=>{stockPage=0},stockPage?cream:green,17);
btn(249,87,209,42,'物件   '+sum(db.stock.slice(12))+' 件',()=>{stockPage=1},stockPage?green:cream,17);
for(let j=0;j<12;j++){
 let i=j+stockPage*12,x=22+j%3*148,y=149+Math.floor(j/3)*121,r=rarity(i),u=db.found[i]>0;
 if(i>=6)buttons.push({x,y,w:138,h:114,fn:()=>choose(i)});
box(x,y+3,138,114,16,ink);box(x,y,138,114,16,pales[r],tones[r]);
box(x+5,y+5,41,19,8,tones[r]);txt(tiers[r],x+26,y+15,12,'white');txt(worth(i)+'分',x+110,y+16,12,tones[r]);if(u)food(i,x+69,y+39,1.18,-.18);else txt('?',x+69,y+41,33,tones[r]);
txt(u?foods[i]+' ×'+db.stock[i]:locations[i],x+69,y+75,16,u?ink:'#936b50');
txt(db.display[i]?'已展出 1 件':u?(i>=6?'点此展示':'累计带回 '+db.found[i]+' 件'):'尚未带回',x+69,y+98,13,tones[r])}
if(db.level<3){txt('扩容消耗   '+cost().map(([i,n])=>foods[i]+'×'+n).join('   '),240,652,17);btn(42,684,396,55,'扩充背包   '+cap()+' → '+(cap()+2)+' 格',()=>change('confirm'))}
else txt('背包已满级 · 14 格',240,699,22)
txt(saved?'图鉴 '+known()+'/24  ·  库存 '+stored()+' 分  ·  展品另计':'存档不可用，请勿关闭页面',240,772,16)}
function panel(title){wallpaper();box(24,105,432,590,28,cream,ink,4);txt(title,240,164,35)}
function result(){
let won=screen==='won';panel(won?'成功撤离！':endReason);
txt(won?'带回 '+bag.length+' 件   ·   +'+points()+' 分   ·   新增 '+fresh.length+' 种':'本次没能带回背包里的物品',240,219,21,won?green:red);
if(won){let list=[...new Set(bag)].sort((a,b)=>worth(b)-worth(a));for(let j=0;j<list.length;j++){let i=list[j],x=96+j%4*96,y=277+Math.floor(j/4)*(list.length>12?65:88);c.save();if(list.length>12){c.translate(x,y-10);c.scale(.78,.78);c.translate(-x,-y)}
box(x-43,y-29,86,80,14,pales[rarity(i)],tones[rarity(i)],1.5);food(i,x,y+6,1);if(fresh.includes(i))txt('新',x+29,y-17,13,red);txt(tiers[rarity(i)],x-21,y-17,12,tones[rarity(i)]);txt(foods[i]+'×'+bag.filter(b=>b===i).length,x,y+34,foods[i].length>4?11:13);c.restore()}}
else{hamster(237,342,2.1);txt('家里的 '+sum(db.stock)+' 件库存都还在',240,465,21)}
txt(saved?(won?(earned?'技能提升 · '+earned:'仓库共 '+sum(db.stock)+' 件   ·   图鉴 '+known()+'/24'):'下次可以早点回家，把物品存好'):'本次只保存在当前页面',240,515,17);
btn(62,549,356,58,'再去一趟',start);btn(62,624,171,46,'查看仓库',()=>change('store'),gold,18);btn(246,624,172,46,'回到首页',()=>change('home'),cream,18)}
function dialog(){
if(screen==='drop'){
let i=bag[slot];panel('整理背包');food(i,240,285,3.8,-.12);
txt(foods[i]+'  ·  '+tiers[rarity(i)]+'  /  '+worth(i)+'分',240,399,26,tones[rarity(i)]);
txt(db.found[i]?'家里还存有 '+db.stock[i]+' 件':'尚未收藏，带回家才能点亮',240,448,18);
txt('丢弃后无法找回，家里库存不变',240,484,17);
btn(64,535,352,59,'留在背包',()=>change('play'));
btn(64,613,352,50,'丢弃一件',()=>{bag.splice(slot,1);change('play');toast('已腾出一格')},cream,18);return}

let pause=screen==='pause',ask=screen==='confirm';
panel(pause?'休息一下':ask?'确认扩充背包？':'放弃本局？');
hamster(234,290,1.97);
let hints=pause?['拖动移动，靠近柜子点搜索和收取','C 躲藏 · Q 护盾 · 猫粮 · Shift 冲刺','回绿圈点撤离，守住 2.5 秒']:ask?[cost().map(([i,n])=>foods[i]+'×'+n).join('  '),'将从仓库扣除以上材料','永久增加两格背包容量']:['本局背包里的物品将会丢失','仓库和图鉴不受影响'];
hints.forEach((v,j)=>txt(v,240,401+j*39,18));
btn(64,535,352,59,pause?'继续探索':ask?'消耗材料扩容':'继续探索',pause||!ask?()=>change('play'):upgrade);
btn(64,613,352,50,pause?'离开本局':ask?'取消':'放弃并回首页',()=>change(pause?'quit':ask?'store':'home'),cream,18)}
function render(){buttons=[];backdrop();c.lineJoin='round';c.lineCap='round';
if(screen==='lost'&&t-impactAt<.5){view();buttons=[]}else if(screen==='play')view();else if(screen==='home')menu();else{lobby();dock(532,2,.67,()=>{if(screen==='map')atlas();else if(screen==='store')store();else if(screen==='skills')skills();else if(screen==='gallery')gallery();else if(screen==='inspect')inspection();else if(['won','lost'].includes(screen))result();else dialog();});}
if(t<until&&!(screen==='play'&&foot&&!foot.landed&&dist(p,foot)<210)){let y=screen==='play'?137:505;box(309,y-18,382,36,18,'rgba(73,43,39,0.918)');txt(notice,500,y,16,cream)}}
function position(q){let x=q.clientX==null?q.pageX:q.clientX,y=q.clientY==null?q.pageY:q.clientY;return height>width?{x:(y-left)/zoom,y:(width-x-top)/zoom}:{x:(x-left)/zoom,y:(y-top)/zoom}}
wx.onTouchStart(e=>{
 for(const touch of e.changedTouches){
  const {x,y}=position(touch);
  if(x<0||y<0||x>1000||y>540)continue;
  const button=buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
  if(button){button.fn();beep(375);continue}
  if(screen!=='play'||stick)continue;
  let o=nearby(),mx=x-getX(),my=y-getY();
  stick={id:touch.identifier,a:x,b:y,x,y,tap:y>60&&y<530&&o&&!o.opened&&mx>=o.x&&mx<=o.x+o.w&&my>=o.y&&my<=o.y+o.h?o:null}
 }
});
wx.onTouchMove(e=>{
 for(const q of e.changedTouches)if(stick&&stick.id===q.identifier){
  Object.assign(stick,position(q));if(Math.hypot(stick.x-stick.a,stick.y-stick.b)>4)stick.tap=null
 }
});
wx.onTouchEnd(e=>{
 for(const q of e.changedTouches)if(stick&&stick.id===q.identifier){
  let o=stick.tap;stick=null;if(o)interact(o)
 }
});
wx.onTouchCancel(()=>{stick=null});
let last=Date.now();
function pauseApp(){
 stick=null;keys={};if(screen==='play')change('pause');
 for(let k in voices){try{voices[k].stop()}catch(e){}}
}
wx.onHide(()=>{awake=false;pauseApp()});
wx.onShow(()=>{awake=true;last=Date.now()});
if(wx.onWindowResize)wx.onWindowResize(()=>{pauseApp();fit()});
function frame(){
 if(awake){
  const now=Date.now(),dt=clamp((now-last)/1000,0,.08);last=now;t+=dt;
  for(let left=dt;left>0&&screen==='play';left-=1/90)step(Math.min(left,1/90));
  render();c.restore()
 }
 requestAnimationFrame(frame)
}
frame();
