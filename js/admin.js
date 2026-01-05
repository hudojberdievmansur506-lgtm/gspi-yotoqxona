import { supabase } from './supabase.js';

let currentPage = 1;
const perPage   = 10;

const table      = document.getElementById('studentsTable');
const form       = document.getElementById('addForm');
const pagination = document.getElementById('pagination');

/* ========== 1. Ro‘yxat (sahifalab) ========== */
async function loadStudents() {
  const { data, error, count } = await supabase
    .from('students')
    .select('*', { count: 'exact' })
    .order('id')
    .range((currentPage - 1) * perPage, currentPage * perPage - 1);

  if (error) {
    console.error(error);
    return;
  }

  table.innerHTML = '';
  data.forEach(st => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${st.id}</td>
      <td>${st.full_name}</td>
      <td>${st.faculty}</td>
      <td>${st.major}</td>       <!-- ⬅️ YO‘NALISH -->
      <td>${st.course}</td>
      <td>${st.yotoqxona}</td>
      <td>${st.room_number}</td>
      <td>${st.bed_number}</td>
      <td>
        <button onclick="editStudent(${st.id})">Tahrirlash</button>
        <button onclick="deleteStudent(${st.id})">O‘chirish</button>
      </td>`;
    table.appendChild(tr);
  });

  renderPagination(count);
}

/* ========== 2. Sahifalar tugmalari ========== */
function renderPagination(total) {
  const pages = Math.ceil(total / perPage);
  pagination.innerHTML = '';
  for (let i = 1; i <= pages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.disabled = i === currentPage;
    btn.onclick = () => { currentPage = i; loadStudents(); };
    pagination.appendChild(btn);
  }
}

/* ========== 3. Yangi talaba: xona tekshirish ========== */
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const yotoqxona   = parseInt(form.yotoqxona.value);
  const room_number = parseInt(form.room_number.value);

  // xonada nechta talaba bor?
  const { count, error } = await supabase
    .from('students')
    .select('*', { count: 'exact', head: true })
    .eq('yotoqxona', yotoqxona)
    .eq('room_number', room_number);

  if (error) {
    alert('Xato: ' + error.message);
    return;
  }
  if (count >= 4) {
    alert(`Xona ${room_number} (yotoqxona ${yotoqxona}) to‘lgan – joy qolmagan!`);
    return;
  }

  // joy bo‘sh – saqlaymiz
  const newSt = {
    full_name:   form.full_name.value.trim(),
    faculty:     form.faculty.value,
    major:       form.major.value,      // ⬅️ YO‘NALISH
    course:      parseInt(form.course.value),
    room_number: room_number,
    bed_number:  parseInt(form.bed_number.value),
    yotoqxona:   yotoqxona
  };

  const { error: insErr } = await supabase.from('students').insert([newSt]);
  if (insErr) {
    alert('Xato: ' + insErr.message);
  } else {
    form.reset();
    loadStudents();
  }
});

/* ========== 4. O‘chirish ========== */
window.deleteStudent = async id => {
  if (prompt("O‘chirishni tasdiqlang: 'ha' yozing") !== 'ha') return;
  await supabase.from('students').delete().eq('id', id);
  loadStudents();
};

/* ========== 5. Tahrirlash ========== */
window.editStudent = async id => {
  const full_name   = prompt("Yangi F.I.O:");
  const faculty     = prompt("Yangi fakultet:");
  const major       = prompt("Yangi yo‘nalish:");   // ⬅️ YO‘NALISH
  const course      = prompt("Yangi kurs (1-4):");
  const room_number = prompt("Yangi xona (1-100):");
  const bed_number  = prompt("Yangi joy (1-4):");
  const yotoqxona   = prompt("Yangi yotoqxona (1/2):");

  if (!full_name || !faculty || !major || !course || !room_number || !bed_number || !yotoqxona) return;

  await supabase.from('students')
    .update({
      full_name:   full_name.trim(),
      faculty:     faculty.trim(),
      major:       major.trim(),        // ⬅️ YO‘NALISH
      course:      parseInt(course),
      room_number: parseInt(room_number),
      bed_number:  parseInt(bed_number),
      yotoqxona:   parseInt(yotoqxona)
    })
    .eq('id', id);
  loadStudents();
};
/* ========== Excelga yuklab olish ========== */
document.getElementById('downloadBtn').addEventListener('click', async () => {
  // 1. BARCHA talabalarni olish (sahifalanmasdan)
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('id');

  if (error) {
    alert('Yuklab bo‘lmadi: ' + error.message);
    return;
  }

  // 2. JS massivini Excel formatiga aylantirish
  const wsData = data.map(st => ({
    'ID': st.id,
    'F.I.O': st.full_name,
    'Fakultet': st.faculty,
    'Yo‘nalish': st.major,
    'Kurs': st.course,
    'Yotoqxona': st.yotoqxona,
    'Xona': st.room_number,
    'Joy': st.bed_number
  }));

  const ws = XLSX.utils.json_to_sheet(wsData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Talabalar');

  // 3. Fayl nomi va yuklab olish
  const fileName = `talabalar_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fileName);
});
/* ========== Boshlang‘ich yuklash ========== */
loadStudents();