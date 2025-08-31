((PLUGIN_ID) => {
  'use strict';
  const config = kintone.plugin.app.getConfig(PLUGIN_ID);
  const cancel = document.getElementById('cancel');
  const save = document.getElementById('save');
  let formData, entries, ent;
  cancel.addEventListener('click', () => {
    history.back();
  });
  save.addEventListener('click', () => {
    formData = new FormData(document.forms['plugin-config-form']);
    entries = formData.entries();
    config['ATTACHMENT_MULTIPLE'] = '0';
    for (ent of entries) {
      config[ent[0]] = ent[1];
    }
    kintone.plugin.app.setConfig(config);
  });

  const form = document.forms['plugin-config-form'];
  Object.keys(config).forEach((k) => {
    if (!form[k]) return;
    if (form[k].type === 'checkbox') {
      form[k].checked = Number(config[k] || 0);
    } else {
      form[k].value = config[k];
    }
  });
})(kintone.$PLUGIN_ID);
