/**
 * SETTINGS PAGE - HoS Cellular
 * Dengan pilihan 58mm dan 80mm
 */

const SettingsPage = {
    render: function() {
        if (typeof Printer === 'undefined') {
            return `
                <div class="page">
                    <div class="page-header">
                        <h2>Pengaturan</h2>
                    </div>
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h3>Printer Component Belum Dimuat</h3>
                        <p>Mohon refresh halaman atau periksa file printer.js</p>
                    </div>
                </div>
            `;
        }

        var settings = Printer.settings || {
            storeName: 'HoS Cellular',
            storeAddress: 'Jl. Merdeka No. 123, Jakarta',
            storePhone: '0812-3456-7890',
            storeEmail: 'info@hoscellular.com',
            footerText: 'Terima kasih atas kunjungan Anda!',
            showTax: false,
            taxRate: 0,
            paperSize: '58mm',
            fontSize: 'small',
            showLogo: true,
            logoUrl: ''
        };

        var logoPreview = settings.logoUrl ? 
            '<img src="' + settings.logoUrl + '" style="width:100%;height:100%;object-fit:contain;" alt="Logo">' :
            '<i class="fas fa-image" style="font-size:40px;color:#ddd;"></i>';

        // Pilihan ukuran kertas
        var paperSizeOptions = ['58mm', '80mm'];
        var paperSizeHtml = paperSizeOptions.map(size => `
            <option value="${size}" ${settings.paperSize === size ? 'selected' : ''}>
                ${size === '58mm' ? '58mm (Thermal Kecil)' : '80mm (Thermal Standar)'}
            </option>
        `).join('');

        var previewData = {
            invoiceId: 'INV-PREVIEW',
            customer: 'Customer Preview',
            date: new Date().toLocaleString('id-ID'),
            items: [{ product: 'iPhone 15 Pro', qty: 2, price: 12999000 }],
            subtotal: 25998000,
            tax: 0,
            total: 25998000,
            payment: 'Tunai',
            cash: 26000000,
            change: 2000,
            status: 'Lunas',
            cashier: 'Admin'
        };

        var previewContent = '';
        if (typeof Printer.createReceipt === 'function') {
            previewContent = Printer.createReceipt(previewData, 'Contoh custom text\nGaransi 7 hari');
        } else {
            previewContent = '<p style="color:var(--gray);">Preview tidak tersedia</p>';
        }

        // Tentukan lebar preview berdasarkan ukuran kertas
        var previewWidth = settings.paperSize === '58mm' ? '230px' : '350px';

        return `
            <div class="page">
                <div class="page-header">
                    <h2>Pengaturan Perusahaan & Print</h2>
                </div>

                <!-- Logo Upload -->
                <div class="chart-container" style="margin-bottom:20px;">
                    <h3 style="margin-bottom:16px;">Logo Perusahaan</h3>
                    <form id="logoForm">
                        <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;">
                            <div style="width:100px;height:100px;border:2px dashed #e2e8f0;border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#f8fafc;">
                                ${logoPreview}
                            </div>
                            <div style="flex:1;">
                                <div class="form-group">
                                    <label>Upload Logo</label>
                                    <input type="file" class="form-control" id="logoUpload" accept="image/*" style="padding:8px;">
                                    <small style="color:var(--gray);display:block;margin-top:4px;">
                                        Format: JPG, PNG, SVG. Ukuran maksimal 2MB
                                    </small>
                                </div>
                                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                                    <button type="submit" class="btn-primary">
                                        <i class="fas fa-upload"></i> Upload Logo
                                    </button>
                                    <button type="button" class="btn-danger" onclick="SettingsPage.removeLogo()">
                                        <i class="fas fa-trash"></i> Hapus Logo
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div class="form-group" style="margin-top:12px;">
                            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                                <input type="checkbox" id="showLogo" ${settings.showLogo ? 'checked' : ''}>
                                Tampilkan Logo di Nota
                            </label>
                        </div>
                    </form>
                </div>

                <!-- Informasi Toko -->
                <div class="chart-container" style="margin-bottom:20px;">
                    <h3 style="margin-bottom:16px;">Informasi Toko</h3>
                    <form id="storeSettingsForm">
                        <div class="form-group">
                            <label>Nama Toko</label>
                            <input type="text" class="form-control" id="storeName" value="${settings.storeName || ''}">
                        </div>
                        <div class="form-group">
                            <label>Alamat Toko</label>
                            <input type="text" class="form-control" id="storeAddress" value="${settings.storeAddress || ''}">
                        </div>
                        <div class="form-group">
                            <label>No. Telepon</label>
                            <input type="text" class="form-control" id="storePhone" value="${settings.storePhone || ''}">
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" class="form-control" id="storeEmail" value="${settings.storeEmail || ''}">
                        </div>
                        <div class="form-group">
                            <label>Footer Teks</label>
                            <input type="text" class="form-control" id="footerText" value="${settings.footerText || ''}">
                        </div>
                        <button type="submit" class="btn-primary">
                            <i class="fas fa-save"></i> Simpan Pengaturan
                        </button>
                    </form>
                </div>

                <!-- Pengaturan Print -->
                <div class="chart-container" style="margin-bottom:20px;">
                    <h3 style="margin-bottom:16px;">Pengaturan Print (Thermal 58mm)</h3>
                    <form id="printSettingsForm">
                        <div class="form-group">
                            <label>Ukuran Kertas</label>
                            <select class="form-control" id="paperSize">
                                ${paperSizeHtml}
                            </select>
                            <small style="color:var(--gray);display:block;margin-top:4px;">
                                <strong>58mm</strong> = Thermal kecil (lebar 58mm) | 
                                <strong>80mm</strong> = Thermal standar (lebar 80mm)
                            </small>
                        </div>
                        <div class="form-group">
                            <label>Ukuran Font</label>
                            <select class="form-control" id="fontSize">
                                <option value="small" ${settings.fontSize === 'small' ? 'selected' : ''}>Kecil (untuk 58mm)</option>
                                <option value="normal" ${settings.fontSize === 'normal' ? 'selected' : ''}>Normal (untuk 80mm)</option>
                                <option value="large" ${settings.fontSize === 'large' ? 'selected' : ''}>Besar</option>
                            </select>
                        </div>
                        <button type="submit" class="btn-primary">
                            <i class="fas fa-save"></i> Simpan Pengaturan Print
                        </button>
                    </form>
                </div>

                <!-- Preview -->
                <div class="chart-container">
                    <h3 style="margin-bottom:16px;">Preview Nota (${settings.paperSize || '58mm'})</h3>
                    <div style="background:#f8fafc;padding:6px;border-radius:8px;font-family:monospace;font-size:9px;max-height:500px;overflow:auto;max-width:${previewWidth};margin:0 auto;border:1px solid #e2e8f0;">
                        ${previewContent}
                    </div>
                    <p style="text-align:center;font-size:12px;color:var(--gray);margin-top:8px;">
                        📏 ${settings.paperSize || '58mm'} | 🔤 ${settings.fontSize || 'small'}
                    </p>
                </div>
            </div>
        `;
    },

    // ===== UPLOAD LOGO =====
    uploadLogo: function(file) {
        return new Promise(function(resolve, reject) {
            if (!file) {
                reject('Tidak ada file yang dipilih');
                return;
            }

            if (file.size > 2 * 1024 * 1024) {
                reject('Ukuran file terlalu besar. Maksimal 2MB');
                return;
            }

            var validTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/gif', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                reject('Format file tidak didukung. Gunakan JPG, PNG, atau SVG');
                return;
            }

            var reader = new FileReader();
            reader.onload = function(e) {
                var logoUrl = e.target.result;
                if (typeof Printer !== 'undefined') {
                    Printer.updateSettings({ logoUrl: logoUrl });
                }
                resolve(logoUrl);
            };
            reader.onerror = function() {
                reject('Gagal membaca file');
            };
            reader.readAsDataURL(file);
        });
    },

    // ===== REMOVE LOGO =====
    removeLogo: async function() {
        var confirmed = await Modal.confirm({
            title: 'Hapus Logo',
            message: 'Yakin ingin menghapus logo perusahaan?',
            confirmText: 'Ya, Hapus',
            cancelText: 'Batal'
        });

        if (confirmed) {
            if (typeof Printer !== 'undefined') {
                Printer.updateSettings({ logoUrl: '' });
            }
            Modal.toast('Logo berhasil dihapus!', 'success');
            App.loadPage('settings');
        }
    },

    init: function() {
        // Logo upload
        var logoForm = document.getElementById('logoForm');
        if (logoForm) {
            var newLogoForm = logoForm.cloneNode(true);
            logoForm.parentNode.replaceChild(newLogoForm, logoForm);
            
            newLogoForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                var fileInput = document.getElementById('logoUpload');
                var file = fileInput ? fileInput.files[0] : null;
                
                if (!file) {
                    Modal.toast('Pilih file logo terlebih dahulu!', 'warning');
                    return;
                }

                try {
                    await SettingsPage.uploadLogo(file);
                    Modal.toast('Logo berhasil diupload!', 'success');
                    App.loadPage('settings');
                } catch (error) {
                    Modal.toast(error, 'error');
                }
            });
        }

        // Show logo checkbox
        var showLogoCheck = document.getElementById('showLogo');
        if (showLogoCheck) {
            var newCheck = showLogoCheck.cloneNode(true);
            showLogoCheck.parentNode.replaceChild(newCheck, showLogoCheck);
            
            newCheck.addEventListener('change', function() {
                if (typeof Printer !== 'undefined') {
                    Printer.updateSettings({ showLogo: this.checked });
                }
            });
        }

        // Store settings form
        var storeForm = document.getElementById('storeSettingsForm');
        if (storeForm) {
            var newStoreForm = storeForm.cloneNode(true);
            storeForm.parentNode.replaceChild(newStoreForm, storeForm);
            
            newStoreForm.addEventListener('submit', function(e) {
                e.preventDefault();
                var settings = {
                    storeName: document.getElementById('storeName').value,
                    storeAddress: document.getElementById('storeAddress').value,
                    storePhone: document.getElementById('storePhone').value,
                    storeEmail: document.getElementById('storeEmail').value,
                    footerText: document.getElementById('footerText').value
                };
                if (typeof Printer !== 'undefined') {
                    Printer.updateSettings(settings);
                }
                Modal.toast('Pengaturan toko berhasil disimpan!', 'success');
                App.loadPage('settings');
            });
        }

        // Print settings form
        var printForm = document.getElementById('printSettingsForm');
        if (printForm) {
            var newPrintForm = printForm.cloneNode(true);
            printForm.parentNode.replaceChild(newPrintForm, printForm);
            
            newPrintForm.addEventListener('submit', function(e) {
                e.preventDefault();
                var settings = {
                    paperSize: document.getElementById('paperSize').value,
                    fontSize: document.getElementById('fontSize').value
                };
                if (typeof Printer !== 'undefined') {
                    Printer.updateSettings(settings);
                }
                Modal.toast('Pengaturan print berhasil disimpan!', 'success');
                App.loadPage('settings');
            });
        }
    }
};

// Registrasi ke App
if (typeof App !== 'undefined' && App.registerPage) {
    App.registerPage('settings', SettingsPage);
} else {
    document.addEventListener('DOMContentLoaded', function() {
        if (typeof App !== 'undefined' && App.registerPage) {
            App.registerPage('settings', SettingsPage);
        }
    });
}