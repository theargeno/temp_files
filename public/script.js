const form = document.getElementById('calc-form');
const resultNode = document.getElementById('result');
const statusNode = document.getElementById('status');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  statusNode.textContent = '';

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  Object.keys(payload).forEach((key) => {
    payload[key] = Number(payload[key]);
  });

  try {
    const response = await fetch('/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Ошибка выполнения запроса');
    }

    resultNode.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    statusNode.textContent = error.message;
  }
});
