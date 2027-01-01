const $=i=>document.getElementById(i),INK="#16181d",RED="#d3261b",cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k;
const B={grass:"#7ab648",dirt:"#8a5a35",stone:"#8d8d8d",dark:"#6f6f72",sand:"#f0d48a",sstone:"#dcb968",water:"#2f6fd6",snow:"#fbfdff",jungle:"#3f9a2f",taiga:"#5d8a5a",savanna:"#b9ab4b",wood:"#a87445",log:"#6b4324",leaf:"#3f7f2f",roof:"#a5382a"};
// ---- seeds and noise. Everything on every slide comes from these few lines
const toSeed=t=>{t=t.trim();if(/^[+-]?\d{1,18}$/.test(t))return Number(BigInt.asIntN(32,BigInt(t.replace('+',''))));let h=0;for(const c of t)h=(Math.imul(31,h)+c.charCodeAt(0))|0;return h}; // the same sum Java uses for words
const hash=(s,x,y)=>{let h=(s|0)^Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^(h>>>13),1274126177);h=Math.imul(h^(h>>>16),2246822519);return((h^(h>>>13))>>>0)/4294967296};
const fade=t=>t*t*t*(t*(t*6-15)+10);
// gradient noise: a random slope at every whole-number point, and a smooth glide in between
const noise=(s,x,y=.5)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,g=(i,j)=>{const a=hash(s,X+i,Y+j)*6.2832;return Math.cos(a)*(u-i)+Math.sin(a)*(v-j)};const k=fade(u);return 1.5*mix(mix(g(0,0),g(1,0),k),mix(g(0,1),g(1,1),k),fade(v))};
const fbm=(s,x,y,o=3)=>{let r=0,a=1,n=0;for(let i=0;i<o;i++){r+=a*noise(s+i*101,x,y);n+=a;a*=.5;x=x*2+7.3;y=y*2+3.1}return r/n*1.35};
const peaks=w=>1-Math.abs(3*Math.abs(w)-2); // the game's own formula for peaks and valleys
const rnd=s=>{let i=0;return()=>hash(s,++i,77)};
let any=Math.floor(Math.random()*1e9);const fresh=()=>any=(any*48271+11)%2147483647;
// ---- drawing helpers
const views=[];
const view=(id,draw)=>{const c=$(id),v={c,draw,go(){const w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w||!h)return;if(c.width!=Math.round(w*d)||c.height!=Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const x=c.getContext("2d");x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);x.lineJoin=x.lineCap="round";draw(x,w,h)}};views.push(v);return v};
const text=(x,s,X,Y,z=22,al="center",col=INK,halo="#fff")=>{x.font=`${z}px "Gochi Hand","Chalkboard SE","Comic Sans MS",cursive`;x.textAlign=al;x.textBaseline="middle";s.split("\n").forEach((q,i)=>{const y=Y+i*z*1.05;if(halo){x.strokeStyle=halo;x.lineWidth=z/4;x.strokeText(q,X,y)}x.fillStyle=col;x.fillText(q,X,y)})};
// a stick person: feet at X,Y; z is the height
const man=(x,X,Y,z,o={})=>{const u=z/10;x.strokeStyle=o.col||INK;x.lineWidth=Math.max(2,z*.05);x.fillStyle="#fff";const l=(...p)=>{x.beginPath();x.moveTo(X+p[0]*u,Y+p[1]*u);for(let i=2;i<p.length;i+=2)x.lineTo(X+p[i]*u,Y+p[i+1]*u);x.stroke()};
 if(o.waist){l(0,-.2,0,-3.4)}else{l(-1.5,0,0,-3.4,1.5,0);l(0,-3.4,0,-6.6)}const dy=o.waist?3.2:0;const a=o.arms||"down";if(a=="up")l(-2.2,-8.2+dy,0,-5.9+dy,2.2,-8.2+dy);else if(a=="point")l(-1.5,-3.9+dy,0,-5.9+dy,2.9,-6.3+dy);else if(a=="hips")l(0,-3.9+dy,-1.5,-4.9+dy,0,-5.9+dy,1.5,-4.9+dy,0,-3.9+dy);else l(-1.6,-3.9+dy,0,-5.9+dy,1.6,-3.9+dy);
 x.beginPath();x.arc(X,Y+(-8.2+dy)*u,1.6*u,0,7);x.fill();x.stroke()};
