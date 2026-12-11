export type GuideTarget = '/'|'/payments'|'/applications'|'/properties'|'/calculator'|'/claims'|'/customers'|'/policies';
export function workspaceGuide(question:string,language:'az'|'en'|'ru',history?:readonly {role:string;text:string}[]):{answer:string;target?:GuideTarget;kind:string}|null;
export function normalizeGuide(question:string):string;
export const navigationFacts:string;

export function isEchoAnswer(answer:string,question:string):boolean;

export function navigationIntent(question:string,history?:readonly {role:string;text:string}[]):{topic?:string|null;op:string|null;likely:boolean}|null;
