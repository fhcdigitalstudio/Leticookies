/* =========================================================
   LetiCookies • script.js
   ========================================================= */

/* ---------------------------------------------------------
   🍪  COOKIES AVULSOS (unidade)
   Para mudar nome, preço ou foto, edite aqui.
   --------------------------------------------------------- */
const COOKIES_AVULSOS = [
    { nome: "Tradicional", preco: 6.00, foto: "images/cookie1.png" },
    { nome: "Nutella",     preco: 8.00, foto: "images/cookie3.png" },
    { nome: "M&M's",       preco: 7.00, foto: "images/cookie2.png" }
];

/* ---------------------------------------------------------
   🎄  CARDÁPIO NATALINO
   Para mudar preços ou nomes, edite aqui.
   (cookies = quantidade de cookies dentro da caixinha)
   --------------------------------------------------------- */
const CARDAPIO = [
    {
        titulo: "Caixinha com 2 cookies",
        foto: "images/caixa-2-cookies.jpg",
        cookies: 2,
        opcoes: [
            { nome: "Tradicional", preco: 20.00 },
            { nome: "Mista",       preco: 21.00 },
            { nome: "Nutella",     preco: 22.00 }
        ]
    },
    {
        titulo: "Caixinha com 5 cookies",
        foto: "images/caixa-5-cookies.jpg",
        cookies: 5,
        opcoes: [
            { nome: "Tradicional", preco: 38.00 },
            { nome: "M&M's",       preco: 40.00 }
        ]
    }
];

// Desconto de 5% (promoção do site). Troque para false para desligar.
const DESCONTO_ATIVO = true;
const DESCONTO_MIN_COOKIES = 5;

// Número do WhatsApp que recebe os pedidos (com 55 + DDD)
const WHATSAPP_PEDIDOS = "5511945566009";

/* ========================================================= */

// Seleção de elementos
const header = document.getElementById("header");
const backToTopButton = document.getElementById("back-to-top");
const images = document.querySelectorAll(".carousel img");
let currentIndex = 0;

const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function formatarPreco(valor) {
    return "R$ " + Number(valor).toFixed(2).replace(".", ",");
}

function escapeHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

/* ---------------------------------------------------------
   CARDÁPIO: cria os grupos de caixinhas a partir da lista CARDAPIO
   --------------------------------------------------------- */
function renderizarCardapio() {
    const container = document.getElementById("cardapio");
    if (!container) return;
    container.innerHTML = "";

    CARDAPIO.forEach((grupo, i) => {
        const bloco = document.createElement("div");
        bloco.className = "menu-grupo" + (i % 2 === 1 ? " inverso" : "");

        const foto = document.createElement("div");
        foto.className = "menu-foto";
        const img = document.createElement("img");
        img.src = grupo.foto;
        img.alt = grupo.titulo;
        foto.appendChild(img);
        bloco.appendChild(foto);

        const info = document.createElement("div");
        info.className = "menu-info";
        const titulo = document.createElement("h3");
        titulo.textContent = grupo.titulo;
        info.appendChild(titulo);

        grupo.opcoes.forEach(opcao => {
            const linha = document.createElement("div");
            linha.className = "opcao";

            const nome = document.createElement("span");
            nome.className = "opcao-nome";
            nome.textContent = opcao.nome;

            const preco = document.createElement("span");
            preco.className = "opcao-preco";
            preco.textContent = formatarPreco(opcao.preco);

            const botao = document.createElement("button");
            botao.className = "btn add-to-cart";
            botao.textContent = "Adicionar";
            botao.dataset.product = grupo.titulo + " - " + opcao.nome;
            botao.dataset.price = opcao.preco;
            botao.dataset.cookies = grupo.cookies;

            linha.append(nome, preco, botao);
            info.appendChild(linha);
        });

        bloco.appendChild(info);
        container.appendChild(bloco);
    });
}

/* ---------------------------------------------------------
   COOKIES AVULSOS: cria os cards a partir da lista COOKIES_AVULSOS
   --------------------------------------------------------- */
