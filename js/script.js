
document.addEventListener("DOMContentLoaded", function () {

    const categoryButtons = document.querySelectorAll(".category-btn");
    const productCards = document.querySelectorAll(".product-card");
    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");
    const noResult = document.getElementById("noResult");

    let selectedCategory = "all";

    // Fungsi untuk filter produk
    function filterProducts() {

        const keyword = searchInput.value.toLowerCase();
        let visibleProducts = 0;

        productCards.forEach(function (card) {

            const category = card.dataset.category;
            const productName = card.querySelector("h3").textContent.toLowerCase();
            const productDescription = card.querySelector("p").textContent.toLowerCase();

            const categoryMatch =
                selectedCategory === "all" || category === selectedCategory;

            const searchMatch =
                productName.includes(keyword) || productDescription.includes(keyword);

            if (categoryMatch && searchMatch) {
                card.style.display = "";
                visibleProducts++;
            } else {
                card.style.display = "none";
            }

        });

        // Tampilkan pesan jika produk tidak ditemukan
        if (noResult) {
            noResult.style.display = visibleProducts === 0 ? "block" : "none";
        }
    }

    // Event tombol kategori
    categoryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            // Hapus class active dari semua tombol
            categoryButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });

            // Aktifkan tombol yang dipilih
            button.classList.add("active");

            selectedCategory = button.dataset.category;

            filterProducts();
        });

    });

    // Event tombol Search
    searchButton.addEventListener("click", filterProducts);

    // Search ketika menekan Enter
    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            filterProducts();
        }
    });

});
