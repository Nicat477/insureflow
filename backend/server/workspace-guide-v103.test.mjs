import {test} from 'node:test';import assert from 'node:assert/strict';import {workspaceGuide as guide} from './workspace-guide.mjs';
for(const [l,a,b,c,d] of [
 ['az','Mən bu tətbiqə ilk dəfə daxil olmuşam, nə etməliyəm?','Burada hansı əməliyyatları edə bilərəm?','CRM sinxronizasiyası nədir?','CRM sinxronizasiyası uğursuz oldu'],
 ['en','I am new here, what should I do?','What can I do on this platform?','What is CRM synchronization?','CRM sync failed'],
 ['ru','Я впервые в приложении','Что можно сделать в приложении?','Что такое синхронизация CRM?','Ошибка синхронизации CRM']]){
 test(`${l}: onboarding and capabilities are distinct`,()=>{const first=guide(a,l),features=guide(b,l);assert.equal(first.kind,'onboard');assert.equal(features.kind,'capabilities');assert.notEqual(first.answer,features.answer);assert.ok(features.answer.includes('\n•'));assert.equal(first.target,undefined)});
 test(`${l}: definition not confused with troubleshooting`,()=>{const def=guide(c,l),fix=guide(d,l);assert.equal(def.kind,'crmDefinition');assert.equal(def.target,undefined);assert.match(def.answer,/Bitrix24/);assert.equal(fix.kind,'crm');assert.equal(fix.target,'/applications');});
}
test('identity, gratitude and farewell stay on fast path',()=>{for(const [q,k] of [['Sən kimsən və mənə nə kömək edə bilərsən?','identity'],['Çox sağ ol, köməyin dəydi.','thanks'],['[ ] Hələlik, sonra danışarıq.','bye']])assert.equal(guide(q,'az')?.kind,k,q)});
test('private record request still falls through',()=>{for(const q of ['My active policies','Hadisələrimi göstər','Franşiza nədir?','name@example.com'])assert.equal(guide(q,'az'),null)});