function renderizarCookies() {
    const grid = document.getElementById("cookies-grid");
    if (!grid) return;
    grid.innerHTML = "";

    COOKIES_AVULSOS.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        const foto = document.createElement("div");
        foto.className = "card-foto";
        const img = document.createElement("img");
        img.src = item.foto;
        img.alt = "Cookie " + item.nome;
        foto.appendChild(img);
        card.appendChild(foto);

        const titulo = document.createElement("h3");
        titulo.textContent = item.nome;
        card.appendChild(titulo);

        const preco = document.createElement("span");
        preco.className = "preco";
        preco.textContent = formatarPreco(item.preco);
        card.appendChild(preco);

        const botao = document.createElement("button");
        botao.className = "btn add-to-cart";
        botao.textContent = "Adicionar ao carrinho";
        botao.dataset.product = "Cookie " + item.nome;
        botao.dataset.price = item.preco;
        botao.dataset.cookies = 1;
        card.appendChild(botao);

        grid.appendChild(card);
    });
}

/* ---------------------------------------------------------
   CARRINHO
   --------------------------------------------------------- */
let cart = [];
try {
    cart = JSON.parse(localStorage.getItem("cart_natal")) || [];
} catch (e) {
    cart = [];
}

function salvarCarrinho() {
    try {
        localStorage.setItem("cart_natal", JSON.stringify(cart));
    } catch (e) { /* sem armazenamento: segue normalmente */ }
}

function updateCartDisplay() {
    const cartCount = document.getElementById("cart-count");
    const cartItems = document.getElementById("cart-items");
    const totalPrice = document.getElementById("total-price");
    const checkoutBtn = document.getElementById("checkout-btn");

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart"><p>🎄 Seu carrinho está vazio</p><p>Adicione cookies para começar!</p></div>';
        checkoutBtn.disabled = true;
    } else {
        cartItems.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${escapeHTML(item.name)}</div>
                    <div class="cart-item-price">${formatarPreco(item.price)}</div>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-control">
                        <button class="quantity-btn" data-action="menos" data-index="${index}" aria-label="Diminuir">−</button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="quantity-btn" data-action="mais" data-index="${index}" aria-label="Aumentar">+</button>
                    </div>
                    <button class="remove-btn" data-action="remover" data-index="${index}" aria-label="Remover">🗑️</button>
                </div>
            </div>
        `).join("");
        checkoutBtn.disabled = false;
    }

    // Total com desconto de 5% a partir de 5 cookies
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const hasDiscount = DESCONTO_ATIVO && totalCookies(cart) >= DESCONTO_MIN_COOKIES;
    const discount = hasDiscount ? subtotal * 0.05 : 0;
    const total = subtotal - discount;

    let priceDisplay = formatarPreco(subtotal);
    if (hasDiscount) {
        priceDisplay += `<span class="discount-text">Desconto (5%): -${formatarPreco(discount)}</span><strong>Total com desconto: ${formatarPreco(total)}</strong>`;
    }
    totalPrice.innerHTML = priceDisplay;

    salvarCarrinho();
}

function totalCookies(lista) {
    return lista.reduce((sum, item) => sum + item.quantity * (item.cookies || 1), 0);
}

function addToCart(name, price, cookies) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name: name, price: parseFloat(price), quantity: 1, cookies: parseInt(cookies) || 1 });
    }
    updateCartDisplay();
    openCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
}

function changeQuantity(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        removeFromCart(index);
    } else {
        updateCartDisplay();
    }
}

function openCart() {
    document.getElementById("cart-modal").classList.add("open");
}

function closeCart() {
    document.getElementById("cart-modal").classList.remove("open");
}

function generateWhatsAppMessage() {
    if (cart.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    let message = "Olá! Gostaria de fazer um pedido:\n\n";
    let subtotal = 0;

    cart.forEach(item => {
        const itemSubtotal = item.price * item.quantity;
        subtotal += itemSubtotal;
        message += `• ${item.quantity}x ${item.name} - ${formatarPreco(itemSubtotal)}\n`;
    });

    const hasDiscount = DESCONTO_ATIVO && totalCookies(cart) >= DESCONTO_MIN_COOKIES;
    const discount = hasDiscount ? subtotal * 0.05 : 0;
    const total = subtotal - discount;

    message += `\n*Subtotal: ${formatarPreco(subtotal)}\n`;
    if (hasDiscount) {
        message += `*Desconto (5%): -${formatarPreco(discount)}\n`;
    }
    message += `*Total: ${formatarPreco(total)}\n\nObrigado! 🍪🎄`;

    window.open(`https://wa.me/${WHATSAPP_PEDIDOS}?text=${encodeURIComponent(message)}`, "_blank");

    cart = [];
    updateCartDisplay();
    closeCart();
}

