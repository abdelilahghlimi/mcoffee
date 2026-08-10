/* ==========================================================================
   MCOFFEE - LUXURY COFFEE BRAND JAVASCRIPT
   Interactions, Modal, Scroll Animations, Navbar & WhatsApp Integration
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* --- 1. Loading Screen --- */
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.classList.add('fade-out');
        }, 1200);
    }

    /* --- 2. Navbar Scroll Behavior & Progress Bar --- */
    const navbar = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;

        // Progress Bar Width
        if (scrollProgress) {
            scrollProgress.style.width = scrollPercent + '%';
        }

        // Solid Navbar after scrolling
        if (scrollTop > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Back to top button visibility
        if (scrollTop > 400) {
            backToTopBtn?.classList.add('active');
        } else {
            backToTopBtn?.classList.remove('active');
        }

        // Update Active Nav Link on Scroll
        updateActiveNavLink();
    });

    /* --- 3. Mobile Navigation Menu Toggle --- */
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinks = document.getElementById('nav-links');

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            const icon = mobileToggle.querySelector('i');
            if (navLinks.classList.contains('open')) {
                icon.className = 'fa-solid fa-xmark';
            } else {
                icon.className = 'fa-solid fa-bars-staggered';
            }
        });

        // Close menu when clicking link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('open');
                const icon = mobileToggle.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-bars-staggered';
            });
        });
    }

    /* --- 4. Back To Top Action --- */
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    /* --- 5. Button Ripple Effects --- */
    const rippleButtons = document.querySelectorAll('.ripple-btn');
    rippleButtons.forEach(button => {
        button.addEventListener('click', function (e) {
            const circle = document.createElement('span');
            const diameter = Math.max(button.clientWidth, button.clientHeight);
            const radius = diameter / 2;

            const rect = button.getBoundingClientRect();

            circle.style.width = circle.style.height = `${diameter}px`;
            circle.style.left = `${e.clientX - rect.left - radius}px`;
            circle.style.top = `${e.clientY - rect.top - radius}px`;
            circle.classList.add('ripple');

            const existingRipple = button.querySelector('.ripple');
            if (existingRipple) {
                existingRipple.remove();
            }

            button.appendChild(circle);
        });
    });

    /* --- 6. Scroll Reveal Animations (Intersection Observer) --- */
    const animatedElements = document.querySelectorAll('[data-scroll]');
    
    const observerOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => {
        scrollObserver.observe(el);
    });

    /* --- 7. Highlight Active Navigation Link --- */
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPosition = window.scrollY + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

            if (navLink) {
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
                    navLink.classList.add('active');
                }
            }
        });
    }
});

/* --- 8. Order Modal & WhatsApp Integration --- */
const orderModal = document.getElementById('order-modal');

function openOrderModal(productName, price) {
    if (!orderModal) return;

    // Set product details in modal
    document.getElementById('modal-product-name').textContent = productName;
    document.getElementById('modal-product-price').textContent = price;
    document.getElementById('hidden-product-name').value = productName;
    document.getElementById('hidden-product-price').value = price;

    // Show product info if available
    const descEl = document.getElementById('modal-product-desc');
    if (descEl && PRODUCTS[productName]) {
        const product = PRODUCTS[productName];
        let descText = product.description;
        if (product.specs && product.specs.length > 0) {
            descText += '\n\n' + product.specs.map(s => `${s.label}: ${s.value}`).join(' • ');
        }
        descEl.textContent = descText;
    } else if (descEl) {
        descEl.textContent = '';
    }

    // Show Modal
    orderModal.classList.add('open');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeOrderModal() {
    if (!orderModal) return;
    orderModal.classList.remove('open');
    document.body.style.overflow = '';
}

// Close Modal when clicking backdrop outside card
if (orderModal) {
    orderModal.addEventListener('click', (e) => {
        if (e.target === orderModal) {
            closeOrderModal();
        }
    });
}

// Close Modal on Escape Key
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (cartDrawerBackdrop && cartDrawerBackdrop.classList.contains('open')) {
        closeCartDrawer();
    } else if (orderModal && orderModal.classList.contains('open')) {
        closeOrderModal();
    } else if (detailsModal && detailsModal.classList.contains('open')) {
        closeDetailsModal();
    }
});

