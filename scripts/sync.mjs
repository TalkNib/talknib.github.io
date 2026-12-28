import {writeFile} from 'node:fs/promises'
import current from '../src/release.json' with {type:'json'}
const {repo}=current
const headers=process.env.GH_TOKEN ? {Authorization:'Bearer '+process.env.GH_TOKEN} : {}
async function get(url){
 const r=await fetch(url, url.startsWith('https://api.github.com/') ? {headers} : {})
 if(!r.ok) throw Error(url+' '+r.status)
 return r.json()
}
const release=await get('https://api.github.com/repos/'+repo+'/releases/latest')
const catalog=await get('https://raw.githubusercontent.com/'+repo+'/'+release.tag_name+'/resources/model-manifest/manifest.json')
const assets=release.assets.map(({name,size,browser_download_url})=>({name,size,url:browser_download_url}))
for(const ext of ['dmg','zip','exe','msi','deb','rpm','txt']){
 if(!assets.some(a=>a.name.endsWith('.'+ext))) throw Error('Missing '+ext)
}
await writeFile('src/release.json', JSON.stringify({repo,version:release.tag_name,assets},null,2))
await writeFile('src/models.json', JSON.stringify(catalog.models.map(({id,languages,language_variants,download_size})=>({id,languages,language_variants,download_size})),null,2))
