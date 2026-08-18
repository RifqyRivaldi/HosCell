/**
 * CUSTOMER PAGE - HoS Cellular
 */

const CustomerPage = {
    render: function() {
        // Gunakan AppData (sudah Proxy)
        const customers = AppData.customers || [];
        
        if (customers.length === 0) {
            return `
                <div class="page">
                    <div class="page-header">
                        <h2>Data Customer</h2>
                        <button class="btn-primary" onclick="CustomerPage.showAddModal()">
                            <i class="fas fa-plus"></i> Tambah Customer
                        </button>
                    </div>
                    <div class="empty-state">
                        <i class="fas fa-users"></i>
                        <h3>Belum Ada Customer</h3>
                        <p>Mulai tambahkan data customer</p>
                        <button class="btn-primary" onclick="CustomerPage.showAddModal()" style="margin-top:12px;">
                            <i class="fas fa-plus"></i> Tambah Customer
                        </button>
                    </div>
                </div>
            `;
        }

        let rows = customers.map(c => `
            <tr>
                <td><strong>${c.id}</strong></td>
                <td>${c.name}</td>
                <td>${c.phone}</td>
                <td>${c.address}</td>
                <td>Rp ${AppData.formatRupiah(c.total)}</td>
                <td>${AppData.formatDate(c.joinDate)}</td>
                <td>
                    <div class="actions">
                        <button class="btn-icon text-primary" onclick="CustomerPage.view('${c.id}')" title="Lihat">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon text-success" onclick="CustomerPage.edit('${c.id}')" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon text-danger" onclick="CustomerPage.delete('${c.id}')" title="Hapus">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        return `
            <div class="page">
                <div class="page-header">
                    <h2>Data Customer</h2>
                    <div style="display:flex;gap:12px;flex-wrap:wrap;">
                        <button class="btn-primary" onclick="CustomerPage.showAddModal()">
                            <i class="fas fa-plus"></i> Tambah Customer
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
                                <th>ID</th>
                                <th>Nama</th>
                                <th>No. HP</th>
                                <th>Alamat</th>
                                <th>Total Belanja</th>
                                <th>Bergabung</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    },

    view: function(id) {
        const customer = AppData.getCustomerById(id);
        if (!customer) {
            Modal.toast('Customer tidak ditemukan', 'error');
            return;
        }

        const transactions = AppData.transactions.filter(t => t.customer === customer.name);
        let historyHtml = transactions.length === 0
            ? '<p style="color:var(--gray);">Belum ada transaksi</p>'
            : transactions.map(t => `
                <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #eee;font-size:13px;">
                    <span>${t.id}</span>
                    <span>Rp ${AppData.formatRupiah(t.total)}</span>
                    <span style="color:var(--gray);">${t.date}</span>
                </div>
            `).join('');

        const content = `
            <div class="service-detail-item"><span class="label">ID</span><span><strong>${customer.id}</strong></span></div>
            <div class="service-detail-item"><span class="label">Nama</span><span><strong>${customer.name}</strong></span></div>
            <div class="service-detail-item"><span class="label">No. Telepon</span><span>${customer.phone}</span></div>
            <div class="service-detail-item"><span class="label">Alamat</span><span>${customer.address}</span></div>
            <div class="service-detail-item"><span class="label">Total Belanja</span><span><strong>Rp ${AppData.formatRupiah(customer.total)}</strong></span></div>
            <div class="service-detail-item"><span class="label">Bergabung</span><span>${AppData.formatDate(customer.joinDate)}</span></div>
            <div style="margin-top:16px;">
                <h4>Riwayat Transaksi</h4>
                ${historyHtml}
            </div>
            <div style="margin-top:20px;">
                <button class="btn-secondary" onclick="Modal.close('viewCustomerModal')">Tutup</button>
            </div>
        `;

        Modal.setContent('viewCustomerModal', content);
        Modal.setTitle('viewCustomerModal', 'Detail Customer');
        Modal.open('viewCustomerModal');
    },

    edit: function(id) {
        const customer = AppData.getCustomerById(id);
        if (!customer) {
            Modal.toast('Customer tidak ditemukan', 'error');
            return;
        }

        const content = `
            <form id="editCustomerForm">
                <input type="hidden" id="editCustId" value="${customer.id}">
                <div class="form-group">
                    <label>Nama Lengkap <span class="required">*</span></label>
                    <input type="text" class="form-control" id="editCustName" value="${customer.name}" required>
                </div>
                <div class="form-group">
                    <label>No. Telepon <span class="required">*</span></label>
                    <input type="tel" class="form-control" id="editCustPhone" value="${customer.phone}" required>
                </div>
                <div class="form-group">
                    <label>Alamat</label>
                    <textarea class="form-control" id="editCustAddress" rows="3">${customer.address}</textarea>
                </div>
                <button type="submit" class="btn-primary" style="width:100%;margin-top:16px;">
                    <i class="fas fa-save"></i> Update Customer
                </button>
            </form>
        `;

        Modal.setContent('editCustomerModal', content);
        Modal.setTitle('editCustomerModal', 'Edit Customer');
        Modal.open('editCustomerModal');

        const form = document.getElementById('editCustomerForm');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = document.getElementById('editCustName').value;
                const phone = document.getElementById('editCustPhone').value;
                const address = document.getElementById('editCustAddress').value;

                const index = AppData.customers.findIndex(c => c.id === id);
                if (index !== -1) {
                    AppData.customers[index] = { ...AppData.customers[index], name, phone, address };
                    saveData(AppData);
                    Modal.toast('Customer berhasil diupdate!', 'success');
                    Modal.close('editCustomerModal');
                    App.loadPage('customer');
                }
            });
        }
    },

    delete: async function(id) {
        const customer = AppData.getCustomerById(id);
        if (!customer) return;

        const confirmed = await Modal.confirm({
            title: 'Hapus Customer',
            message: `Yakin ingin menghapus customer "${customer.name}"?`,
            confirmText: 'Hapus',
            cancelText: 'Batal'
        });

        if (confirmed) {
            AppData.customers = AppData.customers.filter(c => c.id !== id);
            saveData(AppData);
            Modal.toast('Customer berhasil dihapus!', 'success');
            App.loadPage('customer');
        }
    },

    showAddModal: function() {
        const content = `
            <form id="addCustomerForm">
                <div class="form-group">
                    <label>Nama Lengkap <span class="required">*</span></label>
                    <input type="text" class="form-control" id="addCustName" placeholder="Masukkan nama lengkap" required>
                </div>
                <div class="form-group">
                    <label>No. Telepon <span class="required">*</span></label>
                    <input type="tel" class="form-control" id="addCustPhone" placeholder="Masukkan no. telepon" required>
                </div>
                <div class="form-group">
                    <label>Alamat</label>
                    <textarea class="form-control" id="addCustAddress" rows="3" placeholder="Masukkan alamat lengkap"></textarea>
                </div>
                <button type="submit" class="btn-primary" style="width:100%;margin-top:16px;">
                    <i class="fas fa-save"></i> Simpan Customer
                </button>
            </form>
        `;

        Modal.setContent('addCustomerModal', content);
        Modal.setTitle('addCustomerModal', 'Tambah Customer Baru');
        Modal.open('addCustomerModal');

        const form = document.getElementById('addCustomerForm');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = document.getElementById('addCustName').value;
                const phone = document.getElementById('addCustPhone').value;
                const address = document.getElementById('addCustAddress').value;

                const newCustomer = {
                    id: AppData.getNextId('C', AppData.customers),
                    name,
                    phone,
                    address,
                    total: 0,
                    joinDate: AppData.getToday()
                };

                AppData.customers.push(newCustomer);
                saveData(AppData);
                Modal.toast('Customer berhasil ditambahkan!', 'success');
                Modal.close('addCustomerModal');
                App.loadPage('customer');
            });
        }
    }
};