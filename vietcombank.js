/**
 * Vietcombank Payment Integration
 * -------------------------------------------------
 * This script dynamically creates a "Thanh toán Vietcombank" button
 * and a modal dialog that allows users to view payment details,
 * copy them quickly, and confirm that they have completed the transfer.
 *
 * Features:
 *  - Reads payment data from the current URL using `URLSearchParams`.
 *    Expected query parameters:
 *      * `account`   – Vietcombank account number
 *      * `name`      – Account holder's name
 *      * `amount`    – Amount to transfer (numeric, will be formatted)
 *      * `content`   – Transfer description/content
 *      * `qr`        – (optional) raw VietQR data string. If omitted,
 *                      the script builds the QR data from the above params.
 *
 *  - Generates a VietQR image using the official QR generator:
 *      https://img.vietqr.io/image/{qrData}.png
 *
 *  - Provides a "Copy" button that copies all payment details to the clipboard.
 *
 *  - Provides a "Xác nhận đã chuyển khoản" button that simply closes the modal
 *    (you can extend it to call your backend if needed).
 *
 *  - No external dependencies; pure vanilla JavaScript.
 */

(() => {
    // Utility: format number as VND currency (e.g., 1,000,000₫)
    const formatVND = (num) => {
        const n = Number(num);
        if (isNaN(n)) return num;
        return n.toLocaleString('vi-VN') + '₫';
    };

    // Parse URL parameters
    const params = new URLSearchParams(window.location.search);
    const paymentInfo = {
        account: params.get('account') || '',
        name: params.get('name') || '',
        amount: params.get('amount') || '',
        content: params.get('content') || '',
        // If a raw QR string is supplied we use it directly; otherwise we build it.
        qrRaw: params.get('qr') || null,
    };

    // Build VietQR data string if not provided.
    // VietQR format reference: https://github.com/vietqr/vietqr-code
    // Basic format: 000201010211... (simplified for demo)
    const buildVietQR = () => {
        // This is a minimal example; for production you should follow the official spec.
        const { account, name, amount, content } = paymentInfo;
        const amountStr = Number(amount).toFixed(0);
        // Example: "bank:account|name|amount|content"
        // We'll encode as a simple query string for the QR generator.
        const qrPayload = new URLSearchParams({
            bank: 'VCB',
            account,
            name,
            amount: amountStr,
            content,
        }).toString(); // e.g., "bank=VCB&account=123456789&name=John+Doe&amount=1000000&content=Invoice+123"
        return qrPayload;
    };

    const qrData = paymentInfo.qrRaw || buildVietQR();
    const qrImgUrl = `https://img.vietqr.io/image/${encodeURIComponent(qrData)}.png`;

    // Create the button that opens the modal
    const createTriggerButton = () => {
        const btn = document.createElement('button');
        btn.id = 'vnb-pay-btn';
        btn.textContent = 'Thanh toán Vietcombank';
        btn.style.padding = '10px 20px';
        btn.style.backgroundColor = '#0066cc';
        btn.style.color = '#fff';
        btn.style.border = 'none';
        btn.style.borderRadius = '4px';
        btn.style.cursor = 'pointer';
        btn.addEventListener('click', () => {
            document.getElementById('vnb-modal').style.display = 'flex';
        });
        document.body.appendChild(btn);
    };

    // Create the modal markup
    const createModal = () => {
        const modalOverlay = document.createElement('div');
        modalOverlay.id = 'vnb-modal';
        modalOverlay.style.position = 'fixed';
        modalOverlay.style.top = '0';
        modalOverlay.style.left = '0';
        modalOverlay.style.width = '100%';
        modalOverlay.style.height = '100%';
        modalOverlay.style.backgroundColor = 'rgba(0,0,0,0.5)';
        modalOverlay.style.display = 'none';
        modalOverlay.style.alignItems = 'center';
        modalOverlay.style.justifyContent = 'center';
        modalOverlay.style.zIndex = '1000';

        const modalContent = document.createElement('div');
        modalContent.style.backgroundColor = '#fff';
        modalContent.style.padding = '20px';
        modalContent.style.borderRadius = '8px';
        modalContent.style.maxWidth = '400px';
        modalContent.style.width = '90%';
        modalContent.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
        modalContent.innerHTML = `
            <h2 style="margin-top:0;">Thanh toán Vietcombank</h2>
            <div style="margin-bottom:10px;">
                <strong>Số tài khoản:</strong> <span id="vnb-account">${paymentInfo.account}</span>
            </div>
            <div style="margin-bottom:10px;">
                <strong>Tên chủ tài khoản:</strong> <span id="vnb-name">${paymentInfo.name}</span>
            </div>
            <div style="margin-bottom:10px;">
                <strong>Số tiền:</strong> <span id="vnb-amount">${formatVND(paymentInfo.amount)}</span>
            </div>
            <div style="margin-bottom:10px;">
                <strong>Nội dung chuyển khoản:</strong> <span id="vnb-content">${paymentInfo.content}</span>
            </div>
            <div style="margin:15px 0; text-align:center;">
                <img id="vnb-qr-img" src="${qrImgUrl}" alt="VietQR Code" style="max-width:100%; height:auto;">
            </div>
            <div style="display:flex; gap:10px; justify-content:space-between;">
                <button id="vnb-copy-btn" style="flex:1; padding:8px; background:#28a745; color:#fff; border:none; border-radius:4px; cursor:pointer;">
                    Sao chép nhanh
                </button>
                <button id="vnb-confirm-btn" style="flex:1; padding:8px; background:#0066cc; color:#fff; border:none; border-radius:4px; cursor:pointer;">
                    Xác nhận đã chuyển khoản
                </button>
            </div>
        `;

        // Close modal when clicking outside content
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalOverlay.style.display = 'none';
            }
        });

        // Copy button logic
        modalContent.querySelector('#vnb-copy-btn').addEventListener('click', async () => {
            const textToCopy = `
Số tài khoản: ${paymentInfo.account}
Tên chủ tài khoản: ${paymentInfo.name}
Số tiền: ${formatVND(paymentInfo.amount)}
Nội dung: ${paymentInfo.content}
`.trim();

            try {
                await navigator.clipboard.writeText(textToCopy);
                alert('Đã sao chép thông tin thanh toán vào clipboard.');
            } catch (err) {
                console.error('Copy failed', err);
                alert('Không thể sao chép. Vui lòng sao chép thủ công.');
            }
        });

        // Confirm button logic
        modalContent.querySelector('#vnb-confirm-btn').addEventListener('click', () => {
            // Placeholder: you can replace this with an API call.
            alert('Cảm ơn! Bạn đã xác nhận đã chuyển khoản.');
            modalOverlay.style.display = 'none';
        });

        modalOverlay.appendChild(modalContent);
        document.body.appendChild(modalOverlay);
    };

    // Initialize on DOM ready
    document.addEventListener('DOMContentLoaded', () => {
        createTriggerButton();
        createModal();
    });
})();
