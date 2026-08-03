// ---------- Elements ----------
const lockScreen = document.getElementById('lockScreen');
const appScreen = document.getElementById('appScreen');
const masterPasswordInput = document.getElementById('masterPasswordInput');
const unlockBtn = document.getElementById('unlockBtn');
const lockBtn = document.getElementById('lockBtn');
const lockError = document.getElementById('lockError');
const lockSubtitle = document.getElementById('lockSubtitle');

const siteInput = document.getElementById('siteInput');
const userInput = document.getElementById('userInput');
const passInput = document.getElementById('passInput');
const addBtn = document.getElementById('addBtn');
const genBtn = document.getElementById('genBtn');
const searchInput = document.getElementById('searchInput');
const entryList = document.getElementById('entryList');

const STORAGE_KEY = 'vaultData'; // encrypted blob lives here
let vault = [];        // decrypted array of {site, user, pass} in memory
let derivedKey = null; // CryptoKey used for encrypt/decrypt

// ---------- Crypto helpers ----------
async function deriveKey(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

function bufToBase64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
function base64ToBuf(b64) {
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
}

async function encryptVault() {
  const enc = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv }, derivedKey, enc.encode(JSON.stringify(vault))
  );
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
  stored.iv = bufToBase64(iv);
  stored.data = bufToBase64(ciphertext);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
}

async function decryptVault(stored) {
  const dec = new TextDecoder();
  const iv = base64ToBuf(stored.iv);
  const data = base64ToBuf(stored.data);
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, derivedKey, data);
  return JSON.parse(dec.decode(plaintext));
}

// ---------- Unlock / Create vault ----------
unlockBtn.addEventListener('click', async () => {
  const password = masterPasswordInput.value;
  if (!password) { lockError.textContent = 'Please enter a password.'; return; }

  let stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');

  try {
    if (!stored) {
      // First time: create a new vault
      const salt = crypto.getRandomValues(new Uint8Array(16));
      derivedKey = await deriveKey(password, salt);
      stored = { salt: bufToBase64(salt), iv: '', data: '' };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      vault = [];
      await encryptVault();
    } else {
      // Existing vault: try to decrypt
      const salt = base64ToBuf(stored.salt);
      derivedKey = await deriveKey(password, salt);
      vault = await decryptVault(stored);
    }
    lockError.textContent = '';
    masterPasswordInput.value = '';
    lockScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');
    renderEntries();
  } catch (err) {
    lockError.textContent = 'Incorrect master password.';
  }
});

lockBtn.addEventListener('click', () => {
  vault = [];
  derivedKey = null;
  appScreen.classList.add('hidden');
  lockScreen.classList.remove('hidden');
  lockSubtitle.textContent = 'Enter your master password to unlock';
});

// ---------- Add entry ----------
addBtn.addEventListener('click', async () => {
  const site = siteInput.value.trim();
  const user = userInput.value.trim();
  const pass = passInput.value;
  if (!site || !user || !pass) return;

  vault.push({ site, user, pass });
  await encryptVault();
  siteInput.value = ''; userInput.value = ''; passInput.value = '';
  renderEntries();
});

// ---------- Generate random password ----------
genBtn.addEventListener('click', () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let result = '';
  const randomValues = crypto.getRandomValues(new Uint32Array(16));
  randomValues.forEach(v => result += chars[v % chars.length]);
  passInput.value = result;
});

// ---------- Render / search / delete ----------
searchInput.addEventListener('input', renderEntries);

function renderEntries() {
  const query = searchInput.value.toLowerCase();
  entryList.innerHTML = '';

  vault
    .filter(e => e.site.toLowerCase().includes(query) || e.user.toLowerCase().includes(query))
    .forEach((entry, index) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <div class="entry-info">
          <strong>${escapeHtml(entry.site)}</strong>
          <span>${escapeHtml(entry.user)} · ••••••••</span>
        </div>
        <div class="entry-actions">
          <button class="copy">Copy</button>
          <button class="show">Show</button>
          <button class="delete">Delete</button>
        </div>
      `;
      li.querySelector('.copy').addEventListener('click', () => {
        navigator.clipboard.writeText(entry.pass);
      });
      li.querySelector('.show').addEventListener('click', (e) => {
        const span = li.querySelector('.entry-info span');
        const btn = e.target;
        if (btn.textContent === 'Show') {
          span.textContent = `${entry.user} · ${entry.pass}`;
          btn.textContent = 'Hide';
        } else {
          span.textContent = `${entry.user} · ••••••••`;
          btn.textContent = 'Show';
        }
      });
      li.querySelector('.delete').addEventListener('click', async () => {
        vault = vault.filter(item => item !== entry);
        await encryptVault();
        renderEntries();
      });
      entryList.appendChild(li);
    });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}