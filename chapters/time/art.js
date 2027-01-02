// The cover and the experiments share a small set of illustrated SVG parts.
window.tripArt = (() => {
  const ink = '#101c39', sun = '#ffdc73', blue = '#7ee5ed', red = '#ff805f';
  const group = (x,y,s,body,angle=0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
  const line = (x,y,u,v,c='white',dash='') =>
    `<path d="M${x} ${y}L${u} ${v}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="${dash}"/>`;
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const label = (x,y,t,c='white',size=27) =>
    `<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-family="Gochi Hand, Chalkboard SE, sans-serif" font-size="${size}">${t}</text>`;
  const earth = (x,y,s=1) => group(x,y,s,`
    ${dot(0,0,57,'#589cf8')}
    <path fill="#80d7a0" d="M-53 -20Q-41 -51 -9 -56L9 -40 -3 -28 -23 -24 -15 -7 -26 1 -39 -9ZM-15 6L8 3 23 19 4 35 -4 53 -10 32 -22 17ZM48 -29L30 -20 25 -2 43 5 49 25Q64 -2 48 -29"/>
    <path fill="#142959" opacity=".35" d="M-37 43Q29 64 41 -39A57 57 0 0 1 -37 43"/>
    <circle r="57" fill="none" stroke="${blue}" stroke-width="3"/>`);
  const rocket = (x,y,s=1,a=0) => group(x,y,s,`
    <g stroke="${ink}" stroke-width="3" stroke-linejoin="round">
    <path fill="${red}" d="M12 0Q-18 -39 -51 -35L-38 0 -51 35Q-18 39 12 0"/>
    <path fill="${sun}" d="M-39 -10Q-67 -16 -86 0Q-67 16 -39 10Z"/>
    <path fill="white" d="M-44 -16Q12 -32 58 0Q12 32 -44 16Z"/>
    <path fill="${red}" d="M30 -15Q49 -8 58 0Q49 8 30 15Z"/>
    ${dot(5,0,12,blue)}${dot(8,-3,3,'white')}
    <path fill="${red}" d="M-55 0Q-32 -11 -13 0Q-32 11 -55 0Z"/></g>`,a);
  const clock = (x,y,s,h,c) => group(x,y,s,`
    ${dot(0,0,78,c)}${dot(0,0,69,'white')}
    ${Array.from({length:12},(_,i)=>group(0,0,1,line(0,-60,0,-51,ink),30*i)).join('')}
    <g stroke-width="7" stroke-linecap="round">
    <path d="M0 0V-36" stroke="${ink}" transform="rotate(${30*h})"/>
    <path d="M0 0V-49" stroke="#d3261b" transform="rotate(${360*h})"/></g>
    ${dot(0,0,6,ink)}`);
  const sky = Array.from({length:78},(_,i)=>dot((i*177.51)%600,(i*i*37.81)%460,1+i%3*.38,'#64769c')).join('');
  function frame(body) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 460" aria-hidden="true"><rect width="600" height="460" fill="${ink}"/>${sky}${body}</svg>`;
  }
  const card = document.querySelector('#time figure');
  if (card) card.innerHTML = frame(`
    <path d="M82 357Q190 13 485 112" stroke="white" stroke-dasharray="9 10" stroke-width="3" fill="none"/>
    ${earth(119,331,1.72)}${rocket(434,102,1.85,9)}
    ${clock(245,303,1.02,10,blue)}${clock(453,275,1.02,6,sun)}
    ${label(245,419,'10 years',blue,32)}${label(453,391,'6 years',sun,32)}`);
  return {frame,ink,sun,blue,red,group,line,dot,label,earth,rocket,clock};
})();
