// ==========================================
// 1. مسك عناصر التطبيق بالكامل من الـ HTML
// ==========================================
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const archiveList = document.getElementById('archiveList');
const trashList = document.getElementById('trashList');
const searchInput = document.getElementById('searchInput');
const clearTrashBtn = document.getElementById('clearTrashBtn');

const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const step3 = document.getElementById('step3');
const confirmButtons = document.querySelectorAll('.confirm-btn');


const motivationalMessages = [
    "عاش يا بطل! خطوة كمان نحو القمة 🚀",
    "إنجاز رائع! طبعاً قدها وقدود 💪✨",
    "برافو ! فخورة بيك جداً اليوم 🔥",
    "مستحيل مفيش حاجة تقف قدامك 👑"
];


const successSound = new Audio('success.mp3');
let currentTaskText = ""; 


document.addEventListener('DOMContentLoaded', () => {
    initSidebar();
    loadAllData();
});

// ==========================================
// 2. سحر الحركة والمربع اللي في النص (الـ Flow)
// ==========================================
addBtn.addEventListener('click', () => {
    currentTaskText = taskInput.value.trim();
    if (currentTaskText === "") {
        alert("اكتبي المهمة الأول يا بطلة! 😉");
        return;
    }
    step1.classList.remove('active');
    step2.classList.add('active');
});

confirmButtons.forEach(button => {
    button.addEventListener('click', () => {
        successSound.play().catch(e => console.log(e));

        step2.classList.remove('active');
        step3.classList.add('active');

        setTimeout(() => {
            
            createTaskElement(currentTaskText, 'current');
            saveToLocalStorage(currentTaskText, 'current');

            taskInput.value = "";
            step3.classList.remove('active');
            step1.classList.add('active');
        }, 2000);
    });
});

// ==========================================
// 3. بناء ورسم عناصر المهام في الأقسام
// ==========================================
function createTaskElement(text, listType) {
    const li = document.createElement('li');
    li.setAttribute('data-text', text); 

    if (listType === 'current') {
        li.innerHTML = `
            <span>${text}</span>
            <div class="task-actions">
                <button class="done-btn">تم ✅</button>
                <button class="del-btn">حذف 🗑️</button>
            </div>
        `;
       
        li.querySelector('.done-btn').addEventListener('click', () => {
            
            const randomMsg = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
            alert(randomMsg);
            
            li.remove();
            moveTask(text, 'current', 'archive');
        });
        
        li.querySelector('.del-btn').addEventListener('click', () => {
            li.remove();
            moveTask(text, 'current', 'trash');
        });
        taskList.appendChild(li);

    } else if (listType === 'archive') {
        li.innerHTML = `
            <span style="text-decoration: line-through; opacity: 0.6;">${text}</span>
            <div class="task-actions">
                <button class="del-btn">حذف 🗑️</button>
            </div>
        `;
        li.querySelector('.del-btn').addEventListener('click', () => {
            li.remove();
            moveTask(text, 'archive', 'trash');
        });
        archiveList.appendChild(li);

    } else if (listType === 'trash') {
        li.innerHTML = `
            <span>${text}</span>
            <div class="task-actions">
                <button class="del-btn" style="background-color: #d63031;">نهائي ❌</button>
            </div>
        `;
        li.querySelector('.del-btn').addEventListener('click', () => {
            li.remove();
            removeFromLocalStorage(text, 'trash');
        });
        trashList.appendChild(li);
    }
}


function moveTask(text, fromKey, toKey) {
    removeFromLocalStorage(text, fromKey);
    saveToLocalStorage(text, toKey);
    createTaskElement(text, toKey);
}

// ==========================================
// 4. تشغيل الـ Sidebar (التنقل بين الأقسام)
// ==========================================
function initSidebar() {
    const menuItems = document.querySelectorAll('.menu-item');
    const sections = document.querySelectorAll('.app-section');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
           
            menuItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            
            const targetSectionId = item.getAttribute('data-target');
            sections.forEach(section => {
                if (section.id === targetSectionId) {
                    section.classList.add('active-section');
                } else {
                    section.classList.remove('active-section');
                }
            });
        });
    });
}

// ==========================================
// 5. محرك البحث الذكي (Search Engine) 🔍
// ==========================================
searchInput.addEventListener('input', (e) => {
    const searchText = e.target.value.toLowerCase();
    const allItems = document.querySelectorAll('.app-section li');

    allItems.forEach(item => {
        const itemText = item.getAttribute('data-text').toLowerCase();
        if (itemText.includes(searchText)) {
            item.style.display = 'flex'; 
        } else {
            item.style.display = 'none';  
        }
    });
});


clearTrashBtn.addEventListener('click', () => {
    localStorage.removeItem('trash');
    trashList.innerHTML = "";
});

// ==========================================
// 6. إدارة الـ LocalStorage (حفظ وتخزين البيانات)
// ==========================================
function saveToLocalStorage(text, key) {
    let list = getFromLocalStorage(key);
    list.push(text);
    localStorage.setItem(key, JSON.stringify(list));
}

function removeFromLocalStorage(text, key) {
    let list = getFromLocalStorage(key);
    list = list.filter(item => item !== text);
    localStorage.setItem(key, JSON.stringify(list));
}

function getFromLocalStorage(key) {
    return localStorage.getItem(key) === null ? [] : JSON.parse(localStorage.getItem(key));
}

function loadAllData() {
    getFromLocalStorage('current').forEach(text => createTaskElement(text, 'current'));
    getFromLocalStorage('archive').forEach(text => createTaskElement(text, 'archive'));
    getFromLocalStorage('trash').forEach(text => createTaskElement(text, 'trash'));
}

// تشغيل الإضافة بزر Enter برضه
taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addBtn.click(); });