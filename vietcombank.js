/**
 * Vietcombank Payment Module
 * -------------------------------------------------
 * This lightweight module automatically creates a "Thanh toán Vietcombank"
 * button and a modal dialog that displays:
 *   - Bank name & branch
 *   - Account number (copyable)
 *   - Transfer content (copyable)
 *   - VietQR QR code (generated via URLSearchParams)
 *   - Quick‑copy buttons
 *   - Confirmation button
 *
 * The module does **not** modify any existing CSS/layout of the page.
 * It only injects the necessary HTML elements and minimal inline styles.
 *
 * Usage:
 *   Just include <script src="vietcombank.js"></script> before </body>.
 *   The script runs automatically.
 */

(() => {
    // ==== Configuration ======================================================
    const config = {
        bankName: "Ngân hàng TMCP Ngoại thương Việt Nam (Vietcombank)",
        branch: "Chi nhánh Hà Nội",
        accountNumber: "1234567890123456",
        accountHolder: "Công ty SMT TECH AI Pro",
        transferContent: "Thanh toán đơn hàng #SMT2024",
        // VietQR base URL – you can replace it with the real endpoint if needed
        qrBaseUrl: "https://vietqr.vn/qr",
        // Optional: additional QR parameters (e.g., amount)
        qrParams: {
            // amount: "100000", // VND – uncomment if you want to pre‑fill amount
        }
    };

    // ==== Helper Functions ===================================================
    const createElement = (tag, attrs = {}, children = []) => {
        const el = document.createElement(tag);
        Object.entries(attrs).forEach(([k, v]) => {
            if (k === "style") {
                Object.assign(el.style, v);
            } else if (k.startsWith("data-")) {
                el.setAttribute(k, v);
            } else if (k === "className") {
                el.className = v;
            } else {
                el[k] = v;
            }
        });
        children.forEach(child => {
            if (typeof child === "string") {
                el.appendChild(document.createTextNode(child));
            } else {
                el.appendChild(child);
            }
        });
        return el;
    };

    const copyToClipboard = async (text, btn) => {
        try {
            await navigator.clipboard.writeText(text);
            const original = btn.textContent;
            btn.textContent = "Đã sao chép!";
            setTimeout(() => (btn.textContent = original), 1500);
        } catch (e) {
            console.error("Copy failed", e);
        }
    };

    const buildQrUrl = () => {
        const params = new URLSearchParams({
            bank: "Vietcombank",
            branch: config.branch,
            account: config.accountNumber,
            amount: config.qrParams.amount || "",
            content: config.transferContent,
            // any other param you need
        });
        // Remove empty params (e.g., amount if not set)
        for (const [k, v] of params.entries()) {
            if (!v) params.delete(k);
        }
        return `${config.qrBaseUrl}?${params.toString()}`;
    };

    // ==== Create Button ======================================================
    const paymentBtn = createElement(
        "button",
        {
            type: "button",
            className: "vietcombank-pay-btn",
            style: {
                padding: "10px 20px",
                backgroundColor: "#0066CC",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "1rem",
                margin: "10px 0"
            },
            onclick: () => (modal.style.display = "flex")
        },
        ["Thanh toán Vietcombank"]
    );

    // ==== Create Modal =======================================================
    const modalOverlayStyle = {
        position: "fixed",
        top: "0",
        left: "0",
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "none",
        alignItems: "center",
        justifyContent: "center",
        zIndex: "10000"
    };

    const modalContentStyle = {
        backgroundColor: "#fff",
        padding: "20px",
        borderRadius: "8px",
        maxWidth: "400px",
        width: "90%",
        boxSizing: "border-box",
        textAlign: "center",
        position: "relative"
    };

    const closeBtn = createElement(
        "span",
        {
            style: {
                position: "absolute",
                top: "10px",
                right: "15px",
                fontSize: "1.5rem",
                cursor: "pointer"
            },
            onclick: () => (modal.style.display = "none")
        },
        ["×"]
    );

    const qrImg = createElement("img", {
        src: buildQrUrl(),
        alt: "VietQR",
        style: {
            width: "100%",
            maxWidth: "250px",
            margin: "15px 0"
        }
    });

    const copyAccountBtn = createElement(
        "button",
        {
            type: "button",
            style: {
                marginLeft: "8px",
                padding: "4px 8px",
                cursor: "pointer"
            },
            onclick: (e) => copyToClipboard(config.accountNumber, e.target)
        },
        ["Sao chép"]
    );

    const copyContentBtn = createElement(
        "button",
        {
            type: "button",
            style: {
                marginLeft: "8px",
                padding: "4px 8px",
                cursor: "pointer"
            },
            onclick: (e) => copyToClipboard(config.transferContent, e.target)
        },
        ["Sao chép"]
    );

    const confirmBtn = createElement(
        "button",
        {
            type: "button",
            style: {
                marginTop: "20px",
                padding: "10px 20px",
                backgroundColor: "#28a745",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
            },
            onclick: () => {
                alert("Cảm ơn bạn đã xác nhận đã chuyển khoản!");
                modal.style.display = "none";
            }
        },
        ["Tôi đã chuyển khoản"]
    );

    const modal = createElement(
        "div",
        { style: modalOverlayStyle, id: "vietcombank-modal" },
        [
            createElement(
                "div",
                { style: modalContentStyle },
                [
                    closeBtn,
                    createElement("h2", {}, ["Thanh toán Vietcombank"]),
                    createElement("p", {}, [
                        `${config.bankName} - ${config.branch}`
                    ]),
                    createElement("p", {}, [
                        "Số tài khoản: ",
                        createElement(
                            "strong",
                            {},
                            [config.accountNumber]
                        ),
                        copyAccountBtn
                    ]),
                    createElement("p", {}, [
                        "Chủ tài khoản: ",
                        createElement("strong", {}, [config.accountHolder])
                    ]),
                    createElement("p", {}, [
                        "Nội dung chuyển khoản: ",
                        createElement(
                            "strong",
                            {},
                            [config.transferContent]
                        ),
                        copyContentBtn
                    ]),
                    qrImg,
                    confirmBtn
                ]
            )
        ]
    );

    // ==== Insert Elements into DOM ===========================================
    // Append button – try to place it after the last existing button or at the end of body
    const container = document.body;
    container.appendChild(paymentBtn);
    container.appendChild(modal);
})();
