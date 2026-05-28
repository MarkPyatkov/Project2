let appState = {
    username: "",
    balance: 0,
    orderStatus: "Не оформлен",
    cart: [],
    products: [
        { id: 1, name: "Футбольный мяч", price: 40, type: "regular" },
        { id: 2, name: "Кожаные бутсы", price: 80, type: "premium" },
        { id: 3, name: "Игровая футболка", price: 50, type: "premium" },
        { id: 4, name: "Шарф болельщика", price: 15, type: "regular" }
    ],
    isPromoUsed: false 
};

let url = "https://jsonplaceholder.typicode.com/posts";

let user = document.getElementById('username-input');
let promo = document.getElementById('promo-input');
let btnLogin = document.getElementById('btn-login');
let btnPromo = document.getElementById('btn-promo');
let btnSave = document.getElementById('btn-save');
let btnCheckout = document.getElementById('btn-checkout');
let displayUsername = document.getElementById('display-username');
let displayBalance = document.getElementById('display-balance');
let displayStatus = document.getElementById('display-status');
let products = document.getElementById('products-list');
let cart = document.getElementById('cart-list');

btnLogin.addEventListener('click', function() {
    let name = user.value.trim();
    if (name) {
        appState.username = name;
        loadCart(name); 
    } else {
        alert("Введите имя!");
    }
});

btnPromo.addEventListener('click', function() {
    let code = promo.value.trim().toUpperCase();
    
    if (appState.isPromoUsed) {
        alert("Вы уже активировали промокод!");
        return;
    }

    if (code === "DINAMO") {
        appState.balance = appState.balance + 150;
        appState.isPromoUsed = true;
        promo.value = "";
        alert("Промокод DINAMO успешно активирован! Вам начислено $150.");
        nachalo();
    } else {
        alert("Неверный промокод! Попробуйте ввести DINAMO");
    }
});

btnSave.addEventListener('click', function() {
    saveCart();
});

btnCheckout.addEventListener('click', function() {
    checkout(); 
});

user.addEventListener('input', function() {
    if (user.value.length > 0) {
        user.style.backgroundColor = "#e8f0fe";
    } else {
        user.style.backgroundColor = "#ffffff";
    }
});

function nachalo() {
    displayUsername.textContent = appState.username || "Гость";
    displayBalance.textContent = appState.balance;
    displayStatus.textContent = appState.orderStatus;

    if (appState.username) {
        btnSave.disabled = false;
    } else {
        btnSave.disabled = true;
    }

    if (appState.isPromoUsed) {
        btnPromo.disabled = true;
        btnPromo.textContent = "Использован";
    } else {
        btnPromo.disabled = false;
        btnPromo.textContent = "Активировать";
    }

    products.innerHTML = "";
    cart.innerHTML = "";

    appState.products.forEach(function(item) {
        let card = createCardDOM(item, "showcase");
        products.appendChild(card);
    });
    appState.cart.forEach(function(item) {
        let card = createCardDOM(item, "cart");
        cart.appendChild(card);
    });
}
function createCardDOM(item, mode) {
    let cardDiv = document.createElement('div');
    let visualClass = "regular-item";
    if (item.type === "premium") {
        visualClass = "premium-item";
    }
    cardDiv.className = "item-card " + visualClass;

    cardDiv.innerHTML = `
        <h3>${item.name}</h3>
        <p class="item-price">$${item.price}</p>
    `;

    let actionBtn = document.createElement('button');
    actionBtn.className = "btn";

    if (mode === "showcase") {
        actionBtn.classList.add("btn-primary");
        actionBtn.textContent = "В корзину";
        actionBtn.addEventListener('click', function() {
            addToCart(item.id);
        });
    } else {
        actionBtn.classList.add("btn-danger");
        actionBtn.textContent = "Удалить";
        actionBtn.addEventListener('click', function() {
            removeFromCart(item.id);
        });
    }

    cardDiv.appendChild(actionBtn);
    return cardDiv;
}


function addToCart(id) {
    let itemIndex = appState.products.findIndex(p => p.id === id);
    let item = appState.products[itemIndex];

    appState.balance -= item.price;
    appState.cart.push(item);
    appState.products.splice(itemIndex, 1);

    nachalo();
}

function removeFromCart(id) {
    let itemIndex = appState.cart.findIndex(p => p.id === id);
    let item = appState.cart[itemIndex];

    appState.balance += item.price;
    appState.products.push(item);
    appState.cart.splice(itemIndex, 1);

    nachalo();
}

function checkout() {
    if (appState.cart.length === 0) {
        alert("Ваша корзина пуста!");
        return;
    }

    if (appState.balance < 0) {
        appState.orderStatus = "Отклонен (Нет денег)";
        alert("Заказ отклонен: у вас отрицательный баланс! Активируйте промокод или удалите товары.");
    } else {
        appState.orderStatus = "Успешно оформлен";
        alert("Заказ успешно оформлен! Спасибо за покупку.");
    }
    nachalo();
}

function loadCart(name) {
    let savedData = localStorage.getItem(name);

    fetch(url + "/1")
        .then(function(res) { return res.json(); })
        .then(function() {
            if (savedData) {
                appState = JSON.parse(savedData);
                console.log("Данные пользователя восстановлены.");
            } else {
                appState.username = name;
                appState.balance = 0; 
                appState.orderStatus = "Не оформлен";
                appState.cart = [];
                appState.isPromoUsed = false;
                appState.products = [
                    { id: 1, name: "Футбольный мяч", price: 40, type: "regular" },
                    { id: 2, name: "Кожаные бутсы", price: 80, type: "premium" },
                    { id: 3, name: "Игровая футболка", price: 50, type: "premium" },
                    { id: 4, name: "Шарф болельщика", price: 15, type: "regular" }
                ];
                console.log("Создан новый профиль.");
            }
            nachalo();
        })
        .catch(function() {
            if (savedData) appState = JSON.parse(savedData);
            nachalo();
        });
}

function saveCart() {
    localStorage.setItem(appState.username, JSON.stringify(appState));

    fetch(url, {
        method: 'POST',
        body: JSON.stringify(appState),
        headers: { 'Content-type': 'application/json' }
    })
    .then(function() {
        alert("Корзина синхронизирована с сервером!");
    })
    .catch(function() {
        alert("Локальное сохранение сработало успешно!");
    });
}

nachalo();