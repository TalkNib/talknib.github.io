export const translationVersion='v0.2.0'

function stableVersion(tag){
  return /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(tag)?.slice(1).map(Number)
}

export function supportsTranslation(tag){
  const parts=stableVersion(tag)
  if(!parts) return false
  const minimum=stableVersion(translationVersion)
  for(const [i,n] of parts.entries()){
    if(n!==minimum[i]) return n>minimum[i]
  }
  return true
}

// Only the public stable release is eligible. A pushed tag alone has no installers.
export function publishedRelease(release,repo){
  const {tag_name:version,assets,draft,prerelease}=release
  if(draft || prerelease || !stableVersion(version) || !Array.isArray(assets)){
    throw Error('Expected a stable GitHub release')
  }
  const prefix='https://github.com/'+repo+'/releases/download/'+version+'/'
  const files=assets.filter(a=>
    a?.state==='uploaded' && typeof a.name==='string' &&
    Number.isSafeInteger(a.size) && a.size>0 &&
    a.browser_download_url===prefix+encodeURIComponent(a.name)
  )
    .map(({name,size,browser_download_url})=>({name,size,url:browser_download_url}))
  return {repo,version,assets:files}
}
