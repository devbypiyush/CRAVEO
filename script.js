/* =========================================================
   CRAVEO - FOOD DELIVERY WEBSITE
   PROFESSIONAL JAVASCRIPT
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       GLOBAL VARIABLES
    ===================================================== */

    let cart = [];
    let favorites = JSON.parse(localStorage.getItem("craveoFavorites")) || [];

    const cartSidebar = document.getElementById("cartSidebar");
    const overlay = document.getElementById("overlay");
    const cartItems = document.getElementById("cartItems");
    const cartCount = document.querySelector(".cart-count");
    const mobileCartCount = document.querySelector(".mobile-cart-icon span");

    const subtotalElement = document.getElementById("cartSubtotal");
    const deliveryElement = document.getElementById("deliveryFee");
    const discountElement = document.getElementById("cartDiscount");
    const totalElement = document.getElementById("cartTotal");

    const toast = document.getElementById("toast");


    /* =====================================================
       HELPER FUNCTIONS
    ===================================================== */

    function getElement(selector) {
        return document.querySelector(selector);
    }

    function getElements(selector) {
        return document.querySelectorAll(selector);
    }

    function showToast(message, icon = "fa-check-circle") {

        if (!toast) return;

        const toastText = toast.querySelector("span");
        const toastIcon = toast.querySelector("i");

        if (toastText) {
            toastText.textContent = message;
        }

        if (toastIcon) {
            toastIcon.className = `fa-solid ${icon}`;
        }

        toast.classList.add("show");

        setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
    }


    /* =====================================================
       CART SIDEBAR
    ===================================================== */

    function openCart() {

        if (!cartSidebar) return;

        cartSidebar.classList.add("active");

        if (overlay) {
            overlay.classList.add("active");
        }

        document.body.style.overflow = "hidden";
    }


    function closeCart() {

        if (!cartSidebar) return;

        cartSidebar.classList.remove("active");

        if (overlay) {
            overlay.classList.remove("active");
        }

        document.body.style.overflow = "";
    }


    const cartButtons = getElements(".cart-button");

    cartButtons.forEach(button => {
        button.addEventListener("click", openCart);
    });


    const closeCartButton = getElement(".close-cart");

    if (closeCartButton) {
        closeCartButton.addEventListener("click", closeCart);
    }


    if (overlay) {
        overlay.addEventListener("click", closeCart);
    }


    /* =====================================================
       ADD TO CART
    ===================================================== */

    const addButtons = getElements(".add-btn");

    addButtons.forEach(button => {

        button.addEventListener("click", () => {

            const foodCard = button.closest(".food-card");

            if (!foodCard) return;

            const name =
                foodCard.querySelector(".food-name")?.textContent.trim()
                || "Food Item";

            const restaurant =
                foodCard.querySelector(".restaurant-row h3")?.textContent.trim()
                || "Restaurant";

            const priceText =
                foodCard.querySelector(".price")?.textContent.trim()
                || "₹0";

            const price =
                parseFloat(priceText.replace(/[^\d.]/g, ""))
                || 0;

            const image =
                foodCard.querySelector(".food-image img")?.src
                || "";


            const existingItem = cart.find(item => item.name === name);

            if (existingItem) {

                existingItem.quantity++;

            } else {

                cart.push({
                    id: Date.now(),
                    name: name,
                    restaurant: restaurant,
                    price: price,
                    image: image,
                    quantity: 1
                });

            }

            updateCart();

            showToast(`${name} added to cart`);

            /* Button animation */

            const originalHTML = button.innerHTML;

            button.innerHTML = `
                <i class="fa-solid fa-check"></i>
                Added
            `;

            button.classList.add("added");

            setTimeout(() => {

                button.innerHTML = originalHTML;

                button.classList.remove("added");

            }, 1000);

        });

    });


    /* =====================================================
       UPDATE CART
    ===================================================== */

    function updateCart() {

        renderCart();

        updateCartCount();

        updateCartSummary();

    }


    /* =====================================================
       CART COUNT
    ===================================================== */

    function updateCartCount() {

        const totalQuantity = cart.reduce(
            (total, item) => total + item.quantity,
            0
        );

        if (cartCount) {
            cartCount.textContent = totalQuantity;
        }

        if (mobileCartCount) {
            mobileCartCount.textContent = totalQuantity;
        }

    }


    /* =====================================================
       RENDER CART
    ===================================================== */

    function renderCart() {

        if (!cartItems) return;

        if (cart.length === 0) {

            cartItems.innerHTML = `
                <div class="cart-empty">

                    <div class="cart-empty-icon">
                        <i class="fa-solid fa-bag-shopping"></i>
                    </div>

                    <h3>Your cart is empty</h3>

                    <p>
                        Add some delicious food to get started.
                    </p>

                    <button class="continue-shopping">
                        Start Shopping
                    </button>

                </div>
            `;

            const continueButton =
                cartItems.querySelector(".continue-shopping");

            if (continueButton) {

                continueButton.addEventListener("click", closeCart);

            }

            return;
        }


        cartItems.innerHTML = "";


        cart.forEach(item => {

            const cartItem = document.createElement("div");

            cartItem.className = "cart-item";

            cartItem.innerHTML = `

                <img
                    src="${item.image}"
                    alt="${item.name}"
                    class="cart-item-image"
                >

                <div class="cart-item-info">

                    <h4>${item.name}</h4>

                    <p style="
                        font-size:9px;
                        color:#999;
                        margin-bottom:5px;
                    ">
                        ${item.restaurant}
                    </p>

                    <div class="cart-item-price">
                        ₹${item.price.toFixed(2)}
                    </div>

                    <div class="quantity-control">

                        <button
                            class="quantity-minus"
                            data-id="${item.id}"
                        >
                            <i class="fa-solid fa-minus"></i>
                        </button>

                        <span>
                            ${item.quantity}
                        </span>

                        <button
                            class="quantity-plus"
                            data-id="${item.id}"
                        >
                            <i class="fa-solid fa-plus"></i>
                        </button>

                    </div>

                </div>

                <button
                    class="remove-item"
                    data-id="${item.id}"
                    title="Remove item"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>

            `;

            cartItems.appendChild(cartItem);

        });


        attachCartEvents();

    }


    /* =====================================================
       CART ITEM EVENTS
    ===================================================== */

    function attachCartEvents() {

        const plusButtons =
            getElements(".quantity-plus");

        const minusButtons =
            getElements(".quantity-minus");

        const removeButtons =
            getElements(".remove-item");


        plusButtons.forEach(button => {

            button.addEventListener("click", () => {

                const id = Number(button.dataset.id);

                const item = cart.find(
                    item => item.id === id
                );

                if (item) {

                    item.quantity++;

                    updateCart();

                }

            });

        });


        minusButtons.forEach(button => {

            button.addEventListener("click", () => {

                const id = Number(button.dataset.id);

                const item = cart.find(
                    item => item.id === id
                );

                if (!item) return;

                if (item.quantity > 1) {

                    item.quantity--;

                } else {

                    cart = cart.filter(
                        item => item.id !== id
                    );

                }

                updateCart();

            });

        });


        removeButtons.forEach(button => {

            button.addEventListener("click", () => {

                const id = Number(button.dataset.id);

                const item = cart.find(
                    item => item.id === id
                );

                cart = cart.filter(
                    item => item.id !== id
                );

                updateCart();

                if (item) {
                    showToast(
                        `${item.name} removed from cart`,
                        "fa-trash"
                    );
                }

            });

        });

    }


    /* =====================================================
       CART SUMMARY
    ===================================================== */

    function updateCartSummary() {

        const subtotal = cart.reduce(
            (total, item) =>
                total + item.price * item.quantity,
            0
        );


        let deliveryFee = 0;

        if (subtotal > 0 && subtotal < 299) {
            deliveryFee = 40;
        }


        let discount = 0;

        if (subtotal >= 999) {
            discount = Math.round(subtotal * 0.10);
        }


        const total =
            subtotal +
            deliveryFee -
            discount;


        if (subtotalElement) {
            subtotalElement.textContent =
                `₹${subtotal.toFixed(2)}`;
        }


        if (deliveryElement) {
            deliveryElement.textContent =
                deliveryFee === 0
                    ? "FREE"
                    : `₹${deliveryFee.toFixed(2)}`;
        }


        if (discountElement) {
            discountElement.textContent =
                discount > 0
                    ? `-₹${discount.toFixed(2)}`
                    : "₹0.00";
        }


        if (totalElement) {
            totalElement.textContent =
                `₹${total.toFixed(2)}`;
        }

    }


    /* =====================================================
       FAVORITES
    ===================================================== */

    const favoriteButtons =
        getElements(".favorite-btn");


    favoriteButtons.forEach((button, index) => {

        const foodCard =
            button.closest(".food-card");

        if (!foodCard) return;


        const name =
            foodCard.querySelector(".food-name")
                ?.textContent.trim();


        if (name && favorites.includes(name)) {

            button.classList.add("liked");

            const icon =
                button.querySelector("i");

            if (icon) {
                icon.className =
                    "fa-solid fa-heart";
            }

        }


        button.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();


            if (!name) return;


            if (favorites.includes(name)) {

                favorites =
                    favorites.filter(
                        item => item !== name
                    );

                button.classList.remove("liked");

                button.querySelector("i").className =
                    "fa-regular fa-heart";

                showToast(
                    "Removed from favorites",
                    "fa-heart"
                );

            } else {

                favorites.push(name);

                button.classList.add("liked");

                button.querySelector("i").className =
                    "fa-solid fa-heart";

                showToast(
                    "Added to favorites",
                    "fa-heart"
                );

            }


            localStorage.setItem(
                "craveoFavorites",
                JSON.stringify(favorites)
            );

        });

    });


    /* =====================================================
       FOOD FILTER
    ===================================================== */

    const filterButtons =
        getElements(".filter-btn");

    const foodCards =
        getElements(".food-card");


    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(btn =>
                btn.classList.remove("active")
            );

            button.classList.add("active");


            const filter =
                button.dataset.filter
                || button.textContent
                    .trim()
                    .toLowerCase();


            foodCards.forEach(card => {

                const category =
                    card.dataset.category
                    || "";


                if (
                    filter === "all" ||
                    filter === "popular" ||
                    category.toLowerCase() ===
                    filter.toLowerCase()
                ) {

                    card.style.display = "";

                } else {

                    card.style.display = "none";

                }

            });

        });

    });


    /* =====================================================
       SEARCH
    ===================================================== */

    const searchInput =
        getElement(".nav-search input");

    const heroSearchInput =
        getElement(".hero-search input");

    const clearSearch =
        getElement(".clear-search");


    function performSearch(value) {

        const searchTerm =
            value.trim().toLowerCase();


        foodCards.forEach(card => {

            const text =
                card.textContent.toLowerCase();

            if (
                searchTerm === "" ||
                text.includes(searchTerm)
            ) {

                card.style.display = "";

            } else {

                card.style.display = "none";

            }

        });


        if (clearSearch) {

            clearSearch.classList.toggle(
                "show",
                searchTerm.length > 0
            );

        }

    }


    if (searchInput) {

        searchInput.addEventListener(
            "input",
            event => {

                performSearch(
                    event.target.value
                );

            }
        );

    }


    if (heroSearchInput) {

        heroSearchInput.addEventListener(
            "input",
            event => {

                performSearch(
                    event.target.value
                );

            }
        );

    }


    if (clearSearch) {

        clearSearch.addEventListener(
            "click",
            () => {

                if (searchInput) {
                    searchInput.value = "";
                }

                performSearch("");

            }
        );

    }


    /* =====================================================
       HERO SEARCH BUTTON
    ===================================================== */

    const heroSearchButton =
        getElement(".hero-search button");


    if (heroSearchButton) {

        heroSearchButton.addEventListener(
            "click",
            () => {

                const value =
                    heroSearchInput
                        ?.value
                        .trim();


                if (!value) {

                    showToast(
                        "Please search for a dish",
                        "fa-magnifying-glass"
                    );

                    return;

                }


                performSearch(value);


                document
                    .querySelector("#food")
                    ?.scrollIntoView({
                        behavior: "smooth"
                    });

            }
        );

    }


    /* =====================================================
       LOGIN MODAL
    ===================================================== */

    const loginModal =
        getElement("#loginModal");

    const loginButton =
        getElement(".login-btn");

    const closeLogin =
        getElement(".close-login");


    function openLogin() {

        if (!loginModal) return;

        loginModal.classList.add("active");

        document.body.style.overflow =
            "hidden";

    }


    function closeLoginModal() {

        if (!loginModal) return;

        loginModal.classList.remove("active");

        document.body.style.overflow =
            "";

    }


    if (loginButton) {
        loginButton.addEventListener(
            "click",
            openLogin
        );
    }


    if (closeLogin) {
        closeLogin.addEventListener(
            "click",
            closeLoginModal
        );
    }


    if (loginModal) {

        loginModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    loginModal
                ) {
                    closeLoginModal();
                }

            }
        );

    }


    /* =====================================================
       LOGIN FORM
    ===================================================== */

    const loginForm =
        getElement("#loginForm");


    if (loginForm) {

        loginForm.addEventListener(
            "submit",
            event => {

                event.preventDefault();

                showToast(
                    "Login successful",
                    "fa-circle-check"
                );

                setTimeout(() => {
                    closeLoginModal();
                }, 1000);

            }
        );

    }


    /* =====================================================
       PASSWORD SHOW / HIDE
    ===================================================== */

    const passwordToggle =
        getElement(".password-toggle");

    const passwordInput =
        getElement("#password");


    if (
        passwordToggle &&
        passwordInput
    ) {

        passwordToggle.addEventListener(
            "click",
            () => {

                if (
                    passwordInput.type ===
                    "password"
                ) {

                    passwordInput.type =
                        "text";

                    passwordToggle.innerHTML =
                        `<i class="fa-solid fa-eye-slash"></i>`;

                } else {

                    passwordInput.type =
                        "password";

                    passwordToggle.innerHTML =
                        `<i class="fa-solid fa-eye"></i>`;

                }

            }
        );

    }


    /* =====================================================
       LOCATION MODAL
    ===================================================== */

    const locationModal =
        getElement("#locationModal");

    const locationButton =
        getElement(".location-btn");

    const closeLocation =
        getElement(".close-location");


    function openLocation() {

        if (!locationModal) return;

        locationModal.classList.add("active");

        document.body.style.overflow =
            "hidden";

    }


    function closeLocationModal() {

        if (!locationModal) return;

        locationModal.classList.remove(
            "active"
        );

        document.body.style.overflow =
            "";

    }


    if (locationButton) {

        locationButton.addEventListener(
            "click",
            openLocation
        );

    }


    if (closeLocation) {

        closeLocation.addEventListener(
            "click",
            closeLocationModal
        );

    }


    if (locationModal) {

        locationModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    locationModal
                ) {
                    closeLocationModal();
                }

            }
        );

    }


    /* =====================================================
       DETECT LOCATION
    ===================================================== */

    const detectLocation =
        getElement(".detect-location");


    if (detectLocation) {

        detectLocation.addEventListener(
            "click",
            () => {

                if (!navigator.geolocation) {

                    showToast(
                        "Location is not supported",
                        "fa-location-dot"
                    );

                    return;

                }


                detectLocation.innerHTML =
                    `<i class="fa-solid fa-spinner fa-spin"></i> Detecting...`;


                navigator.geolocation.getCurrentPosition(

                    position => {

                        const latitude =
                            position.coords.latitude;

                        const longitude =
                            position.coords.longitude;


                        detectLocation.innerHTML =
                            `<i class="fa-solid fa-check"></i> Location Detected`;


                        showToast(
                            `Location detected`,
                            "fa-location-dot"
                        );


                        console.log(
                            "Latitude:",
                            latitude
                        );

                        console.log(
                            "Longitude:",
                            longitude
                        );

                    },

                    () => {

                        detectLocation.innerHTML =
                            "Use Current Location";

                        showToast(
                            "Unable to detect location",
                            "fa-location-dot"
                        );

                    }

                );

            }
        );

    }


    /* =====================================================
       COUPON
    ===================================================== */

    const couponButton =
        getElement(".coupon-box button");

    const couponInput =
        getElement(".coupon-box input");


    if (couponButton) {

        couponButton.addEventListener(
            "click",
            () => {

                const coupon =
                    couponInput
                        ?.value
                        .trim()
                        .toUpperCase();


                if (!coupon) {

                    showToast(
                        "Enter a coupon code",
                        "fa-ticket"
                    );

                    return;

                }


                const validCoupons = [
                    "WELCOME50",
                    "CRAVEO20",
                    "FOOD10"
                ];


                if (
                    validCoupons.includes(
                        coupon
                    )
                ) {

                    showToast(
                        "Coupon applied successfully",
                        "fa-tag"
                    );

                } else {

                    showToast(
                        "Invalid coupon code",
                        "fa-circle-xmark"
                    );

                }

            }
        );

    }


    /* =====================================================
       CHECKOUT
    ===================================================== */

    const checkoutButton =
        getElement(".checkout-btn");

    const checkoutModal =
        getElement("#checkoutModal");

    const closeCheckout =
        getElement(".close-checkout");


    function openCheckout() {

        if (cart.length === 0) {

            showToast(
                "Your cart is empty",
                "fa-cart-shopping"
            );

            return;

        }


        if (!checkoutModal) return;

        checkoutModal.classList.add("active");

        document.body.style.overflow =
            "hidden";

    }


    function closeCheckoutModal() {

        if (!checkoutModal) return;

        checkoutModal.classList.remove(
            "active"
        );

        document.body.style.overflow =
            "";

    }


    if (checkoutButton) {

        checkoutButton.addEventListener(
            "click",
            openCheckout
        );

    }


    if (closeCheckout) {

        closeCheckout.addEventListener(
            "click",
            closeCheckoutModal
        );

    }


    /* =====================================================
       PAYMENT OPTIONS
    ===================================================== */

    const paymentOptions =
        getElements(".payment-option");


    paymentOptions.forEach(option => {

        option.addEventListener(
            "click",
            () => {

                paymentOptions.forEach(
                    item =>
                        item.classList.remove(
                            "active"
                        )
                );

                option.classList.add(
                    "active"
                );


                const radio =
                    option.querySelector(
                        "input"
                    );

                if (radio) {
                    radio.checked = true;
                }

            }
        );

    });


    /* =====================================================
       PLACE ORDER
    ===================================================== */

    const checkoutForm =
        getElement("#checkoutForm");

    const successModal =
        getElement("#successModal");


    if (checkoutForm) {

        checkoutForm.addEventListener(
            "submit",
            event => {

                event.preventDefault();


                if (cart.length === 0) {

                    showToast(
                        "Your cart is empty"
                    );

                    return;

                }


                const orderNumber =
                    "CRV" +
                    Math.floor(
                        100000 +
                        Math.random() * 900000
                    );


                const orderNumberElement =
                    getElement("#orderNumber");


                if (orderNumberElement) {

                    orderNumberElement.textContent =
                        orderNumber;

                }


                cart = [];

                updateCart();


                closeCheckoutModal();

                closeCart();


                if (successModal) {

                    setTimeout(() => {

                        successModal.classList.add(
                            "active"
                        );

                        document.body.style.overflow =
                            "hidden";

                    }, 300);

                }

            }
        );

    }


    /* =====================================================
       CLOSE SUCCESS MODAL
    ===================================================== */

    const closeSuccess =
        getElement(".close-success");


    if (closeSuccess) {

        closeSuccess.addEventListener(
            "click",
            () => {

                successModal.classList.remove(
                    "active"
                );

                document.body.style.overflow =
                    "";

            }
        );

    }


    /* =====================================================
       VIEW ALL BUTTON
    ===================================================== */

    const viewAll =
        getElement(".view-all-btn");


    if (viewAll) {

        viewAll.addEventListener(
            "click",
            event => {

                event.preventDefault();

                foodCards.forEach(card => {

                    card.style.display = "";

                });


                document
                    .querySelector("#food")
                    ?.scrollIntoView({
                        behavior: "smooth"
                    });

            }
        );

    }


    /* =====================================================
       OFFER BUTTON
    ===================================================== */

    const offerButton =
        getElement(".offer-btn");


    if (offerButton) {

        offerButton.addEventListener(
            "click",
            () => {

                document
                    .querySelector("#food")
                    ?.scrollIntoView({
                        behavior: "smooth"
                    });


                showToast(
                    "Showing today's offers",
                    "fa-tags"
                );

            }
        );

    }


    /* =====================================================
       MOBILE NAVIGATION
    ===================================================== */

    const mobileNavItems =
        getElements(".mobile-nav-item");


    mobileNavItems.forEach(item => {

        item.addEventListener(
            "click",
            () => {

                mobileNavItems.forEach(
                    nav =>
                        nav.classList.remove(
                            "active"
                        )
                );

                item.classList.add(
                    "active"
                );


                const target =
                    item.dataset.target;


                if (target === "home") {

                    window.scrollTo({
                        top: 0,
                        behavior: "smooth"
                    });

                }


                if (target === "food") {

                    document
                        .querySelector("#food")
                        ?.scrollIntoView({
                            behavior: "smooth"
                        });

                }


                if (target === "favorites") {

                    showFavorites();

                }


                if (target === "cart") {

                    openCart();

                }

            }
        );

    });


    /* =====================================================
       FAVORITES VIEW
    ===================================================== */

    function showFavorites() {

        let favoriteFound = false;


        foodCards.forEach(card => {

            const name =
                card.querySelector(
                    ".food-name"
                )?.textContent.trim();


            if (
                name &&
                favorites.includes(name)
            ) {

                card.style.display = "";

                favoriteFound = true;

            } else {

                card.style.display = "none";

            }

        });


        document
            .querySelector("#food")
            ?.scrollIntoView({
                behavior: "smooth"
            });


        if (!favoriteFound) {

            showToast(
                "No favorite items yet",
                "fa-heart"
            );

        }

    }


    /* =====================================================
       ESCAPE KEY
    ===================================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (event.key !== "Escape") return;


            closeCart();
            closeLoginModal();
            closeLocationModal();
            closeCheckoutModal();


            if (successModal) {

                successModal.classList.remove(
                    "active"
                );

            }


            document.body.style.overflow =
                "";

        }
    );


    /* =====================================================
       NAVBAR SCROLL EFFECT
    ===================================================== */

    window.addEventListener(
        "scroll",
        () => {

            const navbar =
                document.querySelector(
                    ".navbar"
                );

            if (!navbar) return;


            if (window.scrollY > 30) {

                navbar.style.boxShadow =
                    "0 5px 25px rgba(0,0,0,0.06)";

            } else {

                navbar.style.boxShadow =
                    "none";

            }

        }
    );


    /* =====================================================
       INITIALIZE
    ===================================================== */

    updateCart();

});