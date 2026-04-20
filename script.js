const GAS_URL = "https://script.google.com/macros/s/AKfycbxsaWSZ8yBOKqaABhCObxZW6iA7UCw7ojN8va9x0c9D_VcOkbhq6_f2tFFrgri3FihFmw/exec";

let words = [];
let currentWordIndex = 0;
let isShowingAnswer = false;
let currentEditingRow = null;

function showPage(pageId) {
    const sections = ['top-page', 'word-menu', 'word-register', 'note-menu', 'note-list-page', 'flashcard-play', 'note-edit'];
    sections.forEach(id => document.getElementById(id).style.display = 'none');
    document.getElementById(pageId).style.display = 'block';
    window.scrollTo(0, 0);
}

setInterval(() => {
    document.getElementById('clock').innerText = new Date().toLocaleTimeString('ja-JP');
}, 1000);

// --- 単語帳 ---
async function submitNewWord() {
    const q = document.getElementById('reg-question').value;
    const a = document.getElementById('reg-answer').value;
    if (!q || !a) return alert("入力してください");
    document.getElementById('reg-status').innerText = "送信中...";
    await fetch(GAS_URL, { method: "POST", body: JSON.stringify({ type: "word", question: q, answer: a }) });
    document.getElementById('reg-status').innerText = "登録完了！";
    document.getElementById('reg-question').value = "";
    document.getElementById('reg-answer').value = "";
}

async function startStudy() {
    showPage('flashcard-play');
    document.getElementById('card-text').innerText = "読み込み中...";
    const res = await fetch(`${GAS_URL}?type=word`);
    words = await res.json();
    if (words.length > 0) {
        currentWordIndex = 0;
        isShowingAnswer = false;
        document.getElementById('card-text').innerText = words[0].question;
    }
}

function flipCard() {
    if (!words.length) return;
    isShowingAnswer = !isShowingAnswer;
    document.getElementById('card-text').innerText = isShowingAnswer ? words[currentWordIndex].answer : words[currentWordIndex].question;
}

function nextCard() {
    if (!words.length) return;
    currentWordIndex = (currentWordIndex + 1) % words.length;
    isShowingAnswer = false;
    document.getElementById('card-text').innerText = words[currentWordIndex].question;
}

// --- 参考書：新規作成 ---
function openNoteEditor() {
    currentEditingRow = null;
    document.getElementById('edit-title').innerText = "新規作成";
    document.getElementById('note-title-input').value = "";
    document.getElementById('note-body-input').value = "";
    document.getElementById('note-status').innerText = "";
    showPage('note-edit');
}

// --- 参考書：一覧取得 ---
async function loadNoteList() {
    showPage('note-list-page');
    const container = document.getElementById('note-list-container');
    container.innerHTML = "読み込み中...";
    const res = await fetch(`${GAS_URL}?type=note_list`);
    const notes = await res.json();
    container.innerHTML = "";
    notes.forEach(note => {
        const div = document.createElement('div');
        div.className = 'list-item';
        // 編集ボタンも緑系に
        div.innerHTML = `<span>${note.title}</span><button class="main-green" style="width:auto; min-height:40px; padding:0 15px; margin:0; border-radius:8px; font-size:0.9rem;" onclick="editSpecificNote(${note.row}, '${note.title.replace(/'/g, "\\'")}')">編集</button>`;
        container.appendChild(div);
    });
}

async function editSpecificNote(row, title) {
    currentEditingRow = row;
    document.getElementById('edit-title').innerText = "編集: " + title;
    document.getElementById('note-status').innerText = "取得中...";
    showPage('note-edit');
    const res = await fetch(`${GAS_URL}?type=note_content&row=${row}`);
    const data = await res.json();
    document.getElementById('note-title-input').value = title;
    document.getElementById('note-body-input').value = data.content;
    document.getElementById('note-status').innerText = "";
}

async function saveNoteToServer() {
    const title = document.getElementById('note-title-input').value;
    const body = document.getElementById('note-body-input').value;
    if (!title || !body) return alert("タイトルと内容を入力してください");
    document.getElementById('note-status').innerText = "保存中...";
    await fetch(GAS_URL, {
        method: "POST",
        body: JSON.stringify({ type: "note_save", title: title, content: body, row: currentEditingRow })
    });
    document.getElementById('note-status').innerText = "保存完了！";
    setTimeout(() => showPage('note-menu'), 800);
}