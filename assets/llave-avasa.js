(()=>{
const $=id=>document.getElementById(id),origin='https://grupoavasa.mx',pdf=$('avPdf'),say=t=>$('avStatus').textContent=t
let win,id,file,timer
const dialog=$('avDialog')
if(dialog){
 addEventListener('ea-certificate',e=>{
 if(!(e.detail instanceof File)||dialog.open)return
 const dt=new DataTransfer()
 dt.items.add(e.detail);pdf.files=dt.files;say('');dialog.showModal()
 })
 dialog.onclose=()=>{win?.close();win=null;clearInterval(timer);pdf.value='';file=null}
}
$('avStart').onclick=()=>{
 file=pdf?.files[0]
 if(pdf&&(!file||file.size>4194304||!file.name.toLowerCase().endsWith('.pdf')))return say('Selecciona tu constancia en PDF de hasta 4 MB.')
 win?.close()
 clearInterval(timer)
 id=crypto.randomUUID()
 win=window.open(origin+'/digital/?servicio=evolva','_blank','popup,width=1040,height=810')
 if(!win)return say('Permite las ventanas emergentes de Evolva y vuelve a intentarlo.')
 say('Continúa en la ventana de AVASA.')
 timer=setInterval(()=>{if(win?.closed){clearInterval(timer);say('Ventana cerrada. Puedes volver a intentarlo.')}},1500)
}
addEventListener('message',e=>{
 if(!win||e.source!==win||e.origin!==origin)return
 if(e.data?.type==='av-ready'){win.postMessage({type:'ea-request',id,file},origin);return}
 if(e.data?.type!=='ea-result'||id!==e.data.id)return
 clearInterval(timer);win=null
 if(pdf){pdf.value='';return say('Copia guardada en Estudios de tu Expediente Digital.')}
 const p=e.data.profile
 const fields={basicName:p.nombre,basicCurp:p.curp,basicEmail:p.correo,basicPhone:p.celular}
 if($('basicStage').hidden||Object.entries(fields).some(([k,v])=>$(k).value&&$(k).value!==v))return say('Ya hay datos en la solicitud. No se reemplazaron.')
 for(const [k,v] of Object.entries(fields))if(v){$(k).value=v;$(k).dispatchEvent(new Event('input',{bubbles:true}));$(k).dispatchEvent(new Event('change',{bubbles:true}))}
 say((p.pase?'Pase directo al registro · '+p.pase+'. ':'Datos importados. ')+'Revisa la información y completa los campos pendientes. Se mantienen la revisión y los precios actuales.')
 const field=$('admissionPhoto')
 $('useAvPhoto')?.remove()
 if(p.foto&&field){
 const b=document.createElement('button')
 b.id='useAvPhoto';b.type='button';b.textContent='Usar foto de Llave Digital';b.className='ea-btn'
 field.parentElement.after(b)
 b.onclick=()=>{
 if(!p.curp||$('basicCurp').value!==p.curp||$('basicName').value!==p.nombre||field.files.length||field.disabled){b.textContent='Verifica los datos o selecciona la foto manualmente';return}
 const dt=new DataTransfer()
 dt.items.add(new File([Uint8Array.from(atob(p.foto),c=>c.charCodeAt(0))],'credencial.jpg',{type:'image/jpeg'}))
 field.files=dt.files;field.dispatchEvent(new Event('change',{bubbles:true}));b.remove()
 }
 }
})
})()