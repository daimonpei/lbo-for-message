'use strict';
const joyzo = require('./joyzo.min');
var url = 'https://ey64b02wke.execute-api.ap-northeast-1.amazonaws.com/prod/authProxy';
var method = 'GET';
var headers = {
  'x-api-key': 'Q7fJwtAmun6Kbber3wExH7Y5Pp0AqmpW4Ht8k7mY',
};
var status_code = 200;
console.log('1')
joyzo.sendRequest(url, method, headers, {}, status_code)
.then((response) => {
  console.log(response)
  var tmpJson = JSON.parse(response);
  console.log(tmpJson.basic_user)
  console.log(tmpJson.basic_pwd)
  var string = new Buffer.from(tmpJson.basic_user+':'+tmpJson.basic_pwd).toString("base64")
  console.log(string)
})