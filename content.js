// Googlify — turns a LeetCode problem page into a Google Docs-style
// interview document. Examples/constraints stay hidden until you ask the
// "interviewer" for them. No compiler, no syntax highlighting — just a doc.
(() => {
  'use strict';
  if (window.top !== window) return;
  if (window.__googlifyInit) return;
  window.__googlifyInit = true;

  const DISABLED_KEY = 'googlify:disabled';   // whole-tab opt-out ("End interview")
  const DONE_PREFIX = 'googlify:done:';       // per-problem opt-out ("Finish")
  const INTERVIEW_MINUTES = 45;

  let root = null;       // overlay root element
  let refs = {};         // named element references inside the overlay
  let current = null;    // { slug, sections, reveals }
  let timerState = null; // { left, running, id, warned, ended }
  let saveTimer = null;
  let tabChrome = { savedTitle: null, favicons: null, createdLink: null };

  // ---------------------------------------------------------------- icons

  const SVG = {
    undo: 'M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z',
    redo: 'M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z',
    print: 'M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z',
    spell: 'M12.45 16h2.09L9.43 3H7.57L2.46 16h2.09l1.12-3h5.64l1.14 3zm-6.02-5L8.5 5.48 10.57 11H6.43zm15.16.59l-8.09 8.09L9.83 16l-1.41 1.41 5.09 5.09L23 13l-1.41-1.41z',
    bold: 'M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z',
    italic: 'M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z',
    underline: 'M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z',
    color: 'M5.49 17h2.42l1.27-3.58h5.65L16.09 17h2.42L13.25 3h-2.5L5.49 17zm4.42-5.61l2.03-5.79h.12l2.03 5.79H9.91zM2 20h20v3H2v-3z',
    link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
    comment: 'M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z',
    image: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
    alignLeft: 'M15 15H3v2h12v-2zm0-8H3v2h12V7zM3 13h18v-2H3v2zm0 8h18v-2H3v2zM3 3v2h18V3H3z',
    lineSpacing: 'M6 7h2.5L5 3.5 1.5 7H4v10H1.5L5 20.5 8.5 17H6V7zm4-2v2h12V5H10zm0 14h12v-2H10v2zm0-6h12v-2H10v2z',
    listBullet: 'M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z',
    listNumber: 'M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z',
    indentInc: 'M3 21h18v-2H3v2zM3 8v8l4-4-4-4zm8 9h10v-2H11v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z',
    indentDec: 'M11 17h10v-2H11v2zm-8-5l4 4V8l-4 4zm0 9h18v-2H3v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z',
    clearFormat: 'M3.27 5L2 6.27l6.97 6.97L6.5 19h3l1.57-3.66L16.73 21 18 19.73 3.55 5.27 3.27 5zM6 5v.18L8.82 8h2.4l-.72 1.68 2.1 2.1L14.21 8H20V5H6z',
    cloud: 'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM10 17l-3.5-3.5 1.41-1.41L10 14.17 15.18 9l1.41 1.41L10 17z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
    person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    dropdown: 'M7 10l5 5 5-5z',
    star: 'M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z',
    clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z'
  };

  const DOCS_LOGO =
    '<svg viewBox="0 0 24 24" width="26" height="33">' +
    '<path fill="#4285F4" d="M14.5 1H5.5C4.12 1 3 2.12 3 3.5v17C3 21.88 4.12 23 5.5 23h13c1.38 0 2.5-1.12 2.5-2.5V7.5L14.5 1z"/>' +
    '<path fill="#A1C2FA" d="M14.5 1v5.25c0 .69.56 1.25 1.25 1.25H21L14.5 1z"/>' +
    '<path fill="#F1F1F1" d="M7.5 12h9v1.6h-9zm0 3.2h9v1.6h-9zm0 3.2h6v1.6h-6z"/>' +
    '</svg>';

  const DOC_FAVICON = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
    '<path fill="#4285F4" d="M14.5 1H5.5C4.12 1 3 2.12 3 3.5v17C3 21.88 4.12 23 5.5 23h13c1.38 0 2.5-1.12 2.5-2.5V7.5L14.5 1z"/>' +
    '<path fill="#A1C2FA" d="M14.5 1v5.25c0 .69.56 1.25 1.25 1.25H21L14.5 1z"/>' +
    '<path fill="#FFFFFF" d="M7.5 12h9v1.6h-9zm0 3.2h9v1.6h-9zm0 3.2h6v1.6h-6z"/>' +
    '</svg>');

  function icon(name, size) {
    size = size || 20;
    return '<svg class="gd-ic" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + SVG[name] + '"/></svg>';
  }

  // ---------------------------------------------------------------- helpers

  function problemSlug(path) {
    const m = (path || location.pathname).match(/\/problems\/([^\/?#]+)/);
    return m ? m[1] : null;
  }

  function enabled() {
    try {
      if (sessionStorage.getItem(DISABLED_KEY) === '1') return false;
      const s = problemSlug();
      if (s && sessionStorage.getItem(DONE_PREFIX + s) === '1') return false;
      return true;
    } catch (e) { return true; }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function storeKey(slug) { return 'googlify:doc:' + slug; }

  function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'gd-toast';
    t.textContent = msg;
    (document.body || document.documentElement).appendChild(t);
    setTimeout(() => t.classList.add('gd-toast-show'), 30);
    setTimeout(() => { t.classList.remove('gd-toast-show'); setTimeout(() => t.remove(), 400); }, 4200);
  }

  // ---------------------------------------------------------------- fetching

  async function fetchViaGraphQL(slug) {
    const res = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        operationName: 'questionContent',
        variables: { titleSlug: slug },
        query: 'query questionContent($titleSlug: String!) { question(titleSlug: $titleSlug) { title content } }'
      })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const q = data && data.data && data.data.question;
    if (q && q.content && q.title) return { title: q.title, content: q.content };
    throw new Error('empty content');
  }

  function fetchViaDom() {
    const el = document.querySelector('[data-track-load="description_content"]');
    if (el && el.innerHTML.trim().length > 50) {
      const title = document.title.replace(/\s*-\s*LeetCode.*$/i, '').replace(/^\d+\.\s*/, '').trim();
      return { title: title || 'Coding question', content: el.innerHTML };
    }
    return null;
  }

  async function fetchQuestion(slug) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try { return await fetchViaGraphQL(slug); } catch (e) { /* fall through */ }
      const dom = fetchViaDom();
      if (dom) return dom;
      await sleep(800 + attempt * 500);
    }
    return null;
  }

  // ---------------------------------------------------------------- parsing

  // Split the problem HTML into: statement (always visible), examples,
  // constraints, follow-up (hidden until asked for).
  function splitSections(html) {
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    const buckets = { statement: [], examples: [], constraints: [], followup: [] };
    let cur = 'statement';
    for (const node of Array.from(parsed.body.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const t = (node.textContent || '').replace(/\u00a0/g, ' ').trim();
        const hasExampleMarker = node.querySelector && node.querySelector('strong.example');
        if (hasExampleMarker || /^Examples?\s*\d*\s*:?\s*$/i.test(t)) cur = 'examples';
        else if (/^Constraints\s*:?\s*$/i.test(t)) cur = 'constraints';
        else if (/^Follow[\s-]*ups?\b/i.test(t)) cur = 'followup';
      }
      buckets[cur].push(node);
    }
    const serialize = (nodes) => {
      const d = document.createElement('div');
      for (const n of nodes) d.appendChild(document.importNode(n, true));
      let out = d.innerHTML;
      out = out.replace(/(?:<p>(?:\s|&nbsp;)*<\/p>\s*)+$/gi, '').trim();
      const meaningful = out.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').trim();
      return meaningful ? out : '';
    };
    return {
      statement: serialize(buckets.statement),
      examples: serialize(buckets.examples),
      constraints: serialize(buckets.constraints),
      followup: serialize(buckets.followup)
    };
  }

  // ---------------------------------------------------------------- shell UI

  function buildShell() {
    root = document.createElement('div');
    root.id = 'googlify-root';

    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    root.innerHTML =
      '<div id="gd-topbar">' +
        '<div class="gd-top-left">' +
          '<div class="gd-docicon">' + DOCS_LOGO + '</div>' +
          '<div class="gd-top-meta">' +
            '<div class="gd-titlebar">' +
              '<span id="gd-docname">Technical Interview — ' + today + '</span>' +
              '<span class="gd-star">' + icon('star', 16) + '</span>' +
              '<span id="gd-save">' + icon('cloud', 16) + '<span id="gd-save-text">Saved</span></span>' +
            '</div>' +
            '<div class="gd-menus">' +
              ['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Extensions', 'Help']
                .map((m) => '<span class="gd-menu">' + m + '</span>').join('') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="gd-top-right">' +
          '<button id="gd-timer" title="Interview timer — click to pause/resume">' + icon('clock', 15) +
            '<span id="gd-timer-text">' + String(INTERVIEW_MINUTES) + ':00</span></button>' +
          '<button class="gd-share">' + icon('lock', 15) + 'Share</button>' +
          '<div class="gd-avatar">' + icon('person', 20) + '</div>' +
        '</div>' +
      '</div>' +
      '<div id="gd-toolbar"><div class="gd-tb-pill" id="gd-tb-pill"></div></div>' +
      '<div id="gd-ruler"><div id="gd-ruler-inner"></div></div>' +
      '<div id="gd-scroll">' +
        '<div id="gd-page">' +
          '<div class="gd-loading"><div class="gd-spin"></div>Preparing your interview doc…</div>' +
        '</div>' +
      '</div>' +
      '<div id="gd-chat">' +
        '<div id="gd-chat-head"><span class="gd-dot"></span><span class="gd-chat-name">Interviewer</span>' +
          '<button id="gd-chat-min" title="Minimize">−</button></div>' +
        '<div id="gd-chat-body">' +
          '<div id="gd-msgs"></div>' +
          '<div id="gd-chips"></div>' +
        '</div>' +
        '<div id="gd-chat-foot">' +
          '<button id="gd-finish" title="Copy your solution and return to LeetCode to run/submit it">✓ Finish — submit on LeetCode</button>' +
          '<div class="gd-foot-row">' +
            '<button id="gd-reset" title="Clear your solution and re-hide examples/constraints for this problem">Reset doc</button>' +
            '<button id="gd-exit" title="Back to normal LeetCode (stays off for this tab)">End interview</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    (document.body || document.documentElement).appendChild(root);

    refs = {
      page: root.querySelector('#gd-page'),
      tbPill: root.querySelector('#gd-tb-pill'),
      saveText: root.querySelector('#gd-save-text'),
      timer: root.querySelector('#gd-timer'),
      timerText: root.querySelector('#gd-timer-text'),
      chat: root.querySelector('#gd-chat'),
      msgs: root.querySelector('#gd-msgs'),
      chips: root.querySelector('#gd-chips')
    };

    buildToolbar();

    // Keep keystrokes inside the overlay from triggering LeetCode's own
    // keyboard shortcuts behind it.
    for (const type of ['keydown', 'keyup', 'keypress']) {
      root.addEventListener(type, (e) => e.stopPropagation());
    }

    root.querySelector('#gd-chat-min').addEventListener('click', () => {
      refs.chat.classList.toggle('gd-collapsed');
      root.querySelector('#gd-chat-min').textContent =
        refs.chat.classList.contains('gd-collapsed') ? '+' : '−';
    });
    root.querySelector('#gd-exit').addEventListener('click', endInterview);
    root.querySelector('#gd-finish').addEventListener('click', finishInterview);
    root.querySelector('#gd-reset').addEventListener('click', resetDoc);
    refs.timer.addEventListener('click', toggleTimer);
  }

  function buildToolbar() {
    const tools = [
      { ic: 'undo', t: 'Undo (Ctrl+Z)', cmd: 'undo' },
      { ic: 'redo', t: 'Redo (Ctrl+Y)', cmd: 'redo' },
      { ic: 'print', t: 'Print' },
      { ic: 'spell', t: 'Spelling suggestions (toggle)', act: 'spell', active: true },
      { sep: true },
      { txt: '100%', drop: true, t: 'Zoom' },
      { sep: true },
      { txt: 'Normal text', drop: true, t: 'Styles' },
      { sep: true },
      { txt: 'Arial', drop: true, t: 'Font' },
      { sep: true },
      { txt: '−', t: 'Decrease font size', small: true },
      { box: '11' },
      { txt: '+', t: 'Increase font size', small: true },
      { sep: true },
      { ic: 'bold', cmd: 'bold', t: 'Bold (Ctrl+B)' },
      { ic: 'italic', cmd: 'italic', t: 'Italic (Ctrl+I)' },
      { ic: 'underline', cmd: 'underline', t: 'Underline (Ctrl+U)' },
      { ic: 'color', t: 'Text color' },
      { sep: true },
      { ic: 'link', t: 'Insert link' },
      { ic: 'comment', t: 'Add comment' },
      { ic: 'image', t: 'Insert image' },
      { sep: true },
      { ic: 'alignLeft', t: 'Align', drop: true },
      { ic: 'lineSpacing', t: 'Line & paragraph spacing' },
      { ic: 'listBullet', cmd: 'insertUnorderedList', t: 'Bulleted list' },
      { ic: 'listNumber', cmd: 'insertOrderedList', t: 'Numbered list' },
      { ic: 'indentDec', cmd: 'outdent', t: 'Decrease indent' },
      { ic: 'indentInc', cmd: 'indent', t: 'Increase indent' },
      { ic: 'clearFormat', cmd: 'removeFormat', t: 'Clear formatting' }
    ];

    for (const tool of tools) {
      if (tool.sep) {
        const s = document.createElement('span');
        s.className = 'gd-tsep';
        refs.tbPill.appendChild(s);
        continue;
      }
      if (tool.box) {
        const b = document.createElement('span');
        b.className = 'gd-tbox';
        b.textContent = tool.box;
        refs.tbPill.appendChild(b);
        continue;
      }
      const btn = document.createElement('button');
      btn.className = 'gd-tbtn' + (tool.txt ? ' gd-ttext' : '') + (tool.small ? ' gd-tsmall' : '');
      btn.title = tool.t || '';
      btn.innerHTML = (tool.ic ? icon(tool.ic, 18) : '<span>' + tool.txt + '</span>') +
        (tool.drop ? icon('dropdown', 14) : '');
      if (tool.active) btn.classList.add('gd-ton');
      btn.addEventListener('mousedown', (e) => e.preventDefault()); // keep editor selection
      if (tool.cmd) {
        btn.addEventListener('click', () => {
          const ed = root.querySelector('#gd-editor');
          if (ed) { ed.focus(); document.execCommand(tool.cmd, false, null); }
        });
      } else if (tool.act === 'spell') {
        btn.addEventListener('click', () => {
          const ed = root.querySelector('#gd-editor');
          if (!ed) return;
          ed.spellcheck = !ed.spellcheck;
          btn.classList.toggle('gd-ton', ed.spellcheck);
          ed.focus();
        });
      }
      refs.tbPill.appendChild(btn);
    }
  }

  // ---------------------------------------------------------------- document

  function fillDoc(q) {
    const sections = splitSections(q.content);
    current.sections = sections;

    refs.page.innerHTML =
      '<div id="gd-question" contenteditable="false">' +
        '<p class="gd-title">' + escapeHtml(q.title) + '</p>' +
        '<div class="gd-statement">' + sections.statement + '</div>' +
        '<div class="gd-sec" id="gd-sec-examples" hidden>' + sections.examples + '</div>' +
        '<div class="gd-sec" id="gd-sec-constraints" hidden>' + sections.constraints + '</div>' +
        '<div class="gd-sec" id="gd-sec-followup" hidden>' + sections.followup + '</div>' +
      '</div>' +
      '<div class="gd-divider"><span>Your solution — talk through your approach first</span></div>' +
      '<div id="gd-editor" contenteditable="true" spellcheck="true" ' +
        'data-placeholder="Write your approach and code here — plain text, no compiler. Good luck!"></div>';

    const editor = refs.page.querySelector('#gd-editor');

    editor.addEventListener('input', scheduleSave);
    editor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        document.execCommand('insertText', false, '\t');
      }
    });
    editor.addEventListener('paste', (e) => {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, text);
    });

    // Restore any saved work for this problem.
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(storeKey(current.slug)) || 'null'); } catch (e) {}
    if (saved) {
      if (saved.html) editor.innerHTML = saved.html;
      current.reveals = saved.reveals || {};
      for (const key of Object.keys(current.reveals)) {
        if (current.reveals[key]) reveal(key, false);
      }
    }

    buildChips();
    addMsg('int',
      'Hi! 👋 I’ve pasted today’s question into the doc. Take a minute to read it, ' +
      'then walk me through your approach before writing any code. ' +
      'If you’d like an example or the constraints, just ask.');

    startTimer();
    editor.focus();
  }

  // ---------------------------------------------------------------- chat

  const ASKS = {
    examples: { chip: 'Could you give me an example?', reply: 'Sure — I’ve pasted the example(s) into the doc. 👇' },
    constraints: { chip: 'What are the constraints?', reply: 'Good question — added the constraints to the doc.' },
    followup: { chip: 'Is there a follow-up?', reply: 'There is — just pasted it into the doc. 🙂' }
  };

  function buildChips() {
    refs.chips.innerHTML = '';
    for (const key of ['examples', 'constraints', 'followup']) {
      if (!current.sections[key]) continue;      // section absent in this problem
      if (current.reveals[key]) continue;        // already asked for it
      const chip = document.createElement('button');
      chip.className = 'gd-chip';
      chip.textContent = ASKS[key].chip;
      chip.addEventListener('click', () => askFor(key, chip));
      refs.chips.appendChild(chip);
    }
  }

  function askFor(key, chip) {
    chip.remove();
    addMsg('you', ASKS[key].chip);
    const typing = addTyping();
    setTimeout(() => {
      typing.remove();
      addMsg('int', ASKS[key].reply);
      reveal(key, true);
    }, 900);
  }

  function addMsg(who, text) {
    const row = document.createElement('div');
    row.className = 'gd-msg ' + (who === 'you' ? 'gd-msg-you' : 'gd-msg-int');
    row.innerHTML = (who === 'int' ? '<span class="gd-mava">I</span>' : '') +
      '<div class="gd-bubble">' + escapeHtml(text) + '</div>';
    refs.msgs.appendChild(row);
    refs.msgs.scrollTop = refs.msgs.scrollHeight;
    return row;
  }

  function addTyping() {
    const row = document.createElement('div');
    row.className = 'gd-msg gd-msg-int';
    row.innerHTML = '<span class="gd-mava">I</span>' +
      '<div class="gd-bubble gd-typing"><span></span><span></span><span></span></div>';
    refs.msgs.appendChild(row);
    refs.msgs.scrollTop = refs.msgs.scrollHeight;
    return row;
  }

  function reveal(key, animate) {
    const el = refs.page.querySelector('#gd-sec-' + key);
    if (!el) return;
    el.hidden = false;
    current.reveals[key] = true;
    doSave();
    if (animate) {
      el.classList.add('gd-flash');
      const flag = document.createElement('span');
      flag.className = 'gd-flag';
      flag.textContent = 'Interviewer';
      el.appendChild(flag);
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => { el.classList.remove('gd-flash'); flag.remove(); }, 3000);
    }
  }

  // ---------------------------------------------------------------- timer

  function startTimer() {
    stopTimer();
    timerState = { left: INTERVIEW_MINUTES * 60, running: true, warned: false, ended: false, id: null };
    renderTimer();
    timerState.id = setInterval(() => {
      if (!timerState.running || timerState.ended) return;
      timerState.left = Math.max(0, timerState.left - 1);
      renderTimer();
      if (timerState.left === 300 && !timerState.warned) {
        timerState.warned = true;
        addMsg('int', 'We have about 5 minutes left — let’s start wrapping up.');
      }
      if (timerState.left === 0 && !timerState.ended) {
        timerState.ended = true;
        addMsg('int', '⏰ That’s time! Let’s stop here. When you’re ready, hit “Finish” below to grade yourself on LeetCode.');
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerState && timerState.id) clearInterval(timerState.id);
    timerState = null;
  }

  function toggleTimer() {
    if (!timerState || timerState.ended) return;
    timerState.running = !timerState.running;
    refs.timer.classList.toggle('gd-paused', !timerState.running);
    renderTimer();
  }

  function renderTimer() {
    if (!timerState || !refs.timerText) return;
    const m = Math.floor(timerState.left / 60);
    const s = timerState.left % 60;
    refs.timerText.textContent = m + ':' + String(s).padStart(2, '0');
    refs.timer.classList.toggle('gd-warn', timerState.left <= 300);
  }

  // ---------------------------------------------------------------- saving

  function scheduleSave() {
    if (refs.saveText) refs.saveText.textContent = 'Saving…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(doSave, 600);
  }

  function doSave() {
    if (!current) return;
    const editor = root && root.querySelector('#gd-editor');
    try {
      localStorage.setItem(storeKey(current.slug), JSON.stringify({
        html: editor ? editor.innerHTML : '',
        reveals: current.reveals,
        ts: Date.now()
      }));
    } catch (e) {}
    if (refs.saveText) refs.saveText.textContent = 'Saved';
  }

  function resetDoc() {
    if (!current) return;
    if (!window.confirm('Clear your solution and re-hide the examples/constraints for this problem?')) return;
    try { localStorage.removeItem(storeKey(current.slug)); } catch (e) {}
    const slug = current.slug;
    teardown(true);
    if (problemSlug() === slug) activate();
  }

  // ---------------------------------------------------------------- tab chrome

  function setDocsChrome() {
    tabChrome.savedTitle = document.title;
    document.title = 'Technical Interview - Google Docs';
    const links = Array.from(document.querySelectorAll('link[rel~="icon"]'));
    if (links.length === 0 && document.head) {
      const l = document.createElement('link');
      l.rel = 'icon';
      document.head.appendChild(l);
      tabChrome.createdLink = l;
      links.push(l);
    }
    tabChrome.favicons = links.map((l) => [l, l.getAttribute('href')]);
    for (const [l] of tabChrome.favicons) l.href = DOC_FAVICON;
  }

  function restoreChrome() {
    if (tabChrome.savedTitle !== null) document.title = tabChrome.savedTitle;
    if (tabChrome.favicons) {
      for (const [l, href] of tabChrome.favicons) {
        if (href !== null && href !== undefined) l.setAttribute('href', href);
      }
    }
    if (tabChrome.createdLink) tabChrome.createdLink.remove();
    tabChrome = { savedTitle: null, favicons: null, createdLink: null };
  }

  // ---------------------------------------------------------------- lifecycle

  async function activate() {
    const slug = problemSlug();
    if (!slug || root) return;
    document.documentElement.classList.add('googlify-active');
    current = { slug: slug, sections: null, reveals: {} };
    buildShell();
    setDocsChrome();

    const q = await fetchQuestion(slug);
    if (!current || current.slug !== slug) return; // navigated away meanwhile
    if (!q) {
      exitMode('Googlify: couldn’t load this problem’s description (premium-locked or network issue).');
      return;
    }
    fillDoc(q);
  }

  function teardown(skipSave) {
    if (!skipSave) doSave();
    clearTimeout(saveTimer);
    stopTimer();
    if (root) { root.remove(); root = null; }
    refs = {};
    current = null;
    document.documentElement.classList.remove('googlify-active');
    restoreChrome();
  }

  function exitMode(message) {
    teardown();
    if (message) toast(message);
  }

  // "End interview": leave interview mode for this whole tab session.
  function endInterview() {
    try { sessionStorage.setItem(DISABLED_KEY, '1'); } catch (e) {}
    exitMode('Interview mode off — press Alt+G (or click the extension icon) to start again.');
  }

  // "Finish": done with THIS problem — copy the solution, hand back to
  // LeetCode to run/submit. The next problem starts a fresh interview.
  async function finishInterview() {
    if (!current) return;
    const editor = root && root.querySelector('#gd-editor');
    const text = editor ? editor.innerText.replace(/\u00a0/g, ' ').trim() : '';
    if (!text && !window.confirm('Your solution is empty — finish anyway?')) return;

    let timeStr = '';
    if (timerState) {
      const elapsed = INTERVIEW_MINUTES * 60 - timerState.left;
      timeStr = Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0');
    }

    let copied = false;
    if (text) {
      try { await navigator.clipboard.writeText(text); copied = true; }
      catch (e) { copied = copyFallback(text); }
    }

    try { sessionStorage.setItem(DONE_PREFIX + current.slug, '1'); } catch (e) {}
    exitMode(
      (copied
        ? 'Solution copied — paste it into the editor and Run/Submit.'
        : 'Couldn’t copy automatically — reopen the doc with Alt+G to grab your solution.') +
      (timeStr ? ' Time used: ' + timeStr + '.' : '') +
      ' Alt+G reopens your doc.');
  }

  function copyFallback(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
      (document.body || document.documentElement).appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  function toggle() {
    if (root) { endInterview(); return; }
    const s = problemSlug();
    if (!s) { toast('Googlify: open a LeetCode problem page first.'); return; }
    try {
      sessionStorage.removeItem(DISABLED_KEY);
      sessionStorage.removeItem(DONE_PREFIX + s);
    } catch (e) {}
    activate();
  }

  // ---------------------------------------------------------------- boot

  // Pre-hide the LeetCode UI as early as possible so examples/constraints
  // never flash on screen before the overlay is up.
  if (problemSlug() && enabled()) {
    document.documentElement.classList.add('googlify-active');
  }

  function boot() {
    if (problemSlug() && enabled()) activate();
    else document.documentElement.classList.remove('googlify-active');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Watch for LeetCode's SPA navigation between problems.
  let lastSlug = problemSlug();
  setInterval(() => {
    const s = problemSlug();
    if (s === lastSlug) return;
    lastSlug = s;
    if (root) teardown();
    if (s && enabled()) activate();
  }, 700);

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'googlify-toggle') toggle();
  });

  // Flush unsaved work when the tab is hidden/closed.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') doSave();
  });
})();