const say=(x,s,X,Y,tx,ty,z=20,al="center")=>{const L=s.split("\n");x.font=`${z}px "Gochi Hand","Chalkboard SE","Comic Sans MS",cursive`;const W=Math.max(...L.map(q=>x.measureText(q).width))/2+7,H=(L.length-1)*z*1.05,side=Math.abs(tx-X)>W;x.strokeStyle=INK;x.lineWidth=2;x.beginPath();x.moveTo(side?X+Math.sign(tx-X)*W:X,side?Y+H/2:Y+H+z*.75);x.lineTo(tx,ty);x.stroke();text(x,s,X,Y,z,al)};
const px=(x,c,X,Y,s)=>{x.fillStyle=c;x.fillRect(Math.floor(X),Math.floor(Y),Math.ceil(s)+1,Math.ceil(s)+1)};
// a slice of land: hs = height of each column, in blocks
const slice=(x,w,h,hs,rows,top=(i,d)=>d<1?B.grass:d<4?B.dirt:B.stone,sea=-1)=>{const s=w/hs.length;hs.forEach((q,i)=>{const H=Math.round(q);if(H<sea){x.fillStyle=B.water;x.fillRect(i*s,h-sea*s,s+1,(sea-H)*s+1)}for(let y=0;y<H;y++)px(x,top(i,H-1-y,H),i*s,h-(y+1)*s,s)});return s};

// ---- the small world (cover and last slide), also used for the flat maps
const SEA=7;
const spot=(s,x,y,rivers=1)=>{const c=fbm(s+1,x/46,y/46)*1.25+.18,e=cl(.5+fbm(s+2,x/38,y/38)*1.1),w=fbm(s+3,x/44,y/44,2)*1.15,pv=peaks(w);
 const land=cl((c+.12)/.34),amp=land*(1-e)*(1-e)*26;let h=SEA-5*(1-land)+land*2.2+amp*cl((pv+.35)/1.35)+land*fbm(s+4,x/9,y/9,2)*1.3;
 const r=Math.abs(w),river=rivers&&land>.5&&r<.05;if(rivers&&land>.35)h=mix(Math.min(h,SEA-2),h,cl((r-.02)/.13));
 const t=fbm(s+5,x/60,y/60,2)*1.3-Math.max(0,h-15)*.07,m=fbm(s+6,x/55,y/55,2)*1.3;return{h:Math.max(1,Math.round(h)),c,e,w,land,river,t,m,b:biome(t,m)}};
