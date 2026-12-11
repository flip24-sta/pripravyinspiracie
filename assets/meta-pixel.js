/*
 * Meta (Facebook) Pixel s cookie lištou.
 *
 * Pixel sa načíta až po súhlase návštevníka (GDPR). Kým návštevník nesúhlasí,
 * udalosti sa držia v rade; ak odmietne, zahodia sa.
 *
 * Nastavenie: doplňte ID pixelu do META_PIXEL_ID nižšie
 * (Meta Events Manager → Zdroje údajov → váš pixel → ID).
 * Kým je prázdne, nenačíta sa nič a lišta sa nezobrazí.
 *
 * Použitie v stránke: window.mpTrack('AddToCart', { value: 9, currency: 'EUR' })
 */
(function () {
  var META_PIXEL_ID = '3130502643963030';

  var CONSENT_KEY = 'pi_cookie_consent'; // 'granted' | 'denied'
  var queue = [];
  var loaded = false;

  function getConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function setConsent(v) {
    try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {}
  }

  function loadPixel() {
    if (loaded || !META_PIXEL_ID) return;
    loaded = true;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
    queue.forEach(function (q) { window.fbq('track', q[0], q[1] || {}, q[2] || {}); });
    queue = [];
  }

  window.mpTrack = function (event, params, opts) {
    if (!META_PIXEL_ID) return;
    var c = getConsent();
    if (c === 'denied') return;
    if (loaded && window.fbq) { window.fbq('track', event, params || {}, opts || {}); return; }
    queue.push([event, params, opts]);
  };

  function showBanner() {
    var css = document.createElement('style');
    css.textContent =
      '#piCookieBar{position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;max-width:640px;margin:0 auto;' +
      'background:#fff;border:1px solid #F1E2D5;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.12);' +
      'padding:18px 20px;font-family:inherit;font-size:.9rem;color:#5f5450;line-height:1.5}' +
      '#piCookieBar a{color:#894E44}' +
      '#piCookieBar .pi-cb-btns{display:flex;gap:10px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}' +
      '#piCookieBar button{border:0;border-radius:999px;padding:10px 20px;font-weight:700;cursor:pointer;font-size:.88rem}' +
      '#piCookieBar .pi-cb-yes{background:#E39A8D;color:#fff}' +
      '#piCookieBar .pi-cb-no{background:#FEF1EE;color:#894E44}';
    document.head.appendChild(css);

    var bar = document.createElement('div');
    bar.id = 'piCookieBar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Súhlas s cookies');
    bar.innerHTML =
      '<div>Používame marketingové cookies (Meta Pixel), aby sme vedeli merať, ktoré reklamy fungujú. ' +
      'Načítajú sa iba s vaším súhlasom. Viac v <a href="/ochrana-osobnych-udajov">ochrane osobných údajov</a>.</div>' +
      '<div class="pi-cb-btns">' +
      '<button type="button" class="pi-cb-no">Odmietnuť</button>' +
      '<button type="button" class="pi-cb-yes">Súhlasím</button>' +
      '</div>';
    document.body.appendChild(bar);

    bar.querySelector('.pi-cb-yes').addEventListener('click', function () {
      setConsent('granted'); bar.remove(); loadPixel();
    });
    bar.querySelector('.pi-cb-no').addEventListener('click', function () {
      setConsent('denied'); bar.remove(); queue = [];
    });
  }

  if (!META_PIXEL_ID) return;
  var consent = getConsent();
  if (consent === 'granted') {
    loadPixel();
  } else if (consent !== 'denied') {
    if (document.body) showBanner();
    else document.addEventListener('DOMContentLoaded', showBanner);
  }
})();
