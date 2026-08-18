/**
 * BLUETOOTH PRINTER - HoS Cellular
 * Mendukung printer thermal Bluetooth ESC/POS
 * Dengan Preview sebelum print
 * Support tampilan password, PIN, dan Pola 3x3 di nota
 * Format nota seperti struk service
 * Dengan Fallback Print Browser jika Bluetooth gagal
 * AUTO RECONNECT - Tidak putus kecuali di putus manual
 */

const BluetoothPrinter = {
    device: null,
    server: null,
    service: null,
    characteristic: null,
    isConnected: false,
    reconnectAttempts: 0,
    maxReconnectAttempts: 3,
    reconnectTimer: null,

    // ===== CEK DUKUNGAN BROWSER =====
    isSupported: function() {
        return 'bluetooth' in navigator;
    },

    // ===== CEK APAKAH AMAN (HTTPS/Localhost) =====
    isSecure: function() {
        return window.location.protocol === 'https:' || 
               window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1';
    },

    // ===== SCAN & CONNECT =====
    connect: async function() {
        if (!this.isSupported()) {
            Modal.toast('Browser tidak mendukung Web Bluetooth. Gunakan Chrome/Edge.', 'error');
            return false;
        }

        if (!this.isSecure()) {
            Modal.toast('⚠️ Web Bluetooth membutuhkan HTTPS. Jika gagal, gunakan "Cetak Browser".', 'warning', 4000);
        }

        if (this.isConnected) {
            Modal.toast('Printer sudah terhubung!', 'info');
            return true;
        }

        try {
            Modal.toast('🔍 Mencari printer Bluetooth...', 'info', 2000);

            this.device = await navigator.bluetooth.requestDevice({
                filters: [
                    { services: ['000018f0-0000-1000-8000-00805f9b34fb'] },
                    { namePrefix: 'Printer' },
                    { namePrefix: 'POS' },
                    { namePrefix: 'BT' },
                    { namePrefix: 'XP' },
                    { namePrefix: 'Gprinter' }
                ],
                optionalServices: [
                    '000018f0-0000-1000-8000-00805f9b34fb',
                    '000018f1-0000-1000-8000-00805f9b34fb'
                ]
            });

            if (!this.device) {
                Modal.toast('Tidak ada printer yang dipilih', 'warning');
                return false;
            }

            Modal.toast('🔗 Menghubungkan ke ' + (this.device.name || 'Printer') + '...', 'info', 2000);

            // Koneksi ke device
            this.server = await this.device.gatt.connect();
            
            // Tambahkan event listener untuk disconnect otomatis
            this.device.addEventListener('gattserverdisconnected', this.handleDisconnect.bind(this));
            
            this.service = await this.server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
            this.characteristic = await this.service.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');
            
            this.isConnected = true;
            this.reconnectAttempts = 0;
            
            // Simpan ke localStorage agar reconnect otomatis
            this.saveConnectionState(true, this.device.name || 'Printer');
            
            Modal.toast('✅ Printer ' + (this.device.name || 'Bluetooth') + ' terhubung!', 'success');
            this.updateUIStatus(true, this.device.name || 'Printer');
            return true;

        } catch (error) {
            console.error('Bluetooth error:', error);
            
            let errorMsg = 'Gagal terhubung: ';
            if (error.message && error.message.includes('choosing a device')) {
                errorMsg += 'Tidak ada printer yang dipilih.';
            } else if (error.message && error.message.includes('security')) {
                errorMsg += 'Web Bluetooth membutuhkan HTTPS. Gunakan "Cetak Browser" sebagai alternatif.';
            } else if (error.message && error.message.includes('not found')) {
                errorMsg += 'Printer tidak ditemukan. Pastikan printer aktif.';
            } else {
                errorMsg += error.message || 'Unknown error';
            }
            
            Modal.toast(errorMsg, 'error');
            this.isConnected = false;
            this.saveConnectionState(false);
            this.updateUIStatus(false);
            return false;
        }
    },

    // ===== HANDLE DISCONNECT =====
    handleDisconnect: function(event) {
        console.warn('⚠️ Bluetooth disconnected:', event);
        this.isConnected = false;
        this.updateUIStatus(false);
        this.saveConnectionState(false);
        
        // Coba reconnect otomatis jika tidak di putus manual
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            Modal.toast('🔄 Koneksi terputus! Mencoba reconnect...', 'warning', 3000);
            this.autoReconnect();
        } else {
            Modal.toast('❌ Koneksi terputus! Silakan sambungkan ulang manual.', 'error');
        }
    },

    // ===== AUTO RECONNECT =====
    autoReconnect: async function() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            Modal.toast('❌ Gagal reconnect setelah ' + this.maxReconnectAttempts + ' percobaan. Sambungkan manual.', 'error');
            return;
        }

        this.reconnectAttempts++;
        
        try {
            console.log('🔄 Auto reconnect attempt ' + this.reconnectAttempts + '/' + this.maxReconnectAttempts);
            
            if (this.device) {
                // Coba reconnect ke device yang sama
                this.server = await this.device.gatt.connect();
                this.service = await this.server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
                this.characteristic = await this.service.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');
                
                this.isConnected = true;
                this.reconnectAttempts = 0;
                this.saveConnectionState(true, this.device.name || 'Printer');
                
                Modal.toast('✅ Reconnect berhasil! Printer ' + (this.device.name || 'Bluetooth') + ' terhubung.', 'success');
                this.updateUIStatus(true, this.device.name || 'Printer');
                return true;
            }
        } catch (error) {
            console.error('Reconnect error:', error);
            
            // Tunggu 2 detik sebelum mencoba lagi
            await this.delay(2000);
            
            // Coba lagi
            return this.autoReconnect();
        }
    },

    // ===== SAVE CONNECTION STATE =====
    saveConnectionState: function(connected, deviceName) {
        try {
            if (connected) {
                localStorage.setItem('bluetoothConnected', 'true');
                localStorage.setItem('bluetoothDeviceName', deviceName || 'Printer');
                localStorage.setItem('bluetoothLastConnect', Date.now().toString());
            } else {
                localStorage.removeItem('bluetoothConnected');
                localStorage.removeItem('bluetoothDeviceName');
                localStorage.removeItem('bluetoothLastConnect');
            }
        } catch(e) {}
    },

    // ===== RESTORE CONNECTION STATE =====
    restoreConnectionState: function() {
        try {
            const connected = localStorage.getItem('bluetoothConnected') === 'true';
            const deviceName = localStorage.getItem('bluetoothDeviceName') || 'Printer';
            const lastConnect = parseInt(localStorage.getItem('bluetoothLastConnect') || '0');
            
            // Jika terakhir connect kurang dari 1 jam, coba reconnect
            if (connected && (Date.now() - lastConnect) < 3600000) {
                return { connected: true, deviceName: deviceName };
            }
        } catch(e) {}
        return { connected: false, deviceName: null };
    },

    // ===== TRY RESTORE CONNECTION =====
    tryRestoreConnection: async function() {
        const state = this.restoreConnectionState();
        if (!state.connected) return false;
        
        // Cek apakah ada device tersimpan
        if (!this.device) {
            // Coba reconnect menggunakan device yang tersimpan (jika ada)
            // Tidak bisa karena Web Bluetooth tidak menyimpan device object
            // Jadi kita hanya bisa memberi tahu user
            Modal.toast('🔵 Koneksi sebelumnya terdeteksi. Silakan sambungkan ulang.', 'info', 3000);
            return false;
        }
        
        return await this.autoReconnect();
    },

    // ===== UPDATE UI STATUS =====
    updateUIStatus: function(connected, deviceName) {
        const statusElements = document.querySelectorAll('#bluetoothStatus, #btServiceStatus');
        const btnElements = document.querySelectorAll('#btnBluetooth, [onclick*="connectBluetooth"]');
        
        statusElements.forEach(el => {
            if (connected) {
                el.textContent = '✅ ' + (deviceName || 'Terhubung');
                el.style.color = '#06d6a0';
            } else {
                el.textContent = 'Sambungkan Printer';
                el.style.color = '';
            }
        });
        
        btnElements.forEach(btn => {
            if (connected) {
                btn.classList.remove('btn-secondary');
                btn.classList.add('btn-success');
            } else {
                btn.classList.remove('btn-success');
                btn.classList.add('btn-secondary');
            }
        });
    },

    // ===== DISCONNECT =====
    disconnect: function() {
        // Reset reconnect attempts
        this.reconnectAttempts = this.maxReconnectAttempts;
        
        if (this.device && this.device.gatt) {
            try {
                this.device.gatt.disconnect();
            } catch(e) {}
        }
        this.isConnected = false;
        this.device = null;
        this.server = null;
        this.service = null;
        this.characteristic = null;
        
        this.saveConnectionState(false);
        this.updateUIStatus(false);
        
        Modal.toast('Printer Bluetooth terputus', 'info');
    },

    // ===== PRINT DATA DENGAN SPLIT CHUNK + FALLBACK =====
    print: async function(text) {
        // Jika Bluetooth tidak terhubung, tawarkan print browser
        if (!this.isConnected || !this.characteristic) {
            // Coba reconnect terlebih dahulu
            if (this.device) {
                Modal.toast('🔄 Mencoba reconnect...', 'info', 2000);
                const reconnected = await this.autoReconnect();
                if (reconnected) {
                    // Lanjutkan print
                } else {
                    // Fallback ke print browser
                    const confirmPrint = await Modal.confirm({
                        title: 'Printer Tidak Terhubung',
                        message: 'Printer Bluetooth tidak terhubung. Ingin mencetak melalui Browser?',
                        confirmText: 'Cetak Browser',
                        cancelText: 'Batal',
                        confirmClass: 'btn-primary'
                    });
                    
                    if (confirmPrint) {
                        this.printBrowserFallback(text);
                        return true;
                    }
                    return false;
                }
            } else {
                const confirmPrint = await Modal.confirm({
                    title: 'Printer Tidak Terhubung',
                    message: 'Printer Bluetooth tidak terhubung. Ingin mencetak melalui Browser?',
                    confirmText: 'Cetak Browser',
                    cancelText: 'Batal',
                    confirmClass: 'btn-primary'
                });
                
                if (confirmPrint) {
                    this.printBrowserFallback(text);
                    return true;
                }
                return false;
            }
        }

        try {
            const fullData = this.createEscPosData(text);
            
            const maxChunkSize = 480;
            const totalChunks = Math.ceil(fullData.length / maxChunkSize);
            
            console.log('📤 Mengirim ' + totalChunks + ' chunk data... (total ' + fullData.length + ' bytes)');
            
            for (let i = 0; i < totalChunks; i++) {
                const start = i * maxChunkSize;
                const end = Math.min(start + maxChunkSize, fullData.length);
                const chunk = fullData.slice(start, end);
                
                await this.characteristic.writeValue(chunk);
                
                if (i < totalChunks - 1) {
                    await this.delay(80);
                }
                
                console.log('  ✅ Chunk ' + (i + 1) + '/' + totalChunks + ' dikirim (' + chunk.length + ' bytes)');
            }
            
            console.log('✅ Print berhasil!');
            Modal.toast('Print berhasil dikirim ke printer!', 'success');
            return true;

        } catch (error) {
            console.error('❌ Print error:', error);
            
            // Jika error karena disconnected, coba reconnect
            if (error.message && error.message.includes('disconnected')) {
                this.isConnected = false;
                this.updateUIStatus(false);
                
                Modal.toast('🔄 Koneksi terputus, mencoba reconnect...', 'info', 2000);
                const reconnected = await this.autoReconnect();
                
                if (reconnected) {
                    // Coba print ulang
                    return await this.print(text);
                } else {
                    // Fallback ke print browser
                    const confirmPrint = await Modal.confirm({
                        title: 'Koneksi Terputus',
                        message: 'Koneksi printer terputus. Ingin mencetak melalui Browser?',
                        confirmText: 'Cetak Browser',
                        cancelText: 'Batal',
                        confirmClass: 'btn-primary'
                    });
                    
                    if (confirmPrint) {
                        this.printBrowserFallback(text);
                        return true;
                    }
                }
            } else {
                Modal.toast('Gagal print: ' + error.message, 'error');
            }
            return false;
        }
    },

    // ===== PRINT BROWSER FALLBACK =====
    printBrowserFallback: function(text) {
        const printWindow = window.open('', '_blank', 'width=400,height=600');
        if (!printWindow) {
            Modal.toast('Gagal membuka print window. Izinkan popup.', 'error');
            return;
        }

        const styles = `
            body { 
                font-family: 'Courier New', monospace; 
                padding: 12px; 
                max-width: 280px; 
                margin: 0 auto; 
                font-size: 11px;
                white-space: pre-wrap;
                word-wrap: break-word;
                background: white;
                color: #1e293b;
            }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            .print-logo { text-align: center; margin-bottom: 6px; }
            .print-store-name { font-size: 14px; font-weight: 700; }
            .print-store-phone { font-size: 10px; color: #666; }
            .print-store-address { font-size: 9px; color: #999; }
            hr { border: none; border-top: 1px dashed #999; margin: 4px 0; }
            @media print { 
                body { padding: 8px; }
                .no-print { display: none !important; }
            }
        `;

        const contentHtml = text.replace(/\n/g, '<br>');

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Print - HoS Cellular</title>
                    <style>${styles}</style>
                </head>
                <body>
                    ${contentHtml}
                    <script>
                        window.onload = function() {
                            window.print();
                            setTimeout(function() { window.close(); }, 1500);
                        };
                    <\/script>
                </body>
            </html>
        `);
        printWindow.document.close();
        Modal.toast('📄 Print window terbuka!', 'success', 2000);
    },

    // ===== DELAY FUNCTION =====
    delay: function(ms) {
        return new Promise(function(resolve) {
            setTimeout(resolve, ms);
        });
    },

    // ===== SHOW PREVIEW SEBELUM PRINT =====
    showPreview: function(content, title, onConfirm) {
        var contentHtml = content.replace(/\n/g, '<br>');
        
        var statusText = this.isConnected ? '✅ Printer terhubung' : '⚠️ Printer tidak terhubung (akan fallback ke browser)';
        var statusColor = this.isConnected ? '#06d6a0' : '#f59e0b';
        
        var modalContent = `
            <div style="margin-bottom:12px;">
                <p style="color:${statusColor};font-size:13px;margin-bottom:8px;display:flex;align-items:center;gap:8px;">
                    <i class="fas ${this.isConnected ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i>
                    ${statusText}
                </p>
                <div style="background:#f8fafc;padding:12px;border-radius:8px;font-family:'Courier New',monospace;font-size:10px;max-height:400px;overflow:auto;white-space:pre-wrap;word-wrap:break-word;border:1px solid #e2e8f0;max-width:280px;margin:0 auto;">
                    ${contentHtml}
                </div>
            </div>
            <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
                <button class="btn-success" onclick="BluetoothPrinter._confirmPrint()">
                    <i class="fas fa-print"></i> Cetak
                </button>
                <button class="btn-secondary" onclick="Modal.close('previewBluetoothModal')">
                    <i class="fas fa-times"></i> Tutup
                </button>
            </div>
        `;

        this._onConfirm = onConfirm;

        Modal.setContent('previewBluetoothModal', modalContent);
        Modal.setTitle('previewBluetoothModal', '📄 Preview Print - ' + title);
        Modal.open('previewBluetoothModal');
    },

    // ===== CONFIRM PRINT =====
    _confirmPrint: function() {
        Modal.close('previewBluetoothModal');
        if (typeof this._onConfirm === 'function') {
            this._onConfirm();
        }
    },

    // ===== FORMAT RUPIAH =====
    formatRupiah: function(amount) {
        if (!amount) return '0';
        return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    },

    // ===== DRAW PATTERN DOTS =====
    drawPatternDots: function(pattern) {
        var grid = [
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9']
        ];
        
        var result = '';
        result += '  POLA 3x3:\n';
        result += '  ---------\n';
        
        var cleanPattern = pattern || '';
        
        for (var row = 0; row < 3; row++) {
            var line = '  ';
            for (var col = 0; col < 3; col++) {
                var num = grid[row][col];
                var isSelected = cleanPattern.indexOf(num) !== -1;
                line += isSelected ? ' * ' : ' . ';
                if (col < 2) line += ' ';
            }
            result += line + '\n';
        }
        result += '  ---------\n';
        
        if (cleanPattern) {
            var patternSeq = cleanPattern.split('').join(' -> ');
            result += '  Pola: ' + cleanPattern + '\n';
            result += '  Urutan: ' + patternSeq;
        } else {
            result += '  Pola: (kosong)';
        }
        
        return result;
    },

    // ===== BUILD SERVICE TEXT =====
    buildServiceText: function(data) {
        var id = data.id || '';
        var customer = data.customer || '';
        var phone = data.phone || '';
        var issue = data.issue || '';
        var date = data.date || '';
        var password = data.password || '';
        var passwordType = data.passwordType || '';
        var customerAddress = data.customerAddress || '';
        var customerPhone = data.customerPhone || '';

        var text = '';
        var maxWidth = 32;
        var line = '--------------------------------';
        
        // ===== HEADER =====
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
        
        var title = '--- NOTA SERVICE ---';
        var titlePadding = Math.max(0, (maxWidth - title.length) / 2);
        var titleSpaces = ' '.repeat(Math.floor(titlePadding));
        text += titleSpaces + title + '\n';
        text += line + '\n';
        
        // ===== DETAIL SERVICE =====
        text += 'ID              : ' + id + '\n';
        text += 'Tanggal         : ' + date + '\n';
        text += 'Nama            : ' + customer + '\n';
        text += 'Alamat          : ' + (customerAddress || '-') + '\n';
        text += 'No. Telp        : ' + (customerPhone || '-') + '\n';
        text += 'Tipe handphone  : ' + phone + '\n';
        text += 'Kerusakan       : ' + issue + '\n';
        
        // ===== SANDI / PASSWORD =====
        if (password && password.length > 0) {
            var typeLabel = passwordType || 'Password';
            if (typeLabel === 'Pola') {
                text += 'Sandi           : ' + password + '\n';
                text += 'Pola            :\n';
                text += this.drawPatternDots(password) + '\n';
            } else {
                text += 'Sandi           : ' + typeLabel + ': ' + password + '\n';
                text += 'Pola            : -\n';
            }
        } else {
            text += 'Sandi           : -\n';
            text += 'Pola            : -\n';
            text += this.drawPatternDots('') + '\n';
        }
        
        text += '\n';
        text += line + '\n';
        
        // ===== KETERANGAN =====
        text += '1. Harap nota dibawa saat pengambilan HP.\n';
        text += '2. HP yang tidak diambil lebih dari 1 minggu,\n';
        text += '   bukan tanggung jawab kami.\n';
        text += '3. Komplain / kritik saran chat WA.\n';
        text += '\n';
        
        // ===== TERIMA KASIH =====
        var thankYou = '--- TERIMA KASIH ---';
        var thankYouPadding = Math.max(0, (maxWidth - thankYou.length) / 2);
        var thankYouSpaces = ' '.repeat(Math.floor(thankYouPadding));
        text += thankYouSpaces + thankYou + '\n';
        text += '\n';
        text += '\n';
        text += '\n';

        return text;
    },

    // ===== BUILD RECEIPT TEXT =====
    buildReceiptText: function(data) {
        var invoiceId = data.invoiceId || '';
        var customer = data.customer || '';
        var date = data.date || '';
        var items = data.items || [];
        var total = data.total || 0;
        var payment = data.payment || '';
        var cash = data.cash || 0;
        var change = data.change || 0;
        var status = data.status || '';

        var text = '';
        var maxWidth = 32;
        var line = '--------------------------------';
        
        // ===== HEADER =====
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
        
        // ===== INFORMASI =====
        text += 'No.Invoice : ' + invoiceId + '\n';
        text += 'Tanggal    : ' + date + '\n';
        text += 'Customer   : ' + customer + '\n';
        text += 'Status     : ' + status + '\n';
        text += line + '\n';
        
        // ===== ITEMS =====
        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            var totalItem = item.price * item.qty;
            var name = item.product.length > 20 ? item.product.substring(0, 18) + '..' : item.product;
            var padding = maxWidth - name.length - 4 - String('Rp' + this.formatRupiah(totalItem)).length;
            var spaces = ' '.repeat(padding > 0 ? padding : 2);
            text += name + '  ' + spaces + 'Rp' + this.formatRupiah(totalItem) + '\n';
            text += '  x' + item.qty + '\n';
        }
        
        text += line + '\n';
        
        // ===== TOTAL =====
        var totalPadding = maxWidth - 8 - String('Rp' + this.formatRupiah(total)).length;
        var totalSpaces = ' '.repeat(totalPadding > 0 ? totalPadding : 2);
        text += 'TOTAL   :' + totalSpaces + 'Rp' + this.formatRupiah(total) + '\n';
        text += line + '\n';
        
        // ===== PEMBAYARAN =====
        text += 'Metode   : ' + payment + '\n';
        var cashPadding = maxWidth - 8 - String('Rp' + this.formatRupiah(cash)).length;
        var cashSpaces = ' '.repeat(cashPadding > 0 ? cashPadding : 2);
        text += 'Bayar    :' + cashSpaces + 'Rp' + this.formatRupiah(cash) + '\n';
        var changePadding = maxWidth - 8 - String('Rp' + this.formatRupiah(change)).length;
        var changeSpaces = ' '.repeat(changePadding > 0 ? changePadding : 2);
        text += 'Kembali  :' + changeSpaces + 'Rp' + this.formatRupiah(change) + '\n';
        text += line + '\n';
        
        // ===== KETERANGAN =====
        text += '1. Barang yang sudah dibeli tidak dapat\n';
        text += '   ditukar atau dikembalikan.\n';
        text += '2. Simpan nota sebagai bukti pembelian.\n';
        text += '\n';
        
        // ===== TERIMA KASIH =====
        var thankYou = '--- TERIMA KASIH ---';
        var thankYouPadding = Math.max(0, (maxWidth - thankYou.length) / 2);
        var thankYouSpaces = ' '.repeat(Math.floor(thankYouPadding));
        text += thankYouSpaces + thankYou + '\n';
        text += '\n';
        text += '\n';
        text += '\n';

        return text;
    },

    // ===== PRINT SERVICE DENGAN PREVIEW =====
    printServiceDetail: function(data) {
        var self = this;
        var text = this.buildServiceText(data);
        
        console.log('📄 Text yang akan di print:', text);
        
        this.showPreview(text, 'Service ' + data.id, function() {
            self.print(text);
        });
    },

    // ===== PRINT RECEIPT DENGAN PREVIEW =====
    printReceipt: function(data) {
        var self = this;
        var text = this.buildReceiptText(data);
        
        console.log('📄 Text yang akan di print:', text);
        
        this.showPreview(text, 'Nota ' + (data.invoiceId || ''), function() {
            self.print(text);
        });
    },

    // ===== CREATE ESC/POS DATA =====
    createEscPosData: function(text) {
        var encoder = new TextEncoder();
        var bytes = [];

        bytes.push(0x1B, 0x40);
        bytes.push(0x1B, 0x21, 0x00);
        bytes.push(0x1B, 0x61, 0x00);
        
        var textBytes = encoder.encode(text);
        for (var i = 0; i < textBytes.length; i++) {
            bytes.push(textBytes[i]);
        }
        
        bytes.push(0x0A);
        bytes.push(0x1D, 0x56, 0x00);
        
        return new Uint8Array(bytes);
    },

    // ===== CEK STATUS KONEKSI =====
    getStatus: function() {
        return {
            isSupported: this.isSupported(),
            isConnected: this.isConnected,
            isSecure: this.isSecure(),
            deviceName: this.device ? this.device.name || 'Tidak dikenal' : null,
            reconnectAttempts: this.reconnectAttempts
        };
    },

    // ===== RESET RECONNECT =====
    resetReconnect: function() {
        this.reconnectAttempts = 0;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
    }
};

// ===== AUTO INIT & RESTORE =====
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
        BluetoothPrinter.updateUIStatus(false);
        console.log('🔵 Bluetooth Printer loaded!');
        console.log('📡 Web Bluetooth supported:', BluetoothPrinter.isSupported());
        console.log('🔒 HTTPS:', BluetoothPrinter.isSecure() ? 'Yes ✅' : 'No ⚠️ (fallback ke print browser)');
        
        // Coba restore koneksi sebelumnya
        const state = BluetoothPrinter.restoreConnectionState();
        if (state.connected) {
            console.log('🔄 Restoring previous connection...');
            // Tampilkan info ke user
            Modal.toast('🔵 Koneksi sebelumnya terdeteksi. Klik "Sambungkan Printer" untuk reconnect.', 'info', 3000);
        }
    }, 500);
});