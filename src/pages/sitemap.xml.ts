import {pages,url} from '../data'
export function GET({site}:{site:URL}){
 const loc=(fa:boolean,p:string)=>new URL(url(fa,p),site).href
 const rows=pages.flatMap(p=>[false,true].map(fa=>`<url><loc>${loc(fa,p)}</loc><xhtml:link rel="alternate" hreflang="fa" href="${loc(true,p)}"/><xhtml:link rel="alternate" hreflang="en" href="${loc(false,p)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${loc(false,p)}"/></url>`))
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${rows.join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8'}})
}