// Scroll only the chat log, never the host page. Retry after layout/paint.
export function followLatest(log, frameHost=globalThis){
 if(!log)return ()=>{};
 let first=0,second=0,cancelled=false;
 const jump=()=>{if(!cancelled&&log.getClientRects().length)log.scrollTop=log.scrollHeight;};
 jump();
 first=frameHost.requestAnimationFrame(()=>{jump();second=frameHost.requestAnimationFrame(jump);});
 return ()=>{cancelled=true;frameHost.cancelAnimationFrame(first);if(second)frameHost.cancelAnimationFrame(second);};
}
