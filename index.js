// =====================================
// ПОЛУЧЕНИЕ HTML-ЭЛЕМЕНТОВ
// =====================================

const messagesWindow = document.getElementById("messagesWindow");

const senderInput = document.getElementById("senderInput");
const reasonInput = document.getElementById("reasonInput");
const recipientInput = document.getElementById("recipientInput");

const sendButton = document.getElementById("sendButton");


// =====================================
// НАСТРОЙКИ
// =====================================

const STORAGE_KEY = "savedMessages";

let messages = [];


// =====================================
// ЗАГРУЗКА ПРИЧИН
// =====================================

async function loadReasons() {

    try {

        const response = await fetch("./data/reasons.txt");

        if (!response.ok) {
            throw new Error("Failed to load reasons");
        }

        const data = await response.text();

        const reasons = data
            .split(/\r?\n/)
            .filter(reason => reason.trim() !== "");

        for (let i = 0; i < reasons.length; i++) {

            const option = document.createElement("option");

            option.value = reasons[i];
            option.textContent = reasons[i];

            reasonInput.appendChild(option);

        }

    } catch (error) {

        console.error("Reasons loading error:", error);

    }

}


// =====================================
// ЗАГРУЗКА ИСХОДНЫХ СООБЩЕНИЙ
// =====================================

async function loadMessages() {

    try {

        const response = await fetch("./data/messages");

        if (!response.ok) {
            throw new Error("Failed to load messages");
        }

        const data = await response.text();

        const fileMessages = data
            .split(/\r?\n/)
            .filter(message => message.trim() !== "");

        for (let i = 0; i < fileMessages.length; i++) {

            const parts = fileMessages[i].split("|");

            if (parts.length !== 3) {
                continue;
            }

            messages.push({

                sender: parts[0].trim(),
                reason: parts[1].trim(),
                recipient: parts[2].trim()

            });

        }

    } catch (error) {

        console.error("Messages loading error:", error);

    }

}


// =====================================
// ЗАГРУЗКА СОХРАНЁННЫХ СООБЩЕНИЙ
// =====================================

function loadSavedMessages() {

    try {

        const savedMessages = localStorage.getItem(STORAGE_KEY);

        if (savedMessages) {

            const parsedMessages = JSON.parse(savedMessages);

            if (Array.isArray(parsedMessages)) {

                for (let i = 0; i < parsedMessages.length; i++) {

                    const message = parsedMessages[i];

                    if (
                        typeof message.sender === "string" &&
                        typeof message.reason === "string" &&
                        typeof message.recipient === "string"
                    ) {

                        messages.push(message);

                    }

                }

            }

        }

    } catch (error) {

        console.error("Saved messages loading error:", error);

    }

}


// =====================================
// СОХРАНЕНИЕ СООБЩЕНИЙ
// =====================================

function saveMessages() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(messages.slice(
                getFileMessagesCount()
            ))
        );

    } catch (error) {

        console.error("Messages saving error:", error);

    }

}


// =====================================
// ПОДСЧЁТ ИСХОДНЫХ СООБЩЕНИЙ
// =====================================

let fileMessagesCount = 0;

function getFileMessagesCount() {

    return fileMessagesCount;

}


// =====================================
// СОЗДАНИЕ БЛОКА СООБЩЕНИЯ
// =====================================

function createMessage(message) {

    const messageCard = document.createElement("div");

    messageCard.className = "messageCard";


    const senderText = document.createElement("p");

    senderText.textContent = `От кого: ${message.sender}`;


    const reasonText = document.createElement("p");

    reasonText.textContent = `Причина: ${message.reason}`;


    const recipientText = document.createElement("p");

    recipientText.textContent = `Кому: ${message.recipient}`;


    messageCard.appendChild(senderText);
    messageCard.appendChild(reasonText);
    messageCard.appendChild(recipientText);


    messagesWindow.appendChild(messageCard);

}


// =====================================
// ОТОБРАЖЕНИЕ ВСЕХ СООБЩЕНИЙ
// =====================================

function displayMessages() {

    messagesWindow.innerHTML = "";

    for (let i = 0; i < messages.length; i++) {

        createMessage(messages[i]);

    }

}


// =====================================
// ОТПРАВКА ПОРУЧЕНИЯ
// =====================================

function sendMessage() {

    const sender = senderInput.value;
    const reason = reasonInput.value;
    const recipient = recipientInput.value;


    // Проверка заполнения

    if (!sender || !reason || !recipient) {

        alert("Заполните все три поля!");

        return;

    }


    // Создание сообщения

    const newMessage = {

        sender: sender,
        reason: reason,
        recipient: recipient

    };


    // Добавление в массив

    messages.push(newMessage);


    // Сохранение

    saveMessages();


    // Отображение

    createMessage(newMessage);


    // Очистка полей

    senderInput.value = "";
    reasonInput.value = "";
    recipientInput.value = "";


    // Прокрутка вниз

    messagesWindow.scrollTop = messagesWindow.scrollHeight;

}


// =====================================
// ЗАПУСК ПРИЛОЖЕНИЯ
// =====================================

async function initializeApp() {

    await loadReasons();

    await loadMessages();

    fileMessagesCount = messages.length;

    loadSavedMessages();

    displayMessages();

}


// =====================================
// СОБЫТИЯ
// =====================================

sendButton.addEventListener("click", sendMessage);


// =====================================
// SERVICE WORKER
// =====================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./service-worker.js")

            .catch(error => {

                console.error("Service Worker error:", error);

            });

    });

}


// =====================================
// ЗАПУСК
// =====================================

initializeApp();