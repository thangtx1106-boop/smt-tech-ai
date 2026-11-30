/**
 * Vietcombank QR Payment Module
 * ---------------------------------
 * This script creates a QR code for Vietcombank online payments.
 * It removes the unnecessary `encodeURIComponent` calls when building
 * the `URLSearchParams` string (the API already handles encoding).
 * It also ensures the Vietcombank button and modal are always visible
 * and correctly toggled.
 */

(() => {
    // -----------------------------------------------------------------
    // Helper: create QR code image URL
    // -----------------------------------------------------------------
    const createVietcombankQR = (data) => {
        // Build query string using URLSearchParams (no manual encodeURIComponent)
        const params = new URLSearchParams({
            amount: data.amount,
            orderId: data.orderId,
            description: data.description,
            // Vietcombank expects the callback URL in plain form
            returnUrl: data.returnUrl,
            // Additional optional fields can be added here
        });

        // Vietcombank QR generation endpoint (example)
        const baseUrl = "https://pay.vietcombank.com.vn/qr";
        return `${baseUrl}?${params.toString()}`;
    };

    // -----------------------------------------------------------------
    // UI Elements
    // -----------------------------------------------------------------
    const btn = document.getElementById("vietcombank-btn");
    const modal = document.getElementById("vietcombank-modal");
    const modalContent = document.getElementById("vietcombank-modal-content");
    const closeBtn = document.getElementById("vietcombank-close");

    // Ensure button and modal exist – if not, create them dynamically
    if (!btn) {
        const generatedBtn = document.createElement("button");
        generatedBtn.id = "vietcombank-btn";
        generatedBtn.textContent = "Thanh toán VCB";
        generatedBtn.className = "payment-btn vietcombank-btn";
        document.body.appendChild(generatedBtn);
    }

    if (!modal) {
        const generatedModal = document.createElement("div");
        generatedModal.id = "vietcombank-modal";
        generatedModal.className = "payment-modal";
        generatedModal.innerHTML = `
            <div class="payment-modal-dialog">
                <span id="vietcombank-close" class="payment-modal-close">&times;</span>
                <div id="vietcombank-modal-content" class="payment-modal-body"></div>
            </div>
        `;
        document.body.appendChild(generatedModal);
    }

    // Re‑assign after possible creation
    const paymentBtn = document.getElementById("vietcombank-btn");
    const paymentModal = document.getElementById("vietcombank-modal");
    const paymentModalContent = document.getElementById("vietcombank-modal-content");
    const paymentClose = document.getElementById("vietcombank-close");

    // -----------------------------------------------------------------
    // Event Listeners
    // -----------------------------------------------------------------
    paymentBtn.addEventListener("click", () => {
        // Example data – in a real app this would come from the order form
        const paymentData = {
            amount: "100000",               // VND
            orderId: "ORD123456789",
            description: "Thanh toán đơn hàng",
            returnUrl: window.location.href // redirect back after payment
        };

        const qrUrl = createVietcombankQR(paymentData);
        paymentModalContent.innerHTML = `
            <h3>Quét QR để thanh toán</h3>
            <img src="${qrUrl}" alt="Vietcombank QR Code" style="max-width:100%;height:auto;">
            <p>Hoặc <a href="${qrUrl}" target="_blank">click vào đây</a> để mở trong trình duyệt.</p>
        `;

        paymentModal.style.display = "block";
    });

    // Close modal when clicking the X
    paymentClose.addEventListener("click", () => {
        paymentModal.style.display = "none";
    });

    // Close modal when clicking outside the dialog
    window.addEventListener("click", (e) => {
        if (e.target === paymentModal) {
            paymentModal.style.display = "none";
        }
    });

    // -----------------------------------------------------------------
    // Basic Styles (optional – can be moved to a CSS file)
    // -----------------------------------------------------------------
    const style = document.createElement("style");
    style.textContent = `
        .payment-btn {
            padding: 10px 20px;
            font-size: 1rem;
            cursor: pointer;
            margin: 5px;
            border: none;
            border-radius: 4px;
            background-color: #0066cc;
            color: #fff;
        }
        .payment-btn:hover {
            background-color: #004999;
        }
        .payment-modal {
            display: none;
            position: fixed;
            z-index: 1000;
            left: 0; top: 0;
            width: 100%; height: 100%;
            overflow: auto;
            background-color: rgba(0,0,0,0.5);
        }
        .payment-modal-dialog {
            background-color: #fff;
            margin: 10% auto;
            padding: 20px;
            border-radius: 8px;
            width: 90%;
            max-width: 400px;
            position: relative;
        }
        .payment-modal-close {
            position: absolute;
            right: 10px;
            top: 5px;
            font-size: 1.5rem;
            cursor: pointer;
        }
        .payment-modal-body img {
            display: block;
            margin: 0 auto 15px;
        }
    `;
    document.head.appendChild(style);
})();