const biome=(t,m)=>t<-.38?"Snowy plains":t<-.12?"Taiga":t>.3?(m>.12?"Jungle":m<-.02?"Desert":"Savanna"):m>.08?"Forest":"Plains";
const TOP={"Snowy plains":[B.snow,B.dirt],Taiga:[B.taiga,B.dirt],Jungle:[B.jungle,B.dirt],Desert:[B.sand,B.sand],Savanna:[B.savanna,B.dirt],Forest:["#5fa23c",B.dirt],Plains:[B.grass,B.dirt]};
const colour=p=>p.h<SEA?(p.river?"#4b8be6":p.h<SEA-3?"#1f55b0":B.water):p.h<=SEA&&p.land<.8?B.sand:p.h>19?B.snow:p.h>15?B.stone:TOP[p.b][0];
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=q=>Math.round(cl(q*k,0,255));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const map=(x,s,X,Y,W,H,n,ox=0,oy=0,z=1)=>{const q=W/n,m=Math.round(H/q);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=ox+i*z,b=oy+j*z,p=spot(s,a,b),l=spot(s,a-1,b);let c=colour(p);if(p.h>=SEA&&p.h!=l.h)c=shade(c,p.h>l.h?1.12:.86);px(x,c,X+i*q,Y+j*q,q)}};
const iso=(x,w,h,s,o)=>{const N=58,T=Math.min(w/(N*1.02),h/(N*.5+15)),a=T/2*1.0,b=T/4*1.05,z=T*.52,X0=w/2,Y0=h/2-N*b+z*9;const G=[];for(let j=-1;j<=N;j++){G[j]=[];for(let i=-1;i<=N;i++)G[j][i]=spot(s,i,j,o.rivers)}
 // the flattest dry patch near the middle gets the village
 let vil=null;if(o.village){let best=1e9;for(let j=9;j<N-9;j+=2)for(let i=9;i<N-9;i+=2){let k=0;for(let q=-5;q<6;q+=2)for(let r=-5;r<6;r+=2){const p=G[j+q][i+r];k+=Math.abs(p.h-G[j][i].h)+(p.h<SEA?6:0)+(p.h>14?3:0)}k+=Math.hypot(i-N*.6,j-N*.6)*.25;if(k<best){best=k;vil=[i,j]}}if(best>95)vil=null}
 const H=new Map();if(vil){const r=rnd(s+9);[[-4,-2],[0,-5],[4,-2],[-4,3],[0,4],[4,3]].forEach(([p,q])=>{const X=vil[0]+p,Y=vil[1]+q;if(G[Y][X].h>=SEA)H.set(X+","+Y,r()<.5?B.wood:"#d8cdb4")})}
 const cube=(i,j,y,c,H=1,sx=1,sy=1)=>{const X=X0+(i-j)*a,Y=Y0+(i+j)*b-y*z,A=a*sx,D=b*sy;x.fillStyle=c;x.beginPath();x.moveTo(X,Y-D);x.lineTo(X+A,Y);x.lineTo(X,Y+D);x.lineTo(X-A,Y);x.closePath();x.fill();x.fillStyle=shade(c,.8);x.beginPath();x.moveTo(X-A-.3,Y);x.lineTo(X,Y+D);x.lineTo(X,Y+D+H*z+.5);x.lineTo(X-A-.3,Y+H*z+.5);x.closePath();x.fill();x.fillStyle=shade(c,.62);x.beginPath();x.moveTo(X+A+.3,Y);x.lineTo(X,Y+D);x.lineTo(X,Y+D+H*z+.5);x.lineTo(X+A+.3,Y+H*z+.5);x.closePath();x.fill()};
 for(let d=0;d<=2*N-2;d++)for(let i=Math.max(0,d-N+1);i<=Math.min(N-1,d);i++){const j=d-i,p=G[j][i],wet=p.h<SEA;const lo=Math.min(i<N-1?G[j][i+1].h:-3,j<N-1?G[j+1][i].h:-3,p.h-1);let c=o.paint?colour(p):"#a3a3a3";
  if(wet){if(o.paint)c=p.land<.8?B.sand:B.dirt;cube(i,j,p.h,c,p.h-lo);const edge=i==N-1||j==N-1;cube(i,j,SEA-.35,o.paint&&p.river?"#4b8be6":"#3a78dc",edge?SEA-.35-p.h:.2);if(edge)cube(i,j,SEA-.35,o.paint&&p.river?"#4b8be6":"#3a78dc",.1);continue}
  const D=p.h-lo,near=vil&&Math.max(Math.abs(i-vil[0]),Math.abs(j-vil[1]))<7,path=near&&(i==vil[0]||j==vil[1])&&o.paint;
  if(D>1)cube(i,j,p.h-1,o.paint?(p.h>15||D>3?B.stone:TOP[p.b][1]):"#8f8f8f",D-1);cube(i,j,p.h,path?"#c9a66b":c,1);
  const k=i+","+j;if(H.has(k)){cube(i,j,p.h+2,H.get(k),2,1.9,1.9);cube(i,j,p.h+3,B.roof,1,2.2,2.2);cube(i,j,p.h+4,B.roof,1,1.1,1.1)}
  else if(vil&&i==vil[0]&&j==vil[1])cube(i,j,p.h+2,"#ffc52e",2,.5,.5);
  else if(o.trees&&!near&&p.h>SEA&&p.h<16){const q=hash(s+8,i,j),f={Forest:.11,Jungle:.17,Taiga:.09,Plains:.015,Savanna:.025,"Snowy plains":.02,Desert:.02}[p.b];if(q<f){if(p.b=="Desert")cube(i,j,p.h+2,"#3f8f3a",2,.45,.45);else{const L=p.b=="Taiga"||p.b=="Snowy plains"?"#3b6650":p.b=="Jungle"?"#2f8a24":p.b=="Savanna"?"#7f9a35":B.leaf,t=p.b=="Jungle"?3:1.6;cube(i,j,p.h+t,B.log,t,.35,.35);cube(i,j,p.h+t+1.5,L,1.5,1.5,1.5);cube(i,j,p.h+t+2.3,L,.8,.8,.8)}}}}
 return{vil}};
// a seed whose picture has some of everything: sea, high ground, a river and room for a village
const good=()=>{for(let k=0;k<400;k++){const s=fresh();let sea=0,hi=0,ri=0,B={};for(let j=2;j<58;j+=4)for(let i=2;i<58;i+=4){const p=spot(s,i,j);sea+=p.h<SEA&&!p.river;hi+=p.h>16;ri+=p.river;B[p.b]=1}if(sea>20&&sea<80&&hi>8&&hi<60&&ri>5&&Object.keys(B).length>2)return s}return 5};

