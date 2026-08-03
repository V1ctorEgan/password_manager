# How the JavaScript Works (Simple Explanation)

This document explains what the `script.js` file does, in plain English. You don't need any coding background to understand it — think of it as a step-by-step story of what happens when you use the app.

---

## The Big Picture

This password manager works like a **safe with a combination lock**.

- You set one "master password" — this is the combination to your safe.
- Everything you save (website, username, password) gets locked inside using strong encryption (basically, scrambling it so no one can read it without the right key).
- The scrambled data is stored in your browser's memory (called `localStorage`), so it's still there even after you close the browser.
- Every time you come back, you type your master password again to "unlock the safe" and see your saved items.

Nothing is ever sent over the internet. Everything happens inside your own browser.

---

## The Parts of the Code, Explained

### 1. Grabbing the Elements on the Page

At the very top, the code grabs references to things you see on the screen — like the input boxes, buttons, and lists — so JavaScript can "listen" for clicks and typing on them.

Think of this like labeling each button and box in the app so the code knows which one you interacted with.

---

### 2. The Encryption Helper Functions

These functions handle the "locking and unlocking" of your data. You don't need to understand the math, just what each one is for:

- **`deriveKey(password, salt)`**
  Takes your master password and turns it into a secret digital key used for locking/unlocking your data. A "salt" is just some random extra data mixed in to make the key harder to guess or crack.

- **`bufToBase64` and `base64ToBuf`**
  These simply convert scrambled data between two formats so it can be safely stored as text (since browsers store text more easily than raw scrambled bytes).

- **`encryptVault()`**
  Takes all your saved passwords, scrambles (encrypts) them using your secret key, and saves the scrambled version into the browser's storage.

- **`decryptVault(stored)`**
  Does the opposite — takes the scrambled data from storage and unscrambles (decrypts) it back into a readable list of your saved passwords, but only if the correct master password was used.

---

### 3. Unlocking or Creating the Vault

- **`unlockBtn` click event**
  This runs when you click "Unlock Vault." It checks:
  - If this is your **first time** using the app, it creates a brand-new secure vault using the master password you typed.
  - If you **already have a vault**, it tries to unlock it with the password you typed. If the password is wrong, it shows an "Incorrect master password" message instead of letting you in.

- **`lockBtn` click event**
  This runs when you click "Lock." It clears everything from memory (so no one can see your passwords) and takes you back to the lock screen.

---

### 4. Adding a New Password Entry

- **`addBtn` click event**
  This runs when you click "Add Entry." It:
  1. Reads what you typed into the Website, Username, and Password boxes.
  2. Adds that new entry to your list of saved passwords.
  3. Re-encrypts and saves the updated list.
  4. Clears the input boxes so you can add another one.

---

### 5. Generating a Random Password

- **`genBtn` click event**
  This runs when you click "Generate." It creates a random, strong password (mixing letters, numbers, and symbols) and fills it into the password box for you — handy if you don't want to think one up yourself.

---

### 6. Showing, Searching, and Deleting Entries

- **`renderEntries()`**
  This function draws your saved passwords onto the screen as a list. It runs every time something changes (adding, deleting, or searching), so the list always matches what's actually saved.

- **Search box (`searchInput`)**
  As you type in the search bar, this filters the list to only show entries whose website or username matches what you typed.

- **Copy button**
  Copies the saved password to your clipboard so you can paste it somewhere else (like a login form) without having to see or type it.

- **Show / Hide button**
  Lets you reveal the actual password on screen if you want to double check it, then hide it again.

- **Delete button**
  Removes that entry from your vault permanently and saves the updated (smaller) list.

---

### 7. Keeping Things Safe from Errors

- **`escapeHtml(str)`**
  This is a small safety function. It makes sure that any text you type in (like a website name) can't accidentally be treated as code by the browser. This protects the app from a common security issue called "code injection."

---

## Quick Summary Table

| Function Name       | What It Does (In Simple Terms)                                |
|----------------------|-----------------------------------------------------------------|
| `deriveKey`          | Turns your master password into a secret key                   |
| `encryptVault`       | Locks (scrambles) and saves your passwords                     |
| `decryptVault`       | Unlocks and reads your saved passwords                         |
| `unlockBtn` handler  | Creates or opens your vault when you click "Unlock"             |
| `lockBtn` handler    | Locks the vault again when you click "Lock"                     |
| `addBtn` handler     | Saves a new website/username/password entry                     |
| `genBtn` handler     | Creates a strong random password for you                        |
| `renderEntries`      | Displays your saved entries on the screen                       |
| Search box listener  | Filters entries as you type                                     |
| Copy button          | Copies a saved password to your clipboard                       |
| Show/Hide button     | Reveals or hides a saved password on screen                     |
| Delete button        | Removes a saved entry permanently                                |
| `escapeHtml`         | Keeps the app safe from malicious text/code being entered        |

---

## Important Note

Since all your data is stored only in your browser (not on the internet), if you clear your browser's data or switch to a different browser/computer, your saved vault will be lost. This app is meant for personal, local use — not for syncing across multiple devices.
