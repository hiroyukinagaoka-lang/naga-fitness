;(async()=>{
 const q=s=>document.querySelector(s)
 const form=q('#openApp'),msg=q('#problem'),state=q('#offlineState')
 state.textContent='音声確認版 ・ デモ専用 ・ 記録は保存されません'
 let opening=false
 async function openApp(code){
  if(opening)return
  opening=true
  const b=form.querySelector('button')
  b.disabled=true;b.textContent='開いています…';msg.textContent=''
  try{
   const hex=code.toLowerCase().replace(/[\s-]/g,'')
   if(!/^[a-f0-9]{32}$/.test(hex))throw Error('key')
   const key=await crypto.subtle.importKey('raw',Uint8Array.from(hex.match(/../g),v=>parseInt(v,16)),'AES-GCM',false,['decrypt'])
   const response=await fetch('./app-aa5698ab04dbecb4.bin',{cache:'default'})
   if(!response.ok)throw Error('load')
   const data=new Uint8Array(await response.arrayBuffer())
   const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},key,data.subarray(12))
   const pack=JSON.parse(new TextDecoder().decode(plain))
   const css=document.createElement('style');css.textContent=pack.css;document.head.append(css)
   q('#reader').textContent=pack.reader
   const tag=document.createElement('script')
   const src=URL.createObjectURL(new Blob([pack.js],{type:'text/javascript'}))
   tag.src=src
   try{
    await new Promise((ok,fail)=>{tag.onload=ok;tag.onerror=fail;document.body.append(tag)})
   }finally{URL.revokeObjectURL(src)}
   if(!q('[data-do=demo]'))throw Error('load')
   form.reset();q('#gate').remove();q('#app').hidden=false
  }catch(e){
   const bad=e.message==='key'||e.name==='OperationError'

   msg.textContent=bad?'起動キーを確認してください。':'読み込めませんでした。通信と端末の空き容量を確認し、再度開いてください。'
   b.disabled=false;b.textContent='アプリを開く';opening=false
  }
 }
 form.onsubmit=e=>{e.preventDefault();openApp(form.elements.unlockKey.value)}
})()
