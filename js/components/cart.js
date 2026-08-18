/**
 * CART COMPONENT - HoS Cellular
 * Tanpa PPN
 */

const Cart = {
    items: [],
    subtotal: 0,
    tax: 0,
    total: 0,

    add: function(product, qty = 1) {
        if (!product || qty < 1) return false;

        const existing = this.items.find(item => item.id === product.id);
        if (existing) {
            existing.qty += qty;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                qty: qty
            });
        }

        this.calculate();
        this.render();
        return true;
    },

    remove: function(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.calculate();
        this.render();
    },

    updateQty: function(productId, qty) {
        const item = this.items.find(i => i.id === productId);
        if (!item) return;

        if (qty <= 0) {
            this.remove(productId);
            return;
        }

        item.qty = qty;
        this.calculate();
        this.render();
    },

    clear: function() {
        this.items = [];
        this.calculate();
        this.render();
    },

    calculate: function() {
        this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
        this.tax = 0;
        this.total = this.subtotal;
    },

    isEmpty: function() {
        return this.items.length === 0;
    },

    getItemsForTransaction: function() {
        return this.items.map(item => ({
            product: item.name,
            qty: item.qty,
            price: item.price
        }));
    },

    render: function() {
        const tbody = document.getElementById('cartTableBody');
        if (!tbody) return;

        if (this.isEmpty()) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center;color:var(--gray);padding:32px 0;">
                        <i class="fas fa-shopping-cart" style="font-size:32px;display:block;margin-bottom:8px;color:#ddd;"></i>
                        Keranjang kosong
                    </td>
                </tr>
            `;
            this.updateTotals();
            return;
        }

        let html = '';
        this.items.forEach((item) => {
            const subtotal = item.price * item.qty;
            html += `
                <tr>
                    <td>${item.name}</td>
                    <td>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <button class="btn-icon" onclick="Cart.updateQty('${item.id}', ${item.qty - 1})">
                                <i class="fas fa-minus"></i>
                            </button>
                            <span style="min-width:24px;text-align:center;">${item.qty}</span>
                            <button class="btn-icon" onclick="Cart.updateQty('${item.id}', ${item.qty + 1})">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </td>
                    <td>Rp ${AppData.formatRupiah(item.price)}</td>
                    <td>Rp ${AppData.formatRupiah(subtotal)}</td>
                    <td>
                        <button class="btn-icon text-danger" onclick="Cart.remove('${item.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
        this.updateTotals();
    },

    updateTotals: function() {
        const subtotalEl = document.getElementById('cartSubtotal');
        const taxEl = document.getElementById('cartTax');
        const totalEl = document.getElementById('cartGrandTotal');
        const countEl = document.getElementById('cartCount');

        if (subtotalEl) subtotalEl.textContent = `Rp ${AppData.formatRupiah(this.subtotal)}`;
        if (taxEl) taxEl.textContent = `Rp 0`;
        if (totalEl) totalEl.textContent = `Rp ${AppData.formatRupiah(this.total)}`;

        if (countEl) {
            const totalItems = this.items.reduce((sum, i) => sum + i.qty, 0);
            countEl.textContent = totalItems + ' item';
        }
    }
};