'use strict';
const line = require('@line/bot-sdk');
const crypto = require('crypto');
const joyzo = require('./joyzo.min');
// const moment = require('moment');
const moment = require('moment-timezone');
const Holiday = ['日','月','火','水','木','金','土']

const client = new line.Client({channelAccessToken: process.env.ACCESSTOKEN});
exports.handler = function (event, context, callback) {
 let signature = crypto.createHmac('sha256', process.env.CHANNELSECRET).update(event.body).digest('base64');
 let checkHeader = (event.headers || {})['x-line-signature'];
//  let checkHeader = (event.headers || {})['X-Line-Signature'];
 let body = JSON.parse(event.body);
 let message = '';
 if (signature === checkHeader) {
  if (body.events[0].replyToken === '00000000000000000000000000000000') { //接続確認エラー回避
   let lambdaResponse = {
    statusCode: 200,
    headers: { "X-Line-Status" : "OK"},
    body: '{"result":"connect check"}'
   };
   context.succeed(lambdaResponse);
  } else {
    detaCreate(body);
  }
 }else{
  console.log('署名認証エラー');
 }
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
  function detaCreate(body) {
    console.log(body.events[0])
    var reqList = [];
    // // メニュー情報
    var orderOffset = 0;
    if (body.events[0].postback) {
      var data = body.events[0].postback.data;
      if (data.indexOf('menuSee') > -1) {
        var offset = data.split('&offset=')[1];
        orderOffset += Number(offset);
      }
    }
    // // 注文履歴
    // // var startDate = moment().add(-30, 'm').format('YYYY-MM-DDTHH:mm:ss');
    // var startDate = moment().add(-30, 'minutes').format('YYYY-MM-DDTHH:mm:ssz');
    // reqList.push(joyzo.getRecords(
    //   {
    //     domain: process.env.SUB_DOMAIN,
    //     headers:{
    //       'X-Cybozu-API-Token': process.env.API_TOKEN_ORDER
    //     }
    //   }
    //   , process.env.APP_ID_ORDER, 'LINEID="'+ body.events[0].source.userId  +'" and 予約ステータス in ("カート") and 作成日時 > "'+startDate+'" and 合計個数 > "0" order by 作成日時 desc' , 1, 0, []))
    // メッセージ履歴
    reqList.push(joyzo.getRecords(
      {
        domain: process.env.SUB_DOMAIN,
        headers:{
          'X-Cybozu-API-Token': process.env.API_TOKEN_MESSAGE
        }
      }
      ,  process.env.APP_ID_MESSAGE, 'LINEID="'+ body.events[0].source.userId  +'" and 特殊キー != ""  order by 作成日時 desc' , 10, 0, []))

    // ユーザー情報
    reqList.push(joyzo.getRecords(
      {
        domain: process.env.SUB_DOMAIN,
        headers:{
          'X-Cybozu-API-Token': process.env.API_TOKEN_IDINFO
        }
      }
      , process.env.APP_ID_IDINFO, 'LINEID="'+ body.events[0].source.userId  +'"' , 10, 0, []))

    //人員情報の取得
    // reqList.push(joyzo.getRecords(
    //   {
    //     domain: process.env.SUB_DOMAIN,
    //     headers:{
    //       'X-Cybozu-API-Token': process.env.API_TOKEN_HR_INFO
    //     }
    //   }
    //   , process.env.APP_ID_HR_INFO, 'LINEID="'+ body.events[0].source.userId  +'"' , 1, 0, []))
    // reqList.push(joyzo.getRecords(
    //   {
    //     domain: process.env.SUB_DOMAIN,
    //     headers:{
    //       'X-Cybozu-API-Token': process.env.API_TOKEN_MENU
    //     }
    //   }
    //   , process.env.APP_ID_MENU, '有効 in ("有効") order by 表示順 asc', 9, orderOffset, []))
  
    // reqList.push(joyzo.getRecords(
    //   {
    //     domain: process.env.SUB_DOMAIN,
    //     headers:{
    //       'X-Cybozu-API-Token': process.env.API_TOKEN_BASEINFO
    //     }
    //   }
    //   , process.env.APP_ID_BASEINFO, '', null, 0, []))

    // if (body.events[0].postback) {
    //   var data = body.events[0].postback.data;
    //   if (data.indexOf('Ordering') > -1) {
    //     var reng = data.split('&reng=')[1];
    //     if (reng == 'Before') {
    //       reqList.push(joyzo.getRecords(
    //         {
    //           domain: process.env.SUB_DOMAIN,
    //           headers:{
    //             'X-Cybozu-API-Token': process.env.API_TOKEN_ORDER
    //           }
    //         }
    //         ,  process.env.APP_ID_ORDER, 'LINEID="'+ body.events[0].source.userId  +'" and 予約ステータス in ("カート") and 作成日時 > "'+startDate+'"  and 合計個数 > "0" order by 受取日 desc' , 1, 0, []))
    //     } else if (reng == 'After') {
    //       reqList.push(joyzo.getRecords(
    //         {
    //           domain: process.env.SUB_DOMAIN,
    //           headers:{
    //             'X-Cybozu-API-Token': process.env.API_TOKEN_ORDER
    //           }
    //         }
    //         ,  process.env.APP_ID_ORDER, 'LINEID="'+ body.events[0].source.userId  +'" and 予約ステータス in ("予約確定") and 支払いステータス in ("未決済") order by 受取日 desc' , 10, 0, []))
    //     } else if (reng == 'Received') {
    //       reqList.push(joyzo.getRecords(
    //         {
    //           domain: process.env.SUB_DOMAIN,
    //           headers:{
    //             'X-Cybozu-API-Token': process.env.API_TOKEN_ORDER
    //           }
    //         }
    //         ,  process.env.APP_ID_ORDER, 'LINEID="'+ body.events[0].source.userId  +'" and 予約ステータス in ("予約確定") and 支払いステータス in ("決済済") order by 受取日 desc' , 10, 0, []))
    //     }
    //   } else if (data.indexOf('DesiredDate') > -1) {
    //     var tmpDate = '';
    //     if (body.events[0].postback.params) {
    //       tmpDate = body.events[0].postback.params.date
    //     } else {
    //       tmpDate = data.split('&date=')[1]
    //     }
    //     reqList.push(joyzo.getRecords(
    //       {
    //         domain: process.env.SUB_DOMAIN,
    //         headers:{
    //           'X-Cybozu-API-Token': process.env.API_TOKEN_ORDER
    //         }
    //       }
    //       ,  process.env.APP_ID_ORDER, '受取日 = "'+ tmpDate+'" and 予約ステータス in ("予約確定") and 支払いステータス in ("未決済") and キャンセル not in("キャンセル") order by 受取日 desc' , null, 0, []))
    //     // リミット用
    //     reqList.push(joyzo.getRecords(
    //       {
    //         domain: process.env.SUB_DOMAIN,
    //         headers:{
    //           'X-Cybozu-API-Token': process.env.API_TOKEN_MENU_LIMIT
    //         }
    //       }
    //       ,  process.env.APP_ID_MENU_LIMIT, '対象日付 = "'+ tmpDate+'"' , 1, 0, []))
    //   }
    // }
    
    return joyzo.Promise.all(reqList)
    .then(function (resp) {
      // var menuList = resp[0].records;
      // var orderList = resp[1].records;
      // var baseList = resp[4].records;
      var messegeList = resp[0].records;
      var userList = resp[1].records;
      // var hrInfoList = resp[2].records;
      // var menuList = resp[3].records;
      let columnsProduct = [];
      let postList = [];
      var postObj = {
        LINEID:{value:body.events[0].source.userId},
        トークン:{value:body.events[0].replyToken},
        カテゴリ:{value:''},
        text:{value:''},
        特殊キー:{value:''}
      };
      console.log('menuList')
      console.log(messegeList)
      console.log(userList)
      if (body.events[0].postback) {
        console.log('type:postback')
        console.log(body.events[0])
        var data = body.events[0].postback.data;
        postObj.text.value = JSON.stringify(body.events[0].postback)
        if (data.indexOf('cartcancel') > -1) {
          console.log('cartcancel')
          postObj.カテゴリ.value = 'キャンセル';
          message = {
            'type': 'text',
            'text': 'キャンセルしました'
          }
        } else if (data.indexOf('menuSee') > -1) {
          console.log('menuSee')
        }
      } else if (!userList.length) {
        message = {
          'type': 'template',
          "altText": "基本情報がありません",
          'template':{
            "type": "buttons",
            // "title": "基本情報がありません",
            "text": "利用者情報がされていません。登録をお願いします",
            "actions": [
              {
                "type":"uri",
                "label": "登録する",
                "uri": `${process.env.USER_REGISTRATION_FORM_BASE_URL}?key=${process.env.USER_REGISTRATION_FORM_KEY}&${process.env.USER_REGISTRATION_FORM_FIELD}=${body.events[0].source.userId}`,
                "altUri": {
                  "desktop": `${process.env.USER_REGISTRATION_FORM_BASE_URL}?key=${process.env.USER_REGISTRATION_FORM_KEY}&${process.env.USER_REGISTRATION_FORM_FIELD}=${body.events[0].source.userId}`,
                  }
              }
            ]
            // "type": "confirm",
            // "text": "利用者情報が登録されていません。登録をお願いします",
            // "actions": [
            //   {
            //     "type":"uri",
            //     "label": "登録する",
            //     "uri": `${process.env.USER_REGISTRATION_FORM_BASE_URL}?key=${process.env.USER_REGISTRATION_FORM_KEY}&${process.env.USER_REGISTRATION_FORM_FIELD}=${body.events[0].source.userId}`,
            //     "altUri": {
            //       "desktop": `${process.env.USER_REGISTRATION_FORM_BASE_URL}?key=${process.env.USER_REGISTRATION_FORM_KEY}&${process.env.USER_REGISTRATION_FORM_FIELD}=${body.events[0].source.userId}`,
            //       }
            //   },
            //   {
            //     "type": "postback",
            //     "label": "キャンセル",
            //     "data": "action=cartcancel"
            //   }
            // ]
          }
        };
      } else if (body.events[0].message) {
        console.log('type:message')
        console.log(body.events[0])
        let text = body.events[0].message.text;
        if (text.indexOf('ご自身の登録情報が閲覧可能です。') >= 0) {
          console.log('商品の一覧')
          message = {
            "type": "flex",
            "altText": "情報共有",
            "contents": {
              "type": "carousel",
              "contents": []
            }
          };
        } else {
          var token = process.env.API_TOKEN_MESSAGE_HISTORY+','+process.env.API_TOKEN_IDINFO;
          console.log('送信')
          joyzo.postRecord(
            {
              domain: process.env.SUB_DOMAIN,
              headers:{
                'X-Cybozu-API-Token': token
              }
            }
            , {app: process.env.APP_ID_MESSAGE_HISTORY}, {
              ユーザー検索:{value:body.events[0].source.userId},
              送受信:{value:'受信'},
              text:{value:text}
            }).catch((err) => {
              console.log('エラー')
              console.log(err)
              console.log(err.errorMessage)
            })

        }

      //   postObj.text.value = JSON.stringify(body.events[0].message)
      //   if (text == '出勤予定の登録') {
      //     var hrID = hrInfoList[0].カレンダー用人員ユニークキー.value;
      //     message = {
      //       'type': 'template',
      //       "altText": "出勤予定の登録",
      //       'template':{
      //         "type": "confirm",
      //         "text": "出勤予定の登録をおこないますか？",
      //         "actions": [
      //           {
      //             "type":"uri",
      //             "label": "登録する",
      //             "uri": process.env.SHIFT_SET+encodeURIComponent(hrID),
      //             "altUri": {
      //               "desktop": process.env.SHIFT_SET+encodeURIComponent(hrID),
      //               }
      //           },
      //           {
      //             "type": "postback",
      //             "label": "キャンセル",
      //             "data": "action=cartcancel"
      //           }
      //         ]
      //       }
      //     };
      //   } else if (text == '出勤予定の確認') {
      //     var hrID = hrInfoList[0].カレンダー用人員ユニークキー.value;
      //     message = {
      //       'type': 'template',
      //       "altText": "出勤情報の確認",
      //       'template':{
      //         "type": "confirm",
      //         "text": "出勤情報の確認をおこないますか？",
      //         "actions": [
      //           {
      //             "type":"uri",
      //             "label": "確認する",
      //             "uri": process.env.SHIFT_SET+encodeURIComponent(hrID)+'&show=1',
      //             "altUri": {
      //               "desktop": process.env.SHIFT_SET+encodeURIComponent(hrID)+'&show=1',
      //               }
      //           },
      //           {
      //             "type": "postback",
      //             "label": "キャンセル",
      //             "data": "action=cartcancel"
      //           }
      //         ]
      //       }
      //     };
      //   }
      }
      var token = process.env.API_TOKEN_MESSAGE+','+process.env.API_TOKEN_IDINFO;
      joyzo.postRecords(
        {
          domain: process.env.SUB_DOMAIN,
          headers:{
            'X-Cybozu-API-Token': token
          }
        }
        ,{app:process.env.APP_ID_MESSAGE},[postObj]);
        
      if (postList.length) {
        console.log('受注リストに追加');
        joyzo.Promise.all(postList)
      }
      if (message) {
        sendLine(body, message);
      }
    }).catch((err) => {
      console.log('エラー')
      console.log(err)
      console.log(err.errorMessage)
    })
  }
};