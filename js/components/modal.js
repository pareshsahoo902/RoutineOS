export class Modal {
  constructor(id) {
    this.modalEl = document.getElementById(id);
    this.contentEl = this.modalEl.querySelector('.modal-content-inner');
    this.closeBtn = this.modalEl.querySelector('.modal-close');

    this.closeBtn.addEventListener('click', () => this.close());
    this.modalEl.addEventListener('click', (e) => {
      if (e.target === this.modalEl) {
        this.close();
      }
    });
  }

  open(html) {
    this.contentEl.innerHTML = html;
    this.modalEl.classList.remove('hidden');
    // small timeout to allow display block to apply before transition
    setTimeout(() => {
      this.modalEl.style.opacity = '1';
    }, 10);
  }

  close() {
    this.modalEl.style.opacity = '0';
    setTimeout(() => {
      this.modalEl.classList.add('hidden');
      this.contentEl.innerHTML = '';
      document.dispatchEvent(new CustomEvent('modalClosed'));
    }, 300); // match transition duration
  }
}
