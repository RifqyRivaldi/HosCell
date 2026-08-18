/**
 * TRANSACTIONS PAGE - HoS Cellular
 * Dengan fitur Hapus Transaksi, Filter & Search, Dark Mode, Nota Rata Kiri
 * Print Bluetooth dengan fallback ke print browser
 * Format harga rapi - semua kolom sejajar
 * Spasi setelah tanda `:` = 1 spasi
 */

const TransactionsPage = {
    render: function() {
        if (AppData.transactions.length === 0) {
            return `
                <div class="page">
                    <div class="page-header">
                        <h2>Transaksi Kasir</h2>
                        <div style="display:flex;gap:12px;flex-wrap:wrap;">
                            <button class="btn-secondary" onclick="TransactionsPage.connectBluetooth()" id="btnBluetooth">
                                <i class="fas fa-bluetooth"></i> <span id="bluetoothStatus">Sambungkan Printer</span>
                            </button>
                            <button class="btn-primary" onclick="TransactionsPage.showModal()">
                                <i class="fas fa-plus"></i> Transaksi Baru
                            </button>
                        </div>
                    </div>
                    <div class="empty-state">
                        <i class="fas fa-shopping-cart"></i>
                        <h3>Belum Ada Transaksi</h3>
                        <p>Mulai transaksi penjualan sekarang</p>
                        <button class="btn-primary" onclick="TransactionsPage.showModal()" style="margin-top:12px;">
                            <i class="fas fa-plus"></i> Transaksi Baru
                        </button>
                    </div>
                </div>
            `;
        }

        let items = AppData.transactions.map(t => `
            <div class="transaction-item" onclick="TransactionsPage.view('${t.id}')">
                <div class="transaction-info">
                    <span class="transaction-id">#${t.id}</span>
                    <span class="transaction-date"><i class="fas fa-calendar"></i> ${t.date}</span>
                    <span class="transaction-customer"><i class="fas fa-user"></i> ${t.customer}</span>
                </div>
                <div class="transaction-details">
                    <span class="transaction-amount">Rp ${AppData.formatRupiah(t.total)}</span>
                    <span class="status-badge ${t.status === 'Lunas' ? 'success' : 'warning'}">${t.status}</span>
                    <button class="btn-icon text-primary" onclick="event.stopPropagation(); TransactionsPage.view('${t.id}')" title="Detail">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon text-success" onclick="event.stopPropagation(); TransactionsPage.print('${t.id}')" title="Cetak (Browser)">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn-icon text-info" onclick="event.stopPropagation(); TransactionsPage.printBluetooth('${t.id}')" title="Cetak Bluetooth">
                        <i class="fas fa-bluetooth-b"></i>
                    </button>
                    <button class="btn-icon text-danger" onclick="event.stopPropagation(); TransactionsPage.deleteTransaction('${t.id}')" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        return `
            <div class="page">
                <div class="page-header">
                    <h2>Transaksi Kasir</h2>
                    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
                        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                            <input type="text" id="searchTransaction" placeholder="🔍 Cari customer..." 
                                   style="padding:8px 12px;border-radius:8px;border:1px solid #e2e8f0;font-size:14px;min-width:180px;background:var(--white);color:var(--dark);"
                                   oninput="TransactionsPage.filterTransactions()">
                            <input type="date" id="filterDate" 
                                   style="padding:8px 12px;border-radius:8px;border:1px solid #e2e8f0;font-size:14px;background:var(--white);color:var(--dark);"
                                   onchange="TransactionsPage.filterTransactions()">
                            <select id="filterStatus" onchange="TransactionsPage.filterTransactions()"
                                    style="padding:8px 12px;border-radius:8px;border:1px solid #e2e8f0;font-size:14px;background:var(--white);color:var(--dark);">
                                <option value="all">Semua Status</option>
                                <option value="Lunas">Lunas</option>
                                <option value="Pending">Pending</option>
                            </select>
                            <button class="btn-secondary" onclick="TransactionsPage.resetFilters()" 
                                    style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;background:#f1f5f9;color:#1e293b;display:flex;align-items:center;gap:4px;">
                                <i class="fas fa-times"></i> Reset
                            </button>
                        </div>
                        <button class="btn-secondary" onclick="TransactionsPage.connectBluetooth()" id="btnBluetooth">
                            <i class="fas fa-bluetooth"></i> <span id="bluetoothStatus">Sambungkan Printer</span>
                        </button>
                        <button class="btn-primary" onclick="TransactionsPage.showModal()">
                            <i class="fas fa-plus"></i> Transaksi Baru
                        </button>
                    </div>
                </div>
                <div class="transaction-grid" id="transactionGrid">
                    ${items}
                </div>
                <div id="emptyFilter" style="display:none;text-align:center;padding:40px 0;color:var(--gray);">
                    <i class="fas fa-search" style="font-size:40px;display:block;margin-bottom:12px;color:#ddd;"></i>
                    <h3>Tidak ada transaksi yang sesuai</h3>
                    <p>Coba ubah filter pencarian</p>
                </div>
            </div>
        `;
    },

    // ===== FILTER TRANSACTIONS =====
    filterTransactions: function() {
        const search = document.getElementById('searchTransaction')?.value.toLowerCase() || '';
        const date = document.getElementById('filterDate')?.value || '';
        const status = document.getElementById('filterStatus')?.value || 'all';
        
        const items = document.querySelectorAll('.transaction-item');
        let visibleCount = 0;
        
        items.forEach(item => {
            const customer = item.querySelector('.transaction-customer')?.textContent?.toLowerCase() || '';
            const id = item.querySelector('.transaction-id')?.textContent?.toLowerCase() || '';
            const itemStatus = item.querySelector('.status-badge')?.textContent || '';
            const itemDate = item.querySelector('.transaction-date')?.textContent?.replace(/[^0-9]/g, '') || '';
            
            let show = true;
            
            if (search && !customer.includes(search) && !id.includes(search)) {
                show = false;
            }
            
            if (date && !itemDate.includes(date.replace(/-/g, ''))) {
                show = false;
            }
            
            if (status !== 'all' && itemStatus !== status) {
                show = false;
            }
            
            item.style.display = show ? '' : 'none';
            if (show) visibleCount++;
        });
        
        const emptyEl = document.getElementById('emptyFilter');
        if (emptyEl) {
            emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    },

    // ===== RESET FILTERS =====
    resetFilters: function() {
        const searchInput = document.getElementById('searchTransaction');
        const dateInput = document.getElementById('filterDate');
        const statusSelect = document.getElementById('filterStatus');
        
        if (searchInput) searchInput.value = '';
        if (dateInput) dateInput.value = '';
        if (statusSelect) statusSelect.value = 'all';
        
        this.filterTransactions();
    },

    // ===== CONNECT BLUETOOTH =====
    connectBluetooth: async function() {
        const statusEl = document.getElementById('bluetoothStatus');
        
        if (!BluetoothPrinter || !BluetoothPrinter.isSupported) {
            Modal.toast('Browser tidak mendukung Web Bluetooth. Gunakan Chrome/Edge.', 'error');
            return;
        }

        if (BluetoothPrinter.isConnected) {
            const confirm = await Modal.confirm({
                title: 'Printer Bluetooth',
                message: 'Printer sudah terhubung. Ingin memutuskan koneksi?',
                confirmText: 'Ya, Putuskan',
                cancelText: 'Batal'
            });
            if (confirm) {
                BluetoothPrinter.disconnect();
                if (statusEl) statusEl.textContent = 'Sambungkan Printer';
                document.getElementById('btnBluetooth')?.classList.remove('btn-success');
                document.getElementById('btnBluetooth')?.classList.add('btn-secondary');
            }
            return;
        }

        statusEl.textContent = 'Menghubungkan...';
        const connected = await BluetoothPrinter.connect();
        
        if (connected) {
            statusEl.textContent = 'Printer Terhubung ✓';
            document.getElementById('btnBluetooth')?.classList.remove('btn-secondary');
            document.getElementById('btnBluetooth')?.classList.add('btn-success');
            Modal.toast('Printer Bluetooth siap digunakan!', 'success');
        } else {
            statusEl.textContent = 'Sambungkan Printer';
        }
    },

    // ===== PRINT BLUETOOTH DENGAN FALLBACK =====
    printBluetooth: async function(id) {
        const trans = AppData.getTransactionById(id);
        if (!trans) {
            Modal.toast('Transaksi tidak ditemukan', 'error');
            return;
        }

        if (!BluetoothPrinter.isConnected) {
            const confirmPrint = await Modal.confirm({
                title: 'Printer Tidak Terhubung',
                message: 'Printer Bluetooth tidak terhubung. Ingin mencetak melalui Browser?',
                confirmText: 'Cetak Browser',
                cancelText: 'Batal',
                confirmClass: 'btn-primary'
            });
            
            if (confirmPrint) {
                this.print(id);
                return;
            }
            return;
        }

        let text = this.buildReceiptText(trans);
        
        const success = await BluetoothPrinter.print(text);
        
        if (success) {
            Modal.toast(`Nota ${trans.id} berhasil dikirim ke printer!`, 'success');
        } else {
            const confirmPrint = await Modal.confirm({
                title: 'Print Bluetooth Gagal',
                message: 'Gagal mencetak via Bluetooth. Ingin mencetak melalui Browser?',
                confirmText: 'Cetak Browser',
                cancelText: 'Batal',
                confirmClass: 'btn-primary'
            });
            
            if (confirmPrint) {
                this.print(id);
            }
        }
    },

    // ===== FORMAT RUPIAH =====
    formatRupiah: function(amount) {
        if (!amount) return '0';
        return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    },

    // ===== BUILD RECEIPT TEXT UNTUK BLUETOOTH (RAPI - SEMUA SEJAJAR) =====
    buildReceiptText: function(trans) {
        var text = '';
        var maxWidth = 32;
        var line = '--------------------------------';
        
        // ===== HEADER (TENGAH) =====
        var storeName = 'HOS CELLULAR';
        var bigName = storeName.split('').join(' ');
        var namePadding = Math.max(0, (maxWidth - bigName.length) / 2);
        var nameSpaces = ' '.repeat(Math.floor(namePadding));
        text += '\n';
        text += nameSpaces + bigName + '\n';
        text += '\n';
        
        var storeAddress = 'Mejayan - Caruban';
        var addrPadding = Math.max(0, (maxWidth - storeAddress.length) / 2);
        var addrSpaces = ' '.repeat(Math.floor(addrPadding));
        text += addrSpaces + storeAddress + '\n';
        
        var storePhone = '085649174800';
        var phonePadding = Math.max(0, (maxWidth - storePhone.length) / 2);
        var phoneSpaces = ' '.repeat(Math.floor(phonePadding));
        text += phoneSpaces + storePhone + '\n';
        text += '\n';
        
        var title = '--- NOTA TRANSAKSI ---';
        var titlePadding = Math.max(0, (maxWidth - title.length) / 2);
        var titleSpaces = ' '.repeat(Math.floor(titlePadding));
        text += titleSpaces + title + '\n';
        text += line + '\n';
        
        // ===== INFORMASI - LEBAR KOLOM KIRI 12 KARAKTER =====
        var labelWidth = 12;
        text += this.padRight('No.Invoice', labelWidth) + ': ' + trans.id + '\n';
        text += this.padRight('Tanggal', labelWidth) + ': ' + trans.date + '\n';
        text += this.padRight('Customer', labelWidth) + ': ' + trans.customer + '\n';
        text += this.padRight('Kasir', labelWidth) + ': ' + (trans.cashier || 'Admin') + '\n';
        text += this.padRight('Status', labelWidth) + ': ' + trans.status + '\n';
        text += line + '\n';
        
        // ===== ITEMS (RAPI - NAMA KIRI, HARGA KANAN) =====
        var items = trans.items || [];
        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            var totalItem = item.price * item.qty;
            var name = item.product;
            
            var priceStr = 'Rp' + this.formatRupiah(totalItem);
            
            var maxNameLen = 20;
            var displayName = name.length > maxNameLen ? name.substring(0, maxNameLen - 3) + '...' : name;
            
            // Hitung padding agar harga rata kanan
            var padding = maxWidth - displayName.length - priceStr.length - 2;
            var spaces = ' '.repeat(padding > 0 ? padding : 1);
            
            text += displayName + spaces + priceStr + '\n';
            text += '  x' + item.qty + '\n';
        }
        
        text += line + '\n';
        
        // ===== TOTAL - LEBAR KOLOM KIRI 8 KARAKTER =====
        var totalStr = 'Rp' + this.formatRupiah(trans.total);
        var totalPadding = maxWidth - 8 - totalStr.length - 2;
        var totalSpaces = ' '.repeat(totalPadding > 0 ? totalPadding : 1);
        text += 'TOTAL   ' + ': ' + totalSpaces + totalStr + '\n';
        text += line + '\n';
        
        // ===== PEMBAYARAN - LEBAR KOLOM KIRI 8 KARAKTER =====
        text += 'Metode  ' + ': ' + trans.payment + '\n';
        
        var cashStr = 'Rp' + this.formatRupiah(trans.cash);
        var cashPadding = maxWidth - 8 - cashStr.length - 2;
        var cashSpaces = ' '.repeat(cashPadding > 0 ? cashPadding : 1);
        text += 'Bayar   ' + ': ' + cashSpaces + cashStr + '\n';
        
        var changeStr = 'Rp' + this.formatRupiah(trans.change);
        var changePadding = maxWidth - 8 - changeStr.length - 2;
        var changeSpaces = ' '.repeat(changePadding > 0 ? changePadding : 1);
        text += 'Kembali ' + ': ' + changeSpaces + changeStr + '\n';
        text += line + '\n';
        
        // ===== KETERANGAN =====
        text += '1. Barang yang sudah dibeli tidak dapat\n';
        text += '   ditukar atau dikembalikan.\n';
        text += '2. Simpan nota sebagai bukti pembelian.\n';
        text += '\n';
        
        // ===== TERIMA KASIH (TENGAH) =====
        var thankYou = '--- TERIMA KASIH ---';
        var thankYouPadding = Math.max(0, (maxWidth - thankYou.length) / 2);
        var thankYouSpaces = ' '.repeat(Math.floor(thankYouPadding));
        text += thankYouSpaces + thankYou + '\n';
        text += '\n';
        text += '\n';
        text += '\n';

        return text;
    },

    // ===== PAD RIGHT =====
    padRight: function(str, length) {
        if (str.length >= length) return str;
        return str + ' '.repeat(length - str.length);
    },

    // ===== DELETE TRANSACTION =====
    deleteTransaction: async function(id) {
        const trans = AppData.getTransactionById(id);
        if (!trans) {
            Modal.toast('Transaksi tidak ditemukan', 'error');
            return;
        }

        const confirmed = await Modal.confirm({
            title: 'Hapus Transaksi',
            message: `Yakin ingin menghapus transaksi "${trans.id}" untuk customer "${trans.customer}" dengan total Rp ${AppData.formatRupiah(trans.total)}?`,
            confirmText: 'Ya, Hapus',
            cancelText: 'Batal',
            confirmClass: 'btn-danger'
        });

        if (confirmed) {
            trans.items.forEach(item => {
                const product = AppData.products.find(p => p.name === item.product);
                if (product) {
                    product.stock += item.qty;
                }
            });

            const customerData = AppData.customers.find(c => c.name === trans.customer);
            if (customerData) {
                customerData.total -= trans.total;
                if (customerData.total < 0) customerData.total = 0;
            }

            AppData.transactions = AppData.transactions.filter(t => t.id !== id);
            saveData(AppData);
            
            Modal.toast('Transaksi berhasil dihapus!', 'success');
            App.loadPage('transactions');
        }
    },

    // ===== VIEW TRANSACTION =====
    view: function(id) {
        const trans = AppData.getTransactionById(id);
        if (!trans) {
            Modal.toast('Transaksi tidak ditemukan', 'error');
            return;
        }

        let itemsHtml = trans.items.map(item => `
            <tr>
                <td>${item.product}</td>
                <td>${item.qty}</td>
                <td>Rp ${AppData.formatRupiah(item.price)}</td>
                <td>Rp ${AppData.formatRupiah(item.price * item.qty)}</td>
            </tr>
        `).join('');

        const content = `
            <div style="margin-bottom:16px;">
                <div class="service-detail-item"><span class="label">No. Invoice</span><span><strong>${trans.id}</strong></span></div>
                <div class="service-detail-item"><span class="label">Customer</span><span><strong>${trans.customer}</strong></span></div>
                <div class="service-detail-item"><span class="label">Tanggal</span><span>${trans.date}</span></div>
                <div class="service-detail-item"><span class="label">Kasir</span><span>${trans.cashier || 'Admin'}</span></div>
                <div class="service-detail-item"><span class="label">Status</span>
                    <span><span class="status-badge ${trans.status === 'Lunas' ? 'success' : 'warning'}">${trans.status}</span></span>
                </div>
            </div>
            <h4>Detail Produk</h4>
            <div class="table-container">
                <table>
                    <thead><tr><th>Produk</th><th>Qty</th><th>Harga</th><th>Subtotal</th></tr></thead>
                    <tbody>${itemsHtml}</tbody>
                </table>
            </div>
            <div style="margin-top:16px;">
                <div class="total-row"><span>Subtotal</span><span>Rp ${AppData.formatRupiah(trans.subtotal)}</span></div>
                <div class="total-row grand-total"><span>Grand Total</span><span>Rp ${AppData.formatRupiah(trans.total)}</span></div>
                <div class="total-row"><span>Metode Bayar</span><span>${trans.payment}</span></div>
                <div class="total-row"><span>Bayar</span><span>Rp ${AppData.formatRupiah(trans.cash)}</span></div>
                <div class="total-row"><span>Kembalian</span><span>Rp ${AppData.formatRupiah(trans.change)}</span></div>
            </div>
            <div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap;">
                <button class="btn-primary" onclick="TransactionsPage.print('${trans.id}')">
                    <i class="fas fa-print"></i> Cetak (Browser)
                </button>
                <button class="btn-success" onclick="TransactionsPage.printBluetooth('${trans.id}')">
                    <i class="fas fa-bluetooth-b"></i> Cetak Bluetooth
                </button>
                <button class="btn-danger" onclick="TransactionsPage.deleteTransaction('${trans.id}')">
                    <i class="fas fa-trash"></i> Hapus Transaksi
                </button>
                <button class="btn-secondary" onclick="Modal.close('viewTransactionModal')">Tutup</button>
            </div>
        `;

        Modal.setContent('viewTransactionModal', content);
        Modal.setTitle('viewTransactionModal', 'Detail Transaksi');
        Modal.open('viewTransactionModal');
    },

    // ===== PRINT (BROWSER) =====
    print: function(id) {
        const trans = AppData.getTransactionById(id);
        if (!trans) return;

        const content = this.createReceiptLeftAlign({
            invoiceId: trans.id,
            customer: trans.customer,
            date: trans.date,
            items: trans.items,
            subtotal: trans.subtotal,
            tax: 0,
            total: trans.total,
            payment: trans.payment,
            cash: trans.cash,
            change: trans.change,
            status: trans.status,
            cashier: trans.cashier || 'Admin'
        });

        Printer.print(content, { title: `Nota ${trans.id}` });
    },

    // ===== CREATE RECEIPT RATA KIRI + HEADER/FOOTER TENGAH =====
    createReceiptLeftAlign: function(data) {
        const settings = Printer.settings;
        const { invoiceId, customer, date, items, subtotal, total, payment, cash, change, status, cashier = 'Admin' } = data;

        let itemsHtml = items.map(item => {
            const totalItem = item.price * item.qty;
            const name = item.product.length > 22 ? item.product.substring(0, 20) + '..' : item.product;
            const priceStr = 'Rp ' + AppData.formatRupiah(totalItem);
            const padding = 30 - name.length - priceStr.length;
            const spaces = ' '.repeat(padding > 0 ? padding : 2);
            return `
                <div style="display:flex;justify-content:space-between;padding:1px 0;font-size:9px;width:100%;">
                    <span style="text-align:left;">${name} x${item.qty}</span>
                    <span style="text-align:right;">${priceStr}</span>
                </div>
            `;
        }).join('');

        const statusClass = status === 'Lunas' ? 'status-success' : 'status-warning';

        let headerHtml = '';
        const logoUrl = settings.logoUrl || '';
        if (logoUrl) {
            headerHtml = `
                <div style="text-align:center;margin-bottom:6px;width:100%;">
                    <img src="${logoUrl}" style="max-width:45px;height:auto;" onerror="this.style.display='none'">
                    <div style="font-size:13px;font-weight:700;margin:2px 0 1px 0;">${settings.storeName}</div>
                    <div style="font-size:9px;color:#666;">${settings.storePhone}</div>
                    <div style="font-size:8px;color:#999;">${settings.storeAddress}</div>
                </div>
            `;
        } else {
            headerHtml = `
                <div style="text-align:center;margin-bottom:6px;width:100%;">
                    <div style="font-size:15px;font-weight:700;">${settings.storeName}</div>
                    <div style="font-size:9px;color:#666;">${settings.storePhone}</div>
                    <div style="font-size:8px;color:#999;">${settings.storeAddress}</div>
                </div>
            `;
        }

        return `
            ${headerHtml}
            <div style="border-top:1px dashed #999;margin:4px 0;width:100%;"></div>
            
            <div style="font-size:8px;text-align:left;width:100%;">
                <div style="display:flex;justify-content:space-between;padding:1px 0;">
                    <span>No.Invoice</span>
                    <span>${invoiceId}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:1px 0;">
                    <span>Tanggal</span>
                    <span>${date}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:1px 0;">
                    <span>Customer</span>
                    <span>${customer.length > 18 ? customer.substring(0, 16) + '..' : customer}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:1px 0;">
                    <span>Kasir</span>
                    <span>${cashier}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:1px 0;">
                    <span>Status</span>
                    <span><span class="status-badge ${statusClass}" style="font-size:7px;padding:1px 5px;">${status}</span></span>
                </div>
            </div>
            
            <div style="border-top:1px dashed #999;margin:4px 0;width:100%;"></div>
            
            <div style="font-size:9px;text-align:left;width:100%;">
                ${itemsHtml}
            </div>
            
            <div style="border-top:1px dashed #999;margin:4px 0;width:100%;"></div>
            
            <div style="font-size:9px;text-align:left;width:100%;">
                <div style="display:flex;justify-content:space-between;padding:1px 0;font-weight:bold;">
                    <span>TOTAL</span>
                    <span>Rp ${AppData.formatRupiah(total)}</span>
                </div>
            </div>
            
            <div style="border-top:1px dashed #999;margin:4px 0;width:100%;"></div>
            
            <div style="font-size:8px;text-align:left;width:100%;">
                <div style="display:flex;justify-content:space-between;padding:1px 0;">
                    <span>Metode Bayar</span>
                    <span>${payment}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:1px 0;">
                    <span>Bayar</span>
                    <span>Rp ${AppData.formatRupiah(cash)}</span>
                </div>
                <div style="display:flex;justify-content:space-between;padding:1px 0;">
                    <span>Kembalian</span>
                    <span>Rp ${AppData.formatRupiah(change)}</span>
                </div>
            </div>
            
            <div style="border-top:1px dashed #999;margin:4px 0;width:100%;"></div>
            
            <div style="text-align:center;font-size:7px;color:#666;margin-top:4px;width:100%;">
                ${settings.footerText || 'Terima kasih atas kunjungan Anda!'}<br>
                ${new Date().toLocaleString('id-ID')}
            </div>
        `;
    },

    // ===== PRINT RECEIPT =====
    printReceipt: function() {
        const content = document.querySelector('#receiptModal .modal-body')?.innerHTML;
        if (content) {
            Printer.print(content, { title: 'Nota Pembayaran' });
        }
    },

    // ===== SHOW TRANSACTION MODAL =====
    showModal: function() {
        Cart.clear();

        const customerOptions = AppData.customers.map(c => 
            `<option value="${c.name}">${c.name}</option>`
        ).join('');

        const productOptions = AppData.products.map(p => 
            `<option value="${p.id}|${p.name}|${p.price}">${p.name} - Rp ${AppData.formatRupiah(p.price)} (Stok: ${p.stock})</option>`
        ).join('');

        const content = `
            <div class="transaction-form">
                <div class="form-row">
                    <div class="form-group">
                        <label>Customer</label>
                        <select class="form-control" id="transCustomer">
                            <option value="Walk-in Customer">Walk-in Customer</option>
                            ${customerOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Metode Pembayaran</label>
                        <select class="form-control" id="transPayment">
                            <option value="Tunai">Tunai</option>
                            <option value="Transfer">Transfer Bank</option>
                            <option value="Kartu Kredit">Kartu Kredit</option>
                            <option value="E-Wallet">E-Wallet</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Produk</label>
                        <select class="form-control" id="transProduct">
                            <option value="">Pilih Produk</option>
                            ${productOptions}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Jumlah</label>
                        <input type="number" class="form-control" id="transQty" value="1" min="1">
                    </div>
                    <div class="form-group" style="display:flex;align-items:flex-end;">
                        <button class="btn-primary" style="width:100%;" onclick="TransactionsPage.addToCart()">
                            <i class="fas fa-plus"></i> Tambah
                        </button>
                    </div>
                </div>
            </div>
            <div class="transaction-cart">
                <h4>
                    <span>Keranjang Belanja</span>
                    <span id="cartCount" style="font-size:13px;color:var(--gray);">0 item</span>
                </h4>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Produk</th>
                                <th style="width:120px;">Qty</th>
                                <th>Harga</th>
                                <th>Subtotal</th>
                                <th style="width:50px;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="cartTableBody">
                            <tr>
                                <td colspan="5" style="text-align:center;color:var(--gray);padding:32px 0;">
                                    <i class="fas fa-shopping-cart" style="font-size:32px;display:block;margin-bottom:8px;color:#ddd;"></i>
                                    Keranjang kosong
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="cart-total">
                    <div class="total-row">
                        <span>Subtotal</span>
                        <span id="cartSubtotal">Rp 0</span>
                    </div>
                    <div class="total-row">
                        <span>PPN (11%)</span>
                        <span id="cartTax">Rp 0</span>
                    </div>
                    <div class="total-row grand-total">
                        <span>Grand Total</span>
                        <span id="cartGrandTotal">Rp 0</span>
                    </div>
                    <div class="payment-actions">
                        <button class="btn-success" onclick="TransactionsPage.processPayment()">
                            <i class="fas fa-check"></i> Bayar & Cetak
                        </button>
                        <button class="btn-secondary" onclick="Cart.clear()">
                            <i class="fas fa-trash"></i> Kosongkan
                        </button>
                        ${BluetoothPrinter && BluetoothPrinter.isConnected ? `
                            <button class="btn-info" onclick="TransactionsPage.processPaymentBluetooth()">
                                <i class="fas fa-bluetooth-b"></i> Bayar & Bluetooth
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

        Modal.setContent('transactionModal', content);
        Modal.setTitle('transactionModal', 'Transaksi Baru');
        Modal.open('transactionModal');

        setTimeout(() => {
            Cart.render();
        }, 100);
    },

    // ===== ADD TO CART =====
    addToCart: function() {
        const productSelect = document.getElementById('transProduct');
        const qtyInput = document.getElementById('transQty');

        if (!productSelect || !qtyInput) return;

        const value = productSelect.value;
        if (!value) {
            Modal.toast('Silakan pilih produk terlebih dahulu', 'warning');
            return;
        }

        const qty = parseInt(qtyInput.value) || 1;
        const parts = value.split('|');
        const id = parts[0];
        const name = parts[1];
        const price = parseInt(parts[2]);

        const product = AppData.getProductById(id);
        if (product && qty > product.stock) {
            Modal.toast(`Stok tidak mencukupi! Tersisa ${product.stock} ${product.unit}`, 'error');
            return;
        }

        Cart.add({ id, name, price }, qty);
        Modal.toast(`${name} x${qty} ditambahkan ke keranjang`, 'success', 1500);
        document.getElementById('transQty').value = 1;
    },

    // ===== PROCESS PAYMENT (BROWSER) =====
    processPayment: function() {
        if (Cart.isEmpty()) {
            Modal.toast('Keranjang kosong! Silakan tambahkan produk terlebih dahulu.', 'warning');
            return;
        }

        const customerSelect = document.getElementById('transCustomer');
        const paymentSelect = document.getElementById('transPayment');
        const customer = customerSelect ? customerSelect.value : 'Walk-in Customer';
        const payment = paymentSelect ? paymentSelect.value : 'Tunai';

        const total = Cart.total;
        const cash = total;

        const trans = {
            id: AppData.getNextId('INV', AppData.transactions),
            customer: customer,
            date: AppData.formatDateTime(new Date().toISOString()),
            items: Cart.getItemsForTransaction(),
            subtotal: Cart.subtotal,
            tax: 0,
            total: Cart.total,
            payment: payment,
            cash: cash,
            change: 0,
            status: 'Lunas',
            cashier: 'Admin'
        };

        AppData.transactions.push(trans);
        saveData(AppData);

        const customerData = AppData.customers.find(c => c.name === customer);
        if (customerData) {
            customerData.total += trans.total;
            saveData(AppData);
        }

        Cart.items.forEach(cartItem => {
            const product = AppData.products.find(p => p.name === cartItem.name);
            if (product) {
                product.stock -= cartItem.qty;
                saveData(AppData);
            }
        });

        const receiptContent = this.createReceiptLeftAlign({
            invoiceId: trans.id,
            customer: trans.customer,
            date: trans.date,
            items: trans.items,
            subtotal: trans.subtotal,
            tax: 0,
            total: trans.total,
            payment: trans.payment,
            cash: trans.cash,
            change: trans.change,
            status: trans.status,
            cashier: trans.cashier
        });

        Modal.setContent('receiptModal', receiptContent);
        Modal.setTitle('receiptModal', 'Nota Pembayaran');

        Cart.clear();
        Modal.close('transactionModal');

        setTimeout(() => {
            Modal.open('receiptModal');
            Modal.toast('Transaksi berhasil!', 'success', 2000);
            App.loadPage('transactions');
        }, 300);
    },

    // ===== PROCESS PAYMENT + BLUETOOTH =====
    processPaymentBluetooth: async function() {
        if (Cart.isEmpty()) {
            Modal.toast('Keranjang kosong!', 'warning');
            return;
        }

        if (!BluetoothPrinter.isConnected) {
            Modal.toast('Printer Bluetooth belum terhubung!', 'error');
            return;
        }

        const customerSelect = document.getElementById('transCustomer');
        const paymentSelect = document.getElementById('transPayment');
        const customer = customerSelect ? customerSelect.value : 'Walk-in Customer';
        const payment = paymentSelect ? paymentSelect.value : 'Tunai';

        const total = Cart.total;
        const cash = total;

        const trans = {
            id: AppData.getNextId('INV', AppData.transactions),
            customer: customer,
            date: AppData.formatDateTime(new Date().toISOString()),
            items: Cart.getItemsForTransaction(),
            subtotal: Cart.subtotal,
            tax: 0,
            total: Cart.total,
            payment: payment,
            cash: cash,
            change: 0,
            status: 'Lunas',
            cashier: 'Admin'
        };

        AppData.transactions.push(trans);
        saveData(AppData);

        const customerData = AppData.customers.find(c => c.name === customer);
        if (customerData) {
            customerData.total += trans.total;
            saveData(AppData);
        }

        Cart.items.forEach(cartItem => {
            const product = AppData.products.find(p => p.name === cartItem.name);
            if (product) {
                product.stock -= cartItem.qty;
                saveData(AppData);
            }
        });

        const text = this.buildReceiptText(trans);
        const success = await BluetoothPrinter.print(text);

        Cart.clear();
        Modal.close('transactionModal');

        if (success) {
            Modal.toast(`Transaksi ${trans.id} berhasil & nota terkirim!`, 'success', 3000);
        } else {
            const confirmPrint = await Modal.confirm({
                title: 'Print Bluetooth Gagal',
                message: 'Gagal mencetak via Bluetooth. Ingin mencetak melalui Browser?',
                confirmText: 'Cetak Browser',
                cancelText: 'Batal',
                confirmClass: 'btn-primary'
            });
            
            if (confirmPrint) {
                const receiptContent = this.createReceiptLeftAlign({
                    invoiceId: trans.id,
                    customer: trans.customer,
                    date: trans.date,
                    items: trans.items,
                    subtotal: trans.subtotal,
                    tax: 0,
                    total: trans.total,
                    payment: trans.payment,
                    cash: trans.cash,
                    change: trans.change,
                    status: trans.status,
                    cashier: trans.cashier
                });
                Printer.print(receiptContent, { title: `Nota ${trans.id}` });
                Modal.toast('Nota dicetak melalui browser', 'success');
            } else {
                Modal.toast(`Transaksi ${trans.id} berhasil tapi gagal print`, 'warning', 3000);
            }
        }

        App.loadPage('transactions');
    }
};