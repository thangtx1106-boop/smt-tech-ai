/**
 * vietcombank.js
 *
 * Modal component for the "Gói Tháng SMT TECH AI Pro" payment via Vietcombank.
 * Includes:
 *   - Account number: 1022297739
 *   - Account holder: NGUYEN VIET THANG
 *   - Amount: 50.000 VNĐ (30 days)
 *   - Transfer content: "SMT + Email đăng ký của bạn"
 *   - Copy‑to‑clipboard button for the transfer content
 *   - QR code (VietQR) generation
 *   - Confirmation button that validates the transfer status (mocked)
 *
 * This file is written in plain JavaScript (ES6) and can be imported into any
 * front‑end framework (React, Vue, plain HTML) with minimal adjustments.
 */

(() => {
  // -------------------------------------------------------------------------
  // Configuration – update only if any payment detail changes
  // -------------------------------------------------------------------------
  const CONFIG = {
    bankName: "Vietcombank",
    accountNumber: "1022297739",
    accountHolder: "NGUYEN VIET THANG",
    amountVND: 50000,
    amountFormatted: "50.000 VNĐ",
    duration: "30 ngày",
    transferContentTemplate: "SMT {email}",
    qrDataTemplate:
      "bank://VietQR?account={account}&amount={amount}&content={content}",
    // Mock API endpoint for confirming the transfer (replace with real one)
    confirmEndpoint: "https://api.example.com/vietcombank/confirm",
  };

  // -------------------------------------------------------------------------
  // Helper utilities
  // -------------------------------------------------------------------------
  /**
   * Formats a number as VND currency with dot as thousands separator.
   * @param {number} value
   * @returns {string}
   */
  const formatVND = (value) =>
    value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  /**
   * Generates the transfer content string using the user's email.
   * @param {string} email
   * @returns {string}
   */
  const generateTransferContent = (email) =>
    CONFIG.transferContentTemplate.replace("{email}", email.trim());

  /**
   * Generates the VietQR data string.
   * @param {string} email
   * @returns {string}
   */
  const generateQRData = (email) => {
    const content = encodeURIComponent(generateTransferContent(email));
    const amount = encodeURIComponent(CONFIG.amountVND);
    const account = encodeURIComponent(CONFIG.accountNumber);
    return CONFIG.qrDataTemplate
      .replace("{account}", account)
      .replace("{amount}", amount)
      .replace("{content}", content);
  };

  /**
   * Copies a given text to the clipboard.
   * @param {string} text
   */
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("Nội dung chuyển khoản đã được sao chép!");
    } catch (err) {
      console.error("Copy failed", err);
      alert("Không thể sao chép nội dung. Vui lòng sao chép thủ công.");
    }
  };

  /**
   * Calls the mock confirmation endpoint.
   * Replace with real API logic as needed.
   * @param {string} email
   * @returns {Promise<boolean>}
   */
  const confirmTransfer = async (email) => {
    try {
      const response = await fetch(CONFIG.confirmEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, amount: CONFIG.amountVND }),
      });
      const data = await response.json();
      return data.success === true;
    } catch (e) {
      console.error("Confirmation error:", e);
      return false;
    }
  };

  // -------------------------------------------------------------------------
  // Modal creation
  // -------------------------------------------------------------------------
  /**
   * Creates and shows the payment modal.
   * @param {string} userEmail - Email of the user who is buying the plan.
   */
  const showVietcombankModal = (userEmail) => {
    // Guard: ensure email is provided
    if (!userEmail) {
      alert("Vui lòng nhập email để tạo nội dung chuyển khoản.");
      return;
    }

    // Remove any existing modal
    const existing = document.getElementById("vietcombank-modal");
    if (existing) existing.remove();

    // Build modal container
    const modal = document.createElement("div");
    modal.id = "vietcombank-modal";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0,0,0,0.6)";
    modal.style.display = "flex";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";
    modal.style.zIndex = "10000";

    // Modal content box
    const box = document.createElement("div");
    box.style.background = "#fff";
    box.style.borderRadius = "8px";
    box.style.maxWidth = "500px";
    box.style.width = "90%";
    box.style.padding = "20px";
    box.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
    box.style.fontFamily = "'Helvetica Neue', Helvetica, Arial, sans-serif";

    // Title
    const title = document.createElement("h2");
    title.innerText = "Thanh toán gói tháng SMT TECH AI Pro";
    title.style.marginTop = "0";
    title.style.color = "#2c3e50";
    box.appendChild(title);

    // Bank details table
    const table = document.createElement("table");
    table.style.width = "100%";
    table.style.borderCollapse = "collapse";
    const rows = [
      ["Ngân hàng", CONFIG.bankName],
      ["Số tài khoản", CONFIG.accountNumber],
      ["Chủ tài khoản", CONFIG.accountHolder],
      ["Số tiền", `${CONFIG.amountFormatted} (${CONFIG.duration})`],
      [
        "Nội dung CK",
        generateTransferContent(userEmail),
      ],
    ];
    rows.forEach(([label, value]) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.innerText = label;
      th.style.textAlign = "left";
      th.style.padding = "6px 0";
      th.style.width = "40%";
      const td = document.createElement("td");
      td.innerText = value;
      td.style.padding = "6px 0";
      tr.appendChild(th);
      tr.appendChild(td);
      table.appendChild(tr);
    });
    box.appendChild(table);

    // Copy button for transfer content
    const copyBtn = document.createElement("button");
    copyBtn.innerText = "Sao chép nội dung CK";
    copyBtn.style.marginTop = "12px";
    copyBtn.style.padding = "8px 12px";
    copyBtn.style.background = "#27ae60";
    copyBtn.style.color = "#fff";
    copyBtn.style.border = "none";
    copyBtn.style.borderRadius = "4px";
    copyBtn.style.cursor = "pointer";
    copyBtn.onclick = () =>
      copyToClipboard(generateTransferContent(userEmail));
    box.appendChild(copyBtn);

    // QR Code (using Google Chart API for simplicity)
    const qrImg = document.createElement("img");
    const qrData = generateQRData(userEmail);
    const qrUrl = `https://chart.googleapis.com/chart?chs=200x200&cht=qr&chl=${encodeURIComponent(
      qrData
    )}`;
    qrImg.src = qrUrl;
    qrImg.alt = "VietQR";
    qrImg.style.display = "block";
    qrImg.style.margin = "20px auto";
    box.appendChild(qrImg);

    // Confirmation button
    const confirmBtn = document.createElement("button");
    confirmBtn.innerText = "Xác nhận đã chuyển khoản";
    confirmBtn.style.marginTop = "10px";
    confirmBtn.style.padding = "10px 16px";
    confirmBtn.style.background = "#2980b9";
    confirmBtn.style.color = "#fff";
    confirmBtn.style.border = "none";
    confirmBtn.style.borderRadius = "4px";
    confirmBtn.style.cursor = "pointer";
    confirmBtn.onclick = async () => {
      confirmBtn.disabled = true;
      confirmBtn.innerText = "Đang kiểm tra...";
      const ok = await confirmTransfer(userEmail);
      if (ok) {
        alert("Xác nhận thành công! Bạn đã được nâng cấp lên gói Pro.");
        modal.remove();
        // TODO: trigger UI refresh / upgrade logic here
      } else {
        alert(
          "Chưa nhận được xác nhận. Vui lòng kiểm tra lại giao dịch và thử lại."
        );
        confirmBtn.disabled = false;
        confirmBtn.innerText = "Xác nhận đã chuyển khoản";
      }
    };
    box.appendChild(confirmBtn);

    // Close (X) button
    const closeBtn = document.createElement("span");
    closeBtn.innerHTML = "&times;";
    closeBtn.style.position = "absolute";
    closeBtn.style.top = "12px";
    closeBtn.style.right = "20px";
    closeBtn.style.fontSize = "24px";
    closeBtn.style.cursor = "pointer";
    closeBtn.onclick = () => modal.remove();
    box.appendChild(closeBtn);

    modal.appendChild(box);
    document.body.appendChild(modal);
  };

  // -------------------------------------------------------------------------
  // Export (for module bundlers) or attach to window (for plain script)
  // -------------------------------------------------------------------------
  if (typeof module !== "undefined" && module.exports) {
    // CommonJS
    module.exports = { showVietcombankModal };
  } else if (typeof define === "function" && define.amd) {
    // AMD
    define([], () => ({ showVietcombankModal }));
  } else {
    // Browser global
    window.showVietcombankModal = showVietcombankModal;
  }
})();
