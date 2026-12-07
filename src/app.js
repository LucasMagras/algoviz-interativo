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
const searchState = {
  start: Math.floor(ROWS / 2) * COLS + 2,
  goal: Math.floor(ROWS / 2) * COLS + COLS - 3,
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
    cell.setAttribute('role', 'gridcell');
    cell.setAttribute('aria-label', `Linha ${row}, coluna ${column}: ${kind === 'start' ? 'início' : kind === 'end' ? 'destino' : kind === 'wall' ? 'obstáculo' : 'livre'}`);
    fragment.append(cell);
  }

  searchGrid.replaceChildren(fragment);
}

searchGrid.addEventListener('click', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell || searchState.running) return;

  const index = Number(cell.dataset.index);
  if (index === searchState.start || index === searchState.goal) return;

  if (searchState.walls.has(index)) {
    searchState.walls.delete(index);
    searchStatus.textContent = 'Obstáculo removido. Você pode testar outro cenário.';
  } else {
    searchState.walls.add(index);
    searchStatus.textContent = 'Obstáculo adicionado. Clique novamente para removê-lo.';
  }

  renderGrid();
  searchGrid.querySelector(`[data-index="${index}"]`)?.focus();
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
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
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
