/**
 * MODAL COMPONENT - HoS Cellular
 */

const Modal = {
    initialized: false,

    init: function() {
        if (this.initialized) return;
        this.initialized = true;
        this.renderAllModals();
    },

    renderAllModals: function() {
        const container = document.getElementById('modalContainer');
        if (!container) return;

        container.innerHTML = `
            <!-- Confirm Modal -->
            <div class="modal" id="confirmModal">
                <div class="modal-content" style="max-width:400px;">
                    <div class="modal-header">
                        <h3 id="confirmTitle">Konfirmasi</h3>
                        <button class="modal-close" onclick="Modal.close('confirmModal')">&times;</button>
                    </div>
                    <div class="modal-body" id="confirmBody">
                        <p id="confirmMessage">Apakah Anda yakin?</p>
                        <div style="display:flex;gap:12px;margin-top:20px;justify-content:flex-end;">
                            <button class="btn-secondary" id="confirmCancel">Batal</button>
                            <button class="btn-danger" id="confirmOk">Ya</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Preview Bluetooth Modal -->
            <div class="modal" id="previewBluetoothModal">
                <div class="modal-content" style="max-width:450px;">
                    <div class="modal-header">
                        <h3>📄 Preview Print</h3>
                        <button class="modal-close" onclick="Modal.close('previewBluetoothModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Custom Text Modal -->
            <div class="modal" id="customTextModal">
                <div class="modal-content" style="max-width:500px;">
                    <div class="modal-header">
                        <h3>Custom Teks Print</h3>
                        <button class="modal-close" onclick="Modal.close('customTextModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Change Status Modal -->
            <div class="modal" id="changeStatusModal">
                <div class="modal-content" style="max-width:500px;">
                    <div class="modal-header">
                        <h3>Ubah Status Service</h3>
                        <button class="modal-close" onclick="Modal.close('changeStatusModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Edit Service Modal -->
            <div class="modal" id="editServiceModal">
                <div class="modal-content" style="max-width:700px;">
                    <div class="modal-header">
                        <h3>Edit Service</h3>
                        <button class="modal-close" onclick="Modal.close('editServiceModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Printer Settings Modal -->
            <div class="modal" id="printerSettingsModal">
                <div class="modal-content" style="max-width:500px;">
                    <div class="modal-header">
                        <h3>Pengaturan Print</h3>
                        <button class="modal-close" onclick="Modal.close('printerSettingsModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- View Customer Modal -->
            <div class="modal" id="viewCustomerModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Detail Customer</h3>
                        <button class="modal-close" onclick="Modal.close('viewCustomerModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Edit Customer Modal -->
            <div class="modal" id="editCustomerModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Edit Customer</h3>
                        <button class="modal-close" onclick="Modal.close('editCustomerModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Add Customer Modal -->
            <div class="modal" id="addCustomerModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Tambah Customer Baru</h3>
                        <button class="modal-close" onclick="Modal.close('addCustomerModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Service Modal -->
            <div class="modal" id="serviceModal">
                <div class="modal-content" style="max-width:700px;">
                    <div class="modal-header">
                        <h3>Service HP Baru</h3>
                        <button class="modal-close" onclick="Modal.close('serviceModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Service Detail Modal -->
            <div class="modal" id="serviceDetailModal">
                <div class="modal-content" style="max-width:700px;">
                    <div class="modal-header">
                        <h3>Detail Service</h3>
                        <button class="modal-close" onclick="Modal.close('serviceDetailModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Product Modal -->
            <div class="modal" id="productModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Tambah Produk Baru</h3>
                        <button class="modal-close" onclick="Modal.close('productModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Edit Product Modal -->
            <div class="modal" id="editProductModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Edit Produk</h3>
                        <button class="modal-close" onclick="Modal.close('editProductModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Transaction Modal -->
            <div class="modal" id="transactionModal">
                <div class="modal-content" style="max-width:800px;">
                    <div class="modal-header">
                        <h3>Transaksi Baru</h3>
                        <button class="modal-close" onclick="Modal.close('transactionModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- View Transaction Modal -->
            <div class="modal" id="viewTransactionModal">
                <div class="modal-content" style="max-width:700px;">
                    <div class="modal-header">
                        <h3>Detail Transaksi</h3>
                        <button class="modal-close" onclick="Modal.close('viewTransactionModal')">&times;</button>
                    </div>
                    <div class="modal-body"></div>
                </div>
            </div>

            <!-- Receipt Modal -->
            <div class="modal" id="receiptModal">
                <div class="modal-content" style="max-width:400px;">
                    <div class="modal-header">
                        <h3>Nota Pembayaran</h3>
                        <button class="modal-close" onclick="Modal.close('receiptModal')">&times;</button>
                    </div>
                    <div class="modal-body receipt-body"></div>
                    <div class="receipt-actions">
                        <button class="btn-primary" onclick="TransactionsPage.printReceipt()">
                            <i class="fas fa-print"></i> Cetak Nota
                        </button>
                        <button class="btn-secondary" onclick="Modal.close('receiptModal')">Tutup</button>
                    </div>
                </div>
            </div>
        `;
    },

    open: function(id) {
        const modal = document.getElementById(id);
        if (!modal) {
            console.warn('Modal not found:', id);
            return;
        }
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    },

    close: function(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
    },

    closeAll: function() {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    },

    setContent: function(id, content) {
        const modal = document.getElementById(id);
        if (!modal) return;
        const body = modal.querySelector('.modal-body');
        if (body) body.innerHTML = content;
    },

    setTitle: function(id, title) {
        const modal = document.getElementById(id);
        if (!modal) return;
        const header = modal.querySelector('.modal-header h3');
        if (header) header.textContent = title;
    },

    toast: function(message, type = 'success', duration = 3000) {
        const oldToast = document.querySelector('.toast');
        if (oldToast) oldToast.remove();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div style="display:flex;align-items:center;gap:12px;">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-times-circle' : type === 'warning' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    confirm: function(options) {
        return new Promise((resolve) => {
            const { title = 'Konfirmasi', message = 'Apakah Anda yakin?', confirmText = 'Ya', cancelText = 'Batal', confirmClass = 'btn-danger' } = options;

            const modal = document.getElementById('confirmModal');
            if (!modal) {
                resolve(false);
                return;
            }

            document.getElementById('confirmTitle').textContent = title;
            document.getElementById('confirmMessage').textContent = message;
            const okBtn = document.getElementById('confirmOk');
            okBtn.textContent = confirmText;
            okBtn.className = confirmClass;
            document.getElementById('confirmCancel').textContent = cancelText;

            const handleOk = () => {
                Modal.close('confirmModal');
                cleanup();
                resolve(true);
            };
            const handleCancel = () => {
                Modal.close('confirmModal');
                cleanup();
                resolve(false);
            };
            const cleanup = () => {
                okBtn.removeEventListener('click', handleOk);
                document.getElementById('confirmCancel').removeEventListener('click', handleCancel);
            };

            okBtn.addEventListener('click', handleOk);
            document.getElementById('confirmCancel').addEventListener('click', handleCancel);

            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    Modal.close('confirmModal');
                    cleanup();
                    resolve(false);
                }
            });

            Modal.open('confirmModal');
        });
    }
};