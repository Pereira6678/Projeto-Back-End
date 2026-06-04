// accessibility.js - Ferramentas de acessibilidade

class AccessibilityManager {
  constructor() {
    this.fontSizeMultiplier = 1;
    this.highContrastEnabled = false;
    this.loadSettings();
    this.init();
  }

  init() {
    this.createToolbar();
    this.applyStoredSettings();
  }

  createToolbar() {
    const toolbar = document.createElement('div');
    toolbar.className = 'accessibility-toolbar';
    toolbar.innerHTML = `
      <div class="font-size-control">
        <button id="decreaseFont" title="Diminuir tamanho da fonte">A-</button>
        <span style="font-size: 0.9rem;">Tamanho</span>
        <button id="increaseFont" title="Aumentar tamanho da fonte">A+</button>
      </div>
      <button id="toggleContrast" title="Alternar modo de alto contraste">Alto Contraste</button>
      <button id="resetAccessibility" title="Restaurar padrões">Restaurar</button>
    `;
    document.body.appendChild(toolbar);

    document.getElementById('decreaseFont').addEventListener('click', () => this.decreaseFont());
    document.getElementById('increaseFont').addEventListener('click', () => this.increaseFont());
    document.getElementById('toggleContrast').addEventListener('click', () => this.toggleHighContrast());
    document.getElementById('resetAccessibility').addEventListener('click', () => this.resetSettings());
  }

  decreaseFont() {
    if (this.fontSizeMultiplier > 0.8) {
      this.fontSizeMultiplier -= 0.1;
      this.applyFontSize();
      this.saveSettings();
    }
  }

  increaseFont() {
    if (this.fontSizeMultiplier < 1.5) {
      this.fontSizeMultiplier += 0.1;
      this.applyFontSize();
      this.saveSettings();
    }
  }

  applyFontSize() {
    document.documentElement.style.fontSize = (16 * this.fontSizeMultiplier) + 'px';
  }

  toggleHighContrast() {
    this.highContrastEnabled = !this.highContrastEnabled;
    if (this.highContrastEnabled) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
    this.saveSettings();
  }

  resetSettings() {
    this.fontSizeMultiplier = 1;
    this.highContrastEnabled = false;
    document.body.classList.remove('high-contrast');
    document.documentElement.style.fontSize = '16px';
    this.saveSettings();
    alert('Configurações de acessibilidade restauradas.');
  }

  saveSettings() {
    localStorage.setItem('a11y_fontSize', this.fontSizeMultiplier);
    localStorage.setItem('a11y_contrast', this.highContrastEnabled);
  }

  loadSettings() {
    const savedFontSize = localStorage.getItem('a11y_fontSize');
    const savedContrast = localStorage.getItem('a11y_contrast');

    if (savedFontSize) {
      this.fontSizeMultiplier = parseFloat(savedFontSize);
    }
    if (savedContrast === 'true') {
      this.highContrastEnabled = true;
    }
  }

  applyStoredSettings() {
    this.applyFontSize();
    if (this.highContrastEnabled) {
      document.body.classList.add('high-contrast');
    }
  }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  new AccessibilityManager();
});
