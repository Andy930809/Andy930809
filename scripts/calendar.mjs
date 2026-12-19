// Pass the contributionCalendar object from GitHub's GraphQL API on stdin.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { characters, portrait } from './characters.mjs';

const point = (x, y) => [16 + 16 * x, 36 + 16 * y];
const key = ({ x, y }) => `${x}:${y}`;
const mix = (a, b, t) => a + (b - a) * t;
const pair = (x, y) => `${+x.toFixed(2)} ${+y.toFixed(2)}`;

// Each move is a single axis stretch. The short leg lines up the bite.
function route(cells) {
  const food = new Map(cells.filter(c => c.contributionCount).map(c => [key(c), c]));
  const moves = [];
  let x = 5, y = 1;
  function go(tx, ty) {
    while (x !== tx || y !== ty) {
      const dx = Math.sign(tx - x), dy = Math.sign(ty - y);
      const from = point(x, y);
      let bite;
      // Only a bite or a turn ends a stretch.
      while (x !== tx || y !== ty) {
        x += dx;
        y += dy;
        if (food.delete(key({ x, y }))) {
          bite = key({ x, y });
          break;
        }
      }
      const to = point(x, y);
      const dir = dx ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      moves.push({ from, to, dx, dy, dir, bite });
    }
  }
  while (food.size) {
    const cost = c => Math.abs(c.x - x) + Math.abs(c.y - y) + .55 * c.x;
    const target = [...food.values()].reduce((a, b) => cost(a) <= cost(b) ? a : b);
    if (target.x === x && target.y === y) { go(x - 1, y); continue; }
    if (Math.abs(target.x - x) > Math.abs(target.y - y)) go(x, target.y);
    else go(target.x, y);
    go(target.x, target.y);
  }
  return moves;
}

// Key poses: head progress, tail progress, arc, body bend, width, height.
// Left hooks back, right springs forward, up launches, down lands with a squash.
const poses = {
  left:  [[-.09,0,0,3,.86,1.1],[.42,0,-5,-9,1.17,.89],[1,.12,0,-10,1.08,.94],[1,.76,0,5,.92,1.11],[.96,1,0,2,1.04,.95]],
  right: [[-.1,0,0,-2,.83,1.12],[.59,.02,-1,3,1.28,.82],[1,.18,0,2,1.14,.91],[1,.8,0,-3,.85,1.14],[.94,1,0,1,1.06,.96]],
  up:    [[-.12,0,0,0,1.24,.72],[.38,0,0,-2,.82,1.23],[1,.05,0,0,.91,1.14],[1,.8,0,3,1.05,.95],[.92,1,0,0,1.15,.86]],
  down:  [[-.08,0,2,4,1.1,.89],[.25,.01,2,4,.89,1.12],[1,.17,0,2,.84,1.21],[1,.92,0,-1,1.32,.66],[.82,1,0,0,.92,1.09]],
};

function choreograph(moves) {
  const frames = [], bites = new Map();
  let time = .45;
  const neutral = [0,0,0,0,1,1];
  for (const move of moves) {
    const { from: [x, y], to: [tx, ty], dx, dy, dir, bite } = move;
    const length = Math.hypot(tx - x, ty - y);
    const span = (bite ? .66 : .39) + length * .003;
    const phases = [0,.14,.36,.55,.73,.86];
    if (bite) bites.set(bite, time + span * .55);
    [neutral, ...poses[dir]].forEach(([h, t, arc, bend, sx, sy], i) => {
      // Keep the takeoff and rebound local, and anchor the tail until contact.
      const head = i === 1 ? Math.max(h,-6/length) : i === 5 ? Math.max(h,1-5/length) : h;
      const tail = i <= 3 ? 0 : t;
      const hx = mix(x, tx, head) + (dy ? arc : 0), hy = mix(y, ty, head) + (dx ? arc : 0);
      const tailX = mix(x, tx, tail), tailY = mix(y, ty, tail);
      const cx = (tailX + hx) / 2 + (dy ? bend : 0);
      const cy = (tailY + hy) / 2 + (dx ? bend : 0);
      const look = [0, .55, 1, .8, .3, 0][i];
      frames.push({
        time: time + phases[i] * span,
        body: `M${pair(tailX,tailY)} Q${pair(cx,cy)} ${pair(hx,hy)}`,
        head: pair(hx,hy), scale: pair(sx,sy), face: pair(dx*look*3,dy*look*2.5),
        tilt: (dx ? (dx < 0 ? 19 : 10) * -dx : dy * 6) * look,
        mouth: bite ? [.55,.8,2.3,3,.35,.45][i] : .55,
        ears: [0,12,-19,-12,16,-6][i],
      });
    });
    time += span;
  }
  if (frames.length) {
    const [x,y] = moves.at(-1).to, end = pair(x,y);
    frames.push({ ...frames[0], time, head:end, body:`M${end} Q${end} ${end}` });
    frames.unshift({ ...frames[0], time:0 });
    frames.push({ ...frames.at(-1), time:time+.45 }, { ...frames[0], time:time+.5 }, { ...frames[0], time:time+1.3 });
  }
  return { frames, bites, duration:time+1.3 };
}

