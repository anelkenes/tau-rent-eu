(() => {
  const WA = '77016572256';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = n => n.toLocaleString('ru-RU').replace(/\u00a0|,/g, ' ') + ' ₸';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hdr = $('#hdr');
  const menu = $('#menu');
  const fab = $('#fab');
  const onScroll = () => { hdr.classList.toggle('solid', scrollY > 40 || !menu.hidden); fab.classList.toggle('hide', scrollY < innerHeight * 0.6); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const burger = $('#burger');
  const setMenu = open => { burger.setAttribute('aria-expanded', open); menu.hidden = !open; hdr.classList.toggle('solid', open || scrollY > 40); };
  burger.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  const targets = $$('.rv, .img-rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(t => io.observe(t));
  } else targets.forEach(t => t.classList.add('in'));

  const sessions = { day: ['день', '08:00–18:00'], night: ['ночь', '18:00–01:00'], full: ['сутки', '24 часа'] };
  const prices = { kid: { day: [6500, 7500], night: [7000, 8000], full: [8500, 9500] }, young: { day: [7500, 8500], night: [8000, 9000], full: [9500, 10500] }, adult: { day: [8500, 9500], night: [9000, 10000], full: [10500, 11500] } };
  const names = { kid: 'Детский', young: 'Молодёжный', adult: 'Взрослый' };
  let ses = 'day', wk = 0;
  const chosen = $('#chosen');
  let chosenText = '';
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const renderSets = () => {
    $$('[data-price]').forEach(el => { el.textContent = fmt(prices[el.dataset.price][ses][wk]); });
    $$('[data-per]').forEach(el => { el.textContent = sessions[ses][0] + ', ' + sessions[ses][1] + ', ' + (wk ? 'выходные' : 'будни'); });
  };
  const seg = (id, cb) => $$('#' + id + ' button').forEach(b => b.addEventListener('click', () => {
    $$('#' + id + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)); cb(b.dataset.v);
  }));
  seg('segSession', v => { ses = v; renderSets(); });
  seg('segDays', v => { wk = +v; renderSets(); });
  $$('[data-book]').forEach(a => a.addEventListener('click', () => {
    const key = Object.keys(names).find(k => names[k] === a.dataset.book);
    chosenText = a.dataset.book + ' комплект, ' + sessions[ses][0] + ', ' + (wk ? 'выходные' : 'будни') + ', ' + fmt(prices[key][ses][wk]);
    chosen.hidden = false; chosen.textContent = 'Выбрано: ' + chosenText;
    $('#bookForm select[name=session]').value = ses;
  }));

  const items = [
    ['Техника', 'set', 'Сноуборд или лыжи с ботинками (+ палки)', 6000],
    ['Техника', 'board', 'Сноуборд или лыжи', 4500],
    ['Техника', 'kidb', 'Детский сноуборд или лыжи', 3500],
    ['Техника', 'boots', 'Ботинки', 3000],
    ['Техника', 'boa', 'Ботинки BOA', 4000],
    ['Одежда', 'suit', 'Комбинезон или куртка + штаны', 6000],
    ['Одежда', 'jacket', 'Куртка', 3500],
    ['Одежда', 'pants', 'Штаны', 3000],
    ['Одежда', 'kidsuit', 'Детский костюм', 4000],
    ['Аксессуары', 'helmet', 'Шлем', 2000],
    ['Аксессуары', 'gloves', 'Перчатки', 2000],
    ['Аксессуары', 'kidgloves', 'Детские перчатки', 1500],
    ['Аксессуары', 'goggles', 'Очки', 1500],
    ['Аксессуары', 'balaclava', 'Балаклава', 1000],
  ];
  const qty = Object.fromEntries(items.map(i => [i[1], 0]));
  let sessionsN = 1;
  const plist = $('#plist');
  let group = '';
  items.forEach(([g, id, name, price]) => {
    if (g !== group) { group = g; const h = document.createElement('div'); h.className = 'pgroup'; h.innerHTML = '<h3>' + g + '</h3>'; plist.appendChild(h); }
    const row = document.createElement('div'); row.className = 'prow';
    row.innerHTML = '<span class="prow-name">' + name + '</span><div class="prow-r"><span class="prow-price">' + fmt(price) + '</span><div class="qty"><button type="button" data-m="' + id + '" aria-label="Убрать: ' + name + '">−</button><output data-q="' + id + '">0</output><button type="button" data-p="' + id + '" aria-label="Добавить: ' + name + '">+</button></div></div>';
    plist.lastElementChild.appendChild(row);
  });
  const renderCalc = () => {
    $$('[data-q]').forEach(o => { o.textContent = qty[o.dataset.q]; });
    const picked = items.filter(i => qty[i[1]] > 0);
    const label = i => i[2] + (qty[i[1]] > 1 ? ' × ' + qty[i[1]] : '');
    $('#calcItems').innerHTML = picked.length ? picked.map(i => '<li><span>' + label(i) + '</span><span>' + fmt(i[3] * qty[i[1]]) + '</span></li>').join('') : '<li class="calc-empty">Добавьте позиции из прайса кнопкой «+».</li>';
    const sum = picked.reduce((s, i) => s + i[3] * qty[i[1]], 0) * sessionsN;
    $('#calcTotal').textContent = fmt(sum);
    $('#sesN').textContent = sessionsN;
    const ids = picked.map(i => i[1]);
    const gear = ids.some(i => ['set', 'board', 'kidb'].includes(i)), clothes = ids.some(i => ['suit', 'jacket', 'pants', 'kidsuit'].includes(i));
    $('#calcNote').textContent = gear && clothes ? 'Если нужна и техника, и одежда, комплект обычно выгоднее.' : 'Оплата при получении, наличными или Kaspi.';
    return { picked, sum, label };
  };
  plist.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) qty[b.dataset.p] = Math.min(20, qty[b.dataset.p] + 1);
    if (b.dataset.m) qty[b.dataset.m] = Math.max(0, qty[b.dataset.m] - 1);
    renderCalc();
  });
  $('#sesMinus').addEventListener('click', () => { sessionsN = Math.max(1, sessionsN - 1); renderCalc(); });
  $('#sesPlus').addEventListener('click', () => { sessionsN = Math.min(14, sessionsN + 1); renderCalc(); });
  $('#calcBook').addEventListener('click', () => {
    const { picked, sum, label } = renderCalc();
    if (!picked.length) return;
    chosenText = 'Набор: ' + picked.map(label).join(', ') + '; сеансов: ' + sessionsN + '; итого ' + fmt(sum);
    chosen.hidden = false; chosen.textContent = 'Выбрано: ' + chosenText;
  });
  renderCalc();

  const form = $('#bookForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form), err = $('#formErr');
    const name = (f.get('name') || '').trim(), phone = (f.get('phone') || '').trim();
    if (!name) { err.hidden = false; err.textContent = 'Укажите имя, чтобы мы знали, к кому обращаться.'; form.name.focus(); return; }
    if (phone.replace(/\D/g, '').length < 10) { err.hidden = false; err.textContent = 'Проверьте номер телефона: нужно минимум 10 цифр.'; form.phone.focus(); return; }
    err.hidden = true;
    const s = f.get('session');
    const date = f.get('date') ? new Date(f.get('date') + 'T00:00:00').toLocaleDateString('ru-RU') : 'не указана';
    const lines = ['Здравствуйте! Хочу забронировать прокат.', 'Имя: ' + name, 'Телефон: ' + phone, 'Дата: ' + date, 'Сеанс: ' + cap(sessions[s][0]) + ', ' + sessions[s][1], 'Человек: ' + (f.get('people') || 1)];
    if (chosenText) lines.push(chosenText);
    if ((f.get('size') || '').trim()) lines.push('Рост и размер: ' + f.get('size').trim());
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    $('#formOk').hidden = false;
  });
})();
