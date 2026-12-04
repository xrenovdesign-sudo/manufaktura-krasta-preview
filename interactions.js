function wrapIndex(index, length) {
  return (index + length) % length;
}

const heroTitle = document.querySelector('#hero-title');
const heroLead = document.querySelector('[data-hero-lead]');
const heroSlides = [
  [heroTitle.textContent, heroLead.textContent],
  ['Пуллеры для молний', 'Кожаные язычки с вашим знаком для одежды и сумок.'],
  ['Пришивные патчи', 'Кожаные нашивки с тиснением по вашему эскизу.'],
];
let heroIndex = 0;

for (const button of document.querySelectorAll('[data-hero-step]')) {
  button.addEventListener('click', () => {
    heroIndex = wrapIndex(heroIndex + Number(button.dataset.heroStep), heroSlides.length);
    [heroTitle.textContent, heroLead.textContent] = heroSlides[heroIndex];
  });
}

const categories = Array.from(document.querySelectorAll('[data-category]'));
const categoryStatus = document.querySelector('[data-catalog-label]');
const categoryCount = document.querySelector('[data-catalog-count]');
let categoryIndex = 0;

for (const category of categories.slice(1)) {
  category.hidden = true;
}

for (const button of document.querySelectorAll('[data-catalog-step]')) {
  button.addEventListener('click', () => {
    categories[categoryIndex].hidden = true;
    categoryIndex = wrapIndex(categoryIndex + Number(button.dataset.catalogStep), categories.length);
    const category = categories[categoryIndex];
    category.hidden = false;
    const title = category.querySelector('h3').textContent;
    categoryCount.textContent = `${categoryIndex + 1} из ${categories.length}`;
    categoryStatus.textContent = `${title}. ${categoryCount.textContent}`;
  });
}

const stageButtons = Array.from(document.querySelectorAll('[data-stage]'));
const stagePanels = Array.from(document.querySelectorAll('[data-stage-panel]'));
const stageStatus = document.querySelector('[data-stage-status]');
let selectedStage = 0;

function chooseStage(index, announce) {
  if (index !== selectedStage) {
    stageButtons[selectedStage].setAttribute('aria-pressed', 'false');
    stagePanels[selectedStage].hidden = true;
    selectedStage = index;
    stageButtons[index].setAttribute('aria-pressed', 'true');
    stagePanels[index].hidden = false;
  }

  if (announce) {
    stageStatus.textContent = stagePanels[index].querySelector('figcaption').textContent;
  }
}

for (const panel of stagePanels.slice(1)) {
  panel.hidden = true;
}

for (const label of document.querySelectorAll('[data-stage-label]')) {
  label.hidden = true;
}

for (const [index, button] of stageButtons.entries()) {
  button.hidden = false;
  button.addEventListener('click', () => chooseStage(index, true));
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') chooseStage(index, false);
  });
}

for (const opener of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(opener.dataset.dialog);
  if (typeof dialog.showModal !== 'function') continue;

  opener.setAttribute('aria-haspopup', 'dialog');
  opener.addEventListener('click', (event) => {
    if (opener.matches('a')) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
    }

    dialog.showModal();
  });
}

const catalogDialog = document.querySelector('#catalog-dialog');
const catalogForm = document.querySelector('#catalog-form');
const catalogEmail = document.querySelector('#catalog-email');
const confirmation = document.querySelector('#catalog-confirmation');
const confirmationTitle = document.querySelector('#catalog-confirmation-title');
const confirmationEmail = document.querySelector('#catalog-confirmation-email');
const confirmButton = document.querySelector('#catalog-confirm');
const catalogResult = document.querySelector('#catalog-result');

function showCatalogForm() {
  confirmation.hidden = true;
  catalogForm.hidden = false;
  confirmButton.hidden = false;
  catalogResult.hidden = true;
  confirmationEmail.textContent = '';
}

catalogForm.addEventListener('submit', (event) => {
  event.preventDefault();
  confirmationEmail.textContent = catalogEmail.value;
  catalogForm.hidden = true;
  confirmation.hidden = false;
  confirmationTitle.focus();
});

confirmButton.addEventListener('click', () => {
  confirmButton.hidden = true;
  catalogResult.hidden = false;
  catalogResult.focus();
});

document.querySelector('#catalog-edit').addEventListener('click', () => {
  showCatalogForm();
  catalogEmail.focus();
});

catalogDialog.addEventListener('close', () => {
  catalogForm.reset();
  showCatalogForm();
});

for (const control of document.querySelectorAll('[data-control]')) {
  control.hidden = false;
}
