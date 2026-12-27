import fs from 'node:fs';
const dir = process.argv[2] || 'output';
fs.mkdirSync(dir, {recursive:true});
const gold='#ffd682', paper='#fff4df', dim='#b4b7bf';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const save=(name,height,body,css='')=>fs.writeFileSync(dir+'/'+name+'.svg',
`<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${height}" viewBox="0 0 880 ${height}">
<style>text{font-family:Arial,sans-serif} .label{font-family:monospace;letter-spacing:2px}
${css}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect width="880" height="${height}" rx="12" fill="#10131a"/>
${body}</svg>`);
const text=(x,y,size,str,color=paper,style='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${style}>${xml(str)}</text>`;
const label=(x,y,str,color=gold)=>text(x,y,15,str,color,'class="label"');
const bat=`<g id="bat" fill="currentColor"><path d="M-2 2L-2 -5L0 -3L2 -5L2 2L0 8Z"/>
<path class="wing" d="M0 0Q-10 -11 -26 -7Q-17 -5 -18 2Q-12 -1 -10 5Q-5 1 0 8Q5 1 10 5Q12 -1 18 2Q17 -5 26 -7Q10 -11 0 0"/></g>`;
const signal=()=>save('signal',104,`<defs>${bat}
<radialGradient id="glow"><stop stop-color="#ffcf75" stop-opacity=".65"/><stop offset="1" stop-color="#ffcf75" stop-opacity="0"/></radialGradient>
<linearGradient id="ray"><stop stop-color="#ffc567" stop-opacity=".04"/><stop offset="1" stop-color="#ffeac1" stop-opacity=".42"/></linearGradient></defs>
<g class="glow"><ellipse cx="440" cy="52" rx="161" ry="70" fill="url(#glow)"/>
<path d="M255 103L420 19L460 86Z" fill="url(#ray)"/>
<path d="M255 103L420 19L460 86Z" fill="url(#ray)" transform="translate(880 0) scale(-1 1)"/>
<ellipse cx="440" cy="52" rx="55" ry="36" fill="${gold}"/>
<use href="#bat" transform="translate(440 53) scale(1.85 2.3)" color="#10131a"/></g>
<path stroke="#746248" d="M32 52H289M591 52H848"/>
<path fill="${gold}" d="M289 52l-6 -5v10zM591 52l6 -5v10z"/>`,
'.glow{animation:breathe 5s ease-in-out infinite alternate}@keyframes breathe{from{opacity:.74}to{opacity:1}}');

function music(item,unavailable=false){
 const trim=(s,n)=>Array.from(String(s).replace(/[\x00-\x1f]/g,' ')).slice(0,n).join('');
 const title=item?trim(item.song,38):unavailable?'Signal unavailable':'Nothing playing right now';
 const artist=item?trim(item.artist,52):'Open the music room for live activity';
 const stamp=item?new Date().toISOString().slice(5,16).replace('T',' ')+' UTC':'MY SPACE ↗';
 const vinyl=fs.readFileSync('assets/midnight.svg','utf8').split('<svg')[1].split('>').slice(1).join('>').split('</svg')[0];
 const fit=(s,n)=>s.length>n||/[^\x00-\x7f]/.test(s)&&s.length>16?'textLength="520" lengthAdjust="spacingAndGlyphs"':'';
 save('vinyl',186,`<g transform="translate(14 3) scale(.9)"><g class="disc">${vinyl}</g></g>
 ${label(220,41,item?'SPOTIFY / NOW PLAYING':'SPOTIFY / ON STANDBY')}
 ${text(220,85,30,title,paper,'font-weight="bold" '+fit(title,27))}
 ${text(220,116,19,artist,dim,fit(artist,43))}
 ${label(220,155,stamp,dim)}
 ${seq(17,i=>`<rect x="${645+i*11}" y="${153-(i%5)*3}" width="6" height="${5+(i%5)*3}" fill="${gold}" rx="3" class="bar" style="animation-delay:-${i*.31}s"/>`)}
 <path stroke="${gold}" stroke-width="3" fill="none" d="M808 56l23 -23m-20 0h20v20"/>`,
 `.disc{transform-origin:100px 100px;animation:rotate 18s linear infinite}
 @keyframes rotate{to{transform:rotate(360deg)}}
 ${item?'.bar{transform-box:fill-box;transform-origin:bottom;animation:eq .65s ease-in-out infinite alternate}@keyframes eq{to{transform:scaleY(1.7)}}':''}`);
}
async function get(url,json=true){
 const res=await fetch(url,{headers:{'User-Agent':'gavinorth-profile'},signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('HTTP '+res.status+' from '+new URL(url).hostname);
 return json?res.json():res.text();
}
async function stats(){
 const [profile,repos,html]=await Promise.all([get('https://api.github.com/users/gavinorth'),get('https://api.github.com/users/gavinorth/repos?per_page=100'),get('https://github.com/users/gavinorth/contributions',false)]);
 const days=[...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*data-level="([0-4])"/g)].map(m=>[m[1],Number(m[2])]).sort();
 if(days.length<350)throw Error('Incomplete calendar');
 const start=new Date(days[0][0]).getUTCDay();
 const active=days.filter(d=>d[1]).length;
 const counters=[[profile.public_repos,'PUBLIC REPOS'],[repos.filter(r=>!r.fork).reduce((a,r)=>a+r.stargazers_count,0),'STARS'],[profile.followers,'FOLLOWERS'],[active,'ACTIVE DAYS']];
 const shades=['#292e38','#645440','#a77a39','#d9a34a','#ffe29b'];
 save('statistics',352,`<defs>${bat}</defs>
 ${label(32,36,'GOTHAM / STATISTICS')}
 ${text(848,36,15,days[0][0]+' — '+days.at(-1)[0],dim,'text-anchor="end" class="label"')}
 ${counters.map(([n,name],i)=>text(32+i*209,96,40,String(n),paper,'font-weight="bold"')+label(32+i*209,124,name,dim)).join('')}
 <path stroke="#343944" d="M32 146H848"/>
 ${days.map(([date,v],i)=>`<rect x="${42+Math.floor((i+start)/7)*15}" y="${195+((i+start)%7)*15}" width="12" height="12" rx="2" fill="${shades[v]}"><title>${date}</title></rect>`).join('')}
 ${label(42,331,'CONTRIBUTIONS',dim)}
 ${text(664,331,15,'Less',dim)}${shades.map((c,i)=>`<rect x="${706+i*17}" y="319" width="12" height="12" rx="2" fill="${c}"/>`).join('')}${text(797,331,15,'More',dim)}
 ${seq(3,i=>`<g class="flight" style="animation-delay:-${i*5+2}s"><g transform="scale(${1-i*.16})"><use href="#bat" color="${gold}"/></g></g>`)}`,
 `.flight{animation:fly 15s linear infinite}
 .wing{animation:beat .36s ease-in-out infinite alternate}
 @keyframes beat{from{transform:scaleY(.92)}to{transform:scaleY(-.58)}}
 @keyframes fly{${seq(61,i=>{const t=i/60;return (t*100).toFixed(2)+'%{transform:translate('+Math.round(-35+950*t)+'px,'+(199+28*Math.cos(4*Math.PI*t)).toFixed(1)+'px) rotate('+(-20*Math.sin(4*Math.PI*t)).toFixed(1)+'deg)}'})}}
 @media(prefers-reduced-motion:reduce){.flight{display:none}}`);
}
if(process.argv.includes('--signal'))signal();
if(process.argv.includes('--demo'))music({song:'Midnight',artist:'Test'});
else {
 try{const {data}=await get('https://api.lanyard.rest/v1/users/1283724410909626400');music(data.listening_to_spotify && data.spotify)}
 catch{music(null,true)}
 const file=dir+'/statistics.svg';
 if(process.argv.includes('--stats') || !fs.existsSync(file) || !fs.readFileSync(file,'utf8').includes(new Date().toISOString().slice(0,10)))await stats();
}
// Explicit static alternatives for browsers that isolate SVG media queries.
for(const name of ['signal','vinyl','statistics']){
 const path=dir+'/'+name+'.svg';
 if(!fs.existsSync(path))continue;
 const still=fs.readFileSync(path,'utf8')
   .replace(/animation:[^;}]+/g,'animation:none')
   .replace('<style>','<style>.flight{display:none}');
 fs.writeFileSync(dir+'/'+name+'-still.svg',still);
}
