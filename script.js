// Smart Desk rules. The page prints this function, so the code shown is the code that runs.
function decide({ occupied, light, temperature, distance, lampMode }) {
  const isDark = light < 40;
  const isHot = temperature > 26;
  const isTooClose = distance < 50;

  return {
    lamp: lampMode === 'auto' ? occupied && isDark : lampMode === 'on',
    fan: occupied && isHot,
    alarm: occupied && isTooClose,
  };
}

const messages = {
  en: { lamp: 'Lamp', fan: 'Fan', alarm: 'Alarm', on: 'on', off: 'off' },
  id: { lamp: 'Lampu', fan: 'Kipas', alarm: 'Alarm', on: 'menyala', off: 'mati' },
};

const form = document.querySelector('.controls');
const scene = document.querySelector('.scene');
const statusLine = document.querySelector('.status');

function updateDesk() {
  const { occupied, light, temperature, distance, lampMode } = form.elements;
  const result = decide({
    occupied: occupied.checked,
    light: Number(light.value),
    temperature: Number(temperature.value),
    distance: Number(distance.value),
    lampMode: lampMode.value,
  });
  const text = messages[document.documentElement.lang];

  form.elements.lightValue.value = `${light.value}%`;
  form.elements.temperatureValue.value = `${temperature.value} °C`;
  form.elements.distanceValue.value = `${distance.value} cm`;
  scene.style.setProperty('--lean', 1 + (100 - Number(distance.value)) / 400);
  scene.classList.toggle('occupied', occupied.checked);
  scene.classList.toggle('alarm-on', result.alarm);
  scene.classList.toggle('lamp-on', result.lamp);
  scene.classList.toggle('fan-on', result.fan);

  const message = ['lamp', 'fan', 'alarm']
    .map((part) => `${text[part]} ${result[part] ? text.on : text.off}`)
    .join(', ');
  if (statusLine.textContent !== message) statusLine.textContent = message;
}

// Language switch: English lives in the HTML, Indonesian in data-id attributes.
const languageButton = document.querySelector('.lang');
const translated = document.querySelectorAll('[data-id]');
const translatedImages = document.querySelectorAll('[data-id-alt]');

translated.forEach((el) => { el.dataset.en = el.textContent; });
translatedImages.forEach((el) => { el.dataset.enAlt = el.alt; });

function setLanguage(language) {
  const isIndonesian = language === 'id';
  document.documentElement.lang = language;
  translated.forEach((el) => { el.textContent = isIndonesian ? el.dataset.id : el.dataset.en; });
  translatedImages.forEach((el) => { el.alt = isIndonesian ? el.dataset.idAlt : el.dataset.enAlt; });
  languageButton.textContent = isIndonesian ? 'English' : 'Indonesia';
  languageButton.lang = isIndonesian ? 'en' : 'id';
  updateDesk();
}

function readSavedLanguage() {
  try { return localStorage.getItem('language'); } catch { return null; }
}

function saveLanguage(language) {
  try { localStorage.setItem('language', language); } catch { /* Storage can be blocked. */ }
}

languageButton.addEventListener('click', () => {
  const next = document.documentElement.lang === 'id' ? 'en' : 'id';
  setLanguage(next);
  saveLanguage(next);
});

const copyButton = document.querySelector('.copy');
copyButton.addEventListener('click', async () => {
  const isIndonesian = document.documentElement.lang === 'id';
  try {
    await navigator.clipboard.writeText('muhraihan828@gmail.com');
    copyButton.textContent = isIndonesian ? 'Alamat disalin' : 'Address copied';
  } catch {
    copyButton.textContent = isIndonesian ? 'Pilih alamat untuk menyalin' : 'Select the address to copy it';
  }
});

form.addEventListener('input', updateDesk);
document.querySelector('.source code').textContent = decide.toString();
setLanguage(readSavedLanguage() === 'id' ? 'id' : 'en');
