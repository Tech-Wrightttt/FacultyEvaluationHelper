// Adds an "Evaluation helper" button to the Faculty Evaluation page.
// Fills one evaluation with answers you choose, then stops so you can review and submit it.
(() => {
  const RATINGS = { 5: 'Superior or Outstanding', 4: 'Very Good', 3: 'Good', 2: 'Needs Improvement', 1: 'Poor' };
  const RATED = {
    'Teacher Characteristics': 5,
    'Instructional Competence': 10,
    'Teaching Effectiveness': 5,
    'Assessment': 5,
    'Classroom Management': 10,
  };
  const COMMENT_SECTION = 'Overall Learning Experience';
  const COMMENTS = [
    'Take another course with this teacher? Yes or No, and why',
    'What do you like best about how this course was handled?',
    'What improvements do you suggest?',
    'Other comments and suggestions',
  ];
  const PANEL_ID = 'eval-helper';
  const PAGE_PATH = '/studentmanagement/facultyevaluation';
  let busy = false;
  let refreshList = () => {};

  const onPage = () => location.pathname.toLowerCase().replace(/\/+$/, '') === PAGE_PATH;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();

  async function waitFor(check, what, timeout = 15000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const result = check();
      if (result) return result;
      await sleep(100);
    }
    throw new Error(`Timed out waiting for ${what}.`);
  }

  const getDialog = () =>
    [...document.querySelectorAll('[role=dialog]')].find(d => d.textContent.includes('Evaluate Faculty'));
  const getButton = (root, name) =>
    [...root.querySelectorAll('button')].find(b => clean(b.textContent).toLowerCase() === name);
  const getSection = dialog => {
    const texts = new Set([...dialog.querySelectorAll('*')].map(e => clean(e.textContent)));
    return [...Object.keys(RATED), COMMENT_SECTION].find(name => texts.has(name));
  };
  const getRadios = dialog => [...dialog.querySelectorAll('input[type=radio]')];
  const getTextareas = dialog =>
    [...dialog.querySelectorAll('textarea')].filter(t => t.getAttribute('aria-hidden') !== 'true');

  function getRows() {
    const headers = [...document.querySelectorAll('thead th')].map(h => clean(h.textContent).toLowerCase());
    const column = name => headers.findIndex(h => h.includes(name));
    const [name, code, course, schedule, submitted] =
      ['faculty name', 'course code', 'description', 'schedule', 'submitted'].map(column);
    if ([name, code, course, schedule, submitted].includes(-1)) throw new Error('Could not find the faculty table. Click SEARCH first.');
    return [...document.querySelectorAll('tbody tr')]
      .filter(row => row.cells.length === headers.length)
      .map(row => {
        const text = i => clean(row.cells[i].textContent);
        return {
          row, name: text(name), code: text(code), course: text(course), schedule: text(schedule), submitted: text(submitted),
          key: [name, code, course, schedule].map(text).join(' | '),
        };
      });
  }

  // The table is missing while the page loads or searches, so treat that as empty.
  function readRows() {
    try {
      return getRows();
    } catch {
      return [];
    }
  }

  // "4" rates every question 4. "5,4,4,3,5" rates each question separately.
  function parseRatings(input, count, section) {
    const values = input.split(/[\s,]+/).filter(Boolean);
    if (!values.length || values.some(v => !RATINGS[v])) throw new Error(`${section}: use ratings from 1 to 5.`);
    if (values.length === 1) return Array(count).fill(Number(values[0]));
    if (values.length !== count) throw new Error(`${section}: enter 1 rating or exactly ${count}.`);
    return values.map(Number);
  }

  async function fillRatings(section, ratings) {
    await waitFor(() => getRadios(getDialog()).length === ratings.length * 5, `${ratings.length} questions in ${section}`);
    for (const [i, rating] of ratings.entries()) {
      const pick = () => getRadios(getDialog())[i * 5 + 5 - rating];
      const label = clean(pick().closest('label')?.textContent);
      if (label && label !== RATINGS[rating]) throw new Error(`${section} question ${i + 1}: unexpected option "${label}".`);
      if (!pick().checked) pick().click();
      await waitFor(() => pick().checked, `${section} question ${i + 1} to be selected`, 3000);
    }
  }

  async function fillComments(comments) {
    await waitFor(() => getTextareas(getDialog()).length === comments.length, 'the comment boxes');
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    for (const [i, comment] of comments.entries()) {
      const box = getTextareas(getDialog())[i];
      setValue.call(box, comment);
      box.dispatchEvent(new Event('input', { bubbles: true }));
      box.dispatchEvent(new Event('change', { bubbles: true }));
      // The site saves a comment only when its box loses focus.
      box.dispatchEvent(new FocusEvent('blur'));
      box.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      await sleep(100);
      if (getTextareas(getDialog())[i].value !== comment) throw new Error(`Comment ${i + 1} was not accepted.`);
    }
  }

  async function fillEvaluation(key, ratings, comments) {
    const target = getRows().find(r => r.key === key && !r.submitted);
    if (!target) throw new Error('That evaluation is no longer in the pending list.');
    const actions = target.row.cells[target.row.cells.length - 1];
    (actions.querySelector('button, a, svg') || actions)
      .dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    const dialog = await waitFor(getDialog, 'the evaluation window');
    await waitFor(() => {
      const text = clean(getDialog()?.textContent);
      return text.includes(target.name) && text.includes(target.course);
    }, `the window to show ${target.name}`);
    await waitFor(() => getButton(dialog, 'start') || getSection(dialog), 'the START button');
    getButton(dialog, 'start')?.click();

    const done = new Set();
    while (true) {
      const section = await waitFor(() => {
        const s = getDialog() && getSection(getDialog());
        return s && !done.has(s) && s;
      }, 'the next section');
      if (section === COMMENT_SECTION) {
        const missed = Object.keys(RATED).filter(s => !done.has(s));
        if (missed.length) throw new Error(`The form skipped: ${missed.join(', ')}. Check it before submitting.`);
        return fillComments(comments);
      }
      await fillRatings(section, ratings[section]);
      done.add(section);
      const next = await waitFor(() => {
        const b = getButton(getDialog(), 'next');
        return b && !b.disabled && b;
      }, 'the NEXT button');
      next.click();
    }
  }

  // Runs after filling: waits for you to submit or close the window, then offers the next teacher.
  async function waitForReview(key) {
    let closedSince = 0;
    while (!closedSince || Date.now() - closedSince < 3000) {
      closedSince = getDialog() ? 0 : closedSince || Date.now();
      await sleep(300);
    }
    if (!onPage()) return;
    getButton(document, 'search')?.click();
    await sleep(3000);
    if (!onPage()) return;
    await waitFor(() => readRows().length, 'the faculty table');
    if (!onPage()) return;
    const submitted = getRows().some(r => r.key === key && r.submitted);
    showPanel(submitted ? `Submitted: ${key}` : `Not shown as submitted yet: ${key}. Check the table.`, submitted);
  }

  function el(tag, props = {}, style = '', children = []) {
    const node = Object.assign(document.createElement(tag), props);
    node.style.cssText = style;
    node.append(...children);
    return node;
  }

  const STYLES = `
    :host { all: initial; position: fixed; top: 16px; right: 16px; z-index: 99999; }
    * { box-sizing: border-box; }
    .panel { width: 420px; max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); display: flex; flex-direction: column;
      overflow: hidden; background: #fff; color: #222; border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,.35); font: 14px/1.4 "Segoe UI", Arial, sans-serif; }
    header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: #8a333b; color: #fff; }
    h2 { margin: 0; font-size: 17px; }
    h3 { margin: 18px 0 4px; font-size: 14px; color: #8a333b; }
    .body { padding: 14px 16px; overflow-y: auto; }
    .hint { margin: 4px 0 8px; font-size: 12px; color: #5c5c5c; }
    .status { margin: 0 0 12px; padding: 9px 12px; border-radius: 6px; background: #fdecee; color: #8a1f2b; font-weight: 600; }
    .status.success { background: #e7f6ec; color: #17603a; }
    .status:empty { display: none; }
    label { display: block; margin-top: 10px; font-weight: 600; }
    select, input, textarea { width: 100%; padding: 8px; border: 1px solid #8c8c8c; border-radius: 6px; background: #fff; color: #222; font: inherit; font-weight: 400; }
    select, textarea { margin-top: 4px; }
    textarea { resize: vertical; }
    .rating { padding: 8px 0; border-bottom: 1px solid #eee; }
    .rating.all { padding: 8px 10px; border: 0; border-radius: 8px; background: #f7eff0; }
    .rating label { margin: 0 0 5px; }
    .controls { display: flex; gap: 5px; }
    button { border: 1px solid #8a333b; border-radius: 6px; background: #fff; color: #8a333b; font: inherit; font-weight: 600; cursor: pointer; }
    .controls button { flex: 0 0 34px; height: 36px; }
    .controls button[aria-pressed=true] { background: #8a333b; color: #fff; }
    .controls input { min-width: 0; }
    .close { width: 32px; height: 32px; border: 0; background: transparent; color: #fff; font-size: 20px; line-height: 1; }
    .actions { padding: 12px 16px; border-top: 1px solid #e3e3e3; }
    .fill { width: 100%; padding: 11px; background: #8a333b; color: #fff; }
    .fill:hover { background: #6f272e; }
    footer { margin-top: 9px; text-align: center; font-size: 11px; letter-spacing: .5px; color: #5c5c5c; }
    :focus-visible { outline: 3px solid #e0a100; outline-offset: 1px; }
  `;

  // Buttons 1-5 plus a text box that also accepts one rating per question.
  function ratingControl(id, title, placeholder, className = 'rating') {
    const input = el('input', { id, type: 'text', placeholder });
    const buttons = [1, 2, 3, 4, 5].map(n => {
      const button = el('button', { type: 'button', textContent: n, title: RATINGS[n] });
      button.setAttribute('aria-label', `${title}: ${n}, ${RATINGS[n]}`);
      button.onclick = () => {
        input.value = n;
        input.dispatchEvent(new Event('input'));
      };
      return button;
    });
    const sync = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', input.value.trim() === String(i + 1)));
    input.addEventListener('input', sync);
    sync();
    const node = el('div', { className }, '', [
      el('label', { htmlFor: id, textContent: title }),
      el('div', { className: 'controls' }, '', [...buttons, input]),
    ]);
    return { node, input };
  }

  function showPanel(message = '', success = false) {
    document.getElementById(PANEL_ID)?.remove();
    const status = el('p');
    status.setAttribute('role', 'status');
    const body = el('div', { className: 'body' });
    const setStatus = (text, ok = false) => {
      status.textContent = text;
      status.className = ok ? 'status success' : 'status';
      body.scrollTop = 0;
    };

    const teacher = el('select', { id: 'teacher' });
    const count = el('p', { className: 'hint' });
    let listed = null;
    refreshList = () => {
      const pending = readRows().filter(r => !r.submitted);
      const signature = JSON.stringify(pending.map(r => r.key));
      if (signature === listed) return;
      listed = signature;
      const selected = teacher.value;
      const labels = pending.map(r => `${r.name} - ${r.code} ${r.course}`);
      teacher.replaceChildren(
        el('option', { value: '', textContent: pending.length ? 'Choose a teacher' : 'No pending evaluations found' }),
        ...pending.map((r, i) => el('option', {
          value: r.key,
          textContent: labels.filter(l => l === labels[i]).length > 1 ? `${labels[i]} (${r.schedule})` : labels[i],
        })),
      );
      teacher.value = pending.some(r => r.key === selected) ? selected : '';
      count.textContent = pending.length
        ? `${pending.length} pending in the table on this page.`
        : 'Choose your Academic Year and Term on the page, then click SEARCH.';
    };
    refreshList();

    const all = ratingControl('all', 'Same rating for all sections', 'Optional shortcut', 'rating all');
    const sections = Object.entries(RATED).map(([section, questions], i) =>
      ({ section, questions, ...ratingControl(`section-${i}`, section, `or ${questions} ratings: 5,4,...`) }));
    all.input.addEventListener('input', () => sections.forEach(({ input }) => {
      input.value = all.input.value;
      input.dispatchEvent(new Event('input'));
    }));
    const comments = COMMENTS.map((question, i) => ({ question, input: el('textarea', { id: `comment-${i}`, rows: 2 }) }));

    const close = el('button', { type: 'button', className: 'close', textContent: '×' });
    close.setAttribute('aria-label', 'Close');
    const fill = el('button', { type: 'button', className: 'fill', textContent: 'Fill evaluation' });
    body.append(
      status,
      el('label', { htmlFor: 'teacher', textContent: 'Which evaluation?' }), teacher, count,
      el('h3', { textContent: 'Ratings' }),
      el('p', { className: 'hint', textContent: Object.entries(RATINGS).reverse().map(([n, t]) => `${n} = ${t}`).join(' · ') }),
      all.node, ...sections.map(s => s.node),
      el('h3', { textContent: 'Comments' }),
      ...comments.flatMap(({ question, input }) => [el('label', { htmlFor: input.id, textContent: question }), input]),
    );
    const panel = el('div', { id: PANEL_ID });
    panel.attachShadow({ mode: 'open' }).append(
      el('style', { textContent: STYLES }),
      el('div', { className: 'panel' }, '', [
        el('header', {}, '', [el('h2', { textContent: 'Faculty Evaluation Helper' }), close]),
        body,
        el('div', { className: 'actions' }, '', [fill, el('footer', { textContent: 'Made by Tech-Wrightttt' })]),
      ]),
    );
    setStatus(message, success);
    close.onclick = () => panel.remove();

    fill.onclick = async () => {
      const key = teacher.value;
      let ratings;
      try {
        if (!key) throw new Error('Choose an evaluation.');
        ratings = Object.fromEntries(sections.map(({ section, questions, input }) =>
          [section, parseRatings(input.value, questions, section)]));
      } catch (error) {
        setStatus(error.message);
        return;
      }
      busy = true;
      panel.style.display = 'none';
      try {
        await fillEvaluation(key, ratings, comments.map(c => c.input.value.trim()));
      } catch (error) {
        console.error(error);
        busy = false;
        panel.style.display = '';
        setStatus(`Stopped: ${error.message} Nothing was submitted. Close the evaluation window before retrying.`);
        return;
      }
      panel.remove();
      alert('Filled in. Review your answers, then click NEXT and submit it yourself.');
      try {
        await waitForReview(key);
      } catch (error) {
        console.error(error);
        alert(`${error.message} Reload the page to continue.`);
      } finally {
        busy = false;
      }
    };
    document.body.append(panel);
  }

  const launcher = el('button', { type: 'button', textContent: 'Evaluation helper' },
    'position:fixed;right:16px;bottom:16px;z-index:99999;padding:10px 16px;border:0;border-radius:6px;background:#8a333b;color:#fff;font:bold 14px Arial,sans-serif;cursor:pointer');
  launcher.hidden = true;
  launcher.onclick = () => showPanel();
  document.body.append(launcher);

  // The site changes pages without reloading, so keep checking which page is open.
  setInterval(() => {
    if (!onPage()) document.getElementById(PANEL_ID)?.remove();
    else if (document.getElementById(PANEL_ID)) refreshList();
    launcher.hidden = !onPage() || busy || Boolean(document.getElementById(PANEL_ID) || getDialog());
  }, 500);
})();
