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
})();
