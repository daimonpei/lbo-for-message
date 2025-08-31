'use strict';
const line = require('@line/bot-sdk');
const crypto = require('crypto');
const joyzo = require('./joyzo.min');
// const moment = require('moment');
const moment = require('moment-timezone');
const Holiday = ['日','月','火','水','木','金','土']

const client = new line.Client({channelAccessToken: process.env.ACCESSTOKEN});
exports.handler = function (event, context, callback) {
 let body = JSON.parse(event.body);
//  let body = event.body;
  detaCreate(body);
  function sendLine(body, message) {
    console.log('sendLine')
    client.replyMessage(body.events[0].replyToken, message)
    .then((response) => { 
     let lambdaResponse = {
      statusCode: 200,
      headers: { "X-Line-Status" : "OK"},
      body: '{"result":"completed"}'
     };
     context.succeed(lambdaResponse);
    }).catch((err) => {
     console.log(err)
     console.log(err.originalError.response)
     console.log(err.originalError.response.headers)
     console.log(err.originalError.response.config)
     console.log(err.originalError.response.request)
     console.log(err.originalError.response.data)
     });
  }

  function pushLine(lineId, message) {
    console.log('pushLine')
    // client.pushMessage({to:lineId,messages:[message]})
    console.log('lineId'+lineId)
    console.log('message'+message)
    client.pushMessage(lineId,message)
    .then((response) => { 
     let lambdaResponse = {
      statusCode: 200,
      headers: { "X-Line-Status" : "OK"},
      body: '{"result":"completed"}'
     };
     context.succeed(lambdaResponse);
    }).catch((err) => {
     console.log(err)
     console.log(err.originalError.response)
     console.log(err.originalError.response.headers)
     console.log(err.originalError.response.config)
     console.log(err.originalError.response.request)
     console.log(err.originalError.response.data)
     });
  }

  function pushLines(lineIds, message,index) {
    console.log('pushLines')
    // client.pushMessage({to:lineId,messages:[message]})
    console.log('lineId:'+lineIds[index])
    console.log('message:'+message)
    client.pushMessage(lineIds[index],message)
    .then((response) => { 
      index++;
      if (lineIds.length > index) {
        return pushLines(lineIds, message,index);
      }
      let lambdaResponse = {
      statusCode: 200,
      headers: { "X-Line-Status" : "OK"},
      body: '{"result":"completed"}'
     };
     context.succeed(lambdaResponse);
    }).catch((err) => {
     console.log(err)
     console.log(err.originalError.response)
     console.log(err.originalError.response.headers)
     console.log(err.originalError.response.config)
     console.log(err.originalError.response.request)
     console.log(err.originalError.response.data)
     });
  }
  function detaCreate(body) {
    console.log(body)
    var message = {};
    if (body.lineId.length) {
      pushLines(body.lineId,body.message,0)
    }
  }
};