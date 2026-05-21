let entries = JSON.parse(localStorage.getItem('journal_entries') || '[]');
let selectedMood = '';
let mediaFiles = [];

function init() {
  const now = new Date();
  document.getElementById('today-date').textContent =
    now.toLocaleDateString('mn-MN', { year:'numeric', month:'long', day:'numeric', weekday:'long' });
  renderEntries();
}

function selectMood(btn, mood) {
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  selectedMood = mood;
}

function addMedia(e) {
  Array.from(e.target.files).forEach(file => {
    const reader = new FileReader();
    reader.onload = ev => {
      mediaFiles.push({ data: ev.target.result, type: file.type });
      renderMediaPreviews();
    };
    reader.readAsDataURL(file);
  });
}

function renderMediaPreviews() {
  const row = document.getElementById('media-preview-row');
  row.innerHTML = '';
  mediaFiles.forEach((f, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'media-preview';
    wrap.innerHTML = f.type.startsWith('video/')
      ? `<video src="${f.data}" muted></video><span class="video-badge">видео</span>`
      : `<img src="${f.data}" alt="">`;
    const rm = document.createElement('button');
    rm.className = 'remove-btn';
    rm.textContent = '✕';
    rm.onclick = () => { mediaFiles.splice(i, 1); renderMediaPreviews(); };
    wrap.appendChild(rm);
    row.appendChild(wrap);
  });
  const addBtn = document.createElement('label');
  addBtn.className = 'media-add';
  addBtn.innerHTML = `<i class="ti ti-photo-plus"></i><span>Нэм</span>
    <input type="file" accept="image/*,video/*" multiple onchange="addMedia(event)">`;
  row.appendChild(addBtn);
}

function saveEntry() {
  const text = document.getElementById('entry-text').value.trim();
  if (!text) { alert('Тэмдэглэл бичнэ үү!'); return; }
  entries.unshift({
    id: Date.now(),
    date: new Date().toLocaleDateString('mn-MN', { year:'numeric', month:'long', day:'numeric' }),
    time: new Date().toLocaleTimeString('mn-MN', { hour:'2-digit', minute:'2-digit' }),
    mood: selectedMood,
    text,
    media: [...mediaFiles]
  });
  localStorage.setItem('journal_entries', JSON.stringify(entries));
  clearForm();
  renderEntries();
}

function clearForm() {
  document.getElementById('entry-text').value = '';
  document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
  selectedMood = '';
  mediaFiles = [];
  document.getElementById('media-preview-row').innerHTML = `
    <label class="media-add">
      <i class="ti ti-photo-plus"></i><span>Медиа нэм</span>
      <input type="file" accept="image/*,video/*" multiple onchange="addMedia(event)">
    </label>`;
}

function deleteEntry(id) {
  if (!confirm('Устгах уу?')) return;
  entries = entries.filter(e => e.id !== id);
  localStorage.setItem('journal_entries', JSON.stringify(entries));
  renderEntries();
}

function renderEntries() {
  const q = document.getElementById('search-input').value.toLowerCase();
  const filtered = entries.filter(e =>
    e.text.toLowerCase().includes(q) || (e.mood||'').toLowerCase().includes(q));
  const list = document.getElementById('entries-list');
  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state"><i class="ti ti-notebook-off" style="font-size:32px;display:block;margin-bottom:8px"></i>${q ? 'Хайлтад тохирох тэмдэглэл олдсонгүй' : 'Эхний тэмдэглэлээ нэм!'}</div>`;
    return;
  }
  list.innerHTML = filtered.map(e => `
    <div class="entry-card">
      <div class="entry-header">
        <span class="entry-date"><i class="ti ti-calendar" style="font-size:14px;vertical-align:-2px;margin-right:4px"></i>${e.date} · ${e.time}</span>
        ${e.mood ? `<span class="entry-mood">${e.mood}</span>` : ''}
      </div>
      <div class="entry-text">${e.text.replace(/\n/g,'<br>')}</div>
      ${e.media?.length ? `<div class="entry-media">${e.media.map(m =>
        m.type.startsWith('video/')
          ? `<video src="${m.data}" controls style="width:70px;height:70px;object-fit:cover;border-radius:8px"></video>`
          : `<img src="${m.data}" alt="">`
      ).join('')}</div>` : ''}
      <div class="entry-actions">
        <button class="btn-icon" onclick="deleteEntry(${e.id})" title="Устгах">
          <i class="ti ti-trash"></i>
        </button>
      </div>
    </div>`).join('');
}

init();