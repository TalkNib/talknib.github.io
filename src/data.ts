import {supportsTranslation, translationVersion} from './releases.mjs'
import catalog from './models.json'
import release from './release.json'
export const {version,assets,repo}=release
export const pages=['','download','start','languages','privacy','faq']
export function url(fa:boolean, page=''){
  return (fa?'/fa/':'/')+(page?page+'/':'')
}
export const packs=catalog.map(m=>{
  const names=(locale:string)=>m.languages.map(id=>new Intl.DisplayNames(locale,{type:'language'}).of(id) || id).join(' + ')
  return {id:m.id,en:names('en'),fa:names('fa'),codes:m.languages.join(' '),size:m.download_size/1048576}
}).sort((a,b)=>a.en.localeCompare(b.en))
export const formats=['dmg','zip','exe','msi','deb','rpm']
export const asset=(ext:string)=>assets.find(a=>a.name.endsWith('.'+ext))
export const count=new Set(catalog.flatMap(m=>m.language_variants)).size

export {translationVersion}
export const preview=!supportsTranslation(version)
export const releaseUrl='https://github.com/'+repo+'/releases/tag/'+version
