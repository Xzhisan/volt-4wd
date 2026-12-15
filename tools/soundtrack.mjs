// Only the game edit is embedded in the official page. A fork can build
// from the MIT synth sources alone, even with the entire docs/ tree absent.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

export const official={
 credit:'SUNO',
 songs:[
   {name:'弯心点火',frames:3646884,trim:.91},
   {name:'逆风飞驰',frames:4316479,trim:1.02}
 ],
 playlist:[[0,0],[1,0],[1,25.485],[0,23.488],[1,42.919],[0,29.347],[1,13.845],[0,11.761],[1,56.703]]
};
export const synth={
 credit:'VOLT',
 songs:[
   {name:'极昼追光',frames:2457600,trim:1},
   {name:'入夜电流',frames:2211840,trim:1}
 ],
 playlist:[[0,0],[1,0],[1,23.04],[0,12.8],[1,34.56],[0,25.6],[1,11.52],[0,38.4],[1,28.8]]
};
const masters=[
 ['ignition','dd0f1010bd407e2ab4f87b72fb0beee513701f3e1b72b2560f3aa149ba0eb2a7'],
 ['tailwind','229581c3069e0d177acdb51478797389a97bcf86717c063f07168560142a2966']
];
export const musicNotice=`配乐使用说明 / Soundtrack notice
《弯心点火》《逆风飞驰》由王 Sir · Sean 使用 Suno 创作并剪辑，随本游戏播放。
下方 MIT 许可不含这两段录音。单独使用或再分发录音，请另行取得许可。
The MIT license below excludes the two embedded music recordings by 王 Sir · Sean.
They are provided for playback within this game. Separate use or redistribution
of those recordings requires permission. For an MIT-only build use node build.mjs --mit.
https://github.com/Xzhisan/volt-4wd/blob/trunk/ASSETS.md`;

// Treat the checked-in page as a container for these two loops only.
// Never execute part of a previous build or read settings or code from it.
export function packagedAudio(html){
 const prefix='\nconst soundtrack=';
 const at=html.indexOf(prefix),end=html.indexOf(';\n',at+prefix.length);
 if(at<0||end<0)throw Error('Missing embedded music. Supply --ost-dir or build with --mit.');
 const clips=JSON.parse(html.slice(at+prefix.length,end));
 if(!Array.isArray(clips)||clips.length!==2||clips.some(x=>typeof x!=='string'))throw Error('Invalid music package');
 return clips
}
export function musicFiles({mit,dir,html}){
 const names=mit?['daybreak','current']:masters.map(row=>row[0]);
 const folder=mit?'audio':dir;
 const payload=folder?names.map(name=>readFileSync(join(folder,name+'.m4a')).toString('base64')):packagedAudio(html);
 for(const [i,b64] of payload.entries()){
   const buf=Buffer.from(b64,'base64');
   if(buf.toString('ascii',4,8)!=='ftyp'||buf.toString('base64')!==b64)throw Error('Bad AAC container: '+names[i]);
   if(!mit&&createHash('sha256').update(buf).digest('hex')!==masters[i][1])
     throw Error('Unexpected official music: '+names[i]+'. Supply --ost-dir or use --mit.')
 }
 return payload
}
