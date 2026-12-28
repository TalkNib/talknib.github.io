import {pages,url,repo,version} from '../data'
export function GET(){
 return new Response(['# TalkNib','Offline desktop dictation for macOS, Windows and Linux. Free and open source.','Current release: https://github.com/'+repo+'/releases/tag/'+version,...pages.flatMap(p=>[false,true].map(f=>'- https://talknib.github.io'+url(f,p)))].join('\n'))
}