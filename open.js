;(async()=>{
 const q=s=>document.querySelector(s)
 const form=q('#openApp'),msg=q('#problem'),state=q('#offlineState')
 const store='naga.start.v1'
 if(window.navigator.standalone||matchMedia('(display-mode: standalone)').matches)q('#install').hidden=true
 const render=()=>{
   if(hasUpdate)return
   state.textContent='v0.9.47 ・ '+(navigator.onLine?'':'オフライン ・ ')+(ready?'オフライン起動の準備完了':'初期データを準備しています…')
 }
 let ready=false,hasUpdate=false
 addEventListener('online',render);addEventListener('offline',render)
 if('serviceWorker' in navigator){
  const checkVersion=()=>navigator.serviceWorker.controller?.postMessage('naga-version')
  navigator.serviceWorker.addEventListener('controllerchange',checkVersion)
  navigator.serviceWorker.addEventListener('message',event=>{
   if(event.source!==navigator.serviceWorker.controller||event.data?.type!=='naga-version'||event.data.id==='43d404739cba66f5'||hasUpdate)return
   hasUpdate=true
   state.textContent='更新の準備ができました。'
   const reload=document.createElement('button')
   reload.textContent='最新版を開く'
   reload.onclick=()=>{if(confirm('保存していない入力は消えます。再読み込みしますか？'))location.reload()}
   state.append(reload)
  })
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async registration=>{
   await navigator.serviceWorker.ready
   ready=true;render();checkVersion()
   document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&navigator.onLine&&!hasUpdate)registration.update().catch(()=>{})
   })
   const updated=()=>{if(!hasUpdate)state.textContent='更新があります。記録を保存してアプリを閉じ、開き直してください。'}
   if(registration.waiting)updated()
   registration.addEventListener('updatefound',()=>{
    const worker=registration.installing
    worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&registration.waiting)updated()})
   })
  }).catch(()=>{state.textContent='オフライン準備に失敗しました。通信と空き容量をご確認ください。'})
 }else state.textContent='この環境ではオフライン起動を利用できません。'
 let opening=false
 async function openApp(code,remember){
  if(opening)return
  opening=true
  const b=form.querySelector('button')
  b.disabled=true;b.textContent='開いています…';msg.textContent=''
  try{
   const hex=code.toLowerCase().replace(/[\s-]/g,'')
   if(!/^[a-f0-9]{32}$/.test(hex))throw Error('key')
   const key=await crypto.subtle.importKey('raw',Uint8Array.from(hex.match(/../g),v=>parseInt(v,16)),'AES-GCM',false,['decrypt'])
   const response=await fetch('./app-43d404739cba66f5.bin',{cache:'default'})
   if(!response.ok)throw Error('load')
   const data=new Uint8Array(await response.arrayBuffer())
   const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},key,data.subarray(12))
   window.loadDishAssets=async()=>{
    const r=await fetch('./model-b0cbaf3e90dfa349.bin')
    if(!r.ok)throw Error('model')
    const raw=new Uint8Array(await r.arrayBuffer())
    return crypto.subtle.decrypt({name:'AES-GCM',iv:raw.subarray(0,12)},key,raw.subarray(12))
   }
   const pack=JSON.parse(new TextDecoder().decode(plain))
   const css=document.createElement('style');css.textContent=pack.css;document.head.append(css)
   q('#reader').textContent=pack.reader
   const tag=document.createElement('script')
   const src=URL.createObjectURL(new Blob([pack.js],{type:'text/javascript'}))
   tag.src=src
   try{
    await new Promise((ok,fail)=>{tag.onload=ok;tag.onerror=fail;document.body.append(tag)})
   }finally{URL.revokeObjectURL(src)}
   if(!q('#login'))throw Error('load')
   if(remember)localStorage.setItem(store,hex)
   form.reset();q('#gate').remove();q('#app').hidden=false
  }catch(e){
   const bad=e.message==='key'||e.name==='OperationError'
   if(bad)localStorage.removeItem(store)
   msg.textContent=bad?'起動キーを確認してください。':'読み込めませんでした。通信と端末の空き容量を確認し、再度開いてください。'
   b.disabled=false;b.textContent='アプリを開く';opening=false
  }
 }
 form.onsubmit=e=>{e.preventDefault();openApp(form.elements.unlockKey.value,form.elements.remember.checked)}
 try{const remembered=localStorage.getItem(store);if(remembered)await openApp(remembered,true)}
 catch{msg.textContent='この端末ではデータの保存が無効です。'}
})()
