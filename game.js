(()=>{
"use strict";
const c=document.getElementById("world"),g=c.getContext("2d"),W=960,H=600,T=32;
const $=id=>document.getElementById(id);
const zones=[
{name:"Vila Inicial",x:2,y:2,w:20,h:17,color:"#668d57",detail:"#9cba70"},
{name:"Floresta Sombria",x:23,y:2,w:23,h:20,color:"#315b42",detail:"#6e9959"},
{name:"Montanhas Geladas",x:48,y:2,w:22,h:19,color:"#7895a6",detail:"#d5e8e9"},
{name:"Planície Dourada",x:2,y:22,w:22,h:24,color:"#a09d58",detail:"#d2c77b"},
{name:"Deserto Antigo",x:25,y:24,w:22,h:22,color:"#b88e51",detail:"#e2bd78"},
{name:"Castelo Abandonado",x:49,y:23,w:21,h:23,color:"#57505e",detail:"#9988a0"}];
let p={x:9*T,y:9*T,hp:100,maxHp:100,xp:0,level:1,coins:0,potions:2,str:5,def:5,agi:5,points:0,damage:15,speed:150,invincible:false,unlimitedPotions:false};
let cam={x:0,y:0},keys={},joy={x:0,y:0},enemies=[],npcs=[
{x:7*T,y:7*T,name:"Ancião",msg:"A Floresta Sombria está cheia de slimes. Derrote três e volte para mim!"},
{x:13*T,y:11*T,name:"Mercadora",msg:"Poções custam 8 moedas. Boa sorte, viajante!"},
{x:31*T,y:9*T,name:"Lenhador",msg:"A floresta esconde criaturas e caminhos secretos."},
{x:57*T,y:10*T,name:"Exploradora",msg:"As montanhas geladas guardam um antigo guardião."}];
let quest=0,kills=0,toastTimer=0,attackTimer=0,skillCooldown=0,enemySeq=0;
function zoneAt(x,y){let tx=Math.floor(x/T),ty=Math.floor(y/T);return zones.find(z=>tx>=z.x&&tx<z.x+z.w&&ty>=z.y&&ty<z.y+z.h)}
function solid(x,y){let z=zoneAt(x,y);if(!z)return true;let tx=Math.floor(x/T),ty=Math.floor(y/T);if(tx===z.x||ty===z.y||tx===z.x+z.w-1||ty===z.y+z.h-1)return true;let n=(tx*73+ty*137)%97;return n===4||n===18||n===42}
function can(x,y){let r=9;return !solid(x-r,y-r)&&!solid(x+r,y-r)&&!solid(x-r,y+r)&&!solid(x+r,y+r)}
function spawn(x,y,type="Slime",boss=false){enemies.push({x:x*T+16,y:y*T+16,hp:boss?220:48,max:boss?220:48,type,boss,speed:boss?43:58,dead:false})}
[[27,8],[30,14],[35,7],[39,17],[42,11],[5,28],[14,34],[18,40],[30,29],[37,35],[43,41],[54,29],[62,33],[65,40]].forEach((v,i)=>spawn(v[0],v[1],i>11?"Espectro":"Slime"));spawn(60,39,"Guardião",true);
function notify(t){$("toast").textContent=t;toastTimer=2.5}
function panel(title,html){$("modalTitle").textContent=title;$("modalBody").innerHTML=html;$("modal").classList.remove("hidden")}
function close(){ $("modal").classList.add("hidden")}
$("close").onclick=close;
function updateUI(){let z=zoneAt(p.x,p.y);$("region").textContent=z?z.name:"Terras Selvagens";$("lv").textContent="Nv. "+p.level;$("hp").textContent=`❤ ${Math.ceil(p.hp)}/${p.maxHp}`;$("xp").textContent=`XP ${p.xp}/${p.level*30}`;$("quest").textContent=quest===0?"Fale com o Ancião na vila.":quest===1?`Derrote slimes na floresta (${kills}/3).`:"Missão da vila concluída!";$("attrs").textContent=`Força ${p.str} · Defesa ${p.def} · Agilidade ${p.agi} · Pontos ${p.points}`;$("bag").textContent=`Poções ${p.potions} · Moedas ${p.coins}`;}
function levelUp(){while(p.xp>=p.level*30){p.xp-=p.level*30;p.level++;p.maxHp+=12;p.hp=p.maxHp;p.points+=3;notify("Subiu para o nível "+p.level+"! +3 pontos de atributo.");}}
function interact(){let n=npcs.find(n=>Math.hypot(n.x-p.x,n.y-p.y)<52);if(n){if(n.name==="Ancião"&&quest===1&&kills>=3){quest=2;p.coins+=25;p.xp+=30;levelUp();notify("Missão concluída! +25 moedas e +30 XP.");}else if(n.name==="Ancião"&&quest===0){quest=1;notify("Missão aceita: derrote 3 slimes na Floresta Sombria.");}else if(n.name==="Mercadora"){if(p.coins>=8){p.coins-=8;p.potions++;notify("Você comprou uma poção.");}else notify("A poção custa 8 moedas.");}else notify(n.name+": "+n.msg);updateUI();return;}let e=enemies.find(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-p.y)<65);notify(e?`${e.type}: ${Math.ceil(e.hp)} de vida. Ataque!`:"Não há ninguém por perto.");}
function hit(power=1,radius=55){let found=false;for(let e of enemies){if(e.dead||Math.hypot(e.x-p.x,e.y-p.y)>radius)continue;e.hp-=((p.damage+p.str*2)*power);found=true;if(e.hp<=0){e.dead=true;p.xp+=e.boss?100:12;p.coins+=e.boss?30:3;if(e.type==="Slime")kills++;levelUp();}}attackTimer=.22;notify(found?"Ataque acertou!":"Chegue mais perto de um inimigo.");updateUI();}
function potion(){if(p.potions<=0){notify("Você não tem poções.");return;}if(p.hp>=p.maxHp){notify("Sua vida já está cheia.");return;}p.potions--;p.hp=Math.min(p.maxHp,p.hp+45);notify("Poção usada: +45 de vida.");updateUI();}
function special(){if(skillCooldown>0){notify("Habilidade recarregando.");return;}skillCooldown=5;hit(2.2,105);notify("EXPLOSÃO ARCANA!");}
$("hit").onclick=()=>hit();$("skill").onclick=special;$("potion").onclick=potion;$("talk").onclick=interact;
function cheats(){panel("⚙ Painel de poderes",`
<p>Use os pontos ganhos ao subir de nível ou ative poderes especiais. As alterações ficam salvas neste aparelho.</p>
<div class="row"><span>Modo invencível</span><input class="switch" id="god" type="checkbox" ${p.invincible?"checked":""}></div>
<div class="row"><span>Poções infinitas</span><input class="switch" id="infpot" type="checkbox" ${p.unlimitedPotions?"checked":""}></div>
<div class="row"><span>Multiplicador de dano</span><span><button data-dmg="1">1×</button><button data-dmg="2">2×</button><button data-dmg="5">5×</button><button data-dmg="10">10×</button></span></div>
<div class="row"><span>Força (${p.str})</span><span><button data-stat="str">+1</button></span></div>
<div class="row"><span>Defesa (${p.def})</span><span><button data-stat="def">+1</button></span></div>
<div class="row"><span>Agilidade (${p.agi})</span><span><button data-stat="agi">+1</button></span></div>
<div class="row"><span>Adicionar 10 níveis</span><button id="ten">Ativar</button></div>
<div class="row"><span>Adicionar 100 moedas</span><button id="money">Ativar</button></div>
<div class="row"><span>Adicionar 5 poções</span><button id="five">Ativar</button></div>
<p class="note">Pontos disponíveis: ${p.points}. Cada atributo consome 1 ponto. Os cheats são opcionais e só afetam seu jogo local.</p>
<button class="primary" id="apply">Fechar e atualizar</button>`);
$("god").onchange=e=>p.invincible=e.target.checked;$("infpot").onchange=e=>p.unlimitedPotions=e.target.checked;
document.querySelectorAll("[data-dmg]").forEach(b=>b.onclick=()=>{p.damage=15*Number(b.dataset.dmg);notify("Dano definido para "+b.dataset.dmg+"×.");});
document.querySelectorAll("[data-stat]").forEach(b=>b.onclick=()=>{if(p.points<1){notify("Você precisa de pontos de atributo.");return;}p[b.dataset.stat]++;p.points--;cheats();});
$("ten").onclick=()=>{p.level+=10;p.maxHp+=120;p.hp=p.maxHp;p.points+=30;notify("10 níveis adicionados.");cheats();};
$("money").onclick=()=>{p.coins+=100;cheats();};$("five").onclick=()=>{p.potions+=5;cheats();};$("apply").onclick=()=>{close();updateUI();save();};}
$("cheats").onclick=cheats;
function save(){let data={p,quest,kills};localStorage.setItem("eldora-save",JSON.stringify(data));notify("Jogo salvo neste aparelho!");}
function load(){try{let d=JSON.parse(localStorage.getItem("eldora-save"));if(d){p={...p,...d.p};quest=d.quest||0;kills=d.kills||0;}}catch(e){}updateUI();}
$("save").onclick=save;$("reset").onclick=()=>{if(confirm("Apagar o progresso e começar novamente?")){localStorage.removeItem("eldora-save");location.reload();}};
function draw(){g.clearRect(0,0,W,H);let sx=Math.floor(cam.x/T),sy=Math.floor(cam.y/T);for(let ty=sy;ty<sy+21;ty++)for(let tx=sx;tx<sx+33;tx++){let z=zoneAt(tx*T+1,ty*T+1),x=tx*T-cam.x,y=ty*T-cam.y;if(z){g.fillStyle=z.color;g.fillRect(x,y,T,T);g.fillStyle=z.detail;if((tx*13+ty*29)%8===0){g.fillRect(x+7,y+8,3,3);g.fillRect(x+23,y+22,3,3);}}else{g.fillStyle="#172c2c";g.fillRect(x,y,T,T);}}
for(let z of zones){let x=z.x*T-cam.x,y=z.y*T-cam.y;if(x>-100&&x<W+100&&y>-100&&y<H+100){g.fillStyle="#17202acc";g.font="bold 15px monospace";g.fillText(z.name,x+10,y+23);}}
for(let ty=0;ty<48;ty++)for(let tx=0;tx<72;tx++){let z=zoneAt(tx*T+1,ty*T+1);if(z&&(tx*73+ty*137)%97%97===4){let x=tx*T-cam.x,y=ty*T-cam.y;g.fillStyle="#49372b";g.fillRect(x+12,y+17,8,14);g.fillStyle="#24523a";g.fillRect(x+4,y+3,24,22);}}
function house(x,y,col){g.fillStyle=col;g.fillRect(x,y+12,50,35);g.fillStyle="#593d40";g.beginPath();g.moveTo(x-5,y+13);g.lineTo(x+25,y-8);g.lineTo(x+55,y+13);g.fill();g.fillStyle="#302631";g.fillRect(x+20,y+27,12,20);}
house(4*T-cam.x,4*T-cam.y,"#a65e45");house(11*T-cam.x,5*T-cam.y,"#98734c");
for(let n of npcs){let x=n.x-cam.x,y=n.y-cam.y;g.fillStyle=n.name==="Ancião"?"#e8c86d":"#80bddd";g.fillRect(x-8,y-12,16,22);g.fillStyle="#342b2c";g.fillRect(x-7,y-18,14,8);g.fillStyle="white";g.font="10px monospace";g.fillText(n.name,x-22,y-24);}
for(let e of enemies){if(e.dead)continue;let x=e.x-cam.x,y=e.y-cam.y;g.fillStyle=e.boss?"#71335f":e.type==="Espectro"?"#8d9bd0":"#72c85d";g.fillRect(x-12,y-10,24,20);g.fillStyle="#17202a";g.fillRect(x-6,y-4,3,3);g.fillRect(x+4,y-4,3,3);if(e.boss){g.fillStyle="white";g.font="bold 10px monospace";g.fillText("GUARDIÃO",x-27,y-18);}if(e.hp<e.max){g.fillStyle="#351e25";g.fillRect(x-14,y-17,28,4);g.fillStyle="#e45d5b";g.fillRect(x-14,y-17,28*e.hp/e.max,4);}}
let x=p.x-cam.x,y=p.y-cam.y;g.fillStyle="#2c263a";g.fillRect(x-9,y-7,18,20);g.fillStyle="#e2b77e";g.fillRect(x-7,y-18,14,12);g.fillStyle="#4c2e21";g.fillRect(x-8,y-21,16,6);g.fillStyle="#fff";g.fillRect(x+2,y-14,2,2);if(attackTimer>0){g.strokeStyle="#fff0a0";g.lineWidth=4;g.beginPath();g.arc(x+17,y,22,-1.2,1.2);g.stroke();}}
function step(dt){let dx=joy.x+(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),dy=joy.y+(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0),len=Math.hypot(dx,dy);if(len){dx/=len;dy/=len;let speed=p.speed+p.agi*2;if(can(p.x+dx*speed*dt,p.y))p.x+=dx*speed*dt;if(can(p.x,p.y+dy*speed*dt))p.y+=dy*speed*dt;}
for(let e of enemies){if(e.dead)continue;let d=Math.hypot(p.x-e.x,p.y-e.y);if(d<260&&d>20){let vx=(p.x-e.x)/d,vy=(p.y-e.y)/d;if(!solid(e.x+vx*e.speed*dt,e.y))e.x+=vx*e.speed*dt;if(!solid(e.x,e.y+vy*e.speed*dt))e.y+=vy*e.speed*dt;}if(d<22){if(!p.invincible)p.hp=Math.max(0,p.hp-Math.max(1,(e.boss?16:7)-p.def*.35)*dt);if(p.hp<=0){p.hp=p.maxHp;p.x=9*T;p.y=9*T;notify("Você foi derrotado e voltou à vila.");}}}
attackTimer=Math.max(0,attackTimer-dt);skillCooldown=Math.max(0,skillCooldown-dt);toastTimer=Math.max(0,toastTimer-dt);if(toastTimer<=0)$("toast").textContent=zoneAt(p.x,p.y)?.name||"Terras Selvagens";cam.x=Math.max(0,Math.min(72*T-W,p.x-W/2));cam.y=Math.max(0,Math.min(48*T-H,p.y-H/2));updateUI();}
let last=0;function loop(t){let dt=Math.min(.04,(t-last)/1000||0);last=t;if($("modal").classList.contains("hidden"))step(dt);draw();requestAnimationFrame(loop);}
window.addEventListener("keydown",e=>{keys[e.key]=true;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();if(e.key===" "){hit();}});window.addEventListener("keyup",e=>keys[e.key]=false);
let zone=$("joystick"),stick=$("stick"),pointer=null;function joyMove(e){let r=zone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=37,d=Math.hypot(dx,dy);if(d>max){dx=dx/d*max;dy=dy/d*max;}joy.x=dx/max;joy.y=dy/max;stick.style.left=(r.width/2-25+dx)+"px";stick.style.top=(r.height/2-25+dy)+"px";}
zone.addEventListener("pointerdown",e=>{pointer=e.pointerId;zone.setPointerCapture(pointer);joyMove(e);});zone.addEventListener("pointermove",e=>{if(e.pointerId===pointer)joyMove(e);});function joyEnd(){pointer=null;joy={x:0,y:0};stick.style.left="35px";stick.style.top="35px";}zone.addEventListener("pointerup",joyEnd);zone.addEventListener("pointercancel",joyEnd);
load();requestAnimationFrame(loop);
})();