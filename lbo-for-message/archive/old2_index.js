'use strict';
const line = require('@line/bot-sdk');
const crypto = require('crypto');
const joyzo = require('./joyzo.min');
const moment = require('moment');

// const messTypeProduct = {
//   商品:{
//     '鴨のロースト[1000PT]':{
//       URL:'https://dl.dropboxusercontent.com/s/ar7yr1f80v1wbw8/%E5%95%86%E5%93%811.jpg?dl=0',
//       応答内容:
//         {
//             "type": "message",
//             "label": "鴨のロースト",
//             "text": "鴨のロースト[1000PT]の詳細をみる"
//         }
//     },
//     '西村シェフのフルコース[3500PT]':{
//       URL:'https://dl.dropboxusercontent.com/s/78rgruwtnirae69/%E5%95%86%E5%93%812.jpg?dl=0',
//       応答内容:
//         {
//             "type": "message",
//             "label": "西村シェフのフルコース",
//             "text": "西村シェフのフルコース[3500PT]の詳細をみる"
//         }
//     },
//     '渡り蟹のパスタ[1000PT]':{
//       URL:'https://dl.dropboxusercontent.com/s/ko16qeytmt4sqhq/%E5%95%86%E5%93%813.jpg?dl=0',
//       応答内容:
//         {
//             "type": "message",
//             "label": '渡り蟹のパスタ',
//             "text": "渡り蟹のパスタ[1000PT]の詳細をみる"
//         }
//     },
//     'ドラム缶風呂体験[800PT]':{
//       URL:'https://dl.dropboxusercontent.com/s/8dblz43mch786z7/%E9%A2%A8%E5%91%82.jpg?dl=0',
//       応答内容:
//         {
//             "type": "message",
//             "label": "ドラム缶風呂体験",
//             "text": "ドラム缶風呂体験[800PT]の詳細をみる"
//         }
//     },        
//   }
// }
const apiToken = {
  784:'eZVNUPjSZKf2LGkbas4CrTZSVHn5DsskVFt3Q5YF',
  785:'ZcCqK4mthvFBs6kt4HhGDpShCDCtZ7Oe98gijkfb',
  786:'3kT71zPVCsqJAkaIzgnYdxZW5BJJje9Xqv9PJBeL',
  788:'TZI0uxUjhGtmwaqJUqLUQseqWuJ5uD5zZYYyjGHb',
  783:'17MHOmunEjxvEns8FojrpuH6w0UDQoijDOujpoAL'
  
}
// const messType39 = {
//   システム３９:{
//       について:{
//         URL:'https://dl.dropboxusercontent.com/s/8ggcm6h46q74v6m/system39-step2.png',
//         応答内容:
//           {
//             "type": "uri",
//             "label": "システム３９について",
//             "uri": "https://www.joyzo.co.jp/service/system39"
//           }
//       },
//       の事例:{
//         URL:'https://dl.dropboxusercontent.com/s/rlzcz3wyufldi1h/system39-step3.png',
//         応答内容:
//           {
//               "type": "uri",
//               "label": "システム３９の事例",
//               "uri": "https://www.joyzo.co.jp/case"
//             }
//       },
//       の予約:{
//         URL:'https://dl.dropboxusercontent.com/s/n02sazuvwkhnwih/system39.png',
//         応答内容:
//           {
//               "type": "message",
//               "label": "システム３９の予約",
//               "text": "予約（システム39）"
//           }
//       }
//   }
// }
// const dateType39 = {
//   システム39の候補日:{
//       '20-01-07':{
//         // URL:'https://dl.dropboxusercontent.com/s/ju7x794fkhashea/hand.png',
//         候補日:[
//           {
//               "type": "message",
//               "label": "2020年1月7日 10時-12時",
//               "text": "2020-01-07 10-12:00(システム39予約)"
//           },
//           {
//               "type": "message",
//               "label": "2020年1月7日 14時-16時",
//               "text": "2020-01-07 14-16:00(システム39予約)"
//           },
//         ]
//       },
//       '20-01-08':{
//         // URL:'https://dl.dropboxusercontent.com/s/ju7x794fkhashea/hand.png',
//         候補日:[
//           {
//               "type": "message",
//               "label": "2020年1月8日 10時-12時",
//               "text": "2020-01-08 10-12:00(システム39予約)"
//           },
//           {
//             "type": "message",
//             "label": "2020年1月8日 14時-16時",
//             "text": "2020-01-08 14-16:00(システム39予約)"
//           },
//           // {
//           //     "type": "message",
//           //     "label": "20-01-08 16-18:00",
//           //     "text": "20-01-07 16-18:00(39予約)"
//           // },
//         ]
//       },
//       '20-01-10':{
//         // URL:'https://dl.dropboxusercontent.com/s/ju7x794fkhashea/hand.png',
//         候補日:[
//           {
//               "type": "message",
//               "label": "2020年1月10日 10時-12時",
//               "text": "2020-01-10 10-12:00(システム39予約)"
//           },
//           {
//             "type": "message",
//             "label": "2020年1月10日 14時-16時",
//             "text": "2020-01-10 14-16:00(システム39予約)"
//         },
//       ]
//       },
//   }
// }



