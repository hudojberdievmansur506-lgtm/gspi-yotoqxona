import { supabase } from './supabase.js';

const yotoqxona = 1; // yotoqxona2.js da 2 bo‘ladi

function getColor(count) {
  if (count === 0) return 'green';
  if (count === 4) return 'red';
  return 'yellow';
}

async function loadRooms() {
  const grid = document.getElementById('roomsGrid');
  grid.innerHTML = '';

  // Bitta so‘rov – barcha talabalar
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('yotoqxona', yotoqxona);

  if (error) {
    console.error(error);
    return;
  }

  // Xonalar bo‘yicha guruhlaymiz
  const rooms = {};
  for (let i = 1; i <= 100; i++) rooms[i] = [];
  data.forEach(st => {
    rooms[st.room_number].push(st);
  });

  // 100 ta xonani bir zumda chizamiz
  for (let room = 1; room <= 100; room++) {
    const students = rooms[room];
    const count = students.length;

    const div = document.createElement('div');
    div.className = `room ${getColor(count)}`;
    div.textContent = room;
    div.onclick = () => openModal(room, students);
    grid.appendChild(div);
  }
}

function openModal(room, students) {
  const modal = document.getElementById('modal');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  title.textContent = `Xona ${room} - talabalar`;
  body.innerHTML = '';

  if (students.length === 0) {
    body.innerHTML = '<p>Bu xona bo‘sh.</p>';
  } else {
    const ul = document.createElement('ul');
    students.forEach(s => {
      const li = document.createElement('li');
      li.textContent = `${s.full_name} - ${s.faculty}, ${s.course}-kurs, joy: ${s.bed_number}`;
      ul.appendChild(li);
    });
    body.appendChild(ul);
  }

  modal.style.display = 'flex';
}

document.getElementById('closeModalBtn').addEventListener('click', () => {
  document.getElementById('modal').style.display = 'none';
});

loadRooms();