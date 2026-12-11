// Audio is unlocked by user interaction; no network or external sound assets.
let context: AudioContext | undefined
export function playChatSound(kind:'user'|'assistant', enabled:boolean) {
 if(!enabled || typeof window==='undefined' || document.hidden || document.documentElement.hasAttribute('data-if-a11y-mute'))return
 try {
  if(kind==='user' && (!context || context.state==='closed')) {
   const Audio=window.AudioContext || (window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
   if(!Audio)return
   context=new Audio()
  }
  const ctx=context;if(!ctx)return
  const sound=()=>{if(ctx.state!=='running'||document.hidden||document.documentElement.hasAttribute('data-if-a11y-mute'))return;const now=ctx.currentTime;const notes=kind==='user'?[620,790]:[880,660];notes.forEach((hz,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain(),start=now+i*.085;osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.075,start+.018);gain.gain.exponentialRampToValueAtTime(.0001,start+.12);osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.13);osc.onended=()=>{osc.disconnect();gain.disconnect()}})}
  if(ctx.state==='suspended'){if(kind==='user')void ctx.resume().then(sound).catch(()=>{});return}
  sound()
 }catch{/* Audio support is optional; never interrupt the chat. */}
}
