import {preview,translationVersion,pages,url,repo,version} from '../data'
export function GET({site}:{site:URL}){
 return new Response(['# TalkNib','Free, open-source offline dictation for macOS, Windows and Linux. '+(preview?'Offline translation is planned for '+translationVersion+'.':'Offline translation is available. Choose a spoken language and a target language in Models.'),'Current release: https://github.com/'+repo+'/releases/tag/'+version,...pages.flatMap(p=>[false,true].map(f=>'- '+new URL(url(f,p),site).href))].join('\n'))
}