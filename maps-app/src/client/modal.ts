import { Location, CreateLocationInput, CATEGORIES } from './types';

export type ModalMode = 'create' | 'view' | 'edit';

export interface ModalResult {
  action: 'save' | 'delete' | 'cancel';
  data?: CreateLocationInput;
}

export function buildAttributeRow(key = '', value = ''): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'attr-row';
  row.innerHTML = `
    <input type="text" class="attr-key" placeholder="Key" value="${escapeHtml(key)}" />
    <input type="text" class="attr-value" placeholder="Value" value="${escapeHtml(value)}" />
    <button type="button" class="btn-remove-attr" title="Remove">✕</button>
  `;
  row.querySelector('.btn-remove-attr')!.addEventListener('click', () => row.remove());
  return row;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function openModal(
  mode: ModalMode,
  latLng: { lat: number; lng: number },
  existing?: Location
): Promise<ModalResult> {
  return new Promise(resolve => {
    const overlay = document.getElementById('modal-overlay')!;
    const modal = document.getElementById('modal')!;

    const isView = mode === 'view';
    const isCreate = mode === 'create';

    // Populate
    (document.getElementById('modal-title') as HTMLElement).textContent =
      isCreate ? 'Add New Location' : isView ? 'Location Details' : 'Edit Location';

    const titleInput = document.getElementById('field-title') as HTMLInputElement;
    const descInput = document.getElementById('field-description') as HTMLTextAreaElement;
    const categorySelect = document.getElementById('field-category') as HTMLSelectElement;
    const addressInput = document.getElementById('field-address') as HTMLInputElement;
    const latSpan = document.getElementById('field-lat') as HTMLElement;
    const lngSpan = document.getElementById('field-lng') as HTMLElement;
    const attrsContainer = document.getElementById('attrs-container') as HTMLElement;
    const btnAddAttr = document.getElementById('btn-add-attr') as HTMLButtonElement;
    const btnSave = document.getElementById('btn-save') as HTMLButtonElement;
    const btnDelete = document.getElementById('btn-delete') as HTMLButtonElement;
    const btnCancel = document.getElementById('btn-cancel') as HTMLButtonElement;

    titleInput.value = existing?.title ?? '';
    descInput.value = existing?.description ?? '';
    addressInput.value = existing?.address ?? '';
    latSpan.textContent = latLng.lat.toFixed(6);
    lngSpan.textContent = latLng.lng.toFixed(6);

    // Populate categories
    categorySelect.innerHTML = CATEGORIES.map(c =>
      `<option value="${c}" ${existing?.category === c ? 'selected' : ''}>${capitalize(c)}</option>`
    ).join('');

    // Populate attributes
    attrsContainer.innerHTML = '';
    (existing?.attributes ?? []).forEach(a => {
      attrsContainer.appendChild(buildAttributeRow(a.key, a.value ?? ''));
    });

    // Set read-only state
    const fields = [titleInput, descInput, categorySelect, addressInput];
    fields.forEach(f => { (f as HTMLInputElement).disabled = isView; });
    btnAddAttr.style.display = isView ? 'none' : 'inline-flex';
    btnSave.style.display = isView ? 'none' : 'inline-flex';
    btnDelete.style.display = (!isCreate && existing) ? 'inline-flex' : 'none';

    // Add attribute row
    const addAttrHandler = () => attrsContainer.appendChild(buildAttributeRow());
    btnAddAttr.addEventListener('click', addAttrHandler, { once: false });

    overlay.classList.add('active');

    const cleanup = (result: ModalResult) => {
      overlay.classList.remove('active');
      btnAddAttr.removeEventListener('click', addAttrHandler);
      resolve(result);
    };

    btnCancel.onclick = () => cleanup({ action: 'cancel' });

    const btnCancelFooter = document.getElementById('btn-cancel-footer') as HTMLButtonElement;
    btnCancelFooter.onclick = () => cleanup({ action: 'cancel' });

    btnDelete.onclick = () => {
      if (confirm('Delete this location?')) cleanup({ action: 'delete' });
    };

    btnSave.onclick = () => {
      const title = titleInput.value.trim();
      if (!title) { titleInput.focus(); titleInput.classList.add('error'); return; }
      titleInput.classList.remove('error');

      const attrRows = attrsContainer.querySelectorAll<HTMLDivElement>('.attr-row');
      const attributes: Array<{ key: string; value: string }> = [];
      attrRows.forEach(row => {
        const key = (row.querySelector('.attr-key') as HTMLInputElement).value.trim();
        const value = (row.querySelector('.attr-value') as HTMLInputElement).value.trim();
        if (key) attributes.push({ key, value });
      });

      cleanup({
        action: 'save',
        data: {
          title,
          description: descInput.value.trim() || undefined,
          category: categorySelect.value,
          latitude: latLng.lat,
          longitude: latLng.lng,
          address: addressInput.value.trim() || undefined,
          attributes,
        },
      });
    };

    // Close on overlay click
    overlay.onclick = (e) => {
      if (e.target === overlay) cleanup({ action: 'cancel' });
    };

    // Focus title on create
    if (isCreate) setTimeout(() => titleInput.focus(), 50);
  });
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
