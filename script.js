// ====== НАСТРОЙКИ ======
const GRID = 4;                 // 4x4 = 16 кусочков (можно 3 или 5)
const QR_SRC = "qr.png";        // путь к QR-коду
const GITHUB_URL = "https://github.com/твой_ник/название_репо";
// =======================

const board = document.getElementById("board");
const reveal = document.getElementById("reveal");
const resetBtn = document.getElementById("resetBtn");
const finalLink = document.getElementById("finalLink");

finalLink.href = GITHUB_URL;

let solved = false;

/* --- 1. Готовим кусочки фона --- */
function pieceBackground(index, size) {
  // index 0..GRID*GRID-1
  const row = Math.floor(index / GRID);
  const col = index % GRID;
  const posX = (col / (GRID - 1)) * 100;
  const posY = (row / (GRID - 1)) * 100;
  return {
    image: `url('${QR_SRC}')`,
    size: `${size}% ${size}%`,
    pos: `${posX}% ${posY}%`,
  };
}

/* --- 2. Перемешивание --- */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* --- 3. Отрисовка поля --- */
function buildBoard() {
  board.innerHTML = "";
  solved = false;
  reveal.classList.add("hidden");
  resetBtn.classList.add("hidden");

  const total = GRID * GRID;
  const sizePercent = GRID * 100; // фон больше поля в GRID раз

  // порядок «правильных» индексов
  const correctOrder = Array.from({ length: total }, (_, i) => i);

  // стартовый (перемешанный) порядок
  let currentOrder = shuffle(correctOrder);
  // на всякий случай не даём стартовать уже собранным
  if (currentOrder.every((v, i) => v === i)) {
    currentOrder = shuffle(correctOrder);
  }

  currentOrder.forEach((pieceIndex) => {
    const el = document.createElement("div");
    el.className = "piece";
    el.dataset.pieceIndex = pieceIndex; // какой кусочек картинки это
    const bg = pieceBackground(pieceIndex, sizePercent);
    el.style.backgroundImage = bg.image;
    el.style.backgroundSize = bg.size;
    el.style.backgroundPosition = bg.pos;

    el.draggable = true;
    attachDragEvents(el);
    board.appendChild(el);
  });

  checkSolved();
}

/* --- 4. Drag & Drop (нативный, без библиотек) --- */
let dragEl = null;

function attachDragEvents(el) {
  el.addEventListener("dragstart", (e) => {
    if (solved) return;
    dragEl = el;
    el.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    // некоторые браузеры требуют setData
    e.dataTransfer.setData("text/plain", "");
  });

  el.addEventListener("dragend", () => {
    el.classList.remove("dragging");
    dragEl = null;
    checkSolved();
  });

  el.addEventListener("dragover", (e) => {
    e.preventDefault(); // разрешаем drop
    e.dataTransfer.dropEffect = "move";
  });

  el.addEventListener("drop", (e) => {
    e.preventDefault();
    if (!dragEl || dragEl === el) return;

    // меняем местами кусочки в DOM
    const parent = board;
    const dragNext = dragEl.nextSibling === el ? dragEl : dragEl.nextSibling;
    parent.insertBefore(dragEl, el);
    parent.insertBefore(el, dragNext);

    // небольшая анимация-«подсказка»
    el.style.transform = "scale(0.95)";
    setTimeout(() => (el.style.transform = ""), 120);
  });
}

/* --- 5. Проверка победы --- */
function checkSolved() {
  const pieces = [...board.children];
  const isSolved = pieces.every(
    (el, i) => Number(el.dataset.pieceIndex) === i
  );

  if (isSolved && !solved) {
    solved = true;
    // маленькая пауза, чтобы игрок «увидел» собранную картинку
    setTimeout(() => {
      reveal.classList.remove("hidden");
      resetBtn.classList.remove("hidden");
      reveal.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 350);
  }
}

/* --- 6. Сброс --- */
resetBtn.addEventListener("click", buildBoard);

/* --- 7. Старт --- */
buildBoard();