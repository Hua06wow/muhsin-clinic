/* ==========================================================================
   牧心心理治療所 (Muhsin Clinic) — 全站唯一共用原生腳本 (Vanilla ES6+)
   功能模組：
   1. initMobileNav()     全站共用行動版漢堡導覽選單開合與鍵盤無障礙
   2. initSelfCheckQuiz() 首頁 7 題基礎狀況檢核（純記憶體計算，零儲存）
   3. initTeamFilter()    專業團隊頁專長即時篩選與人數計數
   4. initContactForm()   聯絡頁 ?service= 預選、極簡表單驗證、摘要複製與 mailto
   5. initFaqAccordion()  聯絡頁 FAQ 原生手風琴開合
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const smoothScrollTo = (element) => {
    if (!element) return;
    element.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  /* ------------------------------------------------------------------------
     1. 全站共用：行動版導覽列選單開合
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const header = document.querySelector('.site-header');
    const toggleBtn = document.querySelector('.nav-toggle');
    const nav = document.getElementById('primary-nav');

    if (!header || !toggleBtn || !nav) return;

    const setNavOpen = (isOpen) => {
      nav.classList.toggle('is-open', isOpen);
      toggleBtn.classList.toggle('is-open', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute('aria-label', isOpen ? '關閉主選單' : '開啟主選單');
    };

    toggleBtn.addEventListener('click', () => {
      const nextState = toggleBtn.getAttribute('aria-expanded') !== 'true';
      setNavOpen(nextState);
    });

    // 點擊導覽選單內任意連結後自動收合（包含同頁錨點）
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (nav.classList.contains('is-open')) {
          setNavOpen(false);
        }
      });
    });

    // 按下 Escape 鍵關閉選單並歸還焦點
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setNavOpen(false);
        toggleBtn.focus();
      }
    });

    // 點擊導覽列外部區域自動收合
    document.addEventListener('click', (event) => {
      if (nav.classList.contains('is-open') && !header.contains(event.target)) {
        setNavOpen(false);
      }
    });

    // 視窗寬度拉回桌機斷點時自動重置狀態
    const desktopQuery = window.matchMedia('(min-width: 769px)');
    const handleMediaChange = (event) => {
      if (event.matches && nav.classList.contains('is-open')) {
        setNavOpen(false);
      }
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleMediaChange);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(handleMediaChange);
    }
  }

  /* ------------------------------------------------------------------------
     2. 首頁專屬：7 題基礎狀況檢核測驗（純前端記憶體運算，絕不寫入儲存空間）
     ------------------------------------------------------------------------ */
  function initSelfCheckQuiz() {
    const form = document.getElementById('self-check-form');
    if (!form) return;

    const errorBox = document.getElementById('quiz-error');
    const resultBox = document.getElementById('quiz-result');
    const resetBtn = document.getElementById('quiz-reset-btn');
    const questionFieldsets = Array.from(form.querySelectorAll('.quiz-question'));
    const totalQuestions = questionFieldsets.length;

    const resultProfiles = [
      {
        min: 0,
        max: 6,
        levelClass: 'level-explore',
        title: '日常自我探索期',
        analysis:
          '您目前具備穩定的情緒調節與日常運作彈性。面對畢業後的選擇雖偶有猶豫，但尚未演變為過度消耗；此刻非常適合趁心理保有餘裕時，系統性地梳理價值觀、性格優勢與生涯方向。',
        tip:
          '「每日 1 件可控小行動」：睡前寫下明天只需 15 分鐘就能完成的一件具體小事（例如整理一段經歷或查閱 1 份有興趣的職務資訊），用微小且確定的進展降低對未來的模糊感。',
        serviceName: '個人生涯／情緒諮商（含學生專案 NT$ 1,800）',
        ctaLabel: '預約個人生涯／情緒諮商',
        ctaHref: './contact.html?service=individual',
        supportNote: '',
      },
      {
        min: 7,
        max: 13,
        levelClass: 'level-transition',
        title: '轉銜壓力卡關期',
        analysis:
          '您近期正承受明顯的畢業轉銜、比較或角色切換壓力，容易在反覆推演最壞結果、拖延逃避與自我懷疑之間持續內耗。這並非不夠努力，而是需要結構化方法把糾結成一團的焦慮拆解為清楚可行的步驟。',
        tip:
          '「5 分鐘可控／不可控清單」：拿一張紙畫出中線，左邊寫下目前無法控制的事（如他人進度、外在標準），右邊只留下「本週我可以決定的 1 個小步驟」，把注意力溫和拉回自己手中。',
        serviceName: '結構化初談評估（80 分鐘）或 個人生涯轉銜諮商',
        ctaLabel: '預約結構化初談評估',
        ctaHref: './contact.html?service=assessment',
        supportNote: '',
      },
      {
        min: 14,
        max: 21,
        levelClass: 'level-high',
        title: '高負荷情緒內耗期',
        analysis:
          '長期累積的生涯迷茫、自我要求或人際期待，已明顯消耗您的身心能量，讓您感到疲憊甚至喘不過氣。您不必撐到極限才值得被接住，建議及早由臨床心理師以結構化初談陪伴梳理壓力源，找到穩定的支持步調。',
        tip:
          '「4-7-8 呼吸減壓 ＋ 今晚 30 分鐘離線緩衝」：今晚先暫時離開社群比較與求職焦慮資訊 30 分鐘，做 4 輪「吸氣 4 秒、屏息 7 秒、緩慢吐氣 8 秒」的慢呼吸，讓緊繃的神經系統先獲得喘息。',
        serviceName: '優先預約結構化初談評估（80 分鐘，含系統回饋）',
        ctaLabel: '優先預約結構化初談評估',
        ctaHref: './contact.html?service=assessment',
        supportNote:
          '溫和提醒：若近期的情緒低落、失眠或無力感已明顯影響日常生活，除心理治療外，也建議同步諮詢身心科醫師評估；若當下感到極度煎熬，可隨時撥打 24 小時免費衛福部安心專線 1925 尋求即時陪伴。',
      },
    ];

    // 當使用者點選漏填題目時即時移除漏填紅框
    questionFieldsets.forEach((fieldset) => {
      fieldset.addEventListener('change', () => {
        fieldset.classList.remove('is-missing');
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const missingNumbers = [];
      let firstMissingFieldset = null;
      let totalScore = 0;

      questionFieldsets.forEach((fieldset, index) => {
        const questionName = `q${index + 1}`;
        const checked = form.querySelector(`input[name="${questionName}"]:checked`);

        if (!checked) {
          fieldset.classList.add('is-missing');
          missingNumbers.push(index + 1);
          if (!firstMissingFieldset) {
            firstMissingFieldset = fieldset;
          }
        } else {
          fieldset.classList.remove('is-missing');
          totalScore += Number(checked.value);
        }
      });

      if (missingNumbers.length > 0) {
        if (errorBox) {
          errorBox.textContent = `尚有第 ${missingNumbers.join('、')} 題未作答（共 ${totalQuestions} 題），請補選標示紅框的題目後再檢視結果。`;
          errorBox.hidden = false;
        }
        if (resultBox) {
          resultBox.hidden = true;
        }
        if (firstMissingFieldset) {
          smoothScrollTo(firstMissingFieldset);
          const firstRadio = firstMissingFieldset.querySelector('input[type="radio"]');
          if (firstRadio) {
            firstRadio.focus({ preventScroll: true });
          }
        }
        return;
      }

      if (errorBox) {
        errorBox.hidden = true;
        errorBox.textContent = '';
      }

      const matched =
        resultProfiles.find(
          (profile) => totalScore >= profile.min && totalScore <= profile.max
        ) || resultProfiles[0];

      if (resultBox) {
        resultBox.className = `quiz-result ${matched.levelClass}`;
        resultBox.innerHTML = `
          <div class="quiz-result-head">
            <div>
              <span class="section-eyebrow">檢核傾向解析</span>
              <h3 id="quiz-result-heading" tabindex="-1">${matched.title}</h3>
            </div>
            <span class="quiz-score-pill">總分 ${totalScore} / 21 分</span>
          </div>
          <div class="quiz-result-grid">
            <div class="quiz-result-box">
              <h4>1. 情緒與轉銜狀態傾向解析</h4>
              <p>${matched.analysis}</p>
            </div>
            <div class="quiz-result-box quiz-result-box--tip">
              <h4>2. 立即可做的自我照顧小建議</h4>
              <p>${matched.tip}</p>
            </div>
          </div>
          ${
            matched.supportNote
              ? `<div class="quiz-support-note" role="note">${matched.supportNote}</div>`
              : ''
          }
          <div class="quiz-result-recommend">
            <div>
              <span class="team-meta-label">3. 建議優先考慮的服務方向</span>
              <strong>${matched.serviceName}</strong>
            </div>
            <a class="btn btn-accent" href="${matched.ctaHref}">${matched.ctaLabel}</a>
          </div>
          <p class="quiz-disclaimer">
            本檢核僅供自我覺察參考，非正式醫療診斷；您的作答內容僅於瀏覽器記憶體即時運算，不會上傳或留存於任何伺服器。
          </p>
        `;
        resultBox.hidden = false;
        smoothScrollTo(resultBox);
        const heading = document.getElementById('quiz-result-heading');
        if (heading) {
          heading.focus({ preventScroll: true });
        }
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        questionFieldsets.forEach((fieldset) => {
          fieldset.classList.remove('is-missing');
        });
        if (errorBox) {
          errorBox.hidden = true;
          errorBox.textContent = '';
        }
        if (resultBox) {
          resultBox.hidden = true;
          resultBox.innerHTML = '';
        }
        const section = document.getElementById('self-check');
        smoothScrollTo(section);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. 專業團隊頁專屬：專長篩選器（單選切換）
     ------------------------------------------------------------------------ */
  function initTeamFilter() {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const teamCards = Array.from(document.querySelectorAll('.team-card'));
    const countEl = document.getElementById('team-count');

    if (filterButtons.length === 0 || teamCards.length === 0) return;

    const applyFilter = (selectedTag) => {
      let visibleCount = 0;

      teamCards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(/\s+/).filter(Boolean);
        const isMatch = selectedTag === 'all' || tags.includes(selectedTag);
        card.hidden = !isMatch;
        if (isMatch) visibleCount += 1;
      });

      filterButtons.forEach((btn) => {
        const isActive = btn.dataset.filter === selectedTag;
        btn.setAttribute('aria-pressed', String(isActive));
      });

      if (countEl) {
        countEl.innerHTML = `目前符合：<strong>${visibleCount}</strong> 位臨床心理師`;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.dataset.filter || 'all');
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. 聯絡頁專屬：?service= 預選、極簡表單驗證、摘要複製與 mailto
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById('booking-form');
    if (!form) return;

    const serviceSelect = document.getElementById('service-select');
    const nameInput = document.getElementById('visitor-name');
    const phoneInput = document.getElementById('visitor-phone');
    const emailInput = document.getElementById('visitor-email');
    const consentCheckbox = document.getElementById('privacy-consent');
    const summaryCard = document.getElementById('booking-summary');
    const summaryTextEl = document.getElementById('summary-text');
    const copyBtn = document.getElementById('copy-summary-btn');
    const copyFeedback = document.getElementById('copy-feedback');
    const mailtoLink = document.getElementById('mailto-summary-link');

    // 1. 讀取 URL ?service= 參數並自動預選服務項目
    if (serviceSelect) {
      const params = new URLSearchParams(window.location.search);
      const requestedService = params.get('service');
      if (requestedService) {
        const matchingOption = Array.from(serviceSelect.options).find(
          (opt) => opt.value === requestedService
        );
        if (matchingOption) {
          serviceSelect.value = requestedService;
        }
      }
    }

    const setFieldError = (errorId, message, inputEl) => {
      const errEl = document.getElementById(errorId);
      if (errEl) {
        errEl.textContent = message;
      }
      if (inputEl) {
        if (message) {
          inputEl.setAttribute('aria-invalid', 'true');
        } else {
          inputEl.removeAttribute('aria-invalid');
        }
      }
    };

    const isValidTaiwanPhone = (rawValue) => {
      const normalized = rawValue.replace(/[\s\-()]/g, '');
      // 支援台灣手機 09xxxxxxxx 或台灣市話 02~08 開頭（共 9~10 碼，含 +886 轉 0）
      const localNum = normalized.startsWith('+886')
        ? `0${normalized.slice(4)}`
        : normalized;
      return /^09\d{8}$/.test(localNum) || /^0[2-8]\d{7,8}$/.test(localNum);
    };

    const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    // 即時清除單欄錯誤提示
    form.addEventListener('input', (event) => {
      const target = event.target;
      if (target === nameInput) setFieldError('err-name', '', nameInput);
      if (target === phoneInput) setFieldError('err-phone', '', phoneInput);
      if (target === emailInput) setFieldError('err-email', '', emailInput);
    });

    form.addEventListener('change', (event) => {
      const target = event.target;
      if (target.name === 'role') setFieldError('err-role', '');
      if (target === serviceSelect) setFieldError('err-service', '', serviceSelect);
      if (target.name === 'time-slot') setFieldError('err-time', '');
      if (target === consentCheckbox) setFieldError('err-consent', '', consentCheckbox);
    });

    let latestSummaryText = '';

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      let firstInvalidFocus = null;
      const markInvalid = (el) => {
        if (!firstInvalidFocus && el) {
          firstInvalidFocus = el;
        }
      };

      // 驗證 1：預約人身分
      const selectedRole = form.querySelector('input[name="role"]:checked');
      if (!selectedRole) {
        setFieldError('err-role', '請選擇預約人身分。');
        markInvalid(form.querySelector('input[name="role"]'));
      } else {
        setFieldError('err-role', '');
      }

      // 驗證 2：稱呼或姓名
      const nameVal = nameInput ? nameInput.value.trim() : '';
      if (!nameVal) {
        setFieldError('err-name', '請填寫稱呼或姓名。', nameInput);
        markInvalid(nameInput);
      } else {
        setFieldError('err-name', '', nameInput);
      }

      // 驗證 3：聯絡電話（必填）與 Email（選填）
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      if (!phoneVal) {
        setFieldError('err-phone', '請填寫聯絡電話。', phoneInput);
        markInvalid(phoneInput);
      } else if (!isValidTaiwanPhone(phoneVal)) {
        setFieldError(
          'err-phone',
          '請輸入有效的台灣手機（如 0912-345-678）或市話號碼（如 02-2700-0000）。',
          phoneInput
        );
        markInvalid(phoneInput);
      } else {
        setFieldError('err-phone', '', phoneInput);
      }

      const emailVal = emailInput ? emailInput.value.trim() : '';
      if (emailVal && !isValidEmail(emailVal)) {
        setFieldError('err-email', 'Email 格式似乎有誤，請檢查後重填，或留空即可。', emailInput);
        markInvalid(emailInput);
      } else {
        setFieldError('err-email', '', emailInput);
      }

      // 驗證 4：詢問的服務項目
      const serviceVal = serviceSelect ? serviceSelect.value : '';
      if (!serviceVal) {
        setFieldError('err-service', '請選擇欲詢問的服務項目。', serviceSelect);
        markInvalid(serviceSelect);
      } else {
        setFieldError('err-service', '', serviceSelect);
      }

      // 驗證 5：偏好聯繫／初談時段（至少 1 項）
      const checkedSlots = Array.from(
        form.querySelectorAll('input[name="time-slot"]:checked')
      ).map((box) => box.value);
      if (checkedSlots.length === 0) {
        setFieldError('err-time', '請至少勾選 1 個偏好的聯繫或初談時段。');
        markInvalid(form.querySelector('input[name="time-slot"]'));
      } else {
        setFieldError('err-time', '');
      }

      // 驗證 6：個資告知與同意
      if (!consentCheckbox || !consentCheckbox.checked) {
        setFieldError('err-consent', '請先勾選同意個資使用說明後再產生預約摘要。', consentCheckbox);
        markInvalid(consentCheckbox);
      } else {
        setFieldError('err-consent', '', consentCheckbox);
      }

      if (firstInvalidFocus) {
        if (summaryCard) summaryCard.hidden = true;
        smoothScrollTo(firstInvalidFocus);
        firstInvalidFocus.focus({ preventScroll: true });
        return;
      }

      // 全部驗證通過：組裝格式化預約詢問摘要（純前端不留存伺服器）
      const serviceLabel =
        serviceSelect.options[serviceSelect.selectedIndex]?.text || serviceVal;

      latestSummaryText = [
        '【牧心心理治療所｜預約初談詢問摘要】',
        `• 預約人身分：${selectedRole.value}`,
        `• 稱呼／姓名：${nameVal}`,
        `• 聯絡電話：${phoneVal}`,
        `• 電子信箱：${emailVal || '（未填寫）'}`,
        `• 詢問服務項目：${serviceLabel}`,
        `• 偏好聯繫／初談時段：${checkedSlots.join('、')}`,
        '• 備註：已同意上述精簡資料僅供預約聯繫使用，完整基本資料將於現場初談時填寫。',
      ].join('\n');

      if (summaryTextEl) {
        summaryTextEl.textContent = latestSummaryText;
      }

      if (mailtoLink) {
        const subject = encodeURIComponent(
          `[牧心心理治療所 預約詢問] ${nameVal} - ${serviceLabel}`
        );
        const body = encodeURIComponent(latestSummaryText);
        mailtoLink.href = `mailto:service@muhsin-clinic.example?subject=${subject}&body=${body}`;
      }

      if (copyFeedback) {
        copyFeedback.hidden = true;
        copyFeedback.textContent = '';
      }

      if (summaryCard) {
        summaryCard.hidden = false;
        smoothScrollTo(summaryCard);
        const title = summaryCard.querySelector('.summary-card-title');
        if (title) {
          title.focus({ preventScroll: true });
        }
      }
    });

    // 一鍵複製功能（含 Clipboard API 與舊瀏覽器 textarea 降級備援）
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!latestSummaryText) return;

        let copied = false;
        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(latestSummaryText);
            copied = true;
          } catch (_err) {
            copied = false;
          }
        }

        if (!copied) {
          const tempTextarea = document.createElement('textarea');
          tempTextarea.value = latestSummaryText;
          tempTextarea.setAttribute('readonly', '');
          tempTextarea.style.position = 'fixed';
          tempTextarea.style.left = '-9999px';
          document.body.appendChild(tempTextarea);
          tempTextarea.select();
          try {
            copied = document.execCommand('copy');
          } catch (_err) {
            copied = false;
          }
          document.body.removeChild(tempTextarea);
        }

        if (copyFeedback) {
          copyFeedback.textContent = copied
            ? '已複製預約摘要！您可直接貼上至牧心官方 LINE 傳送。'
            : '您的瀏覽器未開放自動複製，請手動選取上方摘要文字複製。';
          copyFeedback.hidden = false;
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. 聯絡頁專屬：FAQ 手風琴（多開模式，支援鍵盤無障礙）
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    const triggers = Array.from(document.querySelectorAll('.faq-trigger'));
    if (triggers.length === 0) return;

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', String(!isExpanded));
        panel.hidden = isExpanded;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initSelfCheckQuiz();
    initTeamFilter();
    initContactForm();
    initFaqAccordion();
  });
})();
