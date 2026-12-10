import test from 'node:test';
import assert from 'node:assert/strict';
import { turnstileConfig } from './turnstile-config.mjs';
test('existing auth configuration unaffected when site key absent',()=>assert.deepEqual(turnstileConfig({}),{}));
test('only the public site key is returned',()=>assert.deepEqual(turnstileConfig({TURNSTILE_SITE_KEY:'0x4AAAAAAAexampleKey',TURNSTILE_SECRET_KEY:'never-return'}),{turnstileSiteKey:'0x4AAAAAAAexampleKey'}));
test('invalid and test keys fail closed',()=>{for(const key of ['https://example.com','1x00000000000000000000AA','bad key','short']) assert.throws(()=>turnstileConfig({TURNSTILE_SITE_KEY:key}));});
