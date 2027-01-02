(() => {
const {frame,ink,sun,blue,red,group,line,dot,label,earth,rocket,clock} = window.tripArt;
const fmt = (n,d=2) => n.toLocaleString('en-US',{maximumFractionDigits:d});
const rate = v => Math.sqrt((1-v)*(1+v));
const range = (name,value,max=100,min=0,step=1) => ({name,value,max,min,step});
const choice = (name,options,value=0) => ({name,options,value});
const speed = (value=80) => range('Speed (% of light)',value,99);
const years = (n,d=2) => fmt(n,d)+' yr';
const deck = document.querySelector('#deck');
let noteNumber = 0;
const note = text => `<button class="fn">${++noteNumber}</button><span class="note">${text}</span>`;
function page(id,question,title,paragraphs,controls,draw) {
  const section = document.createElement('section');
  section.id = id;
  const heading = deck.children.length ? 'h2' : 'h1';
  section.innerHTML = `<div class="t"><p class="ask">${question}</p>
    <${heading}>${title}</${heading}>${paragraphs.map(p=>'<p>'+p+'</p>').join('')}</div>
    <div class="p"><div class="scene"></div><output></output><div class="k"></div></div>`;
  const inputs = controls.map(({name,value,max,min,step,options}) => {
    const wrap = document.createElement('label');
    wrap.append(name);
    const field = document.createElement(options ? 'select' : 'input');
    if (options) options.forEach((text,i)=>field.add(new Option(text,i)));
    else Object.assign(field,{type:'range',max,min,step});
    field.value = value;
    wrap.append(field);
    section.querySelector('.k').append(wrap);
    field.oninput = render;
    return field;
  });
  function render() {
    const [body,summary] = draw(...inputs.map(field=>Number(field.value)));
    const scene = section.querySelector('.scene');
    scene.innerHTML = frame(body);
    scene.setAttribute('role','img');
    scene.setAttribute('aria-label',[...scene.querySelectorAll('text')].map(el=>el.textContent).join(', ') || summary);
    section.querySelector('output').textContent = summary;
  }
  // Play the same timeline a reader can scrub by hand.
  const seconds = {launch:10,'light-year':5,tick:3,postcard:10,signals:12,brakes:8}[id];
  if (seconds) {
    const slider = inputs[0];
    const button = document.createElement('button');
    let timer;
    function stop() {
      clearInterval(timer);
      timer = null;
      button.textContent = 'Play';
      section.querySelector('output').setAttribute('aria-live','polite');
    }
    stop();
    button.onclick = () => {
      if (timer) return stop();
      const max = Number(slider.max);
      if (slider.valueAsNumber >= max) slider.value = 0;
      const start = performance.now() - seconds*1000*slider.valueAsNumber/max;
      button.textContent = 'Pause';
      section.querySelector('output').setAttribute('aria-live','off');
      timer = setInterval(() => {
        if (section.inert || document.hidden) return stop();
        const fraction = (performance.now()-start)/(seconds*1000);
        slider.value = max*fraction;
        if (fraction >= 1) stop();
        render();
      }, 40);
    };
    slider.addEventListener('input',stop);
    section.querySelector('.k').append(button);
  }
  deck.append(section);
  render();
}
const star = (x,y) => group(x,y,1,`<path fill="${sun}" d="M0 -38L7 -8 30 0 7 8 0 38 -7 8 -30 0 -7 -8Z"/>`);
function pair(a,b,left='Earth',right='Ship') {
  return label(150,74,left,blue,34)+label(450,74,right,sun,34)
    +clock(150,219,1.4,a,blue)+clock(450,219,1.4,b,sun)
    +label(150,392,years(a),blue,38)+label(450,392,years(b),sun,38);
}
function bars(a,b,left,right,unit='ly',scale=Math.max(a,b)) {
  return [a,b].map((v,i)=>{
    const y=125+i*182, c=i?sun:blue;
    return label(300,y-35,(i?right:left)+' · '+fmt(v,3)+' '+unit,c,30)
      +`<rect x="51" y="${y}" width="498" height="44" rx="5" fill="#27385a"/>
      <rect x="51" y="${y}" width="${498*v/scale}" height="44" rx="5" fill="${c}"/>`;
  }).join('');
}
page('launch','What if you missed four of your own birthdays?', 'How to come home younger than your twin',[
  'You and your twin are ten. You get a spaceship for your birthday. Your twin gets a telescope.'+note('There was a fairly long discussion about whether this was fair.'),
  'You fly to a star four light-years away, turn around and come home. Your twin is twenty. You’re sixteen.',
  'Press Play or drag the slider. Each turn of a red hand is one year. Both clocks are working perfectly.'
],[range('Trip',0)],p=>{
  const t=p/10;
  return [pair(t,.6*t)+rocket(90+420*(1-Math.abs(1-p/50)),27,.51,p>=50?180:0),
    'Age at home '+fmt(10+t)+'  ·  Your age '+fmt(10+.6*t)+'  ·  Speed 80% of light'];
});
page('light-year','How far away is a year?', 'A very fast measuring tape',[
  'A light-year is a distance. It’s how far light travels in one year, roughly 9.46 trillion kilometres.',
  'Start a flash of light and our ship together. In the time it takes the flash to reach the star, the ship covers only 3.2 light-years.',
  'Pause at year four, then give the ship another year. This whole race is timed using clocks at rest relative to Earth.'+note('Our imaginary star stays put relative to Earth. Real stars are inconsiderate about this.')
],[range('Earth years',0,5,0,.1)],t=>[
  label(300,60,'Distance from Earth',blue,33)+
  Array.from({length:6},(_,i)=>line(60+96*i,104,60+96*i,370,'#495c80','5 7')+label(60+96*i,410,i+' ly')).join('')+
  earth(60,241,.6)+star(444,240)+line(60,155,60+96*t,155,sun)+dot(60+96*t,155,10,sun)+rocket(60+76.8*t,317,.62),
  fmt(t)+' yr  ·  Light '+fmt(t)+' ly  ·  Ship '+fmt(.8*t)+' ly'
]);
page('torch','Can you give light a head start?', 'The stubborn flashlight',[
  'On a moving train, throw a ball forward. Someone on the platform measures the train’s speed plus roughly the speed of your throw.',
  'Now point a flashlight out the front of your rocket. At 80% of light speed, you might expect the beam to travel at 180% of light speed.',
  'Earth measures 100%. You measure 100% too. Adjust the speed. The universe is very firm about this.'+note('This is light in a vacuum. The letter c stands for its speed, exactly 299,792,458 metres per second.')
],[speed()],p=>[bars(100+p,100,'If speeds simply added','Measured from Earth','% of c',200),
  'Ship '+p+'% of c  ·  Light measured aboard 100% of c']);
function mirrors(x,y,h) {
  return line(x-43,y,x+43,y,blue)+line(x-43,y+h,x+43,y+h,blue);
}
page('tick','What does a clock actually have to do?', 'Two mirrors and a speck of light',[
  'Put a mirror on the floor and another on the ceiling. Bounce a pulse of light between them. Every time it comes back to the floor, count one tick.',
  'Slide the pulse through a tick. Halfway through, it hits the ceiling. At the end, it’s back where it started.',
  'This is the clock inside your ship. So far we’re standing inside it too.'+note('Please stand slightly to one side.')
],[range('One tick',0)],p=>[
  mirrors(300,87,280)+line(300,87,300,367,sun,'4 9')+dot(300,87+280*Math.abs(1-p/50),13,sun)
  +label(300,49,'Ceiling')+label(300,421,'Floor'),
  p+'% of a tick  ·  '+(p===100?'Tick!':p===50?'Bounce!':p<50?'Going up':'Going down')
]);
page('diagonal','What does Earth measure?', 'The ceiling has moved',[
  'Watch the ship go by. By the time the pulse reaches the ceiling, the ceiling has moved sideways. The light follows a diagonal.',
  'On the return leg the floor moves too. The two sloping lines make a longer trip than straight up and down.',
  'Try switching viewpoints at 80%. Each observer measures the same speed for the light. A longer path at the same speed has to take longer.'
],[speed(),choice('View',['Earth','Ship'])],(p,ship)=>{
  const v=ship?0:p/100, h=190;
  const height=Math.min(h,205*rate(v)/Math.max(.001,v)),dx=height*v/rate(v);
  return [label(300,55,ship?'Inside the ship':'From Earth',blue,34)
    +[300-dx,300,300+dx].map(x=>mirrors(x,313-height,height)).join('')
    +line(300-dx,313,300,313-height,sun)+line(300,313-height,300+dx,313,sun)
    +dot(300-dx,313,8,sun)+dot(300,313-height,8,sun)+dot(300+dx,313,8,sun)
    +label(300,399,fmt(1/rate(v),3)+' × the stationary path',sun),
    'Speed '+p+'% of c  ·  One ship tick takes '+fmt(1/rate(v),3)+' ticks in this frame'];
});
page('triangle','Can we work out exactly how much longer?', 'A familiar triangle in space',[
  'Freeze the first half of a tick. Choose units so light travels five squares while the ship travels four. The mirrors are three squares apart.',
  'It’s a 3–4–5 triangle. Light has five squares to travel in Earth’s frame and three aboard. So for every five seconds on Earth, three pass aboard.',
  'Move the bottom corner. The mirror gap stays fixed. The diagonal comes from the Pythagorean theorem.'
],[range('Sideways',4,8,0,.1)],x=>{
  const d=Math.hypot(x,3), end=98+50*x;
  return [line(98,310,end,310,blue)+line(end,310,end,160,'white')+line(98,310,end,160,sun)
    +label((98+end)/2,355,fmt(x),blue,34)+label(end+34,235,'3','white',34)
    +label((98+end)/2-27,203,fmt(d),sun,34)+label(300,67,'Light path = √(3² + '+fmt(x)+'²)',sun),
    fmt(100*x/d,1)+'% of c  ·  Ship time is '+fmt(300/d,1)+'% of Earth time'];
});
page('dilation','Is it just a problem with mirrors?', 'Everything goes along for the ride',[
  'Replace the mirrors with a wristwatch, a beating heart or a banana going brown. They all agree about how much time passed aboard.'+note('The banana is a rather imprecise instrument.'),
  'This is <b>time dilation</b>. Your own seconds feel perfectly normal. Compare your watch with Earth’s clocks and the difference shows up.',
  'Set a speed for ten Earth years. Try 60%, then 80%, then 99%. Most of the excitement is hiding at the right end.'+note('For steady speed v, multiply Earth time by √(1 − (v/c)²) to get ship time. The reciprocal of that factor is called gamma, γ.')
],[speed()],p=>[pair(10,10*rate(p/100)),p+'% of c  ·  Earth years per ship year '+fmt(1/rate(p/100),3)]);
page('shorter','How did we cover four light-years in three years?', 'The missing distance',[
  'On your way out, you measure the star rushing toward you at 80% of light speed. In three years it can reach you only if it started 2.4 light-years away.',
  'Measure the gap between Earth and the star at the same moment <i>in your ship’s frame</i>. You get exactly 2.4 light-years.',
  'This is <b>length contraction</b>. It works along the direction of travel. The star hasn’t got any shorter from top to bottom.'
],[speed()],p=>[bars(4,4*rate(p/100),'Earth measures','Ship measures'),
  p+'% of c  ·  '+(p?years(4*rate(p/100)/(p/100))+' aboard to reach the star':'Parked on the launch pad')]);
const targets = ['Our star · 4 ly','Proxima · 4.24 ly','A star · 100 ly','Andromeda · 2.5M ly'];
const distances = [4,4.24,100,2500000];
const destination = (i=0) => choice('To',targets,i);
const speeds = [10,50,80,95,99,99.9,99.99,99.9999];
const cruise = (i=2) => choice('Speed',speeds.map(p=>p+'% of c'),i);
page('tickets','How far could you go in a lifetime?', 'The interstellar ticket office',[
  'Pick a destination and a cruising speed. The ticket has two journey times. One tells you how much food to pack. The other tells you how old your friends will be when you arrive, reckoned in Earth’s frame.',
  'Try a star 100 light-years away at 99.9% of light speed. You could go before starting middle school and arrive in time for high school.',
  'These are one-way tickets. We’re pretending we can get up to speed instantly and stop just as suddenly.'+note('Distances are rounded. We ignore gravity, the motion of the stars and the expansion of the universe. The ticket office also ignores the cost of fuel.')
],[destination(1),cruise()],(i,j)=>{
  const v=speeds[j]/100,t=distances[i]/v;
  return [earth(76,119,.85)+line(140,119,490,119,'white','6 9')+rocket(303,119,1.1)+star(518,119)
    +label(300,244,'Time on Earth',blue)+label(300,293,years(t),blue,41)
    +label(300,363,'Food for',sun)+label(300,411,years(t*rate(v)),sun,41),
    'One way  ·  '+fmt(distances[i])+' light-years'];
});
page('postcard','When will anybody know you got there?', 'The slowest possible instant message',[
  'At the star you send a photo home by radio. Radio waves travel at light speed. Your photo takes four years to get back.',
  'At 80% of light speed, Earth clocks say you arrived in year five. Your twin sees the photo in year nine. These are two different events.',
  'Scrub forward. If you turn around immediately after sending the photo, how far behind it are you?'
],[range('Earth year',0,10,0,.1)],t=>{
  const x=80+88*Math.min(t,10-t);
  return [earth(80,239,.9)+star(520,239)+line(80,239,520,239,blue,'5 8')+
    rocket(x,171,.83,t>=5?180:0)+label(80,351,'Home',blue)+label(520,351,'Star',sun)
    +(t>=5?group(520-110*Math.min(4,t-5),285,1,`<rect x="-25" y="-17" width="50" height="34" fill="${sun}"/><path d="M-25 -17L0 3 25 -17" stroke="${ink}" stroke-width="3" fill="none"/>`):'')
    +label(300,62,t<5?'Camera packed':t<9?'Photo in transit':'Photo delivered!',sun,36),
    'Earth year '+fmt(t)+'  ·  Ship is '+fmt(Math.min(t,10-t)*.8)+' ly from home'];
});
page('signals','What does your twin actually see?', 'Ten years of very uneven mail',[
  'Send a flash home every time a year passes on your ship. Your twin writes down when each one arrives.',
  'On the way out each flash travels farther than the last. On the way back you’re chasing your own mail. The flashes bunch up.',
  'Move the Earth clock through the final year. Three flashes arrive in that year alone. This change in the received rhythm is the <b>Doppler effect</b>.'+note('The third flash, sent at the star, arrives exactly at year nine. The next three arrive at 9⅓, 9⅔ and 10.')
],[range('Earth year',0,10,0,.01)],t=>{
  const arrivals=[3,6,9,9+1/3,9+2/3,10];
  const seen=arrivals.filter(a=>a<=t).length;
  return [label(300,56,'Flashes received on Earth',blue,32)
    +arrivals.map((a,i)=>dot(75+i*90,143,28,t>=a?sun:'#374a6d')+label(75+i*90,152,i+1,t>=a?ink:'white')).join('')
    +line(45,292,555,292)+arrivals.map((a,i)=>line(45+51*a,292,45+51*a,216,i<3?blue:sun)).join('')
    +[0,3,6,9,10].map(a=>label(45+51*a,342,a)).join('')+dot(45+51*t,292,10,red)+label(300,412,'Earth years'),
    'Year '+fmt(t)+'  ·  '+seen+' of 6 received'];
});
page('mutual','Wait. Isn’t Earth moving too?', 'Two perfectly reasonable complaints',[
  'You’re coasting past Earth. Earth says your clock runs slow. You say Earth’s clock runs slow. Both calculations are correct.',
  'Start the clocks together as you pass. Switch which observer waits five years and asks what the other clock reads <i>right now</i>. Assume each has accounted for signal travel time.',
  'The catch is the phrase “right now.” Far apart, the two observers disagree about which events are simultaneous.'+note('Each switch selects a different pair of events. Neither person sees a clock suddenly change speed.')
],[choice('Who waits?',['Earth','Ship']),speed()],(ship,p)=>{
  const other=5*rate(p/100);
  return [pair(ship?other:5,ship?5:other),p+'% of c  ·  Five years according to '+(ship?'the ship':'Earth')];
});
page('turn','So who ends up younger?', 'The U-turn changes “now”',[
  'At the star, three years have passed aboard. Just before the turn, the outgoing ship assigns year 1.8 to Earth right now. Just after, the incoming ship assigns year 8.2.',
  'Flip the ship. The slanted line connects the turn to the event on Earth the crew calls simultaneous. Switching directions changes that line.',
  'Nobody on Earth suddenly ages 6.4 years. The crew has changed how it lines up distant clocks. Earth stays in one frame the whole trip.'+note('Earth coordinates put the turn at year 5 and distance 4 light-years. In units where c = 1, the ship assigns Earth time 5 − v × 4. Change v from +0.8 to −0.8. The light arriving at the turn still shows Earth year 1.')
],[choice('At the turn',['Just before','Just after','Earth view'])],i=>{
  const now=[1.8,8.2,5][i], y=400-34*now;
  return [line(135,400,135,60,blue)+line(135,400,407,230,sun)+line(407,230,135,60,sun)
    +line(135,y,407,230,red,'8 6')+dot(135,y,9,red)+label(77,y+8,fmt(now),red,30)
    +label(135,36,'Year 10',blue)+label(135,441,'Launch',blue)+label(488,241,'Turn',sun,32)
    +rocket(407,195,.55,i===1?180:0)+label(423,389,'Time runs ↑'),
    'Earth year assigned to the turn: '+fmt(now)+'  ·  Ship year 3'];
});
page('energy','Could we just go at light speed?', 'The world’s most expensive kilogram',[
  'Send a one-kilogram lunchbox ahead of you. At first a little more energy buys a useful increase in speed. Near light speed the bill goes up alarmingly.',
  'Try the last three speeds. Each extra nine costs a lot, and there’s always room for another nine.',
  'Reaching light speed would require infinite energy for anything with mass. We haven’t even paid to stop the lunchbox.'+note('Kinetic energy = (γ − 1)mc². This is the energy of motion measured on Earth. Any practical engine would need a bigger budget.')
],[cruise(4)],j=>{
  const v=speeds[j]/100,gamma=1/rate(v),e=(gamma-1)*299792458**2;
  const previous=j ? speeds[j-1] : 0;
  return [bars(1/rate(previous/100)-1,gamma-1,previous+'% of c',speeds[j]+'% of c','mc²'),
    '1 kg at '+speeds[j]+'% of c  ·  '+e.toExponential(2)+' joules'];
});
// Light-years and Julian years, c = 1. Symmetric constant proper acceleration.
// At half distance d, cosh(a*tau) = 1 + a*d and sinh(a*tau) = a*t.
function trip(distance,g) {
  const a=g*9.80665*31557600/299792458;
  const half=distance/2;
  return {
    home:2*Math.sqrt(half*(half+2/a)),
    ship:2*Math.acosh(1+a*half)/a,
    peak:Math.sqrt(1-1/(1+a*half)**2)
  };
}
page('brakes','Could we leave without becoming pancakes?', 'Turn the ship around halfway',[
  'Start at rest. Accelerate hard enough that the floor pushes up on your feet just as it does on Earth. That’s one g. You can walk around and spill things.',
  'Halfway there, flip the ship and fire the engine to slow down. You arrive at rest. The flip changes which way you’re pushing. You keep moving toward the star.',
  'Drag the ship. The curve shows speed against distance according to Earth. Playback steps through equal distances. Where do you go fastest?'+note('We assume an ideal engine with unlimited fuel and a very quick flip. The crew feels the same strength of acceleration on either side of it.')
],[range('Distance (%)',0)],p=>{
  const speedAt = x=>trip(8*Math.min(x,1-x),1).peak;
  const v=speedAt(p/100);
  const points=Array.from({length:101},(_,i)=>(60+4.8*i)+','+(326-210*speedAt(i/100)));
  return [label(300,55,p<50?'Speeding up':p===50?'Flip!':'Braking',sun,37)
    +line(60,326,540,326)+line(60,116,540,116,blue,'5 7')+label(60,99,'c',blue)
    +`<polyline points="${points.join(' ')}" stroke="${sun}" stroke-width="4" fill="none"/>`
    +dot(60+4.8*p,326-210*v,10,red)+rocket(60+4.8*p,386,.64,p>=50?180:0),
    fmt(.04*p)+' of 4 ly  ·  '+fmt(100*v,1)+'% of light speed'];
});
page('galaxy','What if we just kept going?', 'A galaxy in a human lifetime',[
  'Pick Andromeda. At one g, accelerating halfway and braking halfway, you could get there in about 29 years of your life. On Earth, roughly two and a half million years would pass.',
  'Try a tenth of a g. The trip feels much longer aboard. The Earth calendar barely changes by comparison.',
  'The maths works. Building a ship that can keep this up, carry the energy and survive hitting dust is a separate and extremely large problem.'+note('This is a flat-spacetime thought experiment with fixed destinations. For distance D and proper acceleration a in light-years and years with c = 1, ship time is 2 acosh(1 + aD/2) / a. Earth time is √(D² + 4D/a).')
],[destination(3),range('Thrust (g)',1,1,.1,.1)],(i,g)=>{
  const {home,ship}=trip(distances[i],g);
  const galaxy=Array.from({length:230},(_,k)=>{
    const r=k*.85,angle=k*.057+Math.PI*(k%2);
    return dot(r*Math.cos(angle),r*.36*Math.sin(angle),1.5+k%4*.5,k%3?blue:sun);
  }).join('');
  return [group(300,119,1,galaxy+dot(0,0,17,'white'),-14)+label(300,264,'Earth calendar',blue)
    +label(300,309,years(home),blue,38)+label(300,373,'Ship calendar',sun)+label(300,420,years(ship),sun,38),
    fmt(g)+' g  ·  Start and finish at rest'];
});
page('home','Can you get back before your twin turns twenty?', 'Two candles, one cake',[
  'You’re both ten again. Set a cruising speed, or try the one-g engine. This time your ticket includes the trip home from our star four light-years away.',
  'Try 80% of light speed. When you land, the telescope has had ten years of use. The spaceship has had six. For once you agree about what time it is right here.',
  'Your twin saved you four slices of birthday cake.'+note('Unfortunately the cake stayed on Earth.'),
  'Check the maths with <a href="https://www.einstein-online.info/en/spotlight/twins/">Einstein Online’s travelling twins</a> and <a href="https://math.ucr.edu/home/baez/physics/Relativity/SR/Rocket/rocket.html">The Relativistic Rocket</a>.'
],[choice('Round trip',[...speeds.map(p=>p+'% of c'),'1 g with stops'],2)],j=>{
  const v=speeds[j]/100;
  const {home,ship}=j===speeds.length?trip(4,1):{home:4/v,ship:4*rate(v)/v};
  const ages=[10+2*home,10+2*ship];
  return [label(300,57,'Home again',sun,39)+ages.map((age,i)=>{
    const x=i?445:155,c=i?sun:blue;
    return label(x,130,i?'You':'Your twin',c,33)+label(x,195,fmt(age)+' years',c,34)
      +group(x,292,1,`<rect x="-88" width="176" height="85" rx="10" fill="#ca7655"/>
        <path d="M-88 14H88M-88 51H88" stroke="white" stroke-width="13"/>
        <rect x="-9" y="-44" width="18" height="44" fill="${c}"/>
        <path fill="${sun}" d="M0 -49Q-19 -51 0 -81Q19 -51 0 -49Z"/>`);
  }).join('')+label(300,434,home*2<10?'Back before twenty!':home*2===10?'Just in time for the party.':'The party was a while ago.'),
  'Age difference at reunion: '+fmt(2*(home-ship))+' years'];
});
})();
