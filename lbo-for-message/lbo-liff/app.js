const LIFF_ID = 'YOUR_LIFF_ID'; // TODO: 設定する
const KINTONE_BASE_URL = 'https://your-subdomain.cybozu.com'; // TODO: 設定する
const KINTONE_APP_ID = 'YOUR_APP_ID'; // TODO: 設定する
const KINTONE_API_TOKEN = 'YOUR_API_TOKEN'; // TODO: 設定する
const FIELD_LINE_ID = 'LINEID'; // ユーザー情報アプリのフィールドコード
const FIELD_USER_NAME = 'ユーザー名'; // ユーザー名フィールドコード
// 追加で連携したいkintoneフィールドを環境変数から読み込む（JSON文字列）
const ADDITIONAL_FIELDS = window.ADDITIONAL_FIELDS || [];
const FORM_KEY = 'YOUR_FORM_KEY'; // URLパラメータで渡すキー
const FIELD_PARAM = 'field_1'; // LINE IDを受け取るパラメータ名

async function main() {
  await liff.init({ liffId: LIFF_ID });
  if (!liff.isLoggedIn()) {
    liff.login();
    return;
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('key') !== FORM_KEY) {
    alert('キーが無効です');
    return;
  }

  let lineId = params.get(FIELD_PARAM);
  if (!lineId) {
    try {
      const profile = await liff.getProfile();
      lineId = profile.userId;
    } catch (e) {
      console.error(e);
      alert('LINE IDを取得できませんでした');
      return;
    }
  }
  document.getElementById('lineId').value = lineId;

  // 追加フィールドをフォームに生成
  const extraContainer = document.getElementById('additional-fields');
  ADDITIONAL_FIELDS.forEach(({ code, label }) => {
    const div = document.createElement('div');
    const labelEl = document.createElement('label');
    labelEl.setAttribute('for', code);
    labelEl.textContent = label || code;
    const inputEl = document.createElement('input');
    inputEl.type = 'text';
    inputEl.id = code;
    inputEl.required = true;
    div.appendChild(labelEl);
    div.appendChild(inputEl);
    extraContainer.appendChild(div);
  });

  const form = document.getElementById('user-form');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const userName = document.getElementById('displayName').value;
    const record = {
      [FIELD_LINE_ID]: { value: lineId },
      [FIELD_USER_NAME]: { value: userName }
    };
    ADDITIONAL_FIELDS.forEach(({ code }) => {
      record[code] = { value: document.getElementById(code).value };
    });

    try {
      const query = encodeURIComponent(`${FIELD_LINE_ID} = "${lineId}"`);
      const getRes = await fetch(`${KINTONE_BASE_URL}/k/v1/records.json?app=${KINTONE_APP_ID}&query=${query}`, {
        headers: { 'X-Cybozu-API-Token': KINTONE_API_TOKEN }
      });
      const getData = await getRes.json();

      if (getData.records && getData.records.length > 0) {
        const recordId = getData.records[0].$id.value;
        await fetch(`${KINTONE_BASE_URL}/k/v1/record.json`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Cybozu-API-Token': KINTONE_API_TOKEN
          },
          body: JSON.stringify({
            app: KINTONE_APP_ID,
            id: recordId,
            record
          })
        });
      } else {
        await fetch(`${KINTONE_BASE_URL}/k/v1/record.json`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Cybozu-API-Token': KINTONE_API_TOKEN
          },
          body: JSON.stringify({
            app: KINTONE_APP_ID,
            record
          })
        });
      }

      alert('登録が完了しました');
    } catch (err) {
      console.error(err);
      alert('登録に失敗しました');
    }
  });
}

main();
