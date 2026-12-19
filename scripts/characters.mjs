// All portraits use the same local coordinates. The head and its accessories
// move independently, so the calendar can also render a still thumbnail.
export const characters = {
  chestnut: { name:'栗栗', species:'小熊猫', skin:'#f48042', ink:'#402534', shine:'#ffbc74', stripe:'#733c3a' },
  cirrus: { name:'云团', species:'垂耳兔', skin:'#fffaf3', ink:'#394469', shine:'#bccffc' },
  nova: { name:'星墨', species:'星云水母', skin:'#b098ff', ink:'#37285c', shine:'#e4d2ff', stripe:'#f9de92' },
  toast: { name:'黄油', species:'吐司精灵', skin:'#ffbf54', ink:'#613522', shine:'#fff0b6' },
  relay: { name:'小栈', species:'路由机器人', skin:'#669aff', ink:'#142647', shine:'#bdeaff', stripe:'#274878' },
  mint: { name:'薄荷', species:'六角恐龙', skin:'#66e4c1', ink:'#113438', shine:'#baffde' },
};

export function portrait(id, transform = () => '', mouth = '') {
  const { skin, ink } = characters[id];
  const pair = draw => [-1,1].map(s=>`<g transform="scale(${s} 1)">${draw(s)}</g>`).join('');
  const hinge = (x,y,s,art) => `<g transform="translate(${x} ${y})"><g>${transform('ears','rotate',s)}${art}</g></g>`;
  const face = art => `<g fill="${ink}" stroke="none">${transform('face','translate')}${art}</g>`;
  const eyes = (x,y,fill=ink) => pair(()=>`<ellipse cx="${x}" cy="${y}" rx="1.42" ry="1.75" fill="${fill}"/><circle cx="${x-.38}" cy="${y-.55}" r=".45" fill="white"/>`);
  const cheeks = (x,y,fill='#ff9390') => pair(()=>`<ellipse cx="${x}" cy="${y}" rx="1.48" ry=".86" fill="${fill}"/>`);
  const bite = (y=2.1,fill=ink) => `<ellipse cy="${y}" rx="2.05" ry=".6" fill="${fill}">${mouth}</ellipse>`;
  const star = (x,y,k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -4Q.6 -.6 3.5 0Q.6 .6 0 4Q-.6 .6 -3.5 0Q-.6 -.6 0 -4" fill="#ffe58a" stroke-width=".65"/>`;
  const art = () => {
    switch (id) {
      case 'chestnut': return `
        ${pair(s=>hinge(6,-5,s,`<path d="M-4 0 Q-4 -5 2 -6 Q6 -7 5 -2 L3 3Z"/><path fill="#603536" stroke="none" d="M-1 -1 Q4 -8 3.5 0Z"/>`))}
        <path d="M-10 -1Q-9 -8.5 0 -8.5Q9 -8.5 10 -1L12 1L10.4 2L11 4Q7.5 9 0 9Q-7.5 9 -11 4L-10.4 2L-12 1Z"/>
        ${pair(()=>`<path fill="#fff0ce" stroke="none" d="M1 5Q4 2 10 -1L9 1L11 1L9 2L10 4Q7 7 4 7Z"/><path fill="#623339" stroke="none" d="M2 -1 Q5 -4 8 1 L5 5 Q3 4 2 -1"/><path d="M3 -4Q4.5 -5.6 6 -4.8" fill="none" stroke="#fff1d5" stroke-width="1.6"/>`)}
        ${face(`<ellipse cy="3.6" rx="4.7" ry="3.6" fill="#ffefd0"/>${eyes(4.3,-.4,'#2b1a28')}<path d="M-1.5 .6Q0 0 1.5 .6Q0 3 -1.5 .6Z"/>${bite(3.5)}`)}`;
      case 'cirrus': return `
        ${hinge(-4,-5,-1,`<path d="M-3 3C-10 -11 -2 -14 .2 -7L3 1Z"/><path d="M-2 -1L-3.5 -6" fill="none" stroke="#ffa1b6" stroke-width="2.3"/>`)}
        ${hinge(4,-6,1,`<path d="M-2 1C-1 -11 11 -6 9 0Q8 4 5 1L2 -1L2 2Z"/><path d="M2 -2Q5 -4 7 0" fill="none" stroke="#ffa1b6" stroke-width="2"/>`)}
        <path d="M-9 -1C-8 -10 8 -10 9 -1C15 5 8 9 0 9C-8 9 -15 5 -9 -1Z"/>
        <path d="M-7 6Q0 8 7 6 Q0 10 -7 6" fill="#c7d5fa" stroke="none"/>
        ${face(`${eyes(4,-.15)}${cheeks(6.1,2.7)}<path d="M-1.1 .25H1.1L0 1.55Z" fill="#dc7392"/>${bite(2.85)}`)}
        ${star(8,-4, .75)}`;
      case 'nova': return `
        ${pair(s=>hinge(5,4,s,`<path d="M-5 0Q-6 10 -2 7L0 4Q7 11 6 5L3 -1Z" fill="#edbaff"/>`))}
        <path d="M-11 2C-11 -14 11 -14 11 2Q13 7 7 5Q4 8 0 5Q-4 8 -7 5Q-13 7 -11 2Z"/>
        <path d="M-8 -3Q-6 -7 -2 -7" fill="none" stroke="#eddfff" stroke-width="1.9"/>
        <path d="M-10 -2C-22 6 -4 6 9 -3Q18 -9 9 -7" fill="none" stroke="#ffdd86" stroke-width="1.25"/>
        ${face(`<rect x="-7.3" y="-3.7" width="14.6" height="8.5" rx="4.25" fill="#37285c"/>${eyes(3.45,-.45,'#eeffff')}${bite(1.62,'#ffb3d9')}`)}
        ${hinge(8,-4,1,star(2,-2,1.15))}${star(-11,3,.65)}`;
      case 'toast': return `
        ${pair(s=>hinge(8,2,s,`<path d="M0 3Q7 3 5 -1Q4 -3 0 0Z"/>`))}
        <path d="M-9 0C-16 -8 -5 -12 0 -10C5 -12 16 -8 9 0V7Q9 9 6 9H-6Q-9 9 -9 7Z" fill="#db7939"/>
        <path d="M-7.4 -.5C-13 -7 -5 -10 0 -8C5 -10 13 -7 7.4 -.5V6Q7.4 7.1 6 7.1H-6Q-7.4 7.1 -7.4 6Z" fill="#ffe9ae" stroke="none"/>
        ${hinge(0,-7,1,`<rect x="-4.5" y="-3.4" width="9" height="6.6" rx="1.7" transform="rotate(-13)" fill="#ffe45b" stroke="#976121" stroke-width="1"/><path d="M-3 -1L1 -2" stroke="#fff9bd"/>`)}
        ${face(`${eyes(3.6,.44)}${cheeks(5.3,3.1,'#f99a66')}${bite(3.6)}`)}`;
      case 'relay': return `
        ${hinge(0,-6,1,`<path d="M0 0L3 -5" fill="none" stroke-width="2"/><circle cx="3" cy="-5" r="2.45" fill="#ffd967"/>`)}
        ${pair(()=>`<rect x="8" y="-3" width="5" height="8" rx="2.3" fill="#3d7adb"/><path d="M11 0v2" stroke="#a6ffff"/>`)}
        <rect x="-10.5" y="-7.7" width="21" height="16.8" rx="6" fill="#bcdcff"/>
        <rect x="-8.5" y="-5" width="17" height="11.6" rx="4.3" fill="#142647" stroke="none"/>
        ${face(`${pair(()=>`<rect x="2.8" y="-2.75" width="2.5" height="4.6" rx="1.2" fill="#64fff0"/>`)}${bite(2.2,'#64fff0')}`)}`;
      case 'mint': return `
        ${pair(s=>hinge(7,0,s,`<path d="M0 -3 Q6 -11 6 -6 L4 -2 Q10 -4 8 0 L4 2 Q8 8 2 6 L0 4Z" fill="#ff8a89"/><path d="M0 0L5 -5M0 0H6M0 0L4 4" stroke="#be535d" stroke-width="1"/>`))}
        <path d="M-10 0C-10 -12 10 -12 10 0C11 11 -11 11 -10 0Z"/>
        <ellipse cy="4.3" rx="6.7" ry="3.2" fill="#c4ffe0" stroke="none"/>
        <path d="M-5 -5Q-3 -7 0 -6.5" fill="none" stroke="#e4fff2"/>
        ${face(`${eyes(4,-.9)}${cheeks(5.1,1.6)}${bite()}`)}`;
    }
  };
  return `<g fill="${skin}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${art()}</g>`;
}
