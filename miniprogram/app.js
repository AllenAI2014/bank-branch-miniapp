const store = require('./utils/store');

App({
  onLaunch() {
    store.ensureInit();
  },
  globalData: {
    prefillPayload: null,
    aiInitialText: '',
    ordersFilter: 'all'
  }
});
