'use strict';
const line = require('@line/bot-sdk');
const crypto = require('crypto');
const joyzo = require('./joyzo.min');
const moment = require('moment');

const messType = {
  プラグイン:{
      手書き:{
        URL:'https://dl.dropboxusercontent.com/s/ju7x794fkhashea/hand.png',
        質問:[
          {
              "type": "message",
              "label": "モバイルで手書きできない",
              "text": "手書き_0_質問"
          },
          {
              "type": "message",
              "label": "Chromeでスクロールしてしまう",
              "text": "手書き_1_質問"
          },
        ]
      },
      一括更新:{
        URL:'https://dl.dropboxusercontent.com/s/694c1acnonp6hpg/update.png',
        質問:[
          {
              "type": "message",
              "label": "ユーザー選択フィールドが更新できない",
              "text": "一括更新_0_質問"
          },
          {
              "type": "message",
              "label": "【入力内容が正しくありません】エラー",
              "text": "一括更新_1_質問"
          }
        ]
      }
      // 'ユーザー/組織別初期一覧設定':{},
      // 再利用フィールド指定:{},
      // ドロップダウン絞り込み:{},
      // フルスクリーン:{},
      // テーブル編集ビュー:{},
      // 条件付き入力制御:{},
  }
}
const answerType = {
  プラグイン:{
      手書き:[
          '以下についてご確認いただけますでしょうか？ １．レコードは保存済みの状態でしょうか？ ２．モバイル対応版に差し替えされていますでしょうか？',
          '先日、新プラグイン「手書き２プラグイン」をリリース致しました。こちらのプラグインでは、IE以外のブラウザでご利用可能ですので、お忙しいところお手数をおかけしますが、お試しいただけますでしょうか？',
          '１．他のプラグインやjavascriptによるカスタマイズ適用などは実施していますでしょうか？ ２．問題発生時にコンソール上でエラーが発生していないか？'
      ],
      一括更新:[
          '１．テーブル内に入っていませんか？現「レコード一括更新プラグイン」においては、テーブル内のフィールドを更新することはできませんので、ご確認のほどお願いいたします。',
          '運用途中で必須フィールドの設定を行うと、一括更新の対象でないフィールドでもレコードの更新をするからにはその値が指定されないと更新できないといった事象が生じます。もし必須フィールドが未入力のレコードがある場合はあらかじめ入力を行ってください。'
      ],
  }
}
const messTypeProduct = {
  商品:{
    '鴨のロースト[1000PT]':{
      URL:'https://dl.dropboxusercontent.com/s/ar7yr1f80v1wbw8/%E5%95%86%E5%93%811.jpg?dl=0',
      応答内容:
        {
            "type": "message",
            "label": "鴨のロースト",
            "text": "鴨のロースト[1000PT]の詳細をみる"
        }
    },
    '西村シェフのフルコース[3500PT]':{
      URL:'https://dl.dropboxusercontent.com/s/78rgruwtnirae69/%E5%95%86%E5%93%812.jpg?dl=0',
      応答内容:
        {
            "type": "message",
            "label": "西村シェフのフルコース",
            "text": "西村シェフのフルコース[3500PT]の詳細をみる"
        }
    },
    '渡り蟹のパスタ[1000PT]':{
      URL:'https://dl.dropboxusercontent.com/s/ko16qeytmt4sqhq/%E5%95%86%E5%93%813.jpg?dl=0',
      応答内容:
        {
            "type": "message",
            "label": '渡り蟹のパスタ',
            "text": "渡り蟹のパスタ[1000PT]の詳細をみる"
        }
    },
    'ドラム缶風呂体験[800PT]':{
      URL:'https://dl.dropboxusercontent.com/s/8dblz43mch786z7/%E9%A2%A8%E5%91%82.jpg?dl=0',
      応答内容:
        {
            "type": "message",
            "label": "ドラム缶風呂体験",
            "text": "ドラム缶風呂体験[800PT]の詳細をみる"
        }
    },        
  }
}

