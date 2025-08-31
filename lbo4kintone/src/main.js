import { createApp, h } from 'vue';
import App from './App.vue';
((PLUGIN_ID) => {
  'use strict';
  // eslint-disable-next-line no-undef
  const config = kintone.plugin.app.getConfig(PLUGIN_ID);
  console.log('confiig', config);
  const events = ['app.record.detail.show'];
  if (config.LIST_MODE !== '0') {
    events.push('app.record.index.show');
  }
  // eslint-disable-next-line no-undef
  kintone.events.on(events, (event) => {
    // eslint-disable-next-line no-undef
    const $menuSpace =
      // eslint-disable-next-line no-undef
      kintone.mobile.app.getHeaderSpaceElement() ||
      // eslint-disable-next-line no-undef
      kintone.app.record.getHeaderMenuSpaceElement() ||
      // eslint-disable-next-line no-undef
      kintone.app.getHeaderMenuSpaceElement();
    if ($menuSpace) {
      const container = document.createElement('div');
      container.id = 'joy-kintone-header-menu-space';
      container.style.display = 'inline-block';
      $menuSpace.appendChild(container);
      createApp({
        render: () => h(App, { event: event, config: config })
      }).mount('#joy-kintone-header-menu-space');
    }
    return event;
  });
  // eslint-disable-next-line no-undef
})(kintone.$PLUGIN_ID);
