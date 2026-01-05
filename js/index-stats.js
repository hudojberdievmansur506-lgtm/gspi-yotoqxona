import { supabase } from './supabase.js';

/* --- umumiy sonlar --- */
async function loadStats() {
  const { data } = await supabase.from('students').select('room_number,yotoqxona');
  const busy = new Set(data.map(s => `${s.yotoqxona}-${s.room_number}`)).size;
  document.getElementById('freeRooms').textContent = 200 - busy;
  document.getElementById('freeBeds').textContent  = 800 - data.length;
  document.getElementById('faculties').textContent = 4;
  document.getElementById('majors').textContent    = 19;
  document.getElementById('courses').textContent   = 4;
}

/* --- accordion --- */
const loader = document.getElementById('statsLoader');
const accordion = document.getElementById('statsAccordion');

async function loadDetailStats() {
  const { data } = await supabase.from('students').select('faculty,major,course');
  loader.style.display = 'none';

  const map = {};
  data.forEach(st => {
    const f = st.faculty, m = st.major, c = st.course;
    if (!map[f]) map[f] = {};
    if (!map[f][m]) map[f][m] = {};
    map[f][m][c] = (map[f][m][c] || 0) + 1;
  });

  accordion.innerHTML = '';
  Object.entries(map).forEach(([fac, majors]) => {
    const total = Object.values(majors).reduce((a, m) => a + Object.values(m).reduce((b, c) => b + c, 0), 0);

    const item = document.createElement('div');
    item.className = 'acc-item';

    const header = document.createElement('div');
    header.className = 'acc-header';
    header.innerHTML = `<span>${fac}</span><span class="count">${total}</span>`;

    const body = document.createElement('div');
    body.className = 'acc-body';

    Object.entries(majors).forEach(([maj, courses]) => {
      const sec = document.createElement('section');
      const totalM = Object.values(courses).reduce((a, b) => a + b, 0);
      sec.innerHTML = `<h4>${maj} (${totalM})</h4><div class="mini-bar"></div>`;
      const bar = sec.querySelector('.mini-bar');

      [1, 2, 3, 4].forEach(c => {
        const card = document.createElement('div');
        card.className = 'mini-card';
        card.innerHTML = `<div class="num">${courses[c] || 0}</div>${c}-kurs`;
        bar.appendChild(card);
      });

      body.appendChild(sec);
    });

    item.appendChild(header);
    item.appendChild(body);
    accordion.appendChild(item);
    header.addEventListener('click', () => body.classList.toggle('open'));
  });
}

loadStats();
loadDetailStats();