'use strict';

// 環境変数の設定と検証
const requiredEnvVars = [
  'LINE_ACCESS_TOKEN',
  'LINE_CHANNEL_SECRET'
];

// 必須環境変数のチェック
function validateEnvironment() {
  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

// 環境設定オブジェクト
const config = {
  line: {
    accessToken: process.env.LINE_ACCESS_TOKEN,
    channelSecret: process.env.LINE_CHANNEL_SECRET
  },
  aws: {
    region: process.env.AWS_REGION || 'ap-northeast-1'
  }
};

module.exports = {
  config,
  validateEnvironment
}; 