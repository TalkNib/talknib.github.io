import {pages,url,repo,version} from '../data'
export function GET(){
 return new Response(['# TalkNib','Free, open-source offline dictation for macOS, Windows and Linux. TalkNib v0.2.0 adds offline translation, directional language packs and manual update checks.','Current release: https://github.com/'+repo+'/releases/tag/'+version,...pages.flatMap(p=>[false,true].map(f=>'- https://talknib.github.io'+url(f,p)))].join('\n'))
}