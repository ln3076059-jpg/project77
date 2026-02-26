const CHECKOUT_CART_KEY = "danhsachitemGiohang";

const CHECKOUT_FALLBACK_ITEMS = [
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

function formatMoney(value) {
    return `${Number(value || 0).toLocaleString("vi-VN")}đ`;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
        if (char === "&") return "&amp;";
        if (char === "<") return "&lt;";
        if (char === ">") return "&gt;";
        if (char === '"') return "&quot;";
        return "&#39;";
    });
}

function getCheckoutItems() {
    const raw = localStorage.getItem(CHECKOUT_CART_KEY);
    if (!raw) {
        localStorage.setItem(CHECKOUT_CART_KEY, JSON.stringify(CHECKOUT_FALLBACK_ITEMS));
        return CHECKOUT_FALLBACK_ITEMS;
    }

    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || !parsed.length) {
            localStorage.setItem(CHECKOUT_CART_KEY, JSON.stringify(CHECKOUT_FALLBACK_ITEMS));
            return CHECKOUT_FALLBACK_ITEMS;
        }
        return parsed;
    } catch (_error) {
        localStorage.setItem(CHECKOUT_CART_KEY, JSON.stringify(CHECKOUT_FALLBACK_ITEMS));
        return CHECKOUT_FALLBACK_ITEMS;
    }
}

function renderCheckoutOrder() {
    const items = getCheckoutItems();
    const orderIntro = document.querySelector(".order-intro");
    const totalNode = document.querySelector(".tongtatca");
    if (!orderIntro || !totalNode) return;

    let html = "";
    let total = 0;

    items.forEach((item) => {
        const price = Number(item.price || 0);
        const discount = Number(item.giamgia || 0);
        const quantity = Math.max(1, Number(item.soluong) || 1);
        const subtotal = (price - discount) * quantity;
        const safeName = escapeHtml(item.name);
        const safeImage = escapeHtml(item.img);
        total += subtotal;

        html += `
            <div class="order-product">
                <div class="order-info">
                    <div class="row align-items-center g-2">
                        <div class="col-3"><img src="${safeImage}" alt="${safeName}"></div>
                        <div class="col-9">${safeName}</div>
                    </div>
                </div>
                <div class="order-meta">
                    <div class="order-meta-row price">
                        <span class="meta-label">Giá</span>
                        <span class="meta-value">${formatMoney(price)}</span>
                    </div>
                    <div class="order-meta-row soluong">
                        <span class="meta-label">Số lượng</span>
                        <span class="meta-value">${quantity}</span>
                    </div>
                    <div class="order-meta-row discount">
                        <span class="meta-label">Khuyến mại</span>
                        <span class="meta-value">${formatMoney(discount)}</span>
                    </div>
                    <div class="order-meta-row tamtinh is-subtotal">
                        <span class="meta-label">Tạm tính</span>
                        <span class="meta-value order-price">${formatMoney(subtotal)}</span>
                    </div>
                </div>
            </div>`;
    });

    orderIntro.innerHTML = html;
    totalNode.textContent = formatMoney(total);
}

function initResponsiveNavbar() {
    const toggler = document.querySelector(".navbar-toggler");
    const responsiveNav = document.querySelector(".responsive-navbar");
    if (!toggler || !responsiveNav) return;

    toggler.addEventListener("click", () => {
        responsiveNav.classList.toggle("hide");
    });
}

function initPaymentOptions() {
    const paymentOptions = document.querySelectorAll(".payment-option");
    if (!paymentOptions.length) return;

    const syncSelectedState = () => {
        paymentOptions.forEach((option) => {
            const radio = option.querySelector('input[type="radio"]');
            option.classList.toggle("is-selected", Boolean(radio && radio.checked));
        });
    };

    paymentOptions.forEach((option) => {
        const radio = option.querySelector('input[type="radio"]');
        if (!radio) return;

        option.addEventListener("click", () => {
            if (!radio.checked) {
                radio.checked = true;
                radio.dispatchEvent(new Event("change", { bubbles: true }));
            }
            syncSelectedState();
        });

        radio.addEventListener("change", syncSelectedState);
    });

    syncSelectedState();
}

function initShippingSelectors() {
    if (typeof $ === "undefined" || typeof c === "undefined" || typeof arr === "undefined") return;

    const savedAddress2 = localStorage.getItem("address_2_saved");
    if (savedAddress2) {
        $('select[name="calc_shipping_district"] option').each(function () {
            if ($(this).text() === savedAddress2) {
                $(this).attr("selected", "");
            }
        });
    }

    const savedDistrictHtml = localStorage.getItem("district");
    if (savedDistrictHtml) {
        $('select[name="calc_shipping_district"]').html(savedDistrictHtml);
    }

    $('select[name="calc_shipping_provinces"]').each(function () {
        const $province = $(this);
        let provinceOptions = "";

        c.forEach(function (provinceName, idx) {
            const value = idx + 1;
            provinceOptions += `<option value="${value}">${provinceName}</option>`;
        });

        $province.html(`<option value="">Tỉnh / Thành phố</option>${provinceOptions}`);

        const savedAddress1 = localStorage.getItem("address_1_saved");
        if (savedAddress1) {
            $province.find("option").each(function () {
                if ($(this).text() === savedAddress1) {
                    $(this).attr("selected", "");
                }
            });
        }

        $province.on("change", function () {
            const provinceIndex = $province.children("option:selected").index() - 1;
            const selectedValue = $province.val();

            if (!selectedValue) {
                $('select[name="calc_shipping_district"]').html('<option value="">Quận / Huyện</option>');
                localStorage.setItem("district", $('select[name="calc_shipping_district"]').html());
                localStorage.removeItem("address_1_saved");
                return;
            }

            let districtOptions = "";
            arr[provinceIndex].forEach(function (districtName) {
                districtOptions += `<option value="${districtName}">${districtName}</option>`;
            });

            const districtSelect = $('select[name="calc_shipping_district"]');
            districtSelect.html(`<option value="">Quận / Huyện</option>${districtOptions}`);

            localStorage.setItem("address_1_saved", $province.children("option:selected").text());
            localStorage.setItem("district", districtSelect.html());

            districtSelect.off("change").on("change", function () {
                const selectedDistrict = $(this).children("option:selected").text();
                localStorage.setItem("district", districtSelect.html());
                localStorage.setItem("address_2_saved", selectedDistrict);
            });
        });
    });
}

renderCheckoutOrder();
initResponsiveNavbar();
initPaymentOptions();
initShippingSelectors();
