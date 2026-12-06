let currentTheme = 'blue';

const fields = {
  title: document.getElementById('in-title'),
  author: document.getElementById('in-author'),
  teacher: document.getElementById('in-teacher'),
  school: document.getElementById('in-school'),
  actuality: document.getElementById('in-actuality'),
  goal: document.getElementById('in-goal'),
  tasks: document.getElementById('in-tasks'),
  conclusion: document.getElementById('in-conclusion'),
  quizQ: document.getElementById('in-quiz-q'),
  quizA1: document.getElementById('in-quiz-a1'),
  quizA2: document.getElementById('in-quiz-a2'),
  quizCorrect: document.getElementById('in-quiz-correct')
};

const previewCanvas = document.getElementById('preview-canvas');

// Функция живого обновления предпросмотра
function updatePreview() {
  document.getElementById('out-title').textContent = fields.title.value || 'Название проекта';
  document.getElementById('out-author').textContent = fields.author.value;
  document.getElementById('out-teacher').textContent = fields.teacher.value;
  document.getElementById('out-school').textContent = fields.school.value;
  document.getElementById('out-actuality').textContent = fields.actuality.value;
  document.getElementById('out-goal').textContent = fields.goal.value;
  document.getElementById('out-conclusion').textContent = fields.conclusion.value;

  // Формирование списка задач
  const tasksList = document.getElementById('out-tasks');
  tasksList.innerHTML = '';
  const lines = fields.tasks.value.split('\n').filter(line => line.trim() !== '');
  lines.forEach(task => {
    const li = document.createElement('li');
    li.textContent = task.trim();
    tasksList.appendChild(li);
  });

  // Обновление викторины
  document.getElementById('out-quiz-q').textContent = fields.quizQ.value;
  document.getElementById('out-quiz-a1').textContent = fields.quizA1.value;
  document.getElementById('out-quiz-a2').textContent = fields.quizA2.value;
  document.getElementById('quiz-feedback').textContent = '';
}

// Слушатели событий на все поля ввода
Object.values(fields).forEach(el => {
  el.addEventListener('input', updatePreview);
  el.addEventListener('change', updatePreview);
});

// Переключение цветовых тем
document.querySelectorAll('.theme-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTheme = btn.dataset.theme;
    previewCanvas.className = 'site-preview theme-' + currentTheme;
  });
});

// Проверка ответа в предпросмотре
document.querySelectorAll('.q-opt').forEach(btn => {
  btn.addEventListener('click', () => {
    const feedback = document.getElementById('quiz-feedback');
    if (btn.dataset.ans === fields.quizCorrect.value) {
      feedback.textContent = 'Верно! Отличный результат.';
      feedback.style.color = '#16a34a';
    } else {
      feedback.textContent = 'Неверно, попробуйте еще раз!';
      feedback.style.color = '#dc2626';
    }
  });
});

// Генерация и скачивание автономного HTML-файла через Blob API
document.getElementById('download-btn').addEventListener('click', () => {
  const themes = {
    blue: { accent: '#2563eb', hero: 'linear-gradient(135deg, #1e3a8a, #2563eb)', bg: '#f8fafc' },
    classic: { accent: '#7c2d12', hero: 'linear-gradient(135deg, #292524, #57534e)', bg: '#fafaf9' },
    green: { accent: '#059669', hero: 'linear-gradient(135deg, #064e3b, #059669)', bg: '#f0fdf4' }
  };
  const t = themes[currentTheme];

  const tasksHtml = fields.tasks.value
    .split('\n')
    .filter(l => l.trim() !== '')
    .map(l => `<li>${escapeHtml(l.trim())}</li>`)
    .join('');

  const generatedHTML = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(fields.title.value)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: ${t.bg}; color: #1e293b; margin: 0; line-height: 1.6; }
    .hero { background: ${t.hero}; color: #fff; padding: 48px 20px; text-align: center; }
    .hero h1 { max-width: 800px; margin: 10px auto 16px; font-size: 32px; }
    .container { max-width: 820px; margin: 24px auto; padding: 0 16px; display: grid; gap: 18px; }
    .card { background: #fff; padding: 22px 26px; border-radius: 12px; border-left: 5px solid ${t.accent}; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    h2 { color: ${t.accent}; margin-top: 0; font-size: 20px; }
    .btn { padding: 10px 18px; margin-right: 10px; border: 2px solid ${t.accent}; background: #fff; color: ${t.accent}; border-radius: 8px; font-weight: bold; cursor: pointer; }
    .btn:hover { background: ${t.accent}; color: #fff; }
    #res { margin-top: 12px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="hero">
    <div>${escapeHtml(fields.school.value)}</div>
    <h1>${escapeHtml(fields.title.value)}</h1>
    <div><strong>Выполнил:</strong> ${escapeHtml(fields.author.value)} &nbsp;|&nbsp; <strong>Руководитель:</strong> ${escapeHtml(fields.teacher.value)}</div>
  </div>
  <div class="container">
    <div class="card"><h2>Актуальность</h2><p>${escapeHtml(fields.actuality.value)}</p></div>
    <div class="card"><h2>Цель проекта</h2><p>${escapeHtml(fields.goal.value)}</p></div>
    <div class="card"><h2>Задачи</h2><ul>${tasksHtml}</ul></div>
    <div class="card">
      <h2>Мини-викторина</h2>
      <p><strong>${escapeHtml(fields.quizQ.value)}</strong></p>
      <button class="btn" onclick="check(1)">${escapeHtml(fields.quizA1.value)}</button>
      <button class="btn" onclick="check(2)">${escapeHtml(fields.quizA2.value)}</button>
      <div id="res"></div>
    </div>
    <div class="card"><h2>Заключение</h2><p>${escapeHtml(fields.conclusion.value)}</p></div>
  </div>
  <script>
    function check(ans) {
      const res = document.getElementById('res');
      if (String(ans) === '${fields.quizCorrect.value}') {
        res.textContent = 'Верно! Вы отлично усвоили материал проекта.';
        res.style.color = '#16a34a';
      } else {
        res.textContent = 'Неверно. Попробуйте выбрать другой вариант!';
        res.style.color = '#dc2626';
      }
    }
  <\/script>
</body>
</html>`;

  const blob = new Blob([generatedHTML], { type: 'text/html;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'index.html';
  link.click();
  URL.revokeObjectURL(link.href);
});

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Первичная отрисовка при загрузке
updatePreview();
