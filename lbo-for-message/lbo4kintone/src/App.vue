<template>
  <div id="lbo-for-message">
    <h3 class="credit">kintone app comparer</h3>
    <div class="lbo-for-message-buttons" :class="{ index: isIndex }">
      <button class="kintoneplugin-button-normal" @click="ready('message')">
        メッセージを送る
      </button>
      <button class="kintoneplugin-button-normal" @click="ready('file')">
        ファイルを送る
      </button>
    </div>
    <div v-if="active" class="lbo-for-message-form">
      <div class="kintoneplugin-input-outer" v-if="mode === 'message'">
        <textarea
          class="kintoneplugin-input-text"
          placeholder="メッセージを入力"
          v-model="message"
        ></textarea>
      </div>
      <div class="attachment" v-if="mode === 'file'">
        <label>
          <input
            type="file"
            name="file"
            @change="fileSelected"
            :multiple="attachment_multi"
          />
          <label>ファイルを選択</label>
          <div v-if="attachment_multi">
            <p class="attachment-length">ファイル{{ attachment.length }}件</p>
            <ul class="attachment-list">
              <li v-for="file in attachment" :key="file.name">
                {{ file.name }}
              </li>
            </ul>
          </div>
          <div v-else>
            <div v-if="attachment && attachment.length">
              {{ attachment[0].name }}
            </div>
          </div>
        </label>
      </div>
      <div class="buttons">
        <button
          class="kintoneplugin-button-normal kintoneplugin-button-dialog-cancel cancel"
          @click="cancel"
        >
          キャンセル
        </button>
        <button
          v-if="mode === 'message' && templateApp"
          class="kintoneplugin-button-normal"
          @click="getTemplate"
        >
          テンプレートを呼び出す
        </button>
        <button
          class="kintoneplugin-button-normal kintoneplugin-button-dialog-ok send"
          @click="send"
        >
          送信
        </button>
      </div>
      <div v-if="templates && mode === 'message'" class="templates">
        <div v-if="!templates.length">
          テンプレートが見つかりませんでした。<a
            :href="`/k/${templateApp}/edit`"
          >
            >> 作成はこちら</a
          >
        </div>
        <div v-else>
          <ul>
            <li
              v-for="tmp in templates"
              :key="tmp.$id.value"
              :class="tmp.種別.value"
              @click="setTemplate(tmp)"
            >
              <span class="title"
                ><b>{{ tmp.テンプレートタイトル.value }}</b>
                <label class="type">{{ tmp.種別.value }}</label></span
              >
              <span class="mess"
                ><b>{{ tmp.メッセージ内容.value }}</b></span
              >
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
require('./css/51-modern-default.css');
const $ = require('jquery');
const swal = require('sweetalert');
// const moment = require('moment');
const kintone = window.kintone || null;
import { KintoneRestAPIClient } from '@kintone/rest-api-client';
const client = new KintoneRestAPIClient();
const Dropbox = require('dropbox');
export default {
  name: 'App',
  props: ['event', 'config'],
  data() {
    return {
      BUILTIN_FIELD_TYPES: [
        '__ID__',
        'RECORD_NUMBER',
        '__REVISION__',
        'CREATOR',
        'CREATED_TIME',
        'MODIFIER',
        'UPDATED_TIME',
        'STATUS',
        'STATUS_ASSIGNEE',
        'CATEGORY'
      ],
      api: {
        kintone: {
          ep: 'https://l3xdogxjtc.execute-api.ap-northeast-1.amazonaws.com/default/kintone'
        },
        message: {
          ep: this.config.EP_MESSAGE
        },
        lboid: null
      },
      appId: null,
      layout: null,
      app: null,
      title: '',
      r: {},
      activeTab: null,
      hashParams: null,
      searchParams: null,
      errors: [],
      messages: [],
      active: false,
      message: '',
      mode: null,
      templates: null,
      attachment: [],
      loader:
        '<svg version="1.1" class="joyzo-loader" ' +
        'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ' +
        'x="0px" y="0px" width="40px" height="40px" viewBox="0 0 50 50" ' +
        'style="enable-background:new 0 0 50 50;position: absolute;top: 50%;left: 50%;transform: translate(-50%, -50%);" ' +
        'xml:space="preserve">' +
        '<path fill="#fff" ' +
        'd="M43.935,25.145c0-10.318-8.364-18.683-18.683-18.683c-10.318,0-18.683,8.365-18.683,' +
        '18.683h4.068c0-8.071,6.543-14.615,14.615-14.615c8.072,0,14.615,6.543,14.615,14.615H43.935z" ' +
        'transform="rotate(272.861 25 25)">' +
        '<animateTransform attributeType="xml" attributeName="transform" type="rotate" ' +
        'from="0 25 25" to="360 25 25" dur="0.6s" repeatCount="indefinite"></animateTransform></path></svg>'
    };
  },
  mounted() {
    console.log('config', this.config);
    // this.hashParams = new URLSearchParams(location.hash.replace('#', '?'));
    // this.stepIndex = this.hashParams.get('step');
    // this.searchParams = new URLSearchParams(location.search);
    this.api.lboid = 'pei'; //this.searchParams.get('lboid');
    this.templateApp = this.config.APPS_MESSAGE_TEMPLATE;
    this.logApp = this.config.APPS_LOG;
    const logLineidFields = (this.config.APPS_LOG_LINEID_FIELD || '').split(
      '.'
    );
    this.logLineidField = logLineidFields[logLineidFields.length - 1];
    this.logLineidTable =
      logLineidFields.length > 1
        ? logLineidFields[logLineidFields.length - 2]
        : null;
    const logMessageFields = (this.config.APPS_LOG_MESSAGE_FIELD || '').split(
      '.'
    );
    this.logMessageField = logMessageFields[logMessageFields.length - 1];
    this.logMessageTable =
      logMessageFields.length > 1
        ? logMessageFields[logMessageFields.length - 2]
        : null;
    console.log('logLineidField', this.logLineidField);
    console.log('logLineidTable', this.logLineidTable);
    console.log('logMessageField', this.logMessageField);
    console.log('logMessageTable', this.logMessageTable);
    const ATTACHMENT_MULTIPLE = this.config.ATTACHMENT_MULTIPLE || 0;
    this.attachment_multi = ATTACHMENT_MULTIPLE == 1;
  },
  computed: {
    isIndex() {
      return this.event.type.split('.').indexOf('index') >= 0;
    }
  },
  methods: {
    fileSelected(e) {
      e.preventDefault();
      this.attachment = e.target.files;
    },
    ready(mode) {
      this.mode = mode;
      this.active = true;
    },
    cancel() {
      this.active = false;
      this.mode = null;
      this.message = '';
    },
    async send() {
      $('.lbo-for-message-form').hide();
      this.showLoading();
      if (!kintone) {
        this.hideLoading();
        // swal({
        //   title: '送信完了',
        //   text: 'メッセージの送信が完了しました。',
        //   icon: 'success'
        // });
        return;
      }
      const fileLinks = this.mode === 'file' ? await this.getFileLink() : [];
      const condition = kintone.app.getQueryCondition();
      const idList = this.event.record
        ? [this.event.record.LINEID.value]
        : await this.getRecords(this.event.appId, condition)
            .then((records) => {
              return records.map((r) => {
                return r.LINEID.value;
              });
            })
            .catch((err) => {
              console.log(err);
              return [];
            });
      if (!idList.length) {
        this.hideLoading();
        swal({
          title: '送信しました',
          icon: 'success'
        }).then(() => {
          location.reload();
        });
        return Promise.resolve('送信完了（IDリストなし）');
      }
      return new Promise((resolve) => {
        if (idList.length) {
          const postObj = {};
          // var postObj = {
          //   メッセージ内容: {
          //     value: this.message
          //   },
          //   送信先: {
          //     value: idList.map(function (id) {
          //       return {
          //         value: {
          //           ID検索: {
          //             value: id
          //           }
          //         }
          //       };
          //     })
          //   }
          // };
          if (
            this.logLineidTable &&
            this.logMessageTable &&
            this.logLineidTable === this.logMessageTable
          ) {
            postObj[this.logLineidTable] = {
              value: [
                {
                  value: {
                    [this.logLineidField]: {
                      value: idList[0]
                    },
                    [this.logMessageField]: {
                      value: fileLinks.length ? fileLinks[0].url : this.message
                    }
                  }
                }
              ]
            };
          } else {
            if (this.logLineidTable) {
              postObj[this.logLineidTable] = {
                value: [
                  {
                    value: {
                      [this.logLineidField]: {
                        value: idList[0]
                      }
                    }
                  }
                ]
              };
            } else {
              postObj[this.logLineidField] = {
                value: idList[0]
              };
            }
            if (this.logMessageTable) {
              postObj[this.logMessageTable] = {
                value: [
                  {
                    value: {
                      [this.logMessageField]: {
                        value: fileLinks.length
                          ? fileLinks[0].url
                          : this.message
                      }
                    }
                  }
                ]
              };
            } else {
              postObj[this.logMessageField] = {
                value: fileLinks.length ? fileLinks[0].url : this.message
              };
            }
          }
          this.postRecords(this.logApp, [postObj]);
        }
        if (!this.api.message.ep) {
          this.hideLoading();
          swal({
            title: '送信しました',
            icon: 'success'
          }).then(() => {
            location.reload();
          });
          return;
        }
        this.sendRequest(
          this.api.message.ep,
          {
            lineId: idList,
            message: fileLinks.length
              ? {
                  type: 'image',
                  originalContentUrl: fileLinks[0].url,
                  previewImageUrl: fileLinks[0].url
                }
              : {
                  type: 'text',
                  text: this.message
                }
          },
          (res) => {
            this.hideLoading();
            console.log(res);
            if (res.indexOf('エラー') > -1) {
              // var err = JSON.parse(res);
              swal({
                title: 'エラーが発生しました。'
              }).then(() => {
                location.reload();
              });
            } else {
              // if (idList.length) {
              //   var postObj = {
              //     メッセージ内容: {
              //       value: this.message
              //     },
              //     送信先: {
              //       value: idList.map(function(id) {
              //         return {
              //           value: {
              //             ID検索: {
              //               value: id
              //             }
              //           }
              //         };
              //       })
              //     }
              //   };
              //   this.postRecords(this.logApp, [postObj])
              // }
              swal({
                title: '送信しました',
                icon: 'success'
              }).then(() => {
                location.reload();
              });
            }
            resolve(res);
          },
          (err) => {
            this.hideLoading();
            console.log(err);
            // エラーが発生しても、とりあえず完了のswalを表示
            swal({
              title: '送信しました',
              icon: 'success'
            }).then(() => {
              location.reload();
            });
            resolve('送信完了（エラーあり）');
          }
        );
      });
    },
    getFileLink() {
      const self = this;
      const dbx = new Dropbox.Dropbox({
        accessToken: self.config.ATTACHMENT_DROPBOX_APITOKEN
      });
      if (!self.attachment || !self.attachment.length) {
        return [];
      }
      const file = self.attachment[0]; //TODO, currently single file.
      self.showLoading();
      const reader = new FileReader();
      return new Promise((resolve) => {
        reader.addEventListener('load', (e) => {
          const blob = new Blob([e.target.result]);
          // const now = moment();
          const fileName = file.name; // + '_' + now.format('x');
          console.log(fileName);
          dbx
            .filesUpload({ path: '/' + fileName, contents: blob })
            .then(function () {
              return dbx.sharingListSharedLinks({ path: '/' + fileName });
            })
            .then(function (r) {
              if (r.links && r.links.length) {
                console.log(r);
                const links = r.links.map((link) => {
                  return {
                    url: link.url
                      .replace('www.dropbox.com', 'dl.dropboxusercontent.com')
                      .replace('?dl=0', '')
                  };
                });
                resolve(links);
                return;
              }
              return dbx.sharingCreateSharedLinkWithSettings({
                path: '/' + fileName
                // settings: { expires: now.format('YYYY-MM-DDThh:mm:ssZ') }
                // settings: {
                //   expires: now.utc().format('YYYY-MM-DDTHH:mm:ss[Z]')
                // }
              });
            })
            .then(function () {
              return dbx.sharingListSharedLinks({ path: '/' + fileName });
            })
            .then(function (r) {
              self.hideLoading();
              console.log(r);
              const links = r.links.map((link) => {
                return {
                  url: link.url
                    .replace('www.dropbox.com', 'dl.dropboxusercontent.com')
                    .replace('?dl=0', '')
                };
              });
              resolve(links);
            })
            .catch(function (error) {
              self.hideLoading();
              console.log(error);
              resolve([]);
            });
        });
        reader.readAsArrayBuffer(file);
      });
    },
    getTemplate() {
      this.getRecords(this.templateApp, null)
        .then((res) => {
          this.templates = res;
        })
        .catch((err) => {
          console.log(err);
          alert(
            'メッセージテンプレート取得時にエラーが発生しました。管理者にお問合せください'
          );
        });
    },
    setTemplate(template) {
      this.message = template.メッセージ内容.value;
    },
    getRecord(rid) {
      if (this.event) {
        console.log('getRecord');
        return client.record.getRecord({
          app: this.appId,
          id: rid || this.recordId
        });
      }
      console.log('getRecord node');
      return new Promise((resolve, reject) => {
        this.sendRequest(
          this.api.kintone.ep,
          {
            appId: this.appId,
            recordId: rid || this.recordId
          },
          (res) => {
            resolve(JSON.parse(JSON.parse(res).body));
          },
          (err) => {
            reject(JSON.parse(err));
          }
        );
      });
    },
    getRecords(appId, condition) {
      if (this.event) {
        console.log('getRecords');
        return client.record.getAllRecords({
          app: appId,
          condition: condition
        });
      }
      console.log('getRecords node');
      return new Promise((resolve, reject) => {
        this.sendRequest(
          this.api.kintone.ep,
          {
            appId: appId,
            condition: condition || null
          },
          (res) => {
            resolve(JSON.parse(JSON.parse(res).body));
          },
          (err) => {
            reject(JSON.parse(err));
          }
        );
      });
    },
    postRecords(appId, records) {
      if (this.event) {
        console.log('postRecords');
        return client.record.addAllRecords({
          app: appId,
          records: records
        });
      }
      return new Promise((resolve, reject) => {
        this.sendRequest(
          {
            appId: appId,
            records: records
          },
          (res) => {
            const rslt = JSON.parse(JSON.parse(res).body);
            resolve(rslt);
          },
          (err) => {
            reject(JSON.parse(err));
          }
        );
      });
    },
    sendRequest(ep, data, callback, errback) {
      var url = ep;
      var method = 'POST';
      var headers = {
        'Content-Type': 'application/json'
      };
      if (typeof data !== 'string') {
        // メッセージ送信APIの場合は余分なパラメータを追加しない
        if (ep === this.api.message.ep) {
          // メッセージ送信API用のリクエスト形式
          try {
            data = JSON.stringify(data);
          } catch (e) {
            throw new Error(
              'Request body is invalid. It must be "JSON object" or "string".'
            );
          }
        } else {
          // その他のAPI用のリクエスト形式（既存の動作を維持）
          data.ep = ep;
          data.lboid = this.api.lboid;
          try {
            data = JSON.stringify(data);
          } catch (e) {
            throw new Error(
              'Request body is invalid. It must be "JSON object" or "string".'
            );
          }
        }
      }

      var request_func; // HTTP or HTTPSによって関数振り分け
      var urlParams = require('url').parse(url, false, false);
      // プロトコル判別
      switch (urlParams.protocol) {
        case 'https:':
          urlParams.port = urlParams.port || 443;
          request_func = require('https');
          break;
        case 'http:':
          urlParams.port = urlParams.port || 80;
          request_func = require('http');
          break;
        default:
          break;
      }

      // パラメータ生成・セット
      var options = {
        host: urlParams.hostname,
        port: urlParams.port,
        path: urlParams.path,
        method: method,
        headers: headers
      };

      // リクエスト
      var req = request_func.request(options, function (res) {
        var body = []; // レスポンスボディセット用
        res.setEncoding('utf8');
        // データ転送時
        res.on('data', function (chunk) {
          body.push(chunk);
        });
        // データ転送終了時
        res.on('end', function () {
          // レスポンス
          var ret = [
            body.join(''), // ボディ
            res.statusCode, // ステータスコード
            res.headers // ヘッダ
          ];
          callback.apply(this, ret);
        });
      });
      // エラー時
      req.on('error', function (e) {
        if (errback) {
          errback(e);
        }
      });
      // リクエストボディを送信
      req.write(data);
      // リクエスト終了
      req.end();
    },
    showLoading(idList) {
      var loader = this.loader;
      if (!idList) idList = 'body';
      var ids = typeof idList === 'string' ? [idList] : idList;
      ids.forEach(function (id) {
        var domId, domSelecter;
        if (id.indexOf('#') === 0 || id.indexOf('.') === 0) {
          domId = id
            .split('#')
            .join('_')
            .split('.')
            .join('')
            .split(' ')
            .join('');
          domSelecter = id;
        } else {
          domId = id;
          domSelecter = (id === 'body' ? '' : '#') + id;
        }
        if ($('#' + domId + '-joyzo-loading').get(0)) {
          $('#' + domId + '-joyzo-loading').remove();
        }
        var elem = $(domSelecter);
        if (elem.css('position') === 'static') {
          elem.css('position', 'relative');
        }
        elem.append(
          $('<div>')
            .attr('id', domId + '-joyzo-loading')
            .addClass('joyzo-loading')
            .css({
              position: 'absolute',
              top: -4,
              left: -4,
              width: 'calc(100% + 8px)',
              height: 'calc(100% + 8px)',
              backgroundColor: 'rgba(0, 0, 0, .66)',
              borderRadius: 4,
              zIndex: 10
            })
            .on('click scroll', function (e) {
              e.stopPropagation();
              return false;
            })
            .append($(loader).clone())
        );
      });
    },
    // DOMエリア個別ローディング消去
    hideLoading(idList) {
      if (idList) {
        var ids = typeof idList === 'string' ? [idList] : idList;
        ids.forEach(function (id) {
          var domId;
          if (id.indexOf('#') === 0 || id.indexOf('.') === 0) {
            domId = id
              .split('#')
              .join('_')
              .split('.')
              .join('')
              .split(' ')
              .join('');
          } else {
            domId = id;
          }
          $('#' + domId + '-joyzo-loading').remove();
        });
      } else {
        $('.joyzo-loading').remove();
      }
    }
  }
};
</script>

