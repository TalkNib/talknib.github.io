import {publishedRelease} from '../src/releases.mjs'
import {writeFile} from 'node:fs/promises'
import current from '../src/release.json' with {type:'json'}
const {repo}=current
const headers=process.env.GH_TOKEN ? {Authorization:'Bearer '+process.env.GH_TOKEN} : {}
async function get(url){
 const r=await fetch(url, url.startsWith('https://api.github.com/') ? {headers} : {})
 if(!r.ok) throw Error(url+' '+r.status)
 return r.json()
}
const release=publishedRelease(await get('https://api.github.com/repos/'+repo+'/releases/latest'),repo)
await writeFile('src/release.json', JSON.stringify(release,null,2))

// The model catalog is optional. Keep the last verified snapshot if a release
// moves the manifest or the raw file is temporarily unavailable.
try {
 const catalog=await get('https://raw.githubusercontent.com/'+repo+'/'+release.version+'/resources/model-manifest/manifest.json')
 if(!catalog.models?.length || !catalog.models.every(m=>
  m.id && Array.isArray(m.languages) && m.languages.length &&
  Array.isArray(m.language_variants) && m.download_size>0
 )) throw Error('Invalid speech catalog')
 await writeFile('src/models.json', JSON.stringify(catalog.models.map(({id,languages,language_variants,download_size})=>({id,languages,language_variants,download_size})),null,2))
} catch (error) {
 console.warn('Using the bundled speech catalog:',error.message)
}