const messType39 = {
  システム３９:{
      について:{
        URL:'https://dl.dropboxusercontent.com/s/8ggcm6h46q74v6m/system39-step2.png',
        応答内容:
          {
            "type": "uri",
            "label": "システム３９について",
            "uri": "https://www.joyzo.co.jp/service/system39"
          }
      },
      の事例:{
        URL:'https://dl.dropboxusercontent.com/s/rlzcz3wyufldi1h/system39-step3.png',
        応答内容:
          {
              "type": "uri",
              "label": "システム３９の事例",
              "uri": "https://www.joyzo.co.jp/case"
            }
      },
      の予約:{
        URL:'https://dl.dropboxusercontent.com/s/n02sazuvwkhnwih/system39.png',
        応答内容:
          {
              "type": "message",
              "label": "システム３９の予約",
              "text": "予約（システム39）"
          }
      }
  }
}
const dateType39 = {
  システム39の候補日:{
      '20-01-07':{
        // URL:'https://dl.dropboxusercontent.com/s/ju7x794fkhashea/hand.png',
        候補日:[
          {
              "type": "message",
              "label": "2020年1月7日 10時-12時",
              "text": "2020-01-07 10-12:00(システム39予約)"
          },
          {
              "type": "message",
              "label": "2020年1月7日 14時-16時",
              "text": "2020-01-07 14-16:00(システム39予約)"
          },
        ]
      },
      '20-01-08':{
        // URL:'https://dl.dropboxusercontent.com/s/ju7x794fkhashea/hand.png',
        候補日:[
          {
              "type": "message",
              "label": "2020年1月8日 10時-12時",
              "text": "2020-01-08 10-12:00(システム39予約)"
          },
          {
            "type": "message",
            "label": "2020年1月8日 14時-16時",
            "text": "2020-01-08 14-16:00(システム39予約)"
          },
          // {
          //     "type": "message",
          //     "label": "20-01-08 16-18:00",
          //     "text": "20-01-07 16-18:00(39予約)"
          // },
        ]
      },
      '20-01-10':{
        // URL:'https://dl.dropboxusercontent.com/s/ju7x794fkhashea/hand.png',
        候補日:[
          {
              "type": "message",
              "label": "2020年1月10日 10時-12時",
              "text": "2020-01-10 10-12:00(システム39予約)"
          },
          {
            "type": "message",
            "label": "2020年1月10日 14時-16時",
            "text": "2020-01-10 14-16:00(システム39予約)"
        },
      ]
      },
  }
}

const client = new line.Client({channelAccessToken: process.env.ACCESSTOKEN});
exports.handler = function (event, context) {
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
  } else if (body.events[0].postback) {
    console.log(body.events[0])
    var data = body.events[0].postback.data;
    if (data == 'action=buy&itemid=123') {
      message = {
        'type': 'text',
        'text': '1から50個までの数量を入力してください'
      }
    }
  } else if (body.events[0].message) {
    console.log(body.events[0])
    let text = body.events[0].message.text;
    let columns = [];
    let columnsProduct = [];
    let nonFlg = false;
    let ans = '';
    var data = text.split('_');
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
      for (var key in messTypeProduct.商品) {
        var cal = {
          "imageUrl": messTypeProduct.商品[key].URL,
          "action": messTypeProduct.商品[key].応答内容
        }
        columnsProduct.push(cal);
        console.log(cal)
      }
      message = {
        'type': 'template',
        "altText": "商品一覧",
        'template':{
          "type": "image_carousel",
          "columns": columnsProduct
          }
        };
    } else if (text.indexOf('西村シェフのフルコース') >= 0) {
      message = {
        'type': 'template',
        "altText": "商品一覧",
        'template':{
          "type": "buttons",
          "thumbnailImageUrl": 'https://dl.dropboxusercontent.com/s/78rgruwtnirae69/%E5%95%86%E5%93%812.jpg?dl=0',
          "title": "西村シェフのフルコース",
          "text": "下のメニューから選んでください",
          "actions": [
            {
              "type": "postback",
              "label": "数量を選択する",
              "data": "action=buy&itemid=123"
            },
            {
              "type": "postback",
              "label": "キャンセルする",
              "data": "action=add&itemid=987"
            }
          ]
        }
      };
    } else if (Number(text)) {
      console.log('注文数量の算出')
      message = {
        'type': 'template',
        "altText": "注文を確定する",
        'template':{
          "type": "confirm",
          "text": text+"個を注文していいですか？",
          "actions": [
            {
            "type":"uri",
            "label": "注文する",
            "uri": "https://www.qloba.com/forms/5148",
            },
            {
              "type": "message",
              "label": "キャンセルする",
              "text": "キャンセルする"
            }
          ]
        }
      };
      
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

 }else{
  console.log('署名認証エラー');
 }
};