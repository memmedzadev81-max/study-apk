// CSV və SQL mühərrikinin faylı böyükdür, Cloudflare onları sıxmır. Yayım zamanı yanına ".gz" nüsxəsi qoyulur (yayim.mjs), brauzer onu açır.
// Kompüterdəki server (localhost) özü sıxır, APK-da isə fayllar telefondadır: orada həmişəki fayl oxunur.
export const SIXILIB=typeof DecompressionStream==='function'&&/^https?:$/.test(globalThis.location?.protocol||'')&&!['localhost','[::1]','appassets.androidplatform.net'].includes(location.hostname);
export async function al(u,six=SIXILIB){if(six)try{const r=await fetch(u+'.gz');if(r.ok){const b=await r.arrayBuffer(),x=new Uint8Array(b,0,Math.min(2,b.byteLength));
  // fayl həqiqətən gzip deyilsə (məsələn, səhv səhifəsi gəlibsə), həmişəki fayla keçirik
  if(x[0]===0x1f&&x[1]===0x8b)return new Response(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}}catch(e){console.warn(u,e)}
 return fetch(u)}
