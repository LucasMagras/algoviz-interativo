const tabs = [...document.querySelectorAll('[role="tab"]')];

function activateTab(selectedTab, moveFocus = false) {
  for (const tab of tabs) {
    const selected = tab === selectedTab;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));

    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    tab.classList.toggle('is-active', selected);
    panel.hidden = !selected;
  }

  if (moveFocus) selectedTab.focus();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    const currentIndex = tabs.indexOf(tab);
    let nextIndex = currentIndex;

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex !== currentIndex) {
      event.preventDefault();
      activateTab(tabs[nextIndex], true);
    }
  });
}

const ROWS = 14;
const COLS = 24;
const searchGrid = document.getElementById('search-grid');
const searchStatus = document.getElementById('search-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const searchState = {
  start: Math.floor(ROWS / 2) * COLS + 2,
  goal: Math.floor(ROWS / 2) * COLS + COLS - 3,
  activeCell: Math.floor(ROWS / 2) * COLS + 2,
  walls: new Set(),
  running: false,
};

function cellKind(index) {
  if (index === searchState.start) return 'start';
  if (index === searchState.goal) return 'end';
  if (searchState.walls.has(index)) return 'wall';
  return 'open';
}

function renderGrid() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < ROWS * COLS; index += 1) {
    const row = Math.floor(index / COLS) + 1;
    const column = (index % COLS) + 1;
    const kind = cellKind(index);
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = `cell${kind === 'open' ? '' : ` cell--${kind}`}`;
    cell.dataset.index = String(index);
    cell.tabIndex = index === searchState.activeCell ? 0 : -1;
    cell.setAttribute('role', 'gridcell');
    cell.setAttribute('aria-label', `Linha ${row}, coluna ${column}: ${kind === 'start' ? 'início' : kind === 'end' ? 'destino' : kind === 'wall' ? 'obstáculo' : 'livre'}`);
    fragment.append(cell);
  }

  searchGrid.replaceChildren(fragment);
}

function focusGridCell(index) {
  searchState.activeCell = index;
  searchGrid.querySelectorAll('.cell').forEach((cell) => {
    cell.tabIndex = Number(cell.dataset.index) === index ? 0 : -1;
  });
  searchGrid.querySelector(`[data-index="${index}"]`)?.focus();
}

searchGrid.addEventListener('click', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell || searchState.running) return;

  const index = Number(cell.dataset.index);
  searchState.activeCell = index;
  if (index === searchState.start || index === searchState.goal) {
    focusGridCell(index);
    return;
  }

  if (searchState.walls.has(index)) {
    searchState.walls.delete(index);
    searchStatus.textContent = 'Obstáculo removido. Você pode testar outro cenário.';
  } else {
    searchState.walls.add(index);
    searchStatus.textContent = 'Obstáculo adicionado. Clique novamente para removê-lo.';
  }

  renderGrid();
  focusGridCell(index);
});

searchGrid.addEventListener('keydown', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell) return;

  const index = Number(cell.dataset.index);
  let nextIndex = index;
  if (event.key === 'ArrowUp' && index >= COLS) nextIndex -= COLS;
  if (event.key === 'ArrowDown' && index < (ROWS - 1) * COLS) nextIndex += COLS;
  if (event.key === 'ArrowLeft' && index % COLS > 0) nextIndex -= 1;
  if (event.key === 'ArrowRight' && index % COLS < COLS - 1) nextIndex += 1;

  if (nextIndex !== index) {
    event.preventDefault();
    focusGridCell(nextIndex);
  }
});

renderGrid();

function getNeighbors(index) {
  const row = Math.floor(index / COLS);
  const column = index % COLS;
  const neighbors = [];

  if (row > 0) neighbors.push(index - COLS);
  if (column < COLS - 1) neighbors.push(index + 1);
  if (row < ROWS - 1) neighbors.push(index + COLS);
  if (column > 0) neighbors.push(index - 1);
  return neighbors;
}

function findSearchResult(algorithm) {
  const pending = [searchState.start];
  const visited = new Set([searchState.start]);
  const previous = new Map();
  const visitOrder = [];
  let cursor = 0;
  let found = false;

  while (algorithm === 'bfs' ? cursor < pending.length : pending.length > 0) {
    const current = algorithm === 'bfs' ? pending[cursor++] : pending.pop();
    visitOrder.push(current);

    if (current === searchState.goal) {
      found = true;
      break;
    }

    for (const neighbor of getNeighbors(current)) {
      if (visited.has(neighbor) || searchState.walls.has(neighbor)) continue;
      visited.add(neighbor);
      previous.set(neighbor, current);
      pending.push(neighbor);
    }
  }

  const path = [];
  if (found) {
    let current = searchState.goal;
    while (current !== searchState.start) {
      path.push(current);
      current = previous.get(current);
    }
    path.reverse();
  }

  return { path, visitOrder };
}

