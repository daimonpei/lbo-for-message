// トリガーチェック機能のテスト
const { messageSets } = require('./dist/constants');
const { checkMessageSetTrigger } = require('./dist/utils/conversationManager');

console.log('Available message sets:', Object.keys(messageSets));
console.log('Message sets content:', JSON.stringify(messageSets, null, 2));

// テストケース
const testCases = [
  '問合せ',
  '問い合わせ',
  '問い合せ',
  '問合わせ',
  '問合',
  'こんにちは',
  'テスト'
];

testCases.forEach(text => {
  console.log(`\nTesting: "${text}"`);
  const result = checkMessageSetTrigger(text, messageSets);
  console.log(`Result: ${result}`);
}); 