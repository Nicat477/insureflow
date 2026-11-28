import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const frontend = resolve(root, 'frontend')
const manifest = resolve(frontend, 'android/app/src/main/AndroidManifest.xml')
if (!existsSync(manifest)) throw Error('Run pnpm exec cap add android in frontend first.')
let xml = readFileSync(manifest, 'utf8')
const filter = `<intent-filter>\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="com.insureflow.demo" android:host="auth" android:path="/callback" />\n            </intent-filter>`
if (!xml.includes('android:scheme="com.insureflow.demo" android:host="auth" android:path="/callback"')) {
  if (!xml.includes('</activity>')) throw Error('Unexpected Android manifest; check MainActivity manually.')
  xml = xml.replace('</activity>', filter + '\n        </activity>')
}
if (/android:allowBackup="[^"]*"/.test(xml)) xml = xml.replace(/android:allowBackup="[^"]*"/, 'android:allowBackup="false"')
else xml = xml.replace('<application', '<application android:allowBackup="false"')
writeFileSync(manifest, xml)
const assets = resolve(frontend, 'assets'); mkdirSync(assets, { recursive: true })
copyFileSync(resolve(frontend, 'public/images/insureflow.svg'), resolve(assets, 'logo.svg'))
console.log('Android callback and icon source ready. Run capacitor-assets generate --android and cap sync android.')
