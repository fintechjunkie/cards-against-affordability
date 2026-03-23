// ===== CARDS AGAINST AFFORDABILITY — Static Version =====

(function () {
  'use strict';

  // ===== STATE =====
  let blackCards = [];
  let whiteCards = [];
  let quotes = [];
  let usedBlackCards = new Set();
  let usedWhiteCards = new Set();
  let currentBlack = null;
  let hand = [];
  let selectedIndex = null;
  let round = 0;
  let scores = [];
  let gameState = 'LOADING'; // LOADING, DEALING, PLAYING, JUDGING, RESULT

  // ===== DOM REFS =====
  const $ = (id) => document.getElementById(id);
  const loadingScreen = $('loading-screen');
  const gameScreen = $('game-screen');
  const loadingTextEl = $('loading-text');
  const blackCardText = $('black-card-text');
  const handEl = $('hand');
  const selectedArea = $('selected-area');
  const selectedCardText = $('selected-card-text');
  const submitArea = $('submit-area');
  const btnSubmit = $('btn-submit');
  const judgingArea = $('judging-area');
  const judgingText = $('judging-text');
  const resultArea = $('result-area');
  const resultJudgment = $('result-judgment');
  const resultScore = $('result-score');
  const resultOneliner = $('result-oneliner');
  const btnShare = $('btn-share');
  const btnNext = $('btn-next');
  const btnNew = $('btn-new');
  const roundDisplay = $('round-display');
  const scoreDisplay = $('score-display');
  const lifetimeOverlay = $('lifetime-overlay');
  const lifetimeScore = $('lifetime-score');
  const lifetimeFlavor = $('lifetime-flavor');
  const btnContinue = $('btn-continue');

  // ===== LOADING TEXT ROTATION =====
  const loadingMessages = [
    'Calculating your net worth...',
    'Checking if avocado toast is covered by insurance...',
    'Generating reasons your rent went up again...',
    'Consulting the vibes...',
    'Printing your financial situation on a card...',
    'Checking under the couch cushions for spare change...',
    'Asking your landlord for mercy...',
    'Computing the cost of existing...'
  ];

  let loadingInterval = null;
  function startLoadingText() {
    let i = 0;
    loadingTextEl.textContent = loadingMessages[0];
    loadingInterval = setInterval(() => {
      i = (i + 1) % loadingMessages.length;
      loadingTextEl.style.opacity = '0';
      setTimeout(() => {
        loadingTextEl.textContent = loadingMessages[i];
        loadingTextEl.style.opacity = '1';
      }, 300);
    }, 1800);
  }

  function stopLoadingText() {
    if (loadingInterval) clearInterval(loadingInterval);
  }

  // ===== DATA LOADING =====
  async function loadTextFile(url) {
    const res = await fetch(url);
    const text = await res.text();
    return text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  }

  async function loadAllData() {
    try {
      const [bc, wc, q] = await Promise.all([
        loadTextFile('data/black-cards.txt'),
        loadTextFile('data/white-cards.txt'),
        loadTextFile('data/quotes.txt')
      ]);
      blackCards = bc;
      whiteCards = wc;
      quotes = q;
    } catch (e) {
      console.error('Failed to load card data:', e);
      loadingTextEl.textContent = 'The economy crashed again. Please refresh.';
      stopLoadingText();
      return false;
    }
    return true;
  }

  // ===== SHUFFLING =====
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickRandom(arr, exclude, count) {
    const available = arr.filter((_, i) => !exclude.has(i));
    if (available.length < count) {
      // Reset exclusions if we've used most cards
      exclude.clear();
      return pickRandom(arr, exclude, count);
    }
    const shuffled = shuffle(available);
    const picked = shuffled.slice(0, count);
    picked.forEach(item => {
      const idx = arr.indexOf(item);
      if (idx >= 0) exclude.add(idx);
    });
    return picked;
  }

  function pickOneRandom(arr, exclude) {
    return pickRandom(arr, exclude, 1)[0];
  }

  // ===== SCORE GENERATION =====
  function generateScore() {
    // Weighted: more scores in the 4-8 range for fun
    const weights = [2, 3, 5, 8, 14, 18, 20, 16, 10, 4]; // 1-10
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i + 1;
    }
    return 6;
  }

  function pickQuote() {
    return quotes[Math.floor(Math.random() * quotes.length)];
  }

  // ===== GAME FLOW =====
  async function startGame() {
    gameState = 'LOADING';
    startLoadingText();
    const ok = await loadAllData();
    if (!ok) return;

    // Small delay for effect
    await sleep(1500);
    stopLoadingText();
    usedBlackCards.clear();
    usedWhiteCards.clear();
    round = 0;
    scores = [];
    startRound();
  }

  function startRound() {
    round++;
    selectedIndex = null;
    gameState = 'DEALING';

    // Update UI
    roundDisplay.textContent = 'Round ' + round;
    updateAvgDisplay();

    // Hide result/judging/selected areas
    selectedArea.classList.add('hidden');
    judgingArea.classList.add('hidden');
    resultArea.classList.add('hidden');
    submitArea.classList.add('hidden');

    // Show game screen
    loadingScreen.classList.remove('active');
    gameScreen.classList.add('active');

    // Pick cards
    currentBlack = pickOneRandom(blackCards, usedBlackCards);
    hand = pickRandom(whiteCards, usedWhiteCards, 7);

    // Render black card with flip animation
    const blackCardEl = $('black-card');
    blackCardEl.style.animation = 'none';
    blackCardEl.offsetHeight; // force reflow
    blackCardEl.style.animation = 'cardFlip 0.6s ease-out forwards';
    blackCardText.textContent = currentBlack;

    // Render hand with stagger
    renderHand();

    setTimeout(() => {
      gameState = 'PLAYING';
    }, 600);
  }

  function renderHand() {
    handEl.innerHTML = '';
    hand.forEach((cardText, i) => {
      const card = document.createElement('div');
      card.className = 'card white-card';
      card.style.animationDelay = (i * 80) + 'ms';
      card.innerHTML = `
        <div class="card-inner">
          <p class="card-text">${escapeHtml(cardText)}</p>
          <span class="card-footer">Not Financial Advice</span>
        </div>
      `;
      card.addEventListener('click', () => selectCard(i));
      handEl.appendChild(card);
    });
  }

  function selectCard(index) {
    if (gameState !== 'PLAYING') return;
    selectedIndex = index;

    // Highlight selected
    const cards = handEl.querySelectorAll('.white-card');
    cards.forEach((c, i) => {
      c.classList.toggle('selected', i === index);
    });

    // Show submit button
    submitArea.classList.remove('hidden');
  }

  function submitCard() {
    if (selectedIndex === null || gameState !== 'PLAYING') return;
    gameState = 'JUDGING';

    const chosenText = hand[selectedIndex];

    // Hide hand and submit button
    submitArea.classList.add('hidden');
    handEl.classList.add('hidden');

    // Show selected card floating up
    selectedCardText.textContent = chosenText;
    selectedArea.classList.remove('hidden');
    selectedArea.style.animation = 'none';
    selectedArea.offsetHeight;
    selectedArea.style.animation = 'floatUp 0.5s ease-out forwards';

    // Show judging
    setTimeout(() => {
      judgingArea.classList.remove('hidden');
      typeText(judgingText, 'The judge is deliberating...', 40, () => {
        // Generate result after a dramatic pause
        setTimeout(() => showResult(chosenText), 800);
      });
    }, 600);
  }

  function showResult(chosenText) {
    gameState = 'RESULT';
    judgingArea.classList.add('hidden');

    const score = generateScore();
    const quote = pickQuote();
    scores.push(score);

    // Update share card data
    $('share-black-text').textContent = currentBlack;
    $('share-white-text').textContent = chosenText;
    $('share-score-text').textContent = score + '/10';
    $('share-oneliner-text').textContent = '"' + quote + '"';

    // Show result area
    resultArea.classList.remove('hidden');

    // Step 1: Type "The judge has spoken."
    resultJudgment.textContent = '';
    resultJudgment.style.width = '0';
    typeText(resultJudgment, 'The judge has spoken.', 40, () => {
      resultJudgment.style.borderRight = 'none';

      // Step 2: Count up score
      setTimeout(() => {
        animateScore(score, () => {
          // Step 3: One-liner
          setTimeout(() => {
            resultOneliner.textContent = '"' + quote + '"';
            resultOneliner.style.animation = 'none';
            resultOneliner.offsetHeight;
            resultOneliner.style.animation = 'slideInUp 0.4s ease-out forwards';

            // Step 4: Pulse share button
            setTimeout(() => {
              btnShare.classList.add('pulse');
              setTimeout(() => btnShare.classList.remove('pulse'), 1200);
            }, 600);
          }, 400);
        });
      }, 800);
    });
  }

  function animateScore(target, callback) {
    resultScore.textContent = '0/10';
    resultScore.className = 'result-score';
    let current = 0;
    const interval = setInterval(() => {
      current++;
      resultScore.textContent = current + '/10';
      if (current >= target) {
        clearInterval(interval);
        // Apply color class
        if (target >= 8) {
          resultScore.classList.add('gold');
        } else if (target <= 3) {
          resultScore.classList.add('red');
        } else {
          resultScore.classList.add('neutral');
        }
        if (callback) callback();
      }
    }, 120);
  }

  function typeText(el, text, speed, callback) {
    el.textContent = '';
    let i = 0;
    const interval = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        if (callback) callback();
      }
    }, speed);
  }

  function nextRound() {
    // Check for lifetime score display every 5 rounds
    if (round % 5 === 0 && round > 0) {
      showLifetimeScore(() => {
        handEl.classList.remove('hidden');
        startRound();
      });
    } else {
      handEl.classList.remove('hidden');
      startRound();
    }
  }

  function newGame() {
    usedBlackCards.clear();
    usedWhiteCards.clear();
    round = 0;
    scores = [];
    handEl.classList.remove('hidden');
    startRound();
  }

  function showLifetimeScore(onContinue) {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const avgStr = avg.toFixed(1);
    lifetimeScore.textContent = avgStr + '/10';

    let flavor = '';
    if (avg <= 3) {
      flavor = "You're financially thriving. We don't trust you.";
    } else if (avg <= 6) {
      flavor = 'Solidly cooked. Welcome to the majority.';
    } else if (avg <= 8) {
      flavor = 'Extremely relatable. Please see a financial advisor.';
    } else {
      flavor = 'You are the target market. Also the content.';
    }
    lifetimeFlavor.textContent = flavor;

    lifetimeOverlay.classList.remove('hidden');
    btnContinue.onclick = () => {
      lifetimeOverlay.classList.add('hidden');
      if (onContinue) onContinue();
    };
  }

  function updateAvgDisplay() {
    if (scores.length === 0) {
      scoreDisplay.textContent = 'Avg: —';
    } else {
      const avg = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
      scoreDisplay.textContent = 'Avg: ' + avg;
    }
  }

  // ===== SHARE =====
  async function shareResult() {
    const shareCard = $('share-card');

    // Try html-to-image if available, otherwise just copy text
    if (typeof htmlToImage !== 'undefined') {
      try {
        const dataUrl = await htmlToImage.toPng(shareCard, { width: 1080, height: 1080, pixelRatio: 2 });
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'my-affordability-score.png', { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Cards Against Affordability' });
        } else {
          const link = document.createElement('a');
          link.download = 'my-affordability-score.png';
          link.href = dataUrl;
          link.click();
        }
      } catch (e) {
        fallbackShare();
      }
    } else {
      fallbackShare();
    }

    showToast();
  }

  function fallbackShare() {
    const text = currentBlack.replace('___', '[' + hand[selectedIndex] + ']') +
      '\n\nScore: ' + $('share-score-text').textContent +
      '\n' + $('share-oneliner-text').textContent +
      '\n\n#CardsAgainstAffordability';

    if (navigator.share) {
      navigator.share({ text: text, title: 'Cards Against Affordability' }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard! Now go post it.');
      }).catch(() => {});
    }
  }

  function showToast(msg) {
    const toast = $('toast');
    toast.textContent = msg || 'Cope. Share. Repeat.';
    toast.classList.remove('hidden');
    toast.style.animation = 'none';
    toast.offsetHeight;
    toast.style.animation = 'toastIn 0.3s ease, toastOut 0.3s ease 2.5s forwards';
    setTimeout(() => toast.classList.add('hidden'), 3000);
  }

  // ===== UTILS =====
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ===== EVENT LISTENERS =====
  btnSubmit.addEventListener('click', submitCard);
  btnNext.addEventListener('click', nextRound);
  btnNew.addEventListener('click', newGame);
  btnShare.addEventListener('click', shareResult);

  // ===== START =====
  startGame();

})();
