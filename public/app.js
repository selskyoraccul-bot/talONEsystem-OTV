(function () {
  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    if (tg.colorScheme === 'light') {
      document.body.classList.add('tg-theme-light');
    }
  }

  const btn = document.getElementById('btn');
  const out = document.getElementById('out');
  const err = document.getElementById('err');

  function setHidden(el, hide) {
    el.classList.toggle('hidden', Boolean(hide));
  }

  function showError(msg) {
    err.textContent = msg || '';
    setHidden(err, !msg);
  }

  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return d.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
  }

  btn.addEventListener('click', async function () {
    showError('');
    setHidden(out, true);

    const initData = tg && tg.initData ? tg.initData : '';
    if (!initData) {
      showError(
        'Откройте приложение из Telegram (кнопка мини-приложения). В браузере без Telegram данные недоступны.'
      );
      return;
    }

    btn.disabled = true;
    try {
      const res = await fetch('/api/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData }),
      });
      const data = await res.json().catch(function () {
        return {};
      });
      if (!res.ok || !data.ok) {
        showError(data.error || 'Ошибка сервера');
        return;
      }

      const n = data.number;
      const reused = data.reused;
      const cool = data.cooldownEndsAt;

      out.innerHTML =
        '<span class="ticket-out-label">Ваш талон</span>' +
        '<span class="num">№ ' +
        String(n) +
        '</span>' +
        (reused
          ? '<span class="ticket-out-note">Тот же номер до ' + fmtTime(cool) + '</span>'
          : '');
      setHidden(out, false);

      if (tg && tg.HapticFeedback) {
        tg.HapticFeedback.notificationOccurred('success');
      }
    } catch (e) {
      showError('Нет сети или сервер недоступен');
    } finally {
      btn.disabled = false;
    }
  });
})();