function setSearchBusy(busy) {
  for (const id of ['start-search', 'generate-walls', 'clear-grid', 'search-algorithm']) {
    document.getElementById(id).disabled = busy;
  }
}

function waitForSearchStep(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, reducedMotion.matches ? 0 : milliseconds));
}

async function showSearchResult(result, algorithm) {
  searchState.running = true;
  setSearchBusy(true);
  searchGrid.querySelectorAll('.cell--visited, .cell--path').forEach((cell) => {
    cell.classList.remove('cell--visited', 'cell--path');
  });

  const label = algorithm === 'bfs' ? 'BFS' : 'DFS';
  searchStatus.textContent = `${label} está explorando a grade…`;

  try {
    for (const index of result.visitOrder) {
      if (index !== searchState.start && index !== searchState.goal) {
        searchGrid.querySelector(`[data-index="${index}"]`)?.classList.add('cell--visited');
        await waitForSearchStep(10);
      }
    }

    for (const index of result.path) {
      if (index !== searchState.start && index !== searchState.goal) {
        searchGrid.querySelector(`[data-index="${index}"]`)?.classList.add('cell--path');
        await waitForSearchStep(22);
      }
    }

    searchStatus.textContent = result.path.length
      ? `${label} encontrou um caminho de ${result.path.length} passos após visitar ${result.visitOrder.length} células.`
      : `${label} visitou ${result.visitOrder.length} células e não encontrou caminho. Tente remover alguns obstáculos.`;
  } finally {
    searchState.running = false;
    setSearchBusy(false);
  }
}

document.getElementById('start-search').addEventListener('click', () => {
  const algorithm = document.getElementById('search-algorithm').value;
  showSearchResult(findSearchResult(algorithm), algorithm);
});

function clearSearchMarks() {
  searchGrid.querySelectorAll('.cell--visited, .cell--path').forEach((cell) => {
    cell.classList.remove('cell--visited', 'cell--path');
  });
}

document.getElementById('generate-walls').addEventListener('click', () => {
  searchState.walls.clear();
  for (let index = 0; index < ROWS * COLS; index += 1) {
    if (index !== searchState.start && index !== searchState.goal && Math.random() < 0.2) {
      searchState.walls.add(index);
    }
  }
  renderGrid();
  searchStatus.textContent = 'Novo cenário criado. Escolha BFS ou DFS e procure o caminho.';
});

document.getElementById('clear-grid').addEventListener('click', () => {
  searchState.walls.clear();
  clearSearchMarks();
  renderGrid();
  searchStatus.textContent = 'Grade limpa. O início e o destino continuam nos mesmos lugares.';
});

document.getElementById('search-algorithm').addEventListener('change', clearSearchMarks);

const SORT_COUNT = 42;
const sortBarsElement = document.getElementById('sort-bars');
const sortStatus = document.getElementById('sort-status');
const sortAlgorithm = document.getElementById('sort-algorithm');
const sortSpeed = document.getElementById('sort-speed');
const sortState = { values: [], running: false };

function makeRandomValues() {
  return Array.from({ length: SORT_COUNT }, () => 12 + Math.floor(Math.random() * 89));
}

function renderSortBars(activeIndexes = [], sortedIndexes = []) {
  const active = new Set(activeIndexes);
  const sorted = new Set(sortedIndexes);
  const fragment = document.createDocumentFragment();

  sortState.values.forEach((value, index) => {
    const bar = document.createElement('span');
    const modifiers = [];
    if (active.has(index)) modifiers.push('sort-bar--active');
    if (sorted.has(index)) modifiers.push('sort-bar--sorted');
    bar.className = `sort-bar${modifiers.length ? ` ${modifiers.join(' ')}` : ''}`;
    bar.style.setProperty('--bar-height', `${value}%`);
    bar.setAttribute('aria-hidden', 'true');
    fragment.append(bar);
  });

  sortBarsElement.replaceChildren(fragment);
  sortBarsElement.setAttribute('aria-label', `Valores: ${sortState.values.join(', ')}`);
}

