'use strict';
const line = require('@line/bot-sdk');
const crypto = require('crypto');
const joyzo = require('./joyzo.min');
const moment = require('moment');

const apiToken = {
  784:'eZVNUPjSZKf2LGkbas4CrTZSVHn5DsskVFt3Q5YF',
  785:'ZcCqK4mthvFBs6kt4HhGDpShCDCtZ7Oe98gijkfb',
  786:'3kT71zPVCsqJAkaIzgnYdxZW5BJJje9Xqv9PJBeL',
  788:'TZI0uxUjhGtmwaqJUqLUQseqWuJ5uD5zZYYyjGHb',
  783:'17MHOmunEjxvEns8FojrpuH6w0UDQoijDOujpoAL'
}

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
    var startDate = moment().add(-30, 'm').format('YYYY-MM-DDT00:00:00+09:00');
    reqList.push(joyzo.getRecords(
      {
        domain: 'c17f1.cybozu.com',
        headers:{
          'X-Cybozu-API-Token': apiToken[785]
        }
      }
      , 785, 'LINEID="'+ body.events[0].source.userId  +'" and 予約ステータス in ("カート") and 作成日時 > "'+startDate+'" order by 作成日時 desc' , 10, 0, []))
    // メッセージ履歴
    reqList.push(joyzo.getRecords(
      {
        domain: 'c17f1.cybozu.com',
        headers:{
          'X-Cybozu-API-Token': apiToken[788]
        }
      }
      , 788, 'LINEID="'+ body.events[0].source.userId  +'" and 特殊キー != ""  order by 作成日時 desc' , 10, 0, []))

    // ユーザー情報
    reqList.push(joyzo.getRecords(
      {
        domain: 'c17f1.cybozu.com',
        headers:{
          'X-Cybozu-API-Token': apiToken[783]
        }
      }
      , 783, 'LINEID="'+ body.events[0].source.userId  +'"' , 10, 0, []))

    if (body.events[0].postback) {
      var data = body.events[0].postback.data;
      if (data.indexOf('Ordering') > -1) {
        var reng = data.split('&reng=')[1];
        if (reng == 'Before') {
          reqList.push(joyzo.getRecords(
            {
              domain: 'c17f1.cybozu.com',
              headers:{
                'X-Cybozu-API-Token': apiToken[785]
              }
            }
            , 785, 'LINEID="'+ body.events[0].source.userId  +'" and 予約ステータス in ("カート") and 作成日時 > "'+startDate+'" order by 作成日時 desc' , 1, 0, []))
        } else if (reng == 'After') {
          reqList.push(joyzo.getRecords(
            {
              domain: 'c17f1.cybozu.com',
              headers:{
                'X-Cybozu-API-Token': apiToken[785]
              }
            }
            , 785, 'LINEID="'+ body.events[0].source.userId  +'" and 予約ステータス in ("予約確定") and 支払いステータス in ("未決済") order by 作成日時 desc' , 10, 0, []))
        }

      }
    }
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
      var userList = resp[3].records;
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
      console.log(menuList)
      console.log(orderList)
      console.log(messegeList)
      console.log(userList)
      if (body.events[0].postback) {
        console.log('type:postback')
        console.log(body.events[0])
        var data = body.events[0].postback.data;
        postObj.text.value = JSON.stringify(body.events[0].postback)
        if (data.indexOf('incart') > -1) {
          console.log('incart')
          postObj.カテゴリ.value = 'カートに追加'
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
          postObj.特殊キー.value = data.split('&itemid=')[1]
          
        } else if (data.indexOf('checkin') > -1) {
          var dataID = data.split('&id=')[1];
          message = {
            "type": "flex",
            "altText": "チェックイン",
            "contents": {
              "type": "bubble",
              "hero": {
                "type": "image",
                "url": "https://dl.dropboxusercontent.com/s/z3va8882lpa59vf/%E6%B3%A8%E6%96%87%E7%95%AA%E5%8F%B7.jpg?dl=0",
                "size": "full",
                "aspectRatio": "20:13",
                "aspectMode": "cover",
                "action": {
                  "type": "uri",
                  "uri": "https://ryouhei-home.qloba.com/"
                  }
                },
              "body": {
                "type": "box",
                "layout": "vertical",
                "contents": [
                  {
                    "type": "text",
                    "text": "こちらの番号をスタッフにお伝えください",
                    "weight": "bold",
                    "wrap": true,
                    "size": "lg"
                  },
                  {
                    "type": "text",
                    "text": dataID,
                    "weight": "bold",
                    "size": "lg",
                    "align": "center",
                    "margin": "md"
                  },
                ]
              },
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
                    // {
                    //   "type": "postback",
                    //   "label": "キャンセルする",
                    //   "data": "action=cartcancel"
                    // }
                  ]
                }
              ]
            }
          };
        } else if (data.indexOf('Ordering') > -1) {
          var oldOrderingList = resp[4].records;
          var reng = data.split('&reng=')[1];
          message = {
            "type": "flex",
            "altText": "注文履歴確認",
            "contents": {
              "type": "carousel",
              "contents": []
            }
          };
          if (reng == 'Before') {
            oldOrderingList.forEach(function(r,index) {
              message.contents.contents.push(
                {
                "type": "bubble",
                "body": {
                  "type": "box",
                  "layout": "vertical",
                  "contents": [
                    {
                      "type": "text",
                      "text": "注文履歴(カート情報)",
                      "weight": "bold",
                      "color": "#1DB446",
                      "size": "sm"
                    },
                    {
                      "type": "text",
                      "text": r.受渡方法.value+'予約',
                      "weight": "bold",
                      "size": "xxl",
                      "margin": "md"
                    },
                    {
                      "type": "text",
                      "text": '受取日時 '+r.受取日.value +' '+ r.受取時間.value,
                      "size": "xs",
                      "color": "#aaaaaa",
                      "wrap": true
                    },
                    {
                      "type": "separator",
                      "margin": "xxl"
                    },
                  ]
                }
              })
              r.注文テーブル.value.forEach(function(sub) {
                message.contents.contents[index].body.contents.push({
                  "type": "box",
                  "layout": "vertical",
                  "contents": [
                    {
                      "type": "text",
                      "text": sub.value.タイトル.value,
                      "size": "sm",
                      "color": "#555555",
                      "flex": 3,
                      "wrap": true
                    },
                    {
                      "type": "text",
                      "text": sub.value.単価.value+"円",
                      "size": "sm",
                      "color": "#111111",
                      "align": "end",
                      "flex": 2
                    },
                    {
                      "type": "text",
                      "text": sub.value.個数.value+"個",
                      "size": "sm",
                      "flex": 1,
                      "align": "end"
                    }                  
                    ]
                })
              })
              console.log(index);
              message.contents.contents[index].body.contents.push({
                "type": "separator",
                "margin": "xxl"
              })
              message.contents.contents[index].body.contents.push({
                "type": "box",
                "layout": "horizontal",
                "margin": "xxl",
                "contents": [
                  {
                    "type": "text",
                    "text": "注文個数",
                    "size": "sm",
                    "color": "#555555"
                  },
                  {
                    "type": "text",
                    "text": r.合計個数.value+' 個',
                    "size": "sm",
                    "color": "#111111",
                    "align": "end"
                  }
                ]
              },
              {
                "type": "box",
                "layout": "horizontal",
                "contents": [
                  {
                    "type": "text",
                    "text": "合計金額",
                    "size": "sm",
                    "color": "#555555"
                  },
                  {
                    "type": "text",
                    "text": r.合計.value+' 円',
                    "size": "sm",
                    "color": "#111111",
                    "align": "end"
                  }
                ]
              },
              )
              message.contents.contents[index].body.contents.push(
                {
                "type": "separator",
                "margin": "xxl"
                },
                {
                  "type": "box",
                  "layout": "horizontal",
                  "margin": "md",
                  "contents": [
                    {
                      "type": "text",
                      "text": "PAYMENT ID",
                      "size": "xs",
                      "color": "#aaaaaa",
                      "flex": 0
                    },
                    {
                      "type": "text",
                      "text": "P"+r.$id.value,
                      "color": "#aaaaaa",
                      "size": "xs",
                      "align": "end"
                    }
                  ]
                }
              )
            })
          } else if (reng == 'After') {
            oldOrderingList.forEach(function(r,index) {
              message.contents.contents.push(
                {
                "type": "bubble",
                "body": {
                  "type": "box",
                  "layout": "vertical",
                  "contents": [
                    {
                      "type": "text",
                      "text": "注文履歴(受取前)",
                      "weight": "bold",
                      "color": "#1DB446",
                      "size": "sm"
                    },
                    {
                      "type": "text",
                      "text": r.受渡方法.value+'予約',
                      "weight": "bold",
                      "size": "xxl",
                      "margin": "md"
                    },
                    {
                      "type": "text",
                      "text": '受取日時 '+r.受取日.value +' '+ r.受取時間.value,
                      "size": "xs",
                      "color": "#aaaaaa",
                      "wrap": true
                    },
                    {
                      "type": "separator",
                      "margin": "xxl"
                    },
                  ]
                },
                "footer": {
                  "type": "box",
                  "layout": "vertical",
                  "contents": [
                    {
                      "type": "spacer",
                      "size": "xxl"
                    },
                    {
                      "type": "button",
                      "style": "primary",
                      "color": "#905c44",
                      "action": {
                        "type": "postback",
                        "label": "チェックイン",
                        "data": "action=checkin&id="+r.注文コード.value
                      }
                    }
                  ]
                }
              })
              r.注文テーブル.value.forEach(function(sub) {
                message.contents.contents[index].body.contents.push({
                  "type": "box",
                  "layout": "vertical",
                  "contents": [
                    {
                      "type": "text",
                      "text": sub.value.タイトル.value,
                      "size": "sm",
                      "color": "#555555",
                      "flex": 3,
                      "wrap": true
                    },
                    {
                      "type": "text",
                      "text": sub.value.単価.value+"円",
                      "size": "sm",
                      "color": "#111111",
                      "align": "end",
                      "flex": 2
                    },
                    {
                      "type": "text",
                      "text": sub.value.個数.value+"個",
                      "size": "sm",
                      "flex": 1,
                      "align": "end"
                    }                  
                    ]
                })
              })
              console.log(index);
              message.contents.contents[index].body.contents.push({
                "type": "separator",
                "margin": "xxl"
              })
              message.contents.contents[index].body.contents.push({
                "type": "box",
                "layout": "horizontal",
                "margin": "xxl",
                "contents": [
                  {
                    "type": "text",
                    "text": "注文個数",
                    "size": "sm",
                    "color": "#555555"
                  },
                  {
                    "type": "text",
                    "text": r.合計個数.value+' 個',
                    "size": "sm",
                    "color": "#111111",
                    "align": "end"
                  }
                ]
              },
              {
                "type": "box",
                "layout": "horizontal",
                "contents": [
                  {
                    "type": "text",
                    "text": "合計金額",
                    "size": "sm",
                    "color": "#555555"
                  },
                  {
                    "type": "text",
                    "text": r.合計.value+' 円',
                    "size": "sm",
                    "color": "#111111",
                    "align": "end"
                  }
                ]
              },
              )
              message.contents.contents[index].body.contents.push(
                {
                "type": "separator",
                "margin": "xxl"
                },
                {
                  "type": "box",
                  "layout": "horizontal",
                  "margin": "md",
                  "contents": [
                    {
                      "type": "text",
                      "text": "PAYMENT ID",
                      "size": "xs",
                      "color": "#aaaaaa",
                      "flex": 0
                    },
                    {
                      "type": "text",
                      "text": "C-"+r.$id.value,
                      "color": "#aaaaaa",
                      "size": "xs",
                      "align": "end"
                    }
                  ]
                }
              )
            })
          }
        } else if (data.indexOf('cartcancel') > -1) {
          console.log('cartcancel')
          postObj.カテゴリ.value = 'キャンセル';
          message = {
            'type': 'text',
            'text': 'キャンセルしました'
          }
        } else if (data.indexOf('DesiredTime') > -1) {
          console.log('DesiredTime')
          postObj.カテゴリ.value = '予約時間指定';
          var tmpTime = '';
          if (body.events[0].postback.params) {
            tmpTime = body.events[0].postback.params.time
          } else {
            tmpTime = data.split('&time=')[1]
          }

          message = {
            "type": "flex",
            "altText": "予約完了メッセージ",
            "contents": {
              "type": "bubble",
              "hero": {
                "type": "image",
                "url": "https://dl.dropboxusercontent.com/s/9ff78tjeotmfatl/top.jpg?dl=0",
                "size": "full",
                "aspectRatio": "20:13",
                "aspectMode": "cover",
                "action": {
                  "type": "uri",
                  "uri": "https://ryouhei-home.qloba.com/"
                  }
                },
              "body": {
                "type": "box",
                "layout": "vertical",
                "contents": [
                  {
                    "type": "text",
                    "text": "ご予約ありがとうございます",
                    "weight": "bold",
                    "size": "lg"
                  },
                  {
                    "type": "text",
                    "text": "店頭で画面をスタッフにお見せください",
                    "weight": "bold",
                    "size": "md"
                  },
                  {
                    "type": "box",
                    "layout": "vertical",
                    "margin": "lg",
                    "spacing": "sm",
                    "contents": [
                    ]
                  }
                ]
              },
              "footer": {
                "type": "box",
                "layout": "vertical",
                "spacing": "sm",
                "contents": [
                  {
                    "type": "button",
                    "height": "sm",
                    "action": {
                      "type": "uri",
                      "label": "WEBSITE",
                      "uri": "https://ryouhei-home.qloba.com/"
                    },
                    "style": "link"
                  },
                  {
                    "type": "spacer",
                    "size": "sm"
                  }
                ],
                "flex": 0
              }
            }
          }
          message.contents.body.contents[2].contents.push(
            {
              "type": "box",
              "layout": "baseline",
              "spacing": "sm",
              "contents": [
                {
                  "type": "text",
                  "text": "予約名",
                  "color": "#aaaaaa",
                  "size": "sm",
                  "flex": 1
                },
                {
                  "type": "text",
                  "text": orderList[0].名前.value +' 様',
                  "wrap": true,
                  "color": "#666666",
                  "size": "sm",
                  "flex": 2
                }
              ]
            },
          )
          message.contents.body.contents[2].contents.push(
          {
            "type": "box",
            "layout": "baseline",
            "spacing": "sm",
            "contents": [
              {
                "type": "text",
                "text": "受取日時",
                "color": "#aaaaaa",
                "size": "sm",
                "flex": 1
              },
              {
                "type": "text",
                "text": messegeList[0].特殊キー.value + '  '+tmpTime,
                "wrap": true,
                "color": "#666666",
                "size": "sm",
                "flex": 2
              }
            ]
          },
          )
          message.contents.body.contents[2].contents.push(
            {
            "type": "separator",
            "margin": "xxl"
            },
          )
          message.contents.body.contents[2].contents.push(
            {
              "type": "box",
              "layout": "baseline",
              "contents": [
                {
                  "type": "text",
                  "text": "商品",
                  "color": "#aaaaaa",
                  "size": "md",
                  "flex": 5
                },
                {
                  "type": "text",
                  "text": "単価",
                  "wrap": true,
                  "color": "#666666",
                  "size": "sm",
                  "flex": 2,
                  "align": "end"
                },
                {
                  "type": "text",
                  "text": "数量",
                  "wrap": true,
                  "color": "#666666",
                  "size": "sm",
                  "flex": 1,
                  "align": "end"
                }
              ],
              "margin": "xl"
            },
          )
          // message = {
          //   "type": "text",
          //   "text": '予約ありがとうございました。',
          // }

          // message.text += '予約日付：'+messegeList[0].特殊キー.value + '  ';
          // message.text += '予約時刻：'+tmpTime + '  ';

          orderList[0].注文テーブル.value.forEach(function(sub) {
            message.contents.body.contents[2].contents.push(
              {
                "type": "box",
                "layout": "baseline",
                "contents": [
                  {
                    "type": "text",
                    "text": sub.value.タイトル.value,
                    "color": "#aaaaaa",
                    "size": "xs",
                    "flex": 5
                  },
                  {
                    "type": "text",
                    "text": sub.value.単価.value+"円",
                    "wrap": true,
                    "color": "#666666",
                    "size": "xs",
                    "flex": 2,
                    "align": "end"
                  },
                  {
                    "type": "text",
                    "text": sub.value.個数.value+"個",
                    "wrap": true,
                    "color": "#666666",
                    "size": "xs",
                    "flex": 1,
                    "align": "end"
                  }
                ],
                "margin": "md"
              },
              )
          })
          message.contents.body.contents[2].contents.push(
            {
            "type": "separator",
            "margin": "lg"
            },
          )
          message.contents.body.contents[2].contents.push(
            {
              "type": "box",
              "layout": "baseline",
              "contents": [
                {
                  "type": "text",
                  "text": "合計金額",
                  "wrap": true,
                  "color": "#666666",
                  "size": "sm",
                  "flex": 3,
                  "align": "end"
                },
                {
                  "type": "text",
                  "text": "合計数量",
                  "wrap": true,
                  "color": "#666666",
                  "size": "sm",
                  "flex": 1,
                  "align": "end"
                }
              ],
              "margin": "xl"
            },
          )
          message.contents.body.contents[2].contents.push(
            {
            "type": "box",
            "layout": "baseline",
            "contents": [
              {
                "type": "text",
                "text": orderList[0].合計.value+"円",
                "wrap": true,
                "color": "#666666",
                "size": "sm",
                "flex": 3,
                "align": "end"
              },
              {
                "type": "text",
                "text": orderList[0].合計個数.value+"個",
                "wrap": true,
                "color": "#666666",
                "size": "sm",
                "flex": 1,
                "align": "end"
              }
            ]
            }
          )

          // message.text += '合計個数：'+orderList[0].合計個数.value + '個  ';
          // message.text += '合計：'+orderList[0].合計.value + '円  ';

          var token = apiToken[785]+','+apiToken[783]+','+apiToken[784];
          joyzo.putRecords(
            {
              domain: 'c17f1.cybozu.com',
              headers:{
                'X-Cybozu-API-Token': token
              }
            }
            , {app:785}, [{
              id:orderList[0].$id.value,
              record:{
                予約ステータス:{value:'予約確定'},
                注文コード:{value:"P"+orderList[0].$id.value},
                受取日:{value:messegeList[0].特殊キー.value},
                受取時間:{value:tmpTime}
              }
            }])

        } else if (data.indexOf('DesiredDate') > -1) {
          console.log('DesiredDate')
          postObj.カテゴリ.value = '予約日付指定';
          var tmpDate = '';
          if (body.events[0].postback.params) {
            tmpDate = body.events[0].postback.params.date
          } else {
            tmpDate = data.split('&date=')[1]
          }
          postObj.特殊キー.value = tmpDate
          message = {
            "type": "text",
            "text": "次に受け取り時間を選択してください",
            "quickReply": {
              "items": [
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "11:00",
                      "data": "action=DesiredTime&time=11:00",
                    }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "11:30",
                      "data": "action=DesiredTime&time=11:30",
                    }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "12:00",
                      "data": "action=DesiredTime&time=12:00",
                    }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "12:30",
                      "data": "action=DesiredTime&time=12:30",
                    }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "13:00",
                      "data": "action=DesiredTime&time=13:00",
                    }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "13:30",
                      "data": "action=DesiredTime&time=13:30",
                    }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "14:00",
                      "data": "action=DesiredTime&time=14:00",
                    }
                },
                {
                  "type": "action",
                  "action": {
                      "type": "postback",
                      "label": "14:30",
                      "data": "action=DesiredTime&time=14:30",
                    }
                },                // {
                //     "type": "action",
                //     "action": {
                //         "type": "datetimepicker",
                //         "label": "日時選択",
                //         "data": "action=DesiredTime",
                //         "mode": "time"
                //     }
                // }
              ]
            }
          }
          // message = {
          //   'type': 'text',
          //   'text': tmpDate+'で予約します'
          // }
        } else if (data.indexOf('ReservationConfirmation') > -1) {
          console.log('ReservationConfirmation')
          postObj.カテゴリ.value = '受け取り希望日選択';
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
                      "data": "action=DesiredDate&date="+moment().add(1,'d').format('YYYY-MM-DD'),
                    }
                },
                {
                  "type": "action",
                  "action": {
                    "type": "postback",
                    "label": "明後日",
                    "data": "action=DesiredDate&date="+moment().add(2,'d').format('YYYY-MM-DD'),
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
      } else if (!userList.length) {
        message = {
          'type': 'template',
          "altText": "基本情報がありません",
          'template':{
            "type": "confirm",
            "text": "お客様情報が登録されていません。登録をお願いします",
            "actions": [
              {
                "type":"uri",
                "label": "登録する",
                // https://www.qloba.com/forms/5240?field_1=%E6%98%9F%E9%87%8E%E3%81%95%E3%82%93%E3%82%92%E9%80%9A%E5%A0%B1%E3%81%97%E3%81%9F%E3%81%84&readonly=1
                "uri": "https://www.qloba.com/forms/5240?field_1="+body.events[0].source.userId+'&readonly=1',
                // "uri": "https://liff.line.me/1654167925-jD8m7N33",
                "altUri": {
                  "desktop": "https://www.qloba.com/forms/5240?field_1="+body.events[0].source.userId+'&readonly=1',
                  }
              },
              {
                "type": "postback",
                "label": "キャンセル",
                "data": "action=cartcancel"
              }
            ]
          }
        };        
      } else if (body.events[0].message) {
        console.log('type:message')
        console.log(body.events[0])
        let text = body.events[0].message.text;
        postObj.text.value = JSON.stringify(body.events[0].message)
        if (text.indexOf('商品の一覧を表示します') >= 0) {
          console.log('商品の一覧')
          message = {
            "type": "flex",
            "altText": "注文履歴確認",
            "contents": {
              "type": "carousel",
              "contents": []
            }
          };
          for (var i = 0;i<menuList.length;i++) {
            message.contents.contents.push(
              {
                "type": "bubble",
                "hero": {
                  "type": "image",
                  "url": menuList[i].画像のリンク.value,
                  "size": "full",
                  "aspectRatio": "10:10",
                  "aspectMode": "cover",
                  "action": {
                    "type": "uri",
                    "uri": "https://ryouhei-home.qloba.com/"
                  }
                },
                "body": {
                  "type": "box",
                  "layout": "vertical",
                  "spacing": "md",
                  "action": {
                    "type": "uri",
                    "uri": "https://ryouhei-home.qloba.com/"
                  },
                  "contents": [
                    {
                      "type": "text",
                      "text": menuList[i].タイトル.value,
                      "size": "xl",
                      "weight": "bold"
                    },
                    {
                      "type": "box",
                      "layout": "vertical",
                      "spacing": "sm",
                      "contents": [
                        {
                          "type": "box",
                          "layout": "baseline",
                          "contents": [
                            {
                              "type": "icon",
                              "url": "https://scdn.line-apps.com/n/channel_devcenter/img/fx/restaurant_regular_32.png"
                            },
                            {
                              "type": "text",
                              "text": menuList[i].料金.value+'円',
                              "weight": "bold",
                              "margin": "sm",
                              "flex": 0
                            }
                          ]
                        },
                      ]
                    },
                    {
                      "type": "text",
                      "text": menuList[i].説明テキスト.value,
                      "wrap": true,
                      "color": "#aaaaaa",
                      "size": "xxs"
                    }
                  ]
                },
                "footer": {
                  "type": "box",
                  "layout": "vertical",
                  "contents": [
                    {
                      "type": "spacer",
                      "size": "xxl"
                    },
                    {
                      "type": "button",
                      "style": "primary",
                      "color": "#905c44",
                      "action": {
                        "type": "postback",
                        "label": "Add to Cart",
                        "data": "action=incart&itemid="+menuList[i].商品ID.value
                      }
                    }
                  ]
                }
              }
            )
          }
          // for (var i = 0;i<menuList.length;i++) {
          //   var cal = {
          //     "thumbnailImageUrl": menuList[i].画像のリンク.value,
          //     "title": menuList[i].タイトル.value,
          //     "text": menuList[i].タイトル.value+':'+menuList[i].料金.value+'円',
          //     "actions": [
          //       {
          //         "type": "postback",
          //         "label": "カート追加する",
          //         "data": "action=incart&itemid="+menuList[i].商品ID.value
          //       },
          //       {
          //         "type": "postback",
          //         "label": "別の商品をみる",
          //         "data": "action=cartBack&itemid="+menuList[i].商品ID.value
          //       }
          //     ]
          //   }
          //   columnsProduct.push(cal);
          // }
          // message = {
          //   'type': 'template',
          //   "altText": "商品一覧",
          //   'template':{
          //     "type": "carousel",
          //     // "type": "image_carousel",
          //     "columns": columnsProduct
          //   }
          // };


        } else if (text.indexOf('注文履歴を') >= 0) {
          // QRコードで検索
          message = {
            'type': 'template',
            "altText": "注文履歴確認",
            'template':{
              "type": "confirm",
              "text": "カート情報・受取前どちらを確認しますか？",
              "actions": [
                {
                  "type": "postback",
                  "label": "カート情報",
                  "data": "action=Ordering&reng=Before"
                },
                {
                  "type": "postback",
                  "label": '受取前',
                  "data": "action= Ordering&reng=After"
                }
              ]
            }
          };          
        } else if (text.indexOf('基本情報の確認') >= 0) {
          if (userList.length) {
            message = {
              "type": "flex",
              "altText": "基本情報",
              "contents": {
                "type": "bubble",
                "hero": {
                  "type": "image",
                  "url": "https://dl.dropboxusercontent.com/s/gv9z4hjdddysfh7/%E5%9F%BA%E6%9C%AC%E6%83%85%E5%A0%B1.jpg?dl=0",
                  "size": "full",
                  "aspectRatio": "20:13",
                  "aspectMode": "cover",
                  "action": {
                    "type": "uri",
                    "uri": "https://ryouhei-home.qloba.com/"
                    }
                  },
                "body": {
                  "type": "box",
                  "layout": "vertical",
                  "contents": [
                    {
                      "type": "text",
                      "text": "お客様の基本情報",
                      "weight": "bold",
                      "size": "lg"
                    },
                    {
                      "type": "text",
                      "text": "登録された情報を表示します",
                      "weight": "bold",
                      "size": "md"
                    },
                    {
                      "type": "box",
                      "layout": "vertical",
                      "margin": "lg",
                      "spacing": "sm",
                      "contents": [
                      ]
                    }
                  ]
                },
                // "footer": {
                //   "type": "box",
                //   "layout": "vertical",
                //   "spacing": "sm",
                //   "contents": [
                //     {
                //       "type": "button",
                //       "height": "sm",
                //       "action": {
                //         "type": "uri",
                //         "label": "WEBSITE",
                //         "uri": "https://ryouhei-home.qloba.com/"
                //       },
                //       "style": "link"
                //     },
                //     {
                //       "type": "spacer",
                //       "size": "sm"
                //     }
                //   ],
                //   "flex": 0
                // }
              }
            }
            message.contents.body.contents[2].contents.push(
              {
                "type": "box",
                "layout": "baseline",
                "spacing": "sm",
                "contents": [
                  {
                    "type": "text",
                    "text": "お名前",
                    "color": "#aaaaaa",
                    "size": "sm",
                    "flex": 1
                  },
                  {
                    "type": "text",
                    "text": userList[0].名前.value +' 様',
                    "wrap": true,
                    "color": "#666666",
                    "size": "sm",
                    "flex": 2
                  }
                ]
              },
            )
            message.contents.body.contents[2].contents.push(
              {
                "type": "box",
                "layout": "baseline",
                "spacing": "sm",
                "contents": [
                  {
                    "type": "text",
                    "text": "電話番号",
                    "color": "#aaaaaa",
                    "size": "sm",
                    "flex": 1
                  },
                  {
                    "type": "text",
                    "text": userList[0].電話番号.value,
                    "wrap": true,
                    "color": "#666666",
                    "size": "sm",
                    "flex": 2
                  }
                ]
              },
            )  
            message.contents.body.contents[2].contents.push(
              {
                "type": "box",
                "layout": "baseline",
                "spacing": "sm",
                "contents": [
                  {
                    "type": "text",
                    "text": "アドレス",
                    "color": "#aaaaaa",
                    "size": "sm",
                    "flex": 1
                  },
                  {
                    "type": "text",
                    "text": userList[0].メールアドレス.value,
                    "wrap": true,
                    "color": "#666666",
                    "size": "sm",
                    "flex": 2
                  }
                ]
              },
            )
            // message = {
            //   "type": "text",
            //   "text": "ご登録の情報はこちらです。お名前："+userList[0].名前.value+' 電話番号:'+userList[0].電話番号.value+' メールアドレス:'+userList[0].メールアドレス.value,
            // }
          }
        } else if (text.indexOf('数量：') >= 0 || Number(text)) {
          console.log('注文数量の算出')
          postObj.カテゴリ.value = '注文数量の算出';
          // kintone からのデータを取得する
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

          var token = apiToken[785]+','+apiToken[783]+','+apiToken[784];
          if (orderList.length) {
            console.log('カートあり')
            orderList[0].注文テーブル.value.push({
              value:{
                商品検索:{value:messegeList[0].特殊キー.value},
                個数:{value:num},
              }
            })
            joyzo.putRecords(
              {
                domain: 'c17f1.cybozu.com',
                headers:{
                  'X-Cybozu-API-Token': token
                }
              }
              , {app:785}, [{
                id:orderList[0].$id.value,
                record:{
                  注文テーブル:{value:orderList[0].注文テーブル.value}
                }
              }])
          } else {
            console.log('カートなし')
            var tmpObj ={
              LINE検索:{value:body.events[0].source.userId},
              注文テーブル:{value:[]}
            };
            tmpObj.注文テーブル.value.push(
              {
                value:{
                  商品検索:{value:messegeList[0].特殊キー.value,type:'SINGLE_LINE_TEXT'},
                  // タイトル:{value:'',type:'SINGLE_LINE_TEXT'},
                  // 商品ID:{value:'',type:'SINGLE_LINE_TEXT'},
                  // 単価:{value:'',type:'NUMBER'},
                  個数:{value:num,type:'NUMBER'},
                  // 小計:{value:num,type:'CLAC'}
                }
              }
            )
            console.log(tmpObj)
            joyzo.postRecords(
              {
                domain: 'c17f1.cybozu.com',
                headers:{
                  'X-Cybozu-API-Token': token
                }
              }
              , {app:785}, [tmpObj]).catch((err) => {
                console.log('エラー')
                console.log(err)
                console.log(err.errorMessage)
              })

          };
        }
      }
      var token = apiToken[788]+','+apiToken[783];
      joyzo.postRecords(
        {
          domain: 'c17f1.cybozu.com',
          headers:{
            'X-Cybozu-API-Token': token
          }
        }
        ,{app:788},[postObj]);
        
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