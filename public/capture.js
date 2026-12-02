import { $, tr, toast } from './ui.js';
export function createCapture({canvas,hands,render}) {
  let recorder=null,stream=null,output=null,ctx=null,chunks=[],started=0,failed=false;
  function download(blob,extension){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='FeraVisual-'+new Date().toISOString().replace(/[:.]/g,'-')+'.'+extension;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  function paint(target,context){context.drawImage(canvas,0,0,target.width,target.height);context.drawImage(hands,0,0,target.width,target.height);const scale=target.width/innerWidth;context.font=`${14*scale}px system-ui`;context.fillStyle='#e3d9f2';context.fillText('FeraVisual Studio · by fera',22*scale,target.height-22*scale);}
  function stop(){if(recorder?.state==='recording')recorder.stop();}
  function release(){stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;output=null;ctx=null;chunks=[];$('recordStatus').hidden=true;$('record').textContent=tr('record');$('record').dataset.i18n='record';}
  function toggle(){
    if(recorder){stop();return;}
    if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){toast('recordUnsupported');return;}
    const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m));
    if(!mime){toast('recordUnsupported');return;}
    try{
      output=document.createElement('canvas');const scale=Math.min(1,1280/canvas.width,720/canvas.height);output.width=Math.max(2,Math.floor(canvas.width*scale/2)*2);output.height=Math.max(2,Math.floor(canvas.height*scale/2)*2);ctx=output.getContext('2d');render();paint(output,ctx);
      stream=output.captureStream(30);chunks=[];failed=false;recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4500000});
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onerror=()=>{failed=true;toast('recordError');stop();};
      recorder.onstop=()=>{if(!failed&&chunks.length){download(new Blob(chunks,{type:mime}),mime.includes('mp4')?'mp4':'webm');toast('recordSaved');}release();};
      recorder.start(1000);started=performance.now();$('recordStatus').hidden=false;$('record').textContent=tr('stopRecord');$('record').dataset.i18n='stopRecord';toast('recordLimit');
    }catch(error){console.error('Recording:',error);release();toast('recordError');}
  }
  function frame(){if(recorder?.state!=='recording')return;paint(output,ctx);const elapsed=(performance.now()-started)/1000;$('recordTime').textContent='00:'+String(Math.floor(elapsed)).padStart(2,'0');if(elapsed>=30)stop();}
  function snapshot(){try{render();const target=document.createElement('canvas');target.width=canvas.width;target.height=canvas.height;paint(target,target.getContext('2d'));target.toBlob(blob=>{if(!blob){toast('snapshotError');return;}download(blob,'png');toast('captured');},'image/png');}catch{toast('snapshotError');}}
  $('snapshot').onclick=snapshot;$('finishRecording').onclick=stop;
  return {toggle,frame,stop};
}
