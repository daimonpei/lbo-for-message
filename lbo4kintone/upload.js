#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// 環境設定ファイルのパスを設定
const envFile = process.env.NODE_ENV === 'production' 
  ? '../../config/environments/prod.env'
  : process.env.NODE_ENV === 'stage'
  ? '../../config/environments/stage.env'
  : '../../config/environments/dev.env';

// 環境設定ファイルを読み込み
if (fs.existsSync(path.resolve(__dirname, envFile))) {
  const envContent = fs.readFileSync(path.resolve(__dirname, envFile), 'utf8');
  envContent.split('\n').forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine && !trimmedLine.startsWith('#')) {
      const [key, ...valueParts] = trimmedLine.split('=');
      if (key && valueParts.length > 0) {
        process.env[key] = valueParts.join('=');
      }
    }
  });
}

// 環境変数の確認
const requiredEnvVars = ['KINTONE_USERNAME', 'KINTONE_PASSWORD', 'KINTONE_DOMAIN'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ 必要な環境変数が設定されていません:');
  missingVars.forEach(varName => {
    console.error(`   - ${varName}`);
  });
  console.error('\n📝 環境設定ファイルを確認してください:');
  console.error(`   ${envFile}`);
  process.exit(1);
}

// Chromeのパスを設定
process.env.PUPPETEER_EXECUTABLE_PATH = process.env.PUPPETEER_EXECUTABLE_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

console.log('🚀 Kintoneプラグインのアップロードを開始します...');
console.log(`📧 ユーザー: ${process.env.KINTONE_USERNAME}`);
console.log(`🌐 URL: https://${process.env.KINTONE_DOMAIN}`);

// kintone-plugin-uploaderを実行
const uploader = spawn('kintone-plugin-uploader', [
  'plugin.zip',
  '--base-url', `https://${process.env.KINTONE_DOMAIN}`,
  '--username', process.env.KINTONE_USERNAME,
  '--password', process.env.KINTONE_PASSWORD,
  '--watch',
  '--waiting-dialog-ms', '5000'
], {
  stdio: 'inherit',
  env: process.env
});

uploader.on('close', (code) => {
  if (code === 0) {
    console.log('✅ アップロードが完了しました！');
  } else {
    console.error(`❌ アップロードが失敗しました (終了コード: ${code})`);
  }
  process.exit(code);
});

uploader.on('error', (err) => {
  console.error('❌ アップローダーの実行に失敗しました:', err.message);
  process.exit(1);
});