function updateSortComplexity() {
  const isInsertion = sortAlgorithm.value === 'insertion';
  document.getElementById('sort-complexity').textContent = isInsertion
    ? 'O(n²) · pior caso'
    : 'O(n²) · comparação';
}

function shuffleSortValues() {
  sortState.values = makeRandomValues();
  renderSortBars();
  sortStatus.textContent = 'Valores embaralhados. Escolha o algoritmo e inicie a ordenação.';
}

document.getElementById('shuffle-bars').addEventListener('click', shuffleSortValues);
sortAlgorithm.addEventListener('change', updateSortComplexity);
updateSortComplexity();
shuffleSortValues();

function waitForSortStep(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function getSortDelay() {
  if (reducedMotion.matches) return 0;
  const delays = { 1: 60, 2: 35, 3: 20, 4: 10, 5: 3 };
  return delays[sortSpeed.value] || delays[3];
}

async function bubbleSort() {
  const values = sortState.values;
  const sorted = [];

  for (let end = values.length - 1; end > 0; end -= 1) {
    for (let index = 0; index < end; index += 1) {
      renderSortBars([index, index + 1], sorted);
      await waitForSortStep(getSortDelay());
      if (values[index] > values[index + 1]) {
        [values[index], values[index + 1]] = [values[index + 1], values[index]];
        renderSortBars([index, index + 1], sorted);
        await waitForSortStep(getSortDelay());
      }
    }
    sorted.push(end);
  }

  renderSortBars([], values.map((_, index) => index));
}

async function insertionSort() {
  const values = sortState.values;

  for (let index = 1; index < values.length; index += 1) {
    const current = values[index];
    let position = index - 1;
    const sortedPrefix = values.slice(0, index).map((_, itemIndex) => itemIndex);

    while (position >= 0 && values[position] > current) {
      renderSortBars([position, position + 1], sortedPrefix);
      await waitForSortStep(getSortDelay());
      values[position + 1] = values[position];
      renderSortBars([position + 1], sortedPrefix);
      await waitForSortStep(getSortDelay());
      position -= 1;
    }

    values[position + 1] = current;
    renderSortBars([], values.slice(0, index + 1).map((_, itemIndex) => itemIndex));
  }

  renderSortBars([], values.map((_, index) => index));
}

async function runSorting() {
  if (sortState.running) return;
  sortState.running = true;
  document.getElementById('start-sort').disabled = true;
  document.getElementById('shuffle-bars').disabled = true;
  sortAlgorithm.disabled = true;
  sortSpeed.disabled = true;
  sortStatus.textContent = `Executando ${sortAlgorithm.options[sortAlgorithm.selectedIndex].text}…`;

  try {
    if (sortAlgorithm.value === 'bubble') await bubbleSort();
    else await insertionSort();
    sortStatus.textContent = `${sortAlgorithm.options[sortAlgorithm.selectedIndex].text} concluiu a ordenação dos ${sortState.values.length} valores.`;
  } finally {
    sortState.running = false;
    document.getElementById('start-sort').disabled = false;
    document.getElementById('shuffle-bars').disabled = false;
    sortAlgorithm.disabled = false;
    sortSpeed.disabled = false;
  }
}

document.getElementById('start-sort').addEventListener('click', runSorting);

const speedNames = { 1: 'Lenta', 2: 'Suave', 3: 'Média', 4: 'Rápida', 5: 'Máxima' };
sortSpeed.addEventListener('input', () => {
  document.getElementById('speed-label').textContent = speedNames[sortSpeed.value];
});

const themeToggle = document.getElementById('theme-toggle');
const themeColorMeta = document.getElementById('theme-color-meta');

function savedTheme() {
  try {
    return window.localStorage.getItem('algoviz-theme');
  } catch {
    return null;
  }
}

function applyTheme(theme, remember = false) {
  const selectedTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = selectedTheme;
  const nextTheme = selectedTheme === 'dark' ? 'claro' : 'escuro';
  themeToggle.setAttribute('aria-label', `Ativar tema ${nextTheme}`);
  themeToggle.title = `Ativar tema ${nextTheme}`;
  themeColorMeta.content = selectedTheme === 'dark' ? '#10191f' : '#f9fbf7';

  if (remember) {
    try {
      window.localStorage.setItem('algoviz-theme', selectedTheme);
    } catch {
      // A alternância continua funcionando se o navegador bloquear o armazenamento.
    }
  }
}

applyTheme(savedTheme() || 'dark');
themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme, true);
});
