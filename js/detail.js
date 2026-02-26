$(document).ready(function ($) {
    if ($.fn.magnificPopup) {
        $(".list-img").magnificPopup({
            type: "image",
            delegate: "img",
            gallery: {
                enabled: true,
            },
        });
    }

    if ($.fn.slick) {
        $(".slider").slick({
            pauseOnFocus: false,
            prevArrow: '<span class="left-icon"><i class="fas fa-angle-left"></i><span/>',
            nextArrow: '<span class="right-icon"><i class="fas fa-angle-right"></i><span/>',
            slidesToShow: 1,
            mobileFirst: true,
            responsive: [
                {
                    breakpoint: 768,
                    settings: {
                        slidesToShow: 2,
                    },
                },
                {
                    breakpoint: 1200,
                    settings: {
                        slidesToShow: 4,
                    },
                },
            ],
        });
    }
});

function initRatingStars() {
    const stars = document.querySelectorAll(".star1");
    if (!stars.length) return;

    stars.forEach((starNode, selectedIndex) => {
        starNode.addEventListener("click", () => {
            stars.forEach((item, idx) => {
                item.classList.toggle("is-selected", idx <= selectedIndex);
            });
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

function initQuantityControls() {
    const qtyInput = document.querySelector(".qty-input") || document.querySelector(".soluong input");
    const increaseButton = document.querySelector(".qty-increase");
    const decreaseButton = document.querySelector(".qty-decrease");
    if (!qtyInput) return;

    const normalize = (value) => {
        const parsed = Number.parseInt(String(value).replace(/\D/g, ""), 10);
        if (Number.isNaN(parsed) || parsed < 1) return 1;
        return Math.min(parsed, 99);
    };

    const setValue = (nextValue) => {
        qtyInput.value = String(normalize(nextValue));
    };

    if (increaseButton) {
        increaseButton.addEventListener("click", () => {
            setValue(normalize(qtyInput.value) + 1);
        });
    }

    if (decreaseButton) {
        decreaseButton.addEventListener("click", () => {
            setValue(normalize(qtyInput.value) - 1);
        });
    }

    qtyInput.addEventListener("input", () => {
        const clean = qtyInput.value.replace(/\D/g, "").slice(0, 2);
        qtyInput.value = clean;
    });

    qtyInput.addEventListener("blur", () => {
        setValue(qtyInput.value);
    });

    setValue(qtyInput.value);
}

function initThumbnailGallery() {
    const mainImage = document.querySelector(".main-image");
    const thumbnails = document.querySelectorAll(".thumb-image");
    if (!mainImage || !thumbnails.length) return;

    thumbnails.forEach((thumb) => {
        thumb.addEventListener("click", () => {
            mainImage.src = thumb.src;
            mainImage.setAttribute("href", thumb.getAttribute("href") || thumb.src);

            thumbnails.forEach((node) => node.classList.remove("is-active"));
            thumb.classList.add("is-active");
        });
    });
}

function laySanPhamTheoTen(name) {
    let sanPham = new Object();

    let danhSachSanPham = layGioHangTuLocalStorage();

    for (let i = 0; i < danhSachSanPham.length; i++) {
        let sanPhamHienTai = danhSachSanPham[i];
        if (sanPhamHienTai.name == name) {
            sanPham = sanPhamHienTai;
        }
    }
    return sanPham;
}

initRatingStars();
initResponsiveNavbar();
initQuantityControls();
initThumbnailGallery();
