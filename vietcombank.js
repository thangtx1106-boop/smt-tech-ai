/**
 * Vietcombank Payment Integration
 * --------------------------------
 * This script dynamically creates a "Thanh toán Vietcombank" button and a modal
 * that displays the bank details, account number, transfer content, a VietQR
 * image, a copy‑to‑clipboard button, and a confirmation button.
 *
 * The QR code URL is built using `URLSearchParams` (no double encoding).
 */

(() => {
    // ==== Configuration ======================================================
    const config = {
        bankName: "Ngân hàng Vietcombank",
        bankCode: "VCB",                     // Vietcombank bank code for VietQR
        accountNumber: "1234567890123456",   // Replace with real account number
        transferContent: "Thanh toán đơn hàng #12345",
        amount: "",                          // Optional: leave empty for user to fill
        // Base URL for VietQR generation (official endpoint)
        qrBaseUrl: "https://qr.vietqr.io/v2/",
    };

    // ==== Helper Functions ===================================================
    const createElement = (tag, attrs = {}, ...children) => {
        const el = document.createElement(tag);
        Object.entries(attrs).forEach(([k, v]) => {
            if (k === "class") el.className = v;
            else if (k === "style") el.style.cssText = v;
            else el.setAttribute(k, v);
        });
        children.forEach(child => {
            if (typeof child === "string") {
                el.appendChild(document.createTextNode(child));
            } else if (child instanceof Node) {
                el.appendChild(child);
            }
        });
        return el;
    };

    const copyToClipboard = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            alert("Đã sao chép vào clipboard!");
        } catch (e) {
            console.error(e);
            alert("Sao chép thất bại!");
        }
    };

    // ==== Build QR URL =======================================================
    const buildQrUrl = () => {
        const params = new URLSearchParams({
            bankCode: config.bankCode,
            accountNo: config.accountNumber,
            amount: config.amount,
            addInfo: config.transferContent,
        });
        // VietQR expects the query string after the base URL, no extra encoding
        return `${config.qrBaseUrl}?${params.toString()}`;
    };

    // ==== Create Modal =======================================================
    const modalOverlay = createElement("div", {
        id: "vcb-modal-overlay",
        style: `
            position:fixed;top:0;left:0;width:100%;height:100%;
            background:rgba(0,0,0,0.5);display:none;align-items:center;
            justify-content:center;z-index:10000;
        `,
    });

    const modalContent = createElement(
        "div",
        {
            id: "vcb-modal",
            style: `
                background:#fff;padding:20px;border-radius:8px;
                max-width:400px;width:90%;box-shadow:0 2px 10px rgba(0,0,0,0.2);
                font-family:Arial,sans-serif;
            `,
        },
        createElement("h2", {}, "Thanh toán Vietcombank"),
        createElement("p", {}, `Ngân hàng: ${config.bankName}`),
        createElement("p", {}, `Số tài khoản: ${config.accountNumber}`),
        createElement(
            "button",
            {
                id: "vcb-copy-account",
                style: "margin-right:8px;",
            },
            "Sao chép số tài khoản"
        ),
        createElement(
            "p",
            {},
            `Nội dung chuyển khoản: ${config.transferContent}`
        ),
        createElement(
            "button",
            {
                id: "vcb-copy-content",
                style: "margin-right:8px;",
            },
            "Sao chép nội dung"
        ),
        createElement(
            "div",
            { style: "margin:15px 0;text-align:center;" },
            createElement("img", {
                id: "vcb-qr-img",
                src: buildQrUrl(),
                alt: "VietQR",
                style: "max-width:100%;height:auto;",
            })
        ),
        createElement(
            "button",
            {
                id: "vcb-confirm",
                style: `
                    background:#0066cc;color:#fff;padding:8px 16px;
                    border:none;border-radius:4px;cursor:pointer;
                `,
            },
            "Tôi đã chuyển khoản"
        ),
        createElement(
            "button",
            {
                id: "vcb-close",
                style: `
                    background:#ccc;color:#000;padding:8px 16px;
                    border:none;border-radius:4px;cursor:pointer;margin-left:8px;
                `,
            },
            "Đóng"
        )
    );

    modalOverlay.appendChild(modalContent);
    document.body.appendChild(modalOverlay);

    // ==== Create Trigger Button ==============================================
    const triggerBtn = createElement(
        "button",
        {
            id: "vcb-pay-btn",
            style: `
                background:#0066cc;color:#fff;padding:10px 20px;
                border:none;border-radius:4px;cursor:pointer;
                font-size:16px;margin:20px 0;
            `,
        },
        "Thanh toán Vietcombank"
    );

    // Insert the button at the end of the body (before the script tag that loads this file)
    document.body.appendChild(triggerBtn);

    // ==== Event Listeners ====================================================
    triggerBtn.addEventListener("click", () => {
        modalOverlay.style.display = "flex";
    });

    document.getElementById("vcb-close").addEventListener("click", () => {
        modalOverlay.style.display = "none";
    });

    document.getElementById("vcb-copy-account").addEventListener("click", () => {
        copyToClipboard(config.accountNumber);
    });

    document.getElementById("vcb-copy-content").addEventListener("click", () => {
        copyToClipboard(config.transferContent);
    });

    document.getElementById("vcb-confirm").addEventListener("click", () => {
        alert("Cảm ơn bạn đã xác nhận! Đơn hàng sẽ được xử lý sớm nhất.");
        modalOverlay.style.display = "none";
    });

    // ==== Optional: Refresh QR if amount changes (example placeholder) =======
    // If you later add an input for amount, you can call `refreshQr()` to update.
    const refreshQr = () => {
        const img = document.getElementById("vcb-qr-img");
        img.src = buildQrUrl();
    };
})();