// Eventos do carrinho
document.getElementById("cart-button").addEventListener("click", openCart);
document.getElementById("open-cart-footer").addEventListener("click", openCart);
document.getElementById("close-cart").addEventListener("click", closeCart);
document.getElementById("checkout-btn").addEventListener("click", generateWhatsAppMessage);
document.querySelector(".cart-backdrop").addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

// Botões "Adicionar ao carrinho" (funciona também para os cards criados pelo JS)
document.addEventListener("click", (e) => {
    const botao = e.target.closest(".add-to-cart");
    if (botao && !botao.disabled) {
        if (botao.dataset.product) {
            addToCart(botao.dataset.product, botao.dataset.price, botao.dataset.cookies);
        }
    }

    const acao = e.target.closest("[data-action]");
    if (acao) {
        const index = Number(acao.dataset.index);
        if (acao.dataset.action === "mais") changeQuantity(index, 1);
        if (acao.dataset.action === "menos") changeQuantity(index, -1);
        if (acao.dataset.action === "remover") removeFromCart(index);
    }
});

/* ---------------------------------------------------------
   PÁGINA
   --------------------------------------------------------- */

// Header e botão "voltar ao topo" durante o scroll
window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 50);
    backToTopButton.style.display = window.scrollY > 300 ? "block" : "none";
});
header.classList.toggle("scrolled", window.scrollY > 50);

backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduzirMovimento ? "auto" : "smooth" });
});

// Scroll suave nos links do menu
document.querySelectorAll("nav a, .logo").forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        const target = document.querySelector(this.getAttribute("href"));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: reduzirMovimento ? "auto" : "smooth" });
            closeCart();
        }
    });
});

// Carrossel dentro da bola de Natal
function changeImage() {
    images[currentIndex].classList.remove("active");
    currentIndex = (currentIndex + 1) % images.length;
    images[currentIndex].classList.add("active");
}
if (images.length > 1) setInterval(changeImage, 3500);

/* ---------------------------------------------------------
   TEMA DE NATAL: pisca-pisca e neve
   --------------------------------------------------------- */
function criarPiscaPisca() {
    const luzes = document.getElementById("luzes");
    if (!luzes) return;
    const cores = ["#ff4d5e", "#ffd45c", "#5fd68a", "#fff3d6"];
    const quantidade = Math.max(8, Math.floor(window.innerWidth / 42));
    luzes.innerHTML = "";
    for (let i = 0; i < quantidade; i++) {
        const luz = document.createElement("span");
        luz.className = "luz";
        luz.style.setProperty("--c", cores[i % cores.length]);
        luz.style.setProperty("--d", ((i * 0.37) % 2.4).toFixed(2) + "s");
        luzes.appendChild(luz);
    }
}
criarPiscaPisca();
window.addEventListener("resize", criarPiscaPisca);

function iniciarNeve() {
    const canvas = document.getElementById("neve");
    if (!canvas || reduzirMovimento) return;
    const ctx = canvas.getContext("2d");
    let flocos = [];
    let largura = 0, altura = 0;

    function ajustar() {
        largura = canvas.width = canvas.offsetWidth;
        altura = canvas.height = canvas.offsetHeight;
        const total = Math.min(90, Math.floor(largura / 14));
        flocos = Array.from({ length: total }, () => novoFloco(true));
    }

    function novoFloco(aleatorioY) {
        return {
            x: Math.random() * largura,
            y: aleatorioY ? Math.random() * altura : -10,
            r: Math.random() * 2.6 + 0.8,
            v: Math.random() * 0.8 + 0.4,
            o: Math.random() * 0.5 + 0.4,
            f: Math.random() * Math.PI * 2
        };
    }

    function desenhar() {
        ctx.clearRect(0, 0, largura, altura);
        flocos.forEach((f, i) => {
            f.y += f.v;
            f.f += 0.015;
            f.x += Math.sin(f.f) * 0.4;
            if (f.y > altura + 10) flocos[i] = novoFloco(false);
            ctx.beginPath();
            ctx.fillStyle = `rgba(255,255,255,${f.o})`;
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        });
        requestAnimationFrame(desenhar);
    }

    ajustar();
    window.addEventListener("resize", ajustar);
    desenhar();
}
iniciarNeve();

// Inicialização
renderizarCardapio();
renderizarCookies();
updateCartDisplay();