const client = new line.Client({channelAccessToken: process.env.ACCESSTOKEN});
exports.handler = function (event, context, callback) {
 let signature = crypto.createHmac('sha256', process.env.CHANNELSECRET).update(event.body).digest('base64');
 let checkHeader = (event.headers || {})['X-Line-Signature'];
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
    detaCreate('a');
    if (body.events[0].postback) {
      console.log('postback')
      console.log(body.events[0])
      var data = body.events[0].postback.data;
      if (data.indexOf('incart') > -1) {
        console.log('incart')
        // message = {
        //   'type': 'text',
        //   'text': '必要な個数を入力してください'
        // }
        message = {
          "type": "text",
          "text": "必要な個数を選択してください(10個以上は数字で入力してください)",
          "quickReply": {
            "items": [
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "1",
                    "text": "数量：1"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "2",
                    "text": "数量：2"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "3",
                    "text": "数量：3"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "4",
                    "text": "数量：4"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "5",
                    "text": "数量：5"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "6",
                    "text": "数量：6"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "7",
                    "text": "数量：7"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "8",
                    "text": "数量：8"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "9",
                    "text": "数量：9"
                }
              },
              {
                "type": "action",
                "action": {
                    "type": "message",
                    "label": "10",
                    "text": "数量：10"
                }
              },
            ]
          }
        }
        // message = {
        //   "type": "text",
        //   "text": "必要な個数を入力してください",
        //   "quickReply": {
        //     "items": [
        //       {
        //           "type": "action",
        //           "action": {
        //               "type": "message",
        //               "label": "10:00",
        //               "text": "受取時間：10:00"
        //           }
        //       },
        //       {
        //         "type": "action",
        //         "action": {
        //             "type": "message",
        //             "label": "10:30",
        //             "text": "受取時間：10:30"
        //         }
        //       },
        //       {
        //         "type": "action",
        //         "action": {
        //             "type": "message",
        //             "label": "11:00",
        //             "text": "受取時間：11:00"
        //         }
        //       },
        //       {
        //         "type": "action",
        //         "action": {
        //             "type": "message",
        //             "label": "11:30",
        //             "text": "受取時間：11:30"
        //         }
        //       },
        //       {
        //         "type": "action",
        //         "action": {
        //             "type": "message",
        //             "label": "12:30",
        //             "text": "受取時間：12:00"
        //         }
        //       },
        //       {
        //           "type": "action",
        //           "action": {
        //               "type": "datetimepicker",
        //               "label": "日時選択",
        //               "data": "action=datetemp&selectId=1",
        //               "mode": "date"
        //           }
        //       }
        //     ]
        //   }
        // }
      } else if (data.indexOf('putcart') > -1) {
        message = {
          'type': 'template',
          "altText": "カートに追加しました",
          'template':{
            "type": "carousel",
            // "thumbnailImageUrl": resp.records[i].画像のリンク.value,
            'columns':[
              {
                "title": 'カートに追加しました',
                "text": '次の操作を選んでください',
                "actions": [
                  {
                    "type": "message",
                    "label": '予約を続ける',
                    "text": "商品の一覧を表示します"
                  },
                  {
                    "type": "postback",
                    "label": '予約を確定する',
                    "data": "action=ReservationConfirmation"
                  },
                  {
                    "type": "postback",
                    "label": "キャンセルする",
                    "data": "action=cartcancel"
                  }
                ]
              }
            ]
          }
        };
        
      } else if (data.indexOf('cartcancel') > -1) {
        message = {
          'type': 'text',
          'text': 'キャンセルしました'
        }
      } else if (data.indexOf('DesiredDate') > -1) {
        var tmpDate = '';
        if (body.events[0].postback.params) {
          tmpDate = body.events[0].postback.params.date
        } else {
          tmpDate = data.split('&date=')[1]
        }
        message = {
          'type': 'text',
          'text': tmpDate+'で予約します'
        }
      } else if (data.indexOf('ReservationConfirmation') > -1) {
        message = {
          "type": "text",
          "text": "受け取り希望日を選択してください",
          "quickReply": {
            "items": [
              {
                "type": "action",
                "action": {
                    "type": "postback",
                    "label": "明日",
                    "data": "action=DesiredDate&date="+moment().add('d',1).format('YYYY-MM-DD'),
                  }
              },
              {
                "type": "action",
                "action": {
                  "type": "postback",
                  "label": "明後日",
                  "data": "action=DesiredDate&date="+moment().add('d',2).format('YYYY-MM-DD'),
                }
             },
              {
                  "type": "action",
                  "action": {
                      "type": "datetimepicker",
                      "label": "日時選択",
                      "data": "action=DesiredDate",
                      "mode": "date"
                  }
              }
            ]
          }
        }
      }
      if (message) {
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
    } else if (body.events[0].message) {
      console.log(body.events[0])
      let text = body.events[0].message.text;
      let columnsProduct = [];

      var conf = {
        domain: 'c17f1.cybozu.com',
        headers:{
          'X-Cybozu-API-Token': apiToken[784]
        }
      }
      joyzo.getRecords(conf, 784, '', null, 0, [])
      .then(function (resp) {
        if (text.indexOf('注文する') >= 0) {
          // ポイントの返信
          var point = body.events[0].message.id.substr(body.events[0].message.id.length-4,4);
          message = {
            "type":"uri",
            "label": "注文する",
            "uri": "https://www.qloba.com/forms/5148",
            "altUri": {
              "desktop" : "https://www.qloba.com/forms/5148"
            }
          }
        } else if (text.indexOf('商品の一覧を表示します') >= 0) {
          // 商品の一覧返信
          for (var i = 0;i<resp.records.length;i++) {
            var cal = {
              "thumbnailImageUrl": resp.records[i].画像のリンク.value,
              "title": resp.records[i].タイトル.value,
              "text": resp.records[i].タイトル.value+':'+resp.records[i].料金.value+'円',
              "actions": [
                {
                  "type": "postback",
                  "label": "カート追加する",
                  "data": "action=incart&itemid="+resp.records[i].商品ID.value
                },
                {
                  "type": "postback",
                  "label": "別の商品をみる",
                  "data": "action=cartBack&itemid="+resp.records[i].商品ID.value
                }
              ]
            }
            columnsProduct.push(cal);
          }

          message = {
            'type': 'template',
            "altText": "商品一覧",
            'template':{
              "type": "carousel",
              // "type": "image_carousel",
              "columns": columnsProduct
              }
            };

        } else if (text.indexOf('数量：') >= 0 || Number(text)) {
          console.log('注文数量の算出')
          // kintone からのデータを取得する
          // 個数が空欄のもの＆注文の最新のレコードを対象
          var num = 0
          if (Number(text)) {
            num = Number(text)
          } else {
            num = text.split('：')[1]
          }
          message = {
            'type': 'template',
            "altText": "カートにいれる",
            'template':{
              "type": "confirm",
              "text": num+"個をカートに追加しますか？",
              "actions": [
                {
                  "type": "postback",
                  "label": "追加する",
                  "data": "action=putcart"
                },
                {
                  "type": "postback",
                  "label": "キャンセル",
                  "data": "action=cartcancel"
                }
              ]
            }
          };

        }
        if (message) {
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
      })
    }
  }
 }else{
  console.log('署名認証エラー');
 }
  function sendLine(body, message) {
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
    // メニュー情報
    reqList.push(joyzo.getRecords(
      {
        domain: 'c17f1.cybozu.com',
        headers:{
          'X-Cybozu-API-Token': apiToken[784]
        }
      }
      , 784, '', null, 0, []))
    // 注文履歴
    reqList.push(joyzo.getRecords(
      {
        domain: 'c17f1.cybozu.com',
        headers:{
          'X-Cybozu-API-Token': apiToken[785]
        }
      }
      , 785, 'LINEID="'+ body.events[0].source.userId  +'" and 予約ステータス in ("カート") order by 作成日付 desc' , null, 0, []))
    // メッセージ履歴
    reqList.push(joyzo.getRecords(
      {
        domain: 'c17f1.cybozu.com',
        headers:{
          'X-Cybozu-API-Token': apiToken[788]
        }
      }
      , 788, 'LINEID="'+ body.events[0].source.userId  +'" and 特殊キー != "" order by 作成日付 desc' , null, 10, []))
    // // 企業情報
    // reqList.push(joyzo.getRecords(
    //     {
    //       domain: 'c17f1.cybozu.com',
    //       headers:{
    //         'X-Cybozu-API-Token': apiToken[786]
    //       }
    //     }
    //     , 786, '', null, 0, []))
  
    return joyzo.Promise.all(reqList)
    // joyzo.getRecords(conf, 784, '', null, 0, [])
    .then(function (resp) {
      var menuList = resp[0].records;
      var orderList = resp[1].records;
      var messegeList = resp[2].records;
      let text = body.events[0].message.text;
      let columnsProduct = [];
      var postObj = {
        LINE検索:{valeu:body.events[0].source.userId},
        トークン:{valeu:body.events[0].source.replyToken},
        id:{valeu:body.events[0].message.id},
        text:{valeu:''},
        特殊キー:{valeu:''}
      };
      if (body.events[0].postback) {
        console.log('type:postback')
        console.log(body.events[0])
        var data = body.events[0].postback.data;
        postObj.text.value = JSON.stringify(body.events[0].postback)
        if (data.indexOf('incart') > -1) {
          console.log('incart')
          message = {
            "type": "text",
            "text": "必要な個数を選択してください(10個以上は数字で入力してください)",
            "quickReply": {
              "items": [
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "1",
                      "text": "数量：1"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "2",
                      "text": "数量：2"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "3",
                      "text": "数量：3"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "4",
                      "text": "数量：4"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "5",
                      "text": "数量：5"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "6",
                      "text": "数量：6"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "7",
                      "text": "数量：7"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "8",
                      "text": "数量：8"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "9",
                      "text": "数量：9"
                  }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "message",
                      "label": "10",
                      "text": "数量：10"
                  }
                },
              ]
            }
          }
        } else if (data.indexOf('putcart') > -1) {
          console.log('putcart')
          message = {
            'type': 'template',
            "altText": "カートに追加しました",
            'template':{
              "type": "carousel",
              // "thumbnailImageUrl": resp.records[i].画像のリンク.value,
              'columns':[
                {
                  "title": 'カートに追加しました',
                  "text": '次の操作を選んでください',
                  "actions": [
                    {
                      "type": "message",
                      "label": '予約を続ける',
                      "text": "商品の一覧を表示します"
                    },
                    {
                      "type": "postback",
                      "label": '予約を確定する',
                      "data": "action=ReservationConfirmation"
                    },
                    {
                      "type": "postback",
                      "label": "キャンセルする",
                      "data": "action=cartcancel"
                    }
                  ]
                }
              ]
            }
          };
        } else if (data.indexOf('cartcancel') > -1) {
          console.log('cartcancel')
          message = {
            'type': 'text',
            'text': 'キャンセルしました'
          }
        } else if (data.indexOf('DesiredDate') > -1) {
          console.log('DesiredDate')
          var tmpDate = '';
          if (body.events[0].postback.params) {
            tmpDate = body.events[0].postback.params.date
          } else {
            tmpDate = data.split('&date=')[1]
          }
          message = {
            'type': 'text',
            'text': tmpDate+'で予約します'
          }
        } else if (data.indexOf('ReservationConfirmation') > -1) {
          console.log('ReservationConfirmation')
          message = {
            "type": "text",
            "text": "受け取り希望日を選択してください",
            "quickReply": {
              "items": [
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "明日",
                      "data": "action=DesiredDate&date="+moment().add('d',1).format('YYYY-MM-DD'),
                    }
                },
                {
                  "type": "action",
                  "action": {
                    "type": "postback",
                    "label": "明後日",
                    "data": "action=DesiredDate&date="+moment().add('d',2).format('YYYY-MM-DD'),
                  }
               },
                {
                    "type": "action",
                    "action": {
                        "type": "datetimepicker",
                        "label": "日時選択",
                        "data": "action=DesiredDate",
                        "mode": "date"
                    }
                }
              ]
            }
          }
        }
      } else if (body.events[0].message) {
        console.log('type:message')
        console.log(body.events[0])
        let text = body.events[0].message.text;
        postObj.text.value = JSON.stringify(body.events[0].message)
        if (text.indexOf('商品の一覧を表示します') >= 0) {
          for (var i = 0;i<menuList.length;i++) {
            var cal = {
              "thumbnailImageUrl": menuList[i].画像のリンク.value,
              "title": menuList[i].タイトル.value,
              "text": menuList[i].タイトル.value+':'+menuList[i].料金.value+'円',
              "actions": [
                {
                  "type": "postback",
                  "label": "カート追加する",
                  "data": "action=incart&itemid="+menuList[i].商品ID.value
                },
                {
                  "type": "postback",
                  "label": "別の商品をみる",
                  "data": "action=cartBack&itemid="+menuList[i].商品ID.value
                }
              ]
            }
            columnsProduct.push(cal);
          }

          message = {
            'type': 'template',
            "altText": "商品一覧",
            'template':{
              "type": "carousel",
              // "type": "image_carousel",
              "columns": columnsProduct
            }
          };
        } else if (text.indexOf('数量：') >= 0 || Number(text)) {
          console.log('注文数量の算出')
          // kintone からのデータを取得する
          // 個数が空欄のもの＆注文の最新のレコードを対象
          var num = 0
          if (Number(text)) {
            num = Number(text)
          } else {
            num = text.split('：')[1]
          }
          message = {
            'type': 'template',
            "altText": "カートにいれる",
            'template':{
              "type": "confirm",
              "text": num+"個をカートに追加しますか？",
              "actions": [
                {
                  "type": "postback",
                  "label": "追加する",
                  "data": "action=putcart"
                },
                {
                  "type": "postback",
                  "label": "キャンセル",
                  "data": "action=cartcancel"
                }
              ]
            }
          };
        }
      }
      if (message) {
        sendLine(body, message);
      }
      joyzo.postRecords(
        {
          domain: 'c17f1.cybozu.com',
          headers:{
            'X-Cybozu-API-Token': apiToken[785]+','+apiToken[783]
          }
        }
        ,{app:785},[postObj]);
    
    }).catch((err) => {
      console.log(err)
    })
  }
};