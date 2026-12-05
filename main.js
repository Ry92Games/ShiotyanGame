const GAMES = [
  {
    id: 'game1',
    title: 'ゲーム 1',
    icon: '🐰',
    color: '#ffd6e0',
    path: 'games/game1/index.html',
    ready: false
  },
  {
    id: 'game2',
    title: 'ゲーム 2',
    icon: '🐻',
    color: '#fff3b0',
    path: 'games/game2/index.html',
    ready: false
  },
  {
    id: 'game3',
    title: 'ゲーム 3',
    icon: '🐱',
    color: '#caffbf',
    path: 'games/game3/index.html',
    ready: false
  }
];

document.addEventListener('DOMContentLoaded', () => {
  const startScreen = document.getElementById('start-screen');
  const startBtn = document.getElementById('start-btn');
  const mainScreen = document.getElementById('main-screen');
  const gameGrid = document.getElementById('game-grid');
  const bgmBtn = document.getElementById('bgm-toggle-btn');
  const modalOverlay = document.getElementById('modal-overlay');
  const modalText = document.getElementById('modal-text');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  const updateBgmButtonUI = () => {
    if (CuteAudio.isPlaying) {
      bgmBtn.textContent = '🎵 おんがく: ON';
      bgmBtn.classList.add('is-playing');
    } else {
      bgmBtn.textContent = '🎵 おんがく: OFF';
      bgmBtn.classList.remove('is-playing');
    }
  };

  // 「はじめる」ボタン押下でメイン画面へ遷移＆BGM開始
  startBtn.addEventListener('click', () => {
    CuteAudio.playClick();
    CuteAudio.startBGM();
    updateBgmButtonUI();
    startScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
  });

  // ゲームボタンの生成
  GAMES.forEach((game) => {
    const card = document.createElement('button');
    card.className = 'game-card';
    card.style.backgroundColor = game.color;

    if (!game.ready) {
      card.classList.add('is-coming-soon');
    }

    card.innerHTML = `
      ${!game.ready ? '<span class="coming-soon-badge">じゅんびちゅう</span>' : ''}
      <div class="game-card-icon">${game.icon}</div>
      <div class="game-card-title">${game.title}</div>
    `;

    card.addEventListener('click', () => {
      CuteAudio.playClick();
      if (game.ready) {
        setTimeout(() => {
          window.location.href = game.path;
        }, 180);
      } else {
        modalText.textContent = `「${game.title}」は いま つくっているよ！`;
        modalOverlay.classList.remove('hidden');
      }
    });

    gameGrid.appendChild(card);
  });

  // ポップアップを閉じる
  modalCloseBtn.addEventListener('click', () => {
    CuteAudio.playClick();
    modalOverlay.classList.add('hidden');
  });

  // BGMボタンの切り替え
  bgmBtn.addEventListener('click', () => {
    CuteAudio.toggleBGM();
    CuteAudio.playClick();
    updateBgmButtonUI();
  });
});
