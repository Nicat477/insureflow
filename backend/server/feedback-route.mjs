import { validateFeedback } from './feedback-store.mjs';
export async function handleFeedback({req,res,send,storage,userId,allowedOrigins}) {
 if (!userId || !storage) return send(res,401,{message:'Sign in to access your workspace.'});
 if (req.method !== 'POST') return send(res,405,{message:'POST required.'});
 if (req.headers.origin && !allowedOrigins.includes(req.headers.origin)) return send(res,403,{message:'Origin not allowed.'});
 if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') return send(res,415,{message:'JSON required.'});
 let size=0, chunks=[];
 try {
  // Drain oversized bodies without retaining them; never parse a partial body.
  for await (const chunk of req) {size+=chunk.length;if(size<=8192)chunks.push(chunk);else chunks=[];}
  if(size>8192)return send(res,413,{message:'Feedback request too large.'});
  const data=validateFeedback(JSON.parse(Buffer.concat(chunks).toString('utf8')));
  if(!data)return send(res,400,{message:'Invalid feedback.'});
  const result=await storage.saveFeedback(userId,data);
  if(result.kind==='limited')return send(res,429,{message:'Feedback rate limit reached.'});
  if(result.kind==='conflict')return send(res,409,{message:'Feedback request conflict.'});
  return send(res,result.kind==='created'?201:200,{id:result.id});
 } catch(e) {
  if(res.destroyed)return;
  if(e instanceof SyntaxError)return send(res,400,{message:'Invalid feedback.'});
  return send(res,503,{message:'Feedback service unavailable.'});
 }
}
