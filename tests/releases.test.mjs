import test from 'node:test'
import assert from 'node:assert/strict'
import {publishedRelease,supportsTranslation} from '../src/releases.mjs'

const repo='example/TalkNib'
const version='v0.2.0'
const url='https://github.com/'+repo+'/releases/download/'+version+'/TalkNib.dmg'
const dmg={name:'TalkNib.dmg',size:123,state:'uploaded',browser_download_url:url}
const stable={draft:false,prerelease:false,tag_name:version,assets:[dmg]}

test('translation requires a stable release at or above its minimum',()=>{
 for(const tag of ['v0.1.2','0.1.99','v0.2.0-rc.1','v0.2','nightly']){
  assert.equal(supportsTranslation(tag),false,tag)
 }
 for(const tag of ['0.2.0','v0.2.1','v0.10.0','v1.0.0']){
  assert.equal(supportsTranslation(tag),true,tag)
 }
})

test('a tag, draft or prerelease does not replace the public version',()=>{
 for(const value of [{ref:'refs/tags/'+version},{...stable,draft:true},{...stable,prerelease:true},{...stable,tag_name:'v0.2.0-beta'}]){
  assert.throws(()=>publishedRelease(value,repo))
 }
})

test('only uploaded files from the chosen release become direct links',()=>{
 const result=publishedRelease({...stable,assets:[
  dmg,{...dmg,size:0},{...dmg,state:'new'},
  {...dmg,browser_download_url:url.replace('v0.2.0','v0.1.2')},
  {...dmg,browser_download_url:'https://example.org/other.dmg'}
 ]},repo)
 assert.deepEqual(result,{repo,version,assets:[{name:dmg.name,size:dmg.size,url}]})
 assert.deepEqual(publishedRelease({...stable,assets:[]},repo).assets,[])
})
