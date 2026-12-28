const gold='#ffd682', paper='#fff4df', dim='#b4b7bf';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const frame=(height,body,css)=>
`<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${height}" viewBox="0 0 880 ${height}">
<style>text{font-family:Arial,sans-serif} .label{font-family:monospace;letter-spacing:2px}
${css}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect width="880" height="${height}" rx="12" fill="#10131a"/>
${body}</svg>`;
const text=(x,y,size,str,color=paper,style='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${style}>${xml(str)}</text>`;
const label=(x,y,str,color=gold)=>text(x,y,15,str,color,'class="label"');
function music(item,unavailable,still){
 const trim=(s,n)=>Array.from(String(s).replace(/[\x00-\x1f]/g,' ')).slice(0,n).join('');
 const title=item?trim(item.song,38):unavailable?'Signal unavailable':'Between tracks';
 const artist=item?trim(item.artist,52):'Check live playback in My Space';
 const stamp=item?new Date().toISOString().slice(5,16).replace('T',' ')+' UTC':'MY SPACE ↗';
 const vinyl="\n <defs>\n  <linearGradient id=\"wax\" x2=\"1\" y2=\".7\">\n   <stop stop-color=\"#07080a\"/><stop offset=\".25\" stop-color=\"#48494c\"/><stop offset=\".48\" stop-color=\"#101114\"/><stop offset=\".74\" stop-color=\"#38393d\"/><stop offset=\"1\" stop-color=\"#090a0b\"/>\n  </linearGradient>\n  <path id=\"star\" d=\"M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13\" fill=\"#fff6e6\" stroke=\"#121212\" stroke-width=\"1\"/>\n </defs>\n <circle cx=\"100\" cy=\"100\" r=\"87\" stroke=\"#101010\" stroke-width=\"6\"/>\n <circle cx=\"100\" cy=\"100\" r=\"86\" stroke=\"#fff6e6\" stroke-width=\"5\" fill=\"url(#wax)\"/>\n <g fill=\"none\" stroke=\"#fff6e6\" opacity=\".32\" transform=\"translate(100 100)\">\n  <circle r=\"76\"/><circle r=\"72\"/><circle r=\"65\"/><circle r=\"61\"/><circle r=\"57\"/><circle r=\"50\"/><circle r=\"46\"/><circle r=\"40\"/>\n </g>\n <circle cx=\"100\" cy=\"100\" r=\"34\" fill=\"#fff6e6\"/>\n <path fill=\"#101010\" d=\"M69 90 Q85 87 95 96 L96 88 L99 92 H101 L104 88 L105 96 Q115 87 131 90 Q121 94 122 104 Q113 101 110 110 Q104 108 100 118 Q96 108 90 110 Q87 101 78 104 Q79 94 69 90\"/>\n <circle cx=\"100\" cy=\"100\" r=\"2\" fill=\"#fff6e6\"/>\n <use href=\"#star\" transform=\"translate(158 35) scale(1.8)\"/><use href=\"#star\" x=\"181\" y=\"53\"/><use href=\"#star\" transform=\"translate(32 153) scale(1.55)\"/>\n";
 const fit=(s,n)=>s.length>n||/[^\x00-\x7f]/.test(s)&&s.length>16?'textLength="520" lengthAdjust="spacingAndGlyphs"':'';
 return frame(186,`<g transform="translate(14 3) scale(.9)"><g class="disc">${vinyl}</g></g>
 ${label(220,41,item?'SPOTIFY / NOW PLAYING':'SPOTIFY / ON STANDBY')}
 ${text(220,85,30,title,paper,'font-weight="bold" '+fit(title,27))}
 ${text(220,116,19,artist,dim,fit(artist,43))}
 ${label(220,155,stamp,dim)}
 ${seq(17,i=>`<rect x="${645+i*11}" y="${153-(i%5)*3}" width="6" height="${5+(i%5)*3}" fill="${gold}" rx="3" class="bar" style="animation-delay:-${i*.31}s"/>`)}
 <path stroke="${gold}" stroke-width="3" fill="none" d="M808 56l23 -23m-20 0h20v20"/>`,
 still ? "" : `.disc{transform-origin:100px 100px;animation:rotate 18s linear infinite}
 @keyframes rotate{to{transform:rotate(360deg)}}
 ${item?'.bar{transform-box:fill-box;transform-origin:bottom;animation:eq .65s ease-in-out infinite alternate}@keyframes eq{to{transform:scaleY(1.7)}}':''}`);
}

module.exports = async function spotify(req,res) {
  let item=null, unavailable=false;
  const still=new URL(req.url,'https://localhost').searchParams.get('motion')==='off';
  try {
    const response=await fetch('https://api.lanyard.rest/v1/users/1283724410909626400',{
      signal:AbortSignal.timeout(4500),cache:'no-store'
    });
    if(!response.ok) throw Error('Lanyard error');
    const {data,success}=await response.json();
    if(!success || typeof data?.listening_to_spotify !== 'boolean') throw Error('Bad presence');
    if(data.listening_to_spotify){
      const {song,artist,timestamps}=data.spotify;
      if(typeof song!=='string'||typeof artist!=='string') throw Error('Bad track');
      if(!timestamps?.end || timestamps.end>Date.now()-5000) item={song,artist};
    }
  } catch { unavailable=true; }
  res.setHeader('Content-Type','image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control','no-cache, no-store, max-age=0, must-revalidate');
  res.setHeader('Vercel-CDN-Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; sandbox");
  res.statusCode=200;
  res.end(music(item,unavailable,still));
};
