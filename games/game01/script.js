const CARD_EMOJIS = ['🐶', '🐱', '🐰', '🐻'];

document.addEventListener('DOMContentLoaded', () => {
  const board = document.getElementById('card-board');
  const backBtn = document.getElementById('back-btn');
  const resetBtn = document.getElementById('reset-btn');
  const clearOverlay = document.getElementById('clear-overlay');
  const clearRetryBtn = document.getElementById('clear-retry-btn');
  const clearHomeBtn = document.getElementById('clear-home-btn');

  let firstCard = null;
  let secondCard = null;
  let isLocked = false;
  let matchedCount = 0;

  const shuffle = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const initGame = () => {
    firstCard = null;
    secondCard = null;
    isLocked = false;
    matchedCount = 0;
    clearOverlay.classList.add('hidden');
    board.innerHTML = '';

    const deck = shuffle([...CARD_EMOJIS, ...CARD_EMOJIS]);

    deck.forEach((emoji) => {
      const card = document.createElement('button');
      card.className = 'memory-card';
      card.dataset.emoji = emoji;
      card.innerHTML = `
        <span class="card-back">🎀</span>
        <span class="card-front">${emoji}</span>
      `;

      card.addEventListener('click', () => handleCardClick(card));
      board.appendChild(card);
    });
  };

  const handleCardClick = (card) => {
    if (isLocked) return;
    if (card.classList.contains('is-flipped') || card.classList.contains('is-matched')) return;

    CuteAudio.playClick();
    card.classList.add('is-flipped');

    if (!firstCard) {
      firstCard = card;
      return;
    }

    secondCard = card;
    isLocked = true;

    if (firstCard.dataset.emoji === secondCard.dataset.emoji) {
      setTimeout(() => {
        CuteAudio.playMatch();
        firstCard.classList.add('is-matched');
        secondCard.classList.add('is-matched');
        matchedCount += 2;
        resetTurn();

        if (matchedCount === 8) {
          setTimeout(() => {
            CuteAudio.playClear();
            clearOverlay.classList.remove('hidden');
          }, 300);
        }
      }, 250);
    } else {
      setTimeout(() => {
        CuteAudio.playMiss();
        firstCard.classList.remove('is-flipped');
        secondCard.classList.remove('is-flipped');
        resetTurn();
      }, 750);
    }
  };

  const resetTurn = () => {
    firstCard = null;
    secondCard = null;
    isLocked = false;
  };

  backBtn.addEventListener('click', () => {
    CuteAudio.playClick();
    setTimeout(() => {
      window.location.href = '../../index.html';
    }, 150);
  });

  resetBtn.addEventListener('click', () => {
    CuteAudio.playClick();
    initGame();
  });

  clearRetryBtn.addEventListener('click', () => {
    CuteAudio.playClick();
    initGame();
  });

  clearHomeBtn.addEventListener('click', () => {
    CuteAudio.playClick();
    setTimeout(() => {
      window.location.href = '../../index.html';
    }, 150);
  });

  initGame();
});