if ('serviceWorker' in navigator && ['http:', 'https:'].includes(location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(error => {
    console.warn('オフライン用の準備に失敗しました。', error);
  });
}