export function calendar({ weeks, totalContributions }) {
  const cells = weeks.flatMap((week, x) => week.contributionDays.map((day, y) => ({ ...day, x, y })));
  const moves = route(cells);
  const { frames, bites, duration } = choreograph(moves);
  const loop = `dur="${duration.toFixed(3)}s" repeatCount="indefinite"`;
  const times = seconds => seconds.map(t => +(t/duration).toFixed(6)).join(';');
  function animate(attr, track, type, factor=1) {
    const vals = frames.map(f => factor === 1 ? f[track] : -f[track]);
    const tag = type ? `animateTransform type="${type}"` : 'animate';
    return `<${tag} attributeName="${attr}" values="${vals.join(';')}" keyTimes="${times(frames.map(f=>f.time))}" ${loop}/>`;
  }
  const transform = (track, type, factor) => animate('transform', track, type, factor);
  function runner(id) {
    const {skin, ink, shine, stripe} = characters[id];
    return frames.length ? `<g class="runner" opacity="0">
    <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="${times([0,duration-1.2,duration-.9,duration-.6,duration-.2,duration])}" ${loop}/>
    <path fill="none" stroke="${ink}" stroke-width="15" stroke-linecap="round">${animate('d','body')}</path>
    <path fill="none" stroke="${skin}" stroke-width="12" stroke-linecap="round">${animate('d','body')}</path>
    ${stripe ? `<path fill="none" stroke="${stripe}" stroke-width="12" stroke-dasharray="${id==='nova'?'1 8':'5 6'}">${animate('d','body')}</path>` : ''}
    <path fill="none" stroke="${shine}" stroke-width="3" opacity=".8" stroke-linecap="round" transform="translate(-1 -2)">${animate('d','body')}</path>
    <g>${transform('head','translate')}<g>${transform('tilt','rotate')}<g>${transform('scale','scale')}
      ${portrait(id,transform,animate('ry','mouth'))}
    </g></g></g>
  </g>` : '';
  }
  const months = weeks.map((week,i) => {
    const date = week.contributionDays[0].date;
    if (i === weeks.length-1 || Number(date.slice(-2)) > 7) return '';
    return `<text x="${10+i*16}" y="15">${new Date(date).toLocaleDateString('en-US',{month:'short',timeZone:'UTC'})}</text>`;
  }).join('');
  function svg(dark, id='relay') {
    const palette = dark ? ['#1d252f','#155038','#16754b','#249d60','#43ce76'] : ['#eff2f5','#a1e2ad','#53bc78','#289955','#176638'];
    const grid = cells.map(c => {
      const level = ['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'].indexOf(c.contributionLevel);
      const [cx,cy] = point(c.x,c.y);
      const rect = `<rect x="${cx-6}" y="${cy-6}" width="12" height="12" rx="3"`;
      const at = bites.get(key(c));
      if (!at) return `${rect}/>`;
      return `${rect}/>${rect} fill="${palette[level]}" opacity=".55"/><g class="dot">${rect} fill="${palette[level]}"/><circle cx="${cx}" cy="${cy}" r="2.3" fill="#fff5be"/><animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="${times([0,at-.07,at,duration-.85,duration-.38,duration])}" ${loop}/></g>`;
    }).join('\n');
    const sparks = cells.filter(c=>bites.has(key(c))).map(c => {
      const at = bites.get(key(c));
      const timing = `keyTimes="${times([0,at,at+.09,at+.27,duration])}" ${loop}`;
      return `<g transform="translate(${point(c.x,c.y).join(' ')})"><g opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" ${timing}/><animateTransform attributeName="transform" type="scale" values="0;0;.88;1.3;1.3" ${timing}/><path d="M-9 -9l-2 -2 M9 -9l2 -2 M0 -11v-3"/></g></g>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="864" height="152" viewBox="0 0 864 152" role="img" aria-label="${totalContributions} contributions over the last year">
<style>@media(prefers-reduced-motion:reduce){.runner,.dot,.sparks{display:none}}</style>
<g fill="${dark?'#9198a1':'#656d76'}" font-family="-apple-system,Segoe UI,sans-serif" font-size="11">${months}</g>
<g fill="${palette[0]}">${grid}</g>
${runner(id)}
<g class="sparks" stroke="${dark?'#ffdc8f':'#da8415'}" stroke-width="1.9" stroke-linecap="round">${sparks}</g>
</svg>\n`;
  }
  return { svg, duration, moves, bites, runner };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { svg } = calendar(JSON.parse(readFileSync(0, 'utf8')));
  const folder = new URL('../assets/', import.meta.url);
  mkdirSync(folder, { recursive:true });
  for (const dark of [false,true]) writeFileSync(new URL(`contributions${dark?'-dark':''}.svg`,folder),svg(dark,process.argv[2]));
}
