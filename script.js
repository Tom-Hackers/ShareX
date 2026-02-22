// ============================
// Global Data
// ============================

let items = [
    {
        id: 1,
        name: "MacBook Pro 2020",
        category: "Electronics",
        description: "13-inch MacBook Pro in excellent condition. Includes charger.",
        pricePerDay: 200,
        availability: "Available",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500",
        owner: "Rahul Sharma",
        contact: "+91 98765 43210"
    },
    {
        id: 2,
        name: "DSA Textbook",
        category: "Books",
        description: "Data Structures & Algorithms book in great condition.",
        pricePerDay: 30,
        availability: "Available",
        image: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500",
        owner: "Priya Patel",
        contact: "+91 98765 43211"
    }
];

// ============================
// LocalStorage Helpers
// ============================

function initializeItems() {
    const saved = localStorage.getItem("sharexItems");
    if (saved) {
        items = JSON.parse(saved);
    } else {
        localStorage.setItem("sharexItems", JSON.stringify(items));
    }
}

function saveItems() {
    localStorage.setItem("sharexItems", JSON.stringify(items));
}

// ============================
// Mobile Menu
// ============================

function initializeMobileMenu() {
    const toggle = document.getElementById("mobileMenuToggle");
    const menu = document.getElementById("navMenu");

    if (!toggle || !menu) return;

    toggle.addEventListener("click", () => {
        menu.classList.toggle("active");
    });

    document.addEventListener("click", (e) => {
        if (!toggle.contains(e.target) && !menu.contains(e.target)) {
            menu.classList.remove("active");
        }
    });
}

// ============================
// Dashboard Logic
// ============================

let currentFilter = {
    search: "",
    category: "All",
    sort: "newest"
};

function renderItems(list) {
    const grid = document.getElementById("itemsGrid");
    const empty = document.getElementById("emptyState");
    const count = document.getElementById("resultsCount");

    if (!grid || !count) return;

    grid.innerHTML = "";

    if (list.length === 0) {
        if (empty) empty.style.display = "block";
        count.textContent = "No items found";
        return;
    }

    if (empty) empty.style.display = "none";
    count.textContent = `${list.length} items found`;

    list.forEach(item => grid.appendChild(createItemCard(item)));
}

function createItemCard(item) {
    const div = document.createElement("div");
    div.className = "item-card";
    div.onclick = () => openItemModal(item);

    div.innerHTML = `
        <img src="${item.image}" class="item-image">
        <div class="item-content">
            <h3>${item.name}</h3>
            <span class="item-category">${item.category}</span>
            <p>${item.description}</p>
            <div class="item-footer">
                <strong>₹${item.pricePerDay}/day</strong>
                <span class="availability-badge ${item.availability.toLowerCase()}">
                    ${item.availability}
                </span>
            </div>
        </div>
    `;
    return div;
}

function filterAndSortItems() {
    let filtered = [...items];

    if (currentFilter.search) {
        const s = currentFilter.search.toLowerCase();
        filtered = filtered.filter(i =>
            i.name.toLowerCase().includes(s) ||
            i.description.toLowerCase().includes(s)
        );
    }

    if (currentFilter.category !== "All") {
        filtered = filtered.filter(i => i.category === currentFilter.category);
    }

    if (currentFilter.sort === "price-low") {
        filtered.sort((a, b) => a.pricePerDay - b.pricePerDay);
    } else if (currentFilter.sort === "price-high") {
        filtered.sort((a, b) => b.pricePerDay - a.pricePerDay);
    } else if (currentFilter.sort === "name") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else {
        filtered.sort((a, b) => b.id - a.id);
    }

    renderItems(filtered);
}

function initializeDashboard() {
    const search = document.getElementById("searchInput");
    const category = document.getElementById("categoryFilter");
    const sort = document.getElementById("sortFilter");

    if (!search) return;

    initializeItems();
    filterAndSortItems();

    search.addEventListener("input", e => {
        currentFilter.search = e.target.value;
        filterAndSortItems();
    });

    category?.addEventListener("change", e => {
        currentFilter.category = e.target.value;
        filterAndSortItems();
    });

    sort?.addEventListener("change", e => {
        currentFilter.sort = e.target.value;
        filterAndSortItems();
    });
}

// ============================
// Item Modal
// ============================

function openItemModal(item) {
    const modal = document.getElementById("itemModal");
    const body = document.getElementById("modalBody");
    if (!modal || !body) return;

    body.innerHTML = `
        <img src="${item.image}" class="item-detail-image">
        <h2>${item.name}</h2>
        <p>${item.description}</p>
        <p><strong>Owner:</strong> ${item.owner}</p>
        <p><strong>Contact:</strong> ${item.contact}</p>
        <button class="btn btn-primary" onclick="requestItem()">Request</button>
    `;

    modal.classList.add("active");
}

function closeItemModal() {
    document.getElementById("itemModal")?.classList.remove("active");
}

function requestItem() {
    alert("Request sent to owner!");
    closeItemModal();
}

// ============================
// List Item Modal
// ============================

function initializeListItemModal() {
    const openBtn = document.getElementById("openListItemModal");
    const closeBtn = document.getElementById("closeListItemModal");
    const cancelBtn = document.getElementById("cancelListItem");
    const overlay = document.getElementById("listItemModalOverlay");
    const form = document.getElementById("listItemForm");

    openBtn?.addEventListener("click", () =>
        document.getElementById("listItemModal")?.classList.add("active")
    );

    [closeBtn, cancelBtn, overlay].forEach(el =>
        el?.addEventListener("click", closeListItemModal)
    );

    form?.addEventListener("submit", handleListItemSubmit);
}

function closeListItemModal() {
    document.getElementById("listItemModal")?.classList.remove("active");
    document.getElementById("listItemForm")?.reset();
}

function handleListItemSubmit(e) {
    e.preventDefault();

    const name = itemName.value.trim();
    const category = itemCategory.value;
    const desc = itemDescription.value.trim();
    const price = parseFloat(itemPrice.value);

    const user = JSON.parse(localStorage.getItem("sharexUser") || "{}");

    items.unshift({
        id: Date.now(),
        name,
        category,
        description: desc,
        pricePerDay: price,
        availability: "Available",
        image: "https://via.placeholder.com/500x300",
        owner: user.firstName || "Anonymous",
        contact: user.phone || "N/A"
    });

    saveItems();
    filterAndSortItems();
    closeListItemModal();
    alert("Item listed successfully!");
}

// ============================
// Init on Load
// ============================

document.addEventListener("DOMContentLoaded", () => {
    initializeMobileMenu();
    initializeDashboard();
    initializeListItemModal();
});