<style lang="scss" scoped>
#lbo-for-message {
  * {
    font-family: 'Hiragino Kaku Gothic ProN', 'メイリオ', Meiryo, sans-serif !important;
    box-sizing: border-box;
  }
  ul,
  li {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  display: flex;
  flex-direction: column;
  width: 12em;
  h3.credit {
    display: none;
  }
  button {
    margin: 0 !important;
  }
  .lbo-for-message-buttons {
    display: flex;
    width: 640px;
    &:not(.index) {
      padding: 0.25em;
    }
  }
  .lbo-for-message-form {
    display: flex;
    flex-direction: column;
    padding: 2em;
    border: 1px solid #eee;
    background: #fff;
    border-radius: 0.5em;

    width: 50em;
    max-height: 80vh;
    overflow-y: auto;

    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);

    z-index: 2000;
    box-shadow: 0.2em 0.2em 0.8em rgba(123, 123, 123, 0.2);

          & > div {
        display: flex;
        textarea {
          border-radius: 0.5em;
          width: 100%;
          margin: 0;
          padding: 1em 0.75em;
          height: 16em;
          font-size: 1.1em;
        }
        &.buttons {
          margin-top: 1em;
          button {
            flex-basis: 50%;
            // padding: 0.75em 1em;
            font-size: 1.1em;
            margin: 0.5em 0.25em;
            min-height: 3em;
          }
        }
      &.templates {
        font-size: 1em;
        padding: 1.5em;
        width: 100%;
        max-height: 40em;
        overflow: auto;
        ul {
          display: flex;
          flex-direction: column;
          li {
            display: flex;
            flex-direction: column;
            flex-wrap: wrap;
            width: 40em;
            padding: 0.5em 1.5em;
            border-bottom: 2px dotted #ddd;
            cursor: pointer;
            &:hover {
              background: #eee;
            }
            span {
              display: block;
              padding: 0.25em;
              &.title {
                display: flex;
                justify-content: space-between;
                flex-basis: calc(85% - 1em);
                padding: 0 0.5em;
                line-height: 1.8em;
                .type {
                  display: block;
                  font-size: 0.8em;
                  flex-basis: calc(15% - 0.6em);
                  padding: 0 0.25em;
                  line-height: 2.4em;
                  text-align: center;
                  background: rgb(36, 162, 179);
                  color: rgb(223, 238, 240);
                  white-space: nowrap;
                }
              }
              &.mess {
                flex-basis: calc(100% - 1em);
                font-size: 0.92em;
                b {
                  display: block;
                  width: 45em;
                  font-weight: normal;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                }
              }
            }
          }
        }
      }
      &.attachment {
        min-height: 3em;
        width: 100%;
        & > label {
          width: 100%;
          padding: 0.75em;
          background: #f5f5f5;
          cursor: pointer;
          border-radius: 0.5em;
          border: 2px dashed #ccc;
          transition: all 0.3s ease;
          &:hover {
            background: #e8e8e8;
            border-color: #999;
          }
          label {
            user-select: none;
            font-size: 1.1em;
            font-weight: bold;
            color: #333;
          }
          input {
            display: none;
          }
          .attachment-length {
            font-size: 1em;
            margin-top: 0.5em;
            color: #666;
          }
          .attachment-list {
            margin-top: 0.5em;
            li {
              padding: 0.25em 0;
              font-size: 0.95em;
            }
          }
        }
      }
    }
  }
}
</style>
