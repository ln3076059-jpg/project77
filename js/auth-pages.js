(function () {
    const toggler = document.querySelector(".navbar-toggler");
    const responsiveNav = document.querySelector(".responsive-navbar");

    if (toggler && responsiveNav) {
        toggler.addEventListener("click", () => {
            responsiveNav.classList.toggle("hide");
        });
    }

    function setError(form, field, message) {
        const errorNode = form.querySelector(`[data-error-for="${field}"]`);
        if (!errorNode) return;
        errorNode.textContent = message || "";
        errorNode.classList.toggle("is-visible", Boolean(message));
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
    }

    function validatePhone(phone) {
        const digits = String(phone || "").replace(/\D/g, "");
        return digits.length >= 9 && digits.length <= 11;
    }

    const loginForm = document.querySelector("#loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const email = loginForm.email.value.trim();
            const password = loginForm.password.value;
            let valid = true;

            setError(loginForm, "email", "");
            setError(loginForm, "password", "");

            if (!validateEmail(email)) {
                setError(loginForm, "email", "Email không hợp lệ.");
                valid = false;
            }

            if (String(password).length < 6) {
                setError(loginForm, "password", "Mật khẩu tối thiểu 6 ký tự.");
                valid = false;
            }

            if (!valid) return;

            alert("Đăng nhập thành công (demo).");
            window.location.href = "index.html";
        });
    }

    const registerForm = document.querySelector("#registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const name = registerForm.name.value.trim();
            const phone = registerForm.phone.value.trim();
            const email = registerForm.email.value.trim();
            const password = registerForm.password.value;
            const confirm = registerForm.confirm.value;
            const terms = registerForm.terms ? registerForm.terms.checked : false;
            let valid = true;

            ["name", "phone", "email", "password", "confirm", "terms"].forEach((field) => setError(registerForm, field, ""));

            if (name.length < 2) {
                setError(registerForm, "name", "Vui lòng nhập họ tên hợp lệ.");
                valid = false;
            }

            if (!validatePhone(phone)) {
                setError(registerForm, "phone", "Số điện thoại không hợp lệ.");
                valid = false;
            }

            if (!validateEmail(email)) {
                setError(registerForm, "email", "Email không hợp lệ.");
                valid = false;
            }

            if (String(password).length < 6) {
                setError(registerForm, "password", "Mật khẩu tối thiểu 6 ký tự.");
                valid = false;
            }

            if (confirm !== password || !confirm) {
                setError(registerForm, "confirm", "Mật khẩu nhập lại chưa khớp.");
                valid = false;
            }

            if (!terms) {
                setError(registerForm, "terms", "Bạn cần đồng ý điều khoản sử dụng.");
                valid = false;
            }

            if (!valid) return;

            alert("Đăng ký thành công (demo). Vui lòng đăng nhập.");
            window.location.href = "login.html";
        });
    }
})();
