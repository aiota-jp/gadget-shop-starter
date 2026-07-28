/* ==========================================
   KADEN SHOP script.js
========================================== */
document.addEventListener("DOMContentLoaded", () => {
    initFadeIn();
    initFavorites();
    initCartButtons();
    initCartPage();
    initProductFilters();
    initThumbnails();
    initPlaceholderLinks();
    setOrderDate();
});

function initFadeIn() {
    const targets = document.querySelectorAll(
        ".content-section, .product-card, .category-card, .detail-container, .cart-summary, .complete-section"
    );
    if (!("IntersectionObserver" in window)) {
        targets.forEach(target => target.classList.add("fade-up"));
        return;
    }
    targets.forEach(target => target.classList.add("fade-target"));
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("fade-up");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    targets.forEach(target => observer.observe(target));
}

function initFavorites() {
    document.querySelectorAll(".card-favorite-button").forEach(button => {
        button.addEventListener("click", () => {
            const active = button.classList.toggle("active");
            button.textContent = active ? "♥" : "♡";
            button.setAttribute("aria-label", active ? "お気に入りから削除" : "お気に入りに追加");
        });
    });
}

function showToast(message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function initCartButtons() {
    document.querySelectorAll(".cart-button").forEach(button => {
        button.addEventListener("click", () => {
            const quantity = Number(document.querySelector(".detail-quantity")?.value || 1);
            showToast(`${button.dataset.productName || "商品"}を${quantity}点カートへ追加しました。`);
        });
    });
}

function initCartPage() {
    const cartTable = document.querySelector(".cart-table");
    if (!cartTable || !document.querySelector(".cart-summary")) return;

    cartTable.addEventListener("change", event => {
        if (event.target.matches(".quantity")) updateCartTotals();
    });

    cartTable.addEventListener("click", event => {
        const button = event.target.closest(".remove-button");
        if (!button) return;
        if (!window.confirm("商品をカートから削除しますか？")) return;
        button.closest("tr")?.remove();
        updateCartTotals();
        showToast("商品をカートから削除しました。");
    });

    updateCartTotals();
}

function updateCartTotals() {
    let itemsTotal = 0;
    const rows = document.querySelectorAll(".cart-table tbody tr");

    rows.forEach(row => {
        const price = Number(row.querySelector(".unit-price")?.dataset.price || 0);
        const quantity = Math.max(1, Number(row.querySelector(".quantity")?.value || 1));
        const subtotal = price * quantity;
        const subtotalCell = row.querySelector(".subtotal");
        if (subtotalCell) subtotalCell.textContent = formatYen(subtotal);
        itemsTotal += subtotal;
    });

    const shipping = Number(document.querySelector(".shipping-fee")?.dataset.shipping || 0);
    const itemsTotalCell = document.querySelector(".items-total");
    const totalPriceCell = document.querySelector(".total-price");
    if (itemsTotalCell) itemsTotalCell.textContent = formatYen(itemsTotal);
    if (totalPriceCell) totalPriceCell.textContent = formatYen(itemsTotal + shipping);

    const emptyMessage = document.querySelector("#empty-cart-message");
    if (emptyMessage) emptyMessage.hidden = rows.length !== 0;

    const checkoutButton = document.querySelector('a[href="checkout.html"]');
    if (checkoutButton) {
        checkoutButton.style.pointerEvents = rows.length ? "" : "none";
        checkoutButton.style.opacity = rows.length ? "" : ".45";
        checkoutButton.setAttribute("aria-disabled", rows.length ? "false" : "true");
    }
}

function formatYen(value) {
    return `¥${Number(value).toLocaleString("ja-JP")}`;
}

function initProductFilters() {
    const grid = document.querySelector(".product-grid");
    const categorySelect = document.querySelector("#category-filter");
    if (!grid || !categorySelect) return;

    const priceSelect = document.querySelector("#price-filter");
    const sortSelect = document.querySelector("#sort-filter");
    const cards = [...grid.querySelectorAll(".product-card")];
    const keyword = new URLSearchParams(location.search).get("keyword")?.trim().toLowerCase() || "";
    const queryCategory = new URLSearchParams(location.search).get("category");
    if (queryCategory) categorySelect.value = queryCategory;

    const apply = () => {
        const category = categorySelect.value;
        const [min, max] = (priceSelect?.value || "0-9999999").split("-").map(Number);
        let visible = cards.filter(card => {
            const categoryOk = category === "all" || card.dataset.category === category;
            const price = Number(card.dataset.price || 0);
            const priceOk = !priceSelect || priceSelect.value === "all" || (price >= min && price < max);
            const keywordOk = !keyword || `${card.dataset.name} ${card.querySelector(".brand")?.textContent || ""}`.toLowerCase().includes(keyword);
            card.hidden = !(categoryOk && priceOk && keywordOk);
            return !card.hidden;
        });

        if (sortSelect?.value === "price-asc") visible.sort((a,b) => Number(a.dataset.price)-Number(b.dataset.price));
        if (sortSelect?.value === "price-desc") visible.sort((a,b) => Number(b.dataset.price)-Number(a.dataset.price));
        if (sortSelect?.value === "rating-desc") visible.sort((a,b) => Number(b.dataset.rating)-Number(a.dataset.rating));
        visible.forEach(card => grid.appendChild(card));

        const count = document.querySelector("#result-count");
        if (count) count.textContent = `${visible.length}件の商品を表示中`;
        const noResults = document.querySelector("#no-results");
        if (noResults) noResults.hidden = visible.length !== 0;
    };

    [categorySelect, priceSelect, sortSelect].forEach(el => el?.addEventListener("change", apply));
    apply();
}

function initThumbnails() {
    const mainImage = document.querySelector(".main-image");
    document.querySelectorAll(".thumbnail").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".thumbnail").forEach(item => item.classList.remove("active"));
            button.classList.add("active");
            if (mainImage) mainImage.textContent = button.dataset.imageLabel || "商品画像";
        });
    });
}

function initPlaceholderLinks() {
    document.querySelectorAll(".js-placeholder-link").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            showToast("この機能はサンプルでは未実装です。");
        });
    });
}

function setOrderDate() {
    const orderDate = document.querySelector("#order-date");
    if (!orderDate) return;
    orderDate.textContent = new Intl.DateTimeFormat("ja-JP", {
        year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
    }).format(new Date());
}
