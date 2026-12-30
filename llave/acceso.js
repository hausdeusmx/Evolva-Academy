(()=>{
const api=window.EVOLVA_CONFIG.API_URL.trim(),origin='https://grupoavasa.mx'
const btn=document.getElementById('connect'),msg=t=>document.getElementById('status').textContent=t
let w,id,timer
if(top!==self||location.origin!=='https://evolvacademy.mx')return
if(sessionStorage.getItem('evolva-pages:'+api+':session'))return msg('Ya hay una sesión del campus. Cierra la sesión anterior antes de cambiar de cuenta.')
fetch(api,{method:'POST',credentials:'omit',body:JSON.stringify({action:'avasa_status'}),signal:AbortSignal.timeout(15000)}).then(r=>r.json()).then(x=>{
 if(!x.llave)throw Error()
 btn.disabled=false;msg('Se abrirá el acceso oficial de AVASA.')
}).catch(()=>msg('El pase directo aún no está disponible. Puedes usar el acceso habitual.'))
btn.onclick=()=>{
 id=crypto.randomUUID()
 w=window.open(origin+'/digital/?servicio=evolva','_blank','popup,width=1040,height=810')
 if(!w)return msg('Permite la ventana de AVASA y vuelve a intentarlo.')
 btn.disabled=true;msg('Continúa en la ventana de AVASA.')
 timer=setInterval(()=>{if(w?.closed){clearInterval(timer);btn.disabled=false;msg('Puedes iniciar de nuevo.')}},1500)
}
addEventListener('message',e=>{
 if(!w||e.source!==w||e.origin!==origin)return
 if(e.data?.type==='av-ready')return w.postMessage({type:'ea-request',mode:'campus',id},origin)
 if(e.data?.type!=='av-campus-session'||e.data.id!==id||!/^[a-f0-9]{64}$/i.test(e.data.session))return
 clearInterval(timer);w=null
 sessionStorage.removeItem('av-link')
 if(e.data.sync===true)sessionStorage.setItem('av-link',id)
 sessionStorage.removeItem('evolva-course:'+api)
 sessionStorage.setItem('evolva-pages:'+api+':session',e.data.session)
 location.replace('/campus/')
})
})()