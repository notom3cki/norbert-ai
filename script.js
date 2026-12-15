(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  $('year').textContent = new Date().getFullYear();

  /* ---------- Animacja przepływu agenta AI ---------- */
  var steps = document.querySelectorAll('#flow li');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    steps.forEach(function (s) { s.classList.add('on'); });
  } else {
    // Co 1,4 s zapala kolejny krok; po ostatnim chwila przerwy i start od nowa.
    var count = 1;
    steps[0].classList.add('on');
    setInterval(function () {
      if (count < steps.length) {
        steps[count].classList.add('on');
        count++;
      } else {
        count = 0;
        steps.forEach(function (s) { s.classList.remove('on'); });
      }
    }, 1400);
  }

  /* ---------- Formularz kontaktowy ---------- */
  $('contactForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('formMsg');
    var name = $('name').value.trim();
    var email = $('email').value.trim();
    var text = $('msg').value.trim();
    msg.classList.remove('err');
    if (!name || !text) { msg.classList.add('err'); msg.textContent = 'Uzupełnij imię i opis.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.classList.add('err'); msg.textContent = 'Podaj poprawny adres e-mail.'; return; }
    // TODO: podłącz prawdziwą wysyłkę (np. Formspree, Web3Forms, własne API) – na razie tylko potwierdzenie w przeglądarce.
    msg.textContent = 'Dziękuję! Odezwę się wkrótce.';
    $('contactForm').reset();
  });

  /* ---------- Zakładki: wiadomość / umów rozmowę ---------- */
  var tabs = { msg: $('tab-msg'), meet: $('tab-meet') };
  var panels = { msg: $('panel-msg'), meet: $('panel-meet') };

  function openTab(key, focus) {
    Object.keys(tabs).forEach(function (k) {
      var on = k === key;
      tabs[k].classList.toggle('active', on);
      tabs[k].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[k].tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focus) tabs[key].focus();
  }
  Object.keys(tabs).forEach(function (k) {
    tabs[k].addEventListener('click', function () { openTab(k); });
    tabs[k].addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        openTab(k === 'msg' ? 'meet' : 'msg', true);
      }
    });
  });
  // Przyciski z data-open-tab (np. w sekcji głównej) otwierają odpowiednią zakładkę.
  document.querySelectorAll('[data-open-tab]').forEach(function (a) {
    a.addEventListener('click', function () { openTab(a.dataset.openTab); });
  });

  /* ---------- Umawianie rozmowy ---------- */
  // USTAWIENIA – dostosuj do siebie:
  var BOOKING_URL = '';                               // np. 'https://calendly.com/twoj-login/30min' albo link z Cal.com
  var DAYS_AHEAD  = 10;                               // ile dni roboczych pokazać
  var SLOTS       = ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00'];

  var chosenDay = null, chosenTime = null;

  function chipButton(html, onPick, group) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip-btn';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = html;
    b.addEventListener('click', function () {
      group.querySelectorAll('.chip-btn').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      onPick();
    });
    return b;
  }

  function buildPicker() {
    var days = $('days'), slots = $('slots');
    var d = new Date(); d.setHours(0, 0, 0, 0);
    var added = 0;
    while (added < DAYS_AHEAD) {
      d.setDate(d.getDate() + 1);
      var wd = d.getDay();
      if (wd === 0 || wd === 6) continue;               // tylko dni robocze
      (function (date) {
        var label = date.toLocaleDateString('pl-PL', { weekday: 'short' });
        var rest = date.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
        var full = date.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
        days.appendChild(chipButton(label + '<small>' + rest + '</small>', function () { chosenDay = full; }, days));
      })(new Date(d));
      added++;
    }
    SLOTS.forEach(function (t) {
      slots.appendChild(chipButton(t, function () { chosenTime = t; }, slots));
    });
  }

  if (BOOKING_URL) {
    // Prawdziwy kalendarz zewnętrzny zamiast własnego wyboru terminu.
    var emb = $('bookingEmbed');
    var f = document.createElement('iframe');
    f.src = BOOKING_URL; f.title = 'Kalendarz – umów rozmowę'; f.loading = 'lazy';
    emb.appendChild(f); emb.hidden = false;
    $('meetForm').hidden = true;
  } else {
    buildPicker();
  }

  $('meetForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('meetMsg');
    var name = $('mName').value.trim();
    var email = $('mEmail').value.trim();
    msg.classList.add('err');
    if (!chosenDay || !chosenTime) { msg.textContent = 'Wybierz dzień i godzinę.'; return; }
    if (!name) { msg.textContent = 'Podaj imię.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'Podaj poprawny adres e-mail.'; return; }
    // TODO: wyślij dane (name, email, chosenDay, chosenTime, $('topic').value) przez backend / Formspree.
    msg.classList.remove('err');
    msg.textContent = 'Dziękuję! Zapisałem prośbę: ' + chosenDay + ', ' + chosenTime + '. Potwierdzę termin e-mailem.';
    $('meetForm').reset();
    chosenDay = chosenTime = null;
    document.querySelectorAll('#days .chip-btn, #slots .chip-btn').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
  });
})();
