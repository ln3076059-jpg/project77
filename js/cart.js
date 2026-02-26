const CART_KEY = "danhsachitemGiohang";

const FIXED_CART_ITEMS = [
    {
        id: "fixed-acquy-01",
        name: "Ắc quy Rocket SMF 100Ah 12V",
        soluong: 1,
        price: 2400000,
        img: "img/acquy/acquy1.webp",
        giamgia: 300000,
    },
    {
        id: "fixed-denled-01",
        name: "Đèn LED Âm Trần 24W MESON Philips",
        soluong: 2,
        price: 180000,
        img: "img/denled/denled1.webp",
        giamgia: 30000,
    },
];

function formatCurrency(value) {
    return `${Number(value || 0).toLocaleString("vi-VN")}đ`;
}

function readCart() {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];

    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        return parsed.map((item, index) => ({
            id: String(item.id ?? `item-${index}`),
            name: String(item.name ?? "Sản phẩm"),
            soluong: Math.max(1, Number(item.soluong) || 1),
            price: Math.max(0, Number(item.price) || 0),
            img: item.img || "img/logo.png",
            giamgia: Math.max(0, Number(item.giamgia) || 0),
        }));
    } catch (_error) {
        return [];
    }
}

function writeCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function seedFixedCart() {
    // Fix cứng 2 sản phẩm demo theo yêu cầu.
    const fixedCart = FIXED_CART_ITEMS.map((item) => ({ ...item }));
    writeCart(fixedCart);
    return fixedCart;
}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return entities[char];
    });
}

function buildRowHtml(item) {
    const subtotal = (item.price - item.giamgia) * item.soluong;

    return `
        <tr data-id="${escapeHtml(item.id)}">
            <td data-label="" class="image"><img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}"></td>
            <td data-label="Tên" class="name"><p>${escapeHtml(item.name)}</p></td>
            <td data-label="Giá gốc" class="price"><p>${formatCurrency(item.price)}</p></td>
            <td data-label="Giảm giá" class="discount"><p>${formatCurrency(item.giamgia)}</p></td>
            <td data-label="Số lượng" class="quantity">
                <div class="soluong d-flex align-items-center justify-content-center">
                    <button type="button" class="qty-btn btn-minus" aria-label="Giảm số lượng">
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="text" value="${item.soluong}" readonly>
                    <button type="button" class="qty-btn btn-plus" aria-label="Tăng số lượng">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </td>
            <td data-label="Tạm tính" class="total"><p>${formatCurrency(subtotal)}</p></td>
            <td data-label="Xóa" class="delete">
                <button type="button" class="delete-btn" aria-label="Xóa sản phẩm" title="Đang fix cứng 2 sản phẩm" disabled>
                    <i class="fas fa-times"></i>
                </button>
            </td>
        </tr>
    `;
}

function updateCartCount(cart) {
    const numberBuy = document.querySelector(".number-buy");
    if (!numberBuy) return;

    const totalItems = cart.reduce((sum, item) => sum + item.soluong, 0);
    numberBuy.textContent = String(totalItems);
}

function updateGrandTotal(cart) {
    const totalNode = document.querySelector(".tongtien");
    if (!totalNode) return;

    const grandTotal = cart.reduce(
        (sum, item) => sum + (item.price - item.giamgia) * item.soluong,
        0
    );
    totalNode.textContent = formatCurrency(grandTotal);
}

function renderCart(cart) {
    const tbody = document.querySelector(".tbody");
    if (!tbody) return;

    if (!cart.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">Giỏ hàng đang trống.</td>
            </tr>
        `;
        updateGrandTotal([]);
        updateCartCount([]);
        return;
    }

    tbody.innerHTML = cart.map(buildRowHtml).join("");
    updateGrandTotal(cart);
    updateCartCount(cart);
    bindCartActions();
}

function changeQuantity(itemId, delta) {
    const cart = readCart();
    const index = cart.findIndex((item) => item.id === itemId);
    if (index < 0) return;

    cart[index].soluong = Math.max(1, cart[index].soluong + delta);

    writeCart(cart);
    renderCart(cart);
}

function bindCartActions() {
    document.querySelectorAll(".btn-plus").forEach((button) => {
        button.addEventListener("click", () => {
            const row = button.closest("tr");
            if (!row) return;
            changeQuantity(row.dataset.id, 1);
        });
    });

    document.querySelectorAll(".btn-minus").forEach((button) => {
        button.addEventListener("click", () => {
            const row = button.closest("tr");
            if (!row) return;
            changeQuantity(row.dataset.id, -1);
        });
    });

}

function initResponsiveNavbar() {
    const toggler = document.querySelector(".navbar-toggler");
    const responsiveNav = document.querySelector(".responsive-navbar");

    if (!toggler || !responsiveNav) return;
    toggler.addEventListener("click", () => {
        responsiveNav.classList.toggle("hide");
    });
}

function initCartPage() {
    const fixedCart = seedFixedCart();
    renderCart(fixedCart);
    initResponsiveNavbar();
}

initCartPage();
