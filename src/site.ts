import {publishedRelease, supportsTranslation} from './releases.mjs'

// Static HTML stays usable if GitHub is unreachable or rate-limits the lookup.
async function refreshRelease(){
 const main=document.querySelector('main')!
 const {repo}=main.dataset
 if(!repo) return
 const response=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{
  credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)
 })
 if(!response.ok) return
 const latest=publishedRelease(await response.json(),repo)
 const ready=supportsTranslation(latest.version)
 const releaseUrl='https://github.com/'+repo+'/releases/tag/'+latest.version
 for(const label of main.querySelectorAll('[data-version-label]')) label.textContent=latest.version
 for(const anchor of main.querySelectorAll<HTMLAnchorElement>('a[data-release]')) anchor.href=releaseUrl
 for(const item of main.querySelectorAll<HTMLElement>('[data-preview]')) item.hidden=ready
 for(const item of main.querySelectorAll<HTMLElement>('[data-ready]')) item.hidden=!ready
 const fmt=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:1})
 for(const anchor of main.querySelectorAll<HTMLAnchorElement>('a[data-file]')){
  const ext=anchor.dataset.file!
  const file=latest.assets.find((item:{name:string})=>item.name.endsWith('.'+ext))
  anchor.href=file?.url??releaseUrl
  if(ext==='txt'){
   const name=anchor.querySelector('span')
   if(file && name) name.textContent=file.name
   anchor.hidden=!file
   continue
  }
  anchor.querySelector('[data-size]')!.textContent=file?' · '+fmt.format(file.size/1048576)+' MiB':''
  anchor.querySelector<HTMLElement>('[data-fallback]')!.hidden=!!file
 }
 main.dataset.version=latest.version
 const schema=document.querySelector('script[type="application/ld+json"]')
 if(schema && schema.textContent){
  const data=JSON.parse(schema.textContent)
  if(data.softwareVersion){
   data.softwareVersion=latest.version
   data.releaseNotes=releaseUrl
   schema.textContent=JSON.stringify(data)
  }
 }
}

refreshRelease().catch(()=>{ /* Keep the build-time release on network errors. */ })

const menu=document.querySelector<HTMLButtonElement>('#menu')!
const nav=document.querySelector('nav')!
function toggle(open:boolean){
 menu.setAttribute('aria-expanded',String(open))
 nav.classList.toggle('open',open)
 if(open) nav.querySelector('a')?.focus()
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('keydown',event=>{
 if(event.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus()}
})
document.addEventListener('click',e=>{
 if(e.target instanceof Node && !menu.contains(e.target)) toggle(false)
})
const search=document.querySelector<HTMLInputElement>('#search')
if(search){
 const rows=document.querySelectorAll<HTMLElement>('.packs li')
 const normalize=(s:string)=>s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').trim()
 const filter=()=>{
  const q=normalize(search.value)
  let found=0
  rows.forEach(row=>{
   row.hidden=!normalize(row.dataset.terms!).includes(q)
   if(!row.hidden) found++
  })
  const msg=document.getElementById('results')!
  msg.textContent=found ? '' : msg.dataset.none!
 }
 search.oninput=filter
 filter()
}
const os=navigator.platform.toLowerCase()
const platform=os.startsWith('mac') && navigator.maxTouchPoints<2 ? 'mac' : os.startsWith('win')?'win':os.includes('linux')&&!/Android/.test(navigator.userAgent)?'linux':''
const suggestion=document.querySelector<HTMLElement>('[data-platform="'+platform+'"] small')
if(suggestion) suggestion.hidden=false
const dialog=document.querySelector('dialog')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
if(dialog){
 const output=document.getElementById('output')!
 const spoken=document.getElementById('spoken')!
 const label=document.getElementById('result-label')!
 const hint=document.getElementById('hint')!
 let timer=0
 function replay(){
  clearTimeout(timer)
  const mode=dialog!.querySelector<HTMLInputElement>('input[name="mode"]:checked')!
  const translated=mode.value==='translate'
  const result=translated ? output.dataset.translation! : spoken.textContent!
  hint.textContent=mode.dataset.hint!
  label.textContent=translated ? label.dataset.translated! : label.dataset.original!
  output.dir=translated?'ltr':'rtl'
  output.lang=translated?'en':'fa'
  output.textContent=''
  if(reduce.matches){output.textContent=result;return}
  const words=result.split(' ')
  let shown=0
  function next(){
   shown=mode.value==='live' ? shown+1 : words.length
   output.textContent=words.slice(0,shown).join(' ')
   if(shown<words.length) timer=window.setTimeout(next,320)
  }
  timer=window.setTimeout(next,mode.value==='live'?120:860)
 }
 dialog.addEventListener('change',replay)
 document.getElementById('watch')!.onclick=()=>{dialog.showModal();replay()}
 document.getElementById('close')!.onclick=()=>dialog.close()
 document.getElementById('again')!.onclick=replay
 dialog.onclose=()=>clearTimeout(timer)
 dialog.onclick=e=>{if(e.target===dialog) {
   const b=dialog.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
 }}
}
const canvas=document.querySelector<HTMLCanvasElement>('#wave')
if(canvas) {
 const ctx=canvas.getContext('2d')!
 let visible=true, frame=0, last=-100
 function draw(ms:number){
  if(!visible)return
  if(!reduce.matches)frame=requestAnimationFrame(draw)
  if(ms-last<50 && ms>0)return
  last=ms
  const w=canvas!.clientWidth,h=canvas!.clientHeight
  const scale=Math.min(2,window.devicePixelRatio)
  if(canvas!.width!==Math.round(w*scale)||canvas!.height!==Math.round(h*scale)){
    canvas!.width=Math.round(w*scale);canvas!.height=Math.round(h*scale)
    ctx.setTransform(scale,0,0,scale,0,0)
  }
  ctx.clearRect(0,0,w,h)
  const time=ms*.00055
  for(let side=0;side<2;side++){
   ctx.save()
   if(side){ctx.translate(w,0);ctx.scale(-1,1)}
   const length=w*.49
   const gradient=ctx.createLinearGradient(0,0,length,0)
   gradient.addColorStop(0,'#1fd8b9')
   gradient.addColorStop(.31,'#70ffe2')
   gradient.addColorStop(.65,'#17bba5')
   gradient.addColorStop(1,'transparent')
   ctx.strokeStyle=gradient
   for(let line=0;line<53;line++){
    const f=line/52
    ctx.beginPath()
    for(let x=0;x<=length;x+=4){
     const u=x/length
     const phase=u*8+time*.7+side*2.7
     const amp=h*(.24+.05*Math.sin(time+side))*Math.pow(1-u,1.28)
     const y=h*(.5+.09*u)+amp*(Math.sin(phase+f*2.7)+.42*Math.cos(phase*1.6-f*3.1+time)+.24*Math.sin(phase*2.1+f+side))
     if(x===0)ctx.moveTo(x,y)
     else ctx.lineTo(x,y)
    }
    ctx.lineWidth=line%13===0?1.35:.72
    ctx.globalAlpha=.16+.5*Math.pow(Math.sin(f*10+time)*.5+.5,4)
    ctx.stroke()
   }
   ctx.restore()
  }
 }
 function update(){
  cancelAnimationFrame(frame)
  draw(reduce.matches?0:performance.now())
 }
 new ResizeObserver(update).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
 reduce.addEventListener('change',update)
}