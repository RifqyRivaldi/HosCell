/**
 * PRODUCTS PAGE - HoS Cellular
 */

const ProductsPage = {
    render: function() {
        const products = AppData.products || [];
        
        if (products.length === 0) {
            return `
                <div class="page">
                    <div class="page-header">
                        <h2>Manajemen Produk</h2>
                        <button class="btn-primary" onclick="ProductsPage.showAddModal()">
                            <i class="fas fa-plus"></i> Tambah Produk
                        </button>
                    </div>
                    <div class="empty-state">
                        <i class="fas fa-box"></i>
                        <h3>Belum Ada Produk</h3>
                        <p>Mulai tambahkan produk</p>
                        <button class="btn-primary" onclick="ProductsPage.showAddModal()" style="margin-top:12px;">
                            <i class="fas fa-plus"></i> Tambah Produk
                        </button>
                    </div>
                </div>
            `;
        }

        let rows = products.map(p => `
            <tr>
                <td><strong>${p.id}</strong></td>
                <td>${p.name}</td>
                <td><span class="status-badge info">${p.category}</span></td>
                <td>Rp ${AppData.formatRupiah(p.price)}</td>
                <td>
                    <span class="stock-badge ${p.stock <= 5 ? 'status-badge danger' : ''}">
                        ${p.stock} ${p.unit || 'unit'}
                    </span>
                </td>
                <td>
                    <div class="actions">
                        <button class="btn-icon text-success" onclick="ProductsPage.edit('${p.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon text-danger" onclick="ProductsPage.delete('${p.id}')" title="Hapus">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        return `
            <div class="page">
                <div class="page-header">
                    <h2>Manajemen Produk</h2>
                    <div style="display:flex;gap:12px;flex-wrap:wrap;">
                        <button class="btn-primary" onclick="ProductsPage.showAddModal()">
                            <i class="fas fa-plus"></i> Tambah Produk
                        </button>
                        <button class="btn-secondary" onclick="location.reload()">
                            <i class="fas fa-sync"></i> Refresh
                        </button>
                    </div>
                </div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Kode</th>
                                <th>Nama Produk</th>
                                <th>Kategori</th>
                                <th>Harga</th>
                                <th>Stok</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    },

    edit: function(id) {
        const product = AppData.getProductById(id);
        if (!product) {
            Modal.toast('Produk tidak ditemukan', 'error');
            return;
        }

        const content = `
            <form id="editProductForm">
                <input type="hidden" id="editProdId" value="${product.id}">
                <div class="form-group">
                    <label>Nama Produk <span class="required">*</span></label>
                    <input type="text" class="form-control" id="editProdName" value="${product.name}" required>
                </div>
                <div class="form-group">
                    <label>Kategori</label>
                    <select class="form-control" id="editProdCategory">
                        <option value="Smartphone" ${product.category === 'Smartphone' ? 'selected' : ''}>Smartphone</option>
                        <option value="Aksesoris" ${product.category === 'Aksesoris' ? 'selected' : ''}>Aksesoris</option>
                        <option value="Tablet" ${product.category === 'Tablet' ? 'selected' : ''}>Tablet</option>
                        <option value="Laptop" ${product.category === 'Laptop' ? 'selected' : ''}>Laptop</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Harga <span class="required">*</span></label>
                        <input type="number" class="form-control" id="editProdPrice" value="${product.price}" required>
                    </div>
                    <div class="form-group">
                        <label>Stok <span class="required">*</span></label>
                        <input type="number" class="form-control" id="editProdStock" value="${product.stock}" required>
                    </div>
                </div>
                <button type="submit" class="btn-primary" style="width:100%;margin-top:16px;">
                    <i class="fas fa-save"></i> Update Produk
                </button>
            </form>
        `;

        Modal.setContent('editProductModal', content);
        Modal.setTitle('editProductModal', 'Edit Produk');
        Modal.open('editProductModal');

        const form = document.getElementById('editProductForm');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = document.getElementById('editProdName').value;
                const category = document.getElementById('editProdCategory').value;
                const price = parseInt(document.getElementById('editProdPrice').value);
                const stock = parseInt(document.getElementById('editProdStock').value);

                const index = AppData.products.findIndex(p => p.id === id);
                if (index !== -1) {
                    AppData.products[index] = { ...AppData.products[index], name, category, price, stock };
                    saveData(AppData);
                    Modal.toast('Produk berhasil diupdate!', 'success');
                    Modal.close('editProductModal');
                    App.loadPage('products');
                }
            });
        }
    },

    delete: async function(id) {
        const product = AppData.getProductById(id);
        if (!product) return;

        const confirmed = await Modal.confirm({
            title: 'Hapus Produk',
            message: `Yakin ingin menghapus produk "${product.name}"?`,
            confirmText: 'Hapus',
            cancelText: 'Batal'
        });

        if (confirmed) {
            AppData.products = AppData.products.filter(p => p.id !== id);
            saveData(AppData);
            Modal.toast('Produk berhasil dihapus!', 'success');
            App.loadPage('products');
        }
    },

    showAddModal: function() {
        const content = `
            <form id="addProductForm">
                <div class="form-group">
                    <label>Nama Produk <span class="required">*</span></label>
                    <input type="text" class="form-control" id="addProdName" placeholder="Masukkan nama produk" required>
                </div>
                <div class="form-group">
                    <label>Kategori</label>
                    <select class="form-control" id="addProdCategory">
                        <option>Smartphone</option>
                        <option>Aksesoris</option>
                        <option>Tablet</option>
                        <option>Laptop</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Harga <span class="required">*</span></label>
                        <input type="number" class="form-control" id="addProdPrice" placeholder="Masukkan harga" required>
                    </div>
                    <div class="form-group">
                        <label>Stok <span class="required">*</span></label>
                        <input type="number" class="form-control" id="addProdStock" placeholder="Masukkan stok" required>
                    </div>
                </div>
                <button type="submit" class="btn-primary" style="width:100%;margin-top:16px;">
                    <i class="fas fa-save"></i> Simpan Produk
                </button>
            </form>
        `;

        Modal.setContent('productModal', content);
        Modal.setTitle('productModal', 'Tambah Produk Baru');
        Modal.open('productModal');

        const form = document.getElementById('addProductForm');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = document.getElementById('addProdName').value;
                const category = document.getElementById('addProdCategory').value;
                const price = parseInt(document.getElementById('addProdPrice').value);
                const stock = parseInt(document.getElementById('addProdStock').value);

                const newProduct = {
                    id: AppData.getNextId('PRD', AppData.products),
                    name,
                    category,
                    price,
                    stock,
                    unit: 'unit'
                };

                AppData.products.push(newProduct);
                saveData(AppData);
                Modal.toast('Produk berhasil ditambahkan!', 'success');
                Modal.close('productModal');
                App.loadPage('products');
            });
        }
    }
};