/* --- 9. Handle Order Form Submission & WhatsApp Redirection --- */
function handleOrderSubmit(event) {
    event.preventDefault();

    // Fetch Form Field Values
    const fname = document.getElementById('fname').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const productName = document.getElementById('hidden-product-name').value;
    const price = document.getElementById('hidden-product-price').value;

    // Build the Arabic WhatsApp Message
    const message = `السلام عليكم،

أرغب في طلب:

اسم المنتج:
${productName}

السعر:
${price}

الاسم الكامل:
${fname}

رقم الهاتف:
${phone}

العنوان الكامل:
${address}

شكراً لكم.`;

    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/212752506076?text=${encodedMessage}`;

    // Close modal, clear cart & redirect to WhatsApp
    closeOrderModal();
    cart = [];
    updateCartUI();
    window.open(whatsappUrl, '_blank');
}

/* --- 10. Product Details Modal --- */
const PRODUCTS = {
    'Le bouquet gris': {
        image: 'Le bouquet gris.jpg',
        name: 'Le bouquet gris',
        price: '140 درهم',
        description: 'خليط أفضل أصول الارابيكا والروبوستا لتوفير أفضل وأجود أنواع القهوة من أجل استمتاع الزبائن بأفضل تجربة مع الاسبريسو',
        specs: [
            { label: 'الشدة', value: '8/10' },
            { label: 'التحميص', value: 'متوسط' },
            { label: 'الوزن', value: '1000 غرام' }
        ]
    },
    'Le bouquet mauve': {
        image: 'Le bouquet mauve.jpg',
        name: 'Le bouquet mauve',
        price: '130 درهم',
        description: 'مزيج من الارابيكا والروبوستا الخالصة من أفضل الاصول يضمن لك كريمة عالية القوام مع طعم لا يقاوم لمحبي الاسبريسو',
        specs: [
            { label: 'الشدة', value: '9/10' },
            { label: 'التحميص', value: 'داكن' },
            { label: 'الوزن', value: '1000 غرام' }
        ]
    },
    'Le bouquet bleu': {
        image: 'Le bouquet bleu.jpg',
        name: 'Le bouquet bleu',
        price: '120 درهم',
        description: 'مزيج الارابيكا والروبوستا المستخلصة من أفضل الاصول لضمان مذاق وكريمة لقهوة مختصة يصعب الاستغناء عنها',
        specs: [
            { label: 'الشدة', value: '10/10' },
            { label: 'التحميص', value: 'متوسط' },
            { label: 'الوزن', value: '1000 غرام' }
        ]
    },
    'Le bouquet browny': {
        image: 'Le bouquet rouge.jpg',
        name: 'Le bouquet browny',
        price: '125 درهم',
        description: '☕ 5% أرابيكا – 95% روبوستا — قوي مع لمسة نعومة.\n\nخليط يغلب عليه الروبوستا مع 5% أرابيكا لإضافة لمسة عطرية خفيفة.\nيحافظ على القوة والكريما العالية، مع توازن بسيط يقلل من حدّة المرارة.\n\nمناسب لـ: الاستهلاك اليومي، الإسبريسو، المقاهي.',
        specs: []
    },
    'Le bouquet vert': {
        image: 'Le bouquet vert.jpg',
        name: 'Le bouquet vert',
        price: '115 درهم',
        description: '☕ 100% روبوستا — قوي • مركز • نسبة كافيين عالية.\n\nخليط مصنوع من حبوب قهوة روبوستا 100%، يتميز بمذاق قوي وجسم ثقيل وكريما كثيفة.\nنكهته واضحة مع لمسة مرّة وقوة عالية في الكافيين، مما يجعله مثالياً لعشاق القهوة القوية والإسبريسو المركز.\n\nمناسب لـ: الإسبريسو، المقاهي، ومحبي القهوة القوية جداً.',
        specs: []
    }
};

const detailsModal = document.getElementById('details-modal');
let currentDetailsProduct = null;

function openDetailsModal(productName) {
    const product = PRODUCTS[productName];
    if (!product || !detailsModal) return;

    currentDetailsProduct = product;

    document.getElementById('details-image').src = product.image;
    document.getElementById('details-image').alt = product.name;
    document.getElementById('details-title').textContent = product.name;
    document.getElementById('details-price').textContent = product.price;
    document.getElementById('details-desc').textContent = product.description;

    const specsContainer = document.getElementById('details-specs');
    specsContainer.innerHTML = '';
    product.specs.forEach(spec => {
        const specItem = document.createElement('div');
        specItem.className = 'details-spec-item';
        specItem.innerHTML = `<span class="details-spec-label">${spec.label}</span><span class="details-spec-value">${spec.value}</span>`;
        specsContainer.appendChild(specItem);
    });

    detailsModal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeDetailsModal() {
    if (!detailsModal) return;
    detailsModal.classList.remove('open');
    document.body.style.overflow = '';
}

function orderFromDetails() {
    if (!currentDetailsProduct) return;
    closeDetailsModal();
    addToCart(currentDetailsProduct.name);
}

// Close Details Modal when clicking backdrop
if (detailsModal) {
    detailsModal.addEventListener('click', (e) => {
        if (e.target === detailsModal) {
            closeDetailsModal();
        }
    });
}

// Open details modal when clicking a product card (unless clicking a button/link)
document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
        if (e.target.closest('.btn, .quick-view-btn, a')) return;
        const productName = card.getAttribute('data-product');
        if (productName) openDetailsModal(productName);
    });
});

/* ==========================================================================
   CART SYSTEM LOGIC (Delivery calculation & Drawer Management)
   ========================================================================== */
let cart = [];

function addToCart(productName, event) {
    if (event) event.stopPropagation();

    const product = PRODUCTS[productName];
    if (!product) return;

    // Parse numeric price from "140 درهم"
    const priceNum = parseInt(product.price);

    const existingIndex = cart.findIndex(item => item.name === productName);
    if (existingIndex > -1) {
        cart[existingIndex].qty += 1;
    } else {
        cart.push({
            name: productName,
            price: priceNum,
            image: product.image,
            qty: 1
        });
    }

    updateCartUI();
    toggleCartDrawer(true); // Open drawer automatically

    // Add bump animation to cart badge
    const badge = document.getElementById('cart-badge-count');
    if (badge) {
        badge.classList.add('bump');
        setTimeout(() => badge.classList.remove('bump'), 300);
    }
}

function updateQuantity(productName, delta) {
    const itemIndex = cart.findIndex(item => item.name === productName);
    if (itemIndex === -1) return;

    cart[itemIndex].qty += delta;
    if (cart[itemIndex].qty <= 0) {
        cart.splice(itemIndex, 1);
    }

    updateCartUI();
}

function removeFromCart(productName) {
    cart = cart.filter(item => item.name !== productName);
    updateCartUI();
}

function updateCartUI() {
    const cartBody = document.getElementById('cart-body');
    const badgeCount = document.getElementById('cart-badge-count');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartShippingEl = document.getElementById('cart-shipping');
    const cartGrandTotalEl = document.getElementById('cart-grand-total');
    const shippingNoticeEl = document.getElementById('cart-shipping-notice');

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    if (badgeCount) badgeCount.textContent = totalQty;

    // Delivery calculation rule:
    // 1 coffee = 30 DH shipping
    // 2 or more coffees = Free shipping
    let shippingFee = 0;
    if (totalQty === 1) {
        shippingFee = 30;
    } else if (totalQty >= 2) {
        shippingFee = 0;
    } else {
        shippingFee = 0;
    }

    const grandTotal = subtotal + shippingFee;

    if (cartSubtotalEl) cartSubtotalEl.textContent = `${subtotal} درهم`;
    if (cartShippingEl) cartShippingEl.textContent = totalQty === 0 ? '0 درهم' : (shippingFee === 0 ? 'مجاني' : `${shippingFee} درهم`);
    if (cartGrandTotalEl) cartGrandTotalEl.textContent = `${grandTotal} درهم`;

    // Render Shipping Notice
    if (shippingNoticeEl) {
        if (totalQty === 0) {
            shippingNoticeEl.className = 'shipping-notice';
            shippingNoticeEl.innerHTML = `<i class="fa-solid fa-truck"></i> التوصيل مجاني ابتداءً من 2 قهوة (2 كجم)`;
        } else if (totalQty === 1) {
            shippingNoticeEl.className = 'shipping-notice';
            shippingNoticeEl.innerHTML = `<i class="fa-solid fa-circle-info"></i> أضف قهوة أخرى للحصول على <strong>توصيل مجاني</strong>! (التوصيل حالياً: 30 درهم)`;
        } else {
            shippingNoticeEl.className = 'shipping-notice free';
            shippingNoticeEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> تهانينا! حصلت على <strong>توصيل مجاني</strong>!`;
        }
    }

    // Render Cart Items
    if (!cartBody) return;

    if (cart.length === 0) {
        cartBody.innerHTML = `
            <div class="cart-empty">
                <i class="fa-solid fa-basket-shopping"></i>
                <p>سلة التسوق فارغة حالياً</p>
                <button class="btn btn-gold btn-sm" style="margin-top: 15px;" onclick="closeCartDrawer()">تصفح المنتجات</button>
            </div>
        `;
        return;
    }

    cartBody.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">${item.price} درهم × ${item.qty} = ${item.price * item.qty} درهم</div>
                <div class="cart-item-controls">
                    <button class="cart-qty-btn" onclick="updateQuantity('${item.name}', -1)">-</button>
                    <span class="cart-qty-val">${item.qty}</span>
                    <button class="cart-qty-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
                </div>
            </div>
            <button class="cart-remove-btn" onclick="removeFromCart('${item.name}')" title="حذف">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>
    `).join('');
}

const cartDrawerBackdrop = document.getElementById('cart-drawer-backdrop');

function toggleCartDrawer(forceOpen = false) {
    if (!cartDrawerBackdrop) return;
    if (forceOpen) {
        cartDrawerBackdrop.classList.add('open');
        document.body.style.overflow = 'hidden';
    } else {
        cartDrawerBackdrop.classList.toggle('open');
        if (cartDrawerBackdrop.classList.contains('open')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }
}

function closeCartDrawer(event) {
    if (event && event.target !== cartDrawerBackdrop && !event.target.classList.contains('modal-close')) {
        return;
    }
    if (cartDrawerBackdrop) {
        cartDrawerBackdrop.classList.remove('open');
        document.body.style.overflow = '';
    }
}

function openOrderFromCart() {
    if (cart.length === 0) {
        alert('سلة التسوق فارغة!');
        return;
    }
    
    // Format cart summary for the order modal
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const shippingFee = totalQty === 1 ? 30 : 0;
    const grandTotal = subtotal + shippingFee;

    const itemsSummary = cart.map(i => `${i.name} (عدد: ${i.qty})`).join(' + ');
    const priceFormatted = `${grandTotal} درهم ${shippingFee === 0 ? '(توصيل مجاني)' : '(يشمل 30 درهم توصيل)'}`;

    closeCartDrawer();
    openOrderModal(itemsSummary, priceFormatted);
}

/* --- 11. Handle Professional Supply Form Submission --- */
function handleProSupplySubmit(event) {
    event.preventDefault();

    const fullname = document.getElementById('pro-fullname').value.trim();
    const phone = document.getElementById('pro-phone').value.trim();
    const address = document.getElementById('pro-address').value.trim();
    const quantity = document.getElementById('pro-quantity').value.trim();

    if (!fullname || !phone || !address || !quantity) {
        alert('المرجو ملء جميع الحقول المطلوبة.');
        return;
    }

    // Build WhatsApp message strictly formatted as requested
    const message = `طلب تزويد بالقهوة ☕

الاسم الكامل: ${fullname}
الهاتف: ${phone}
العنوان الكامل: ${address}
الكمية الشهرية: ${quantity}`;

    // Encode message for WhatsApp
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/212752506076?text=${encodedMessage}`;

    // Display confirmation message on the page
    const alertBox = document.getElementById('pro-success-msg');
    if (alertBox) {
        alertBox.style.display = 'flex';
        alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Reset form fields
    document.getElementById('pro-form').reset();

    // Open WhatsApp link
    window.open(whatsappUrl, '_blank');
}


