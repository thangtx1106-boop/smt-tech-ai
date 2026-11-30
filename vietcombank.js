(() => {
  const VCB_CONFIG = {
    bankBin: "VCB",
    accountNumber: "1022297739",
    accountHolder: "NGUYEN VIET THANG",
    amount: 50000,
    amountText: "50.000 VNĐ / 30 ngày",
    defaultContent: "SMT + Email đăng ký của bạn",
  };

  function detectUserEmail() {
    const emailInput = document.querySelector(
      'input[type="email"], input[name*="email" i], input[id*="email" i], input[placeholder*="email" i]'
    );
    if (emailInput && emailInput.value && emailInput.value.includes("@")) {
      return emailInput.value.trim();
    }

    const text = document.body ? document.body.textContent || "" : "";
    const match = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    return match ? match[0].trim() : "";
  }

  function getTransferContent() {
    const email = detectUserEmail();
    return email ? `SMT ${email}` : VCB_CONFIG.defaultContent;
  }

  function buildVietQRUrl(content) {
    const params = new URLSearchParams({
      amount: String(VCB_CONFIG.amount),
      addInfo: content,
      accountName: VCB_CONFIG.accountHolder,
    });
    return `https://img.vietqr.io/image/${VCB_CONFIG.bankBin}-${VCB_CONFIG.accountNumber}-compact2.png?${params.toString()}`;
  }

  function showToast(message, anchorEl) {
    let toast = document.getElementById("vcb-copy-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "vcb-copy-toast";
      toast.style.cssText = [
        "position:fixed",
        "bottom:20px",
        "left:50%",
        "transform:translateX(-50%)",
        "background:#0f766e",
        "color:#ffffff",
        "padding:8px 14px",
        "border-radius:8px",
        "font-size:13px",
        "font-weight:600",
        "z-index:2147483647",
        "box-shadow:0 6px 20px rgba(0,0,0,0.35)",
        "transition:opacity 0.2s ease",
        "pointer-events:none",
      ].join(";");
      document.body.appendChild(toast);
    }

    if (anchorEl && anchorEl.getBoundingClientRect) {
      const rect = anchorEl.getBoundingClientRect();
      if (rect.top > 60) {
        toast.style.bottom = "auto";
        toast.style.top = `${Math.max(12, rect.top - 40)}px`;
      }
    }

    toast.textContent = message;
    toast.style.opacity = "1";

    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.opacity = "0";
    }, 1800);
  }

  async function copyText(text, triggerEl) {
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast(`Đã sao chép: ${text}`, triggerEl);
    } catch (_) {
      showToast("Không thể sao chép tự động, hãy giữ tay để copy", triggerEl);
    }
  }

  function findTransferBox() {
    const nodes = Array.from(document.querySelectorAll("div, section"));
    let bestMatch = null;

    for (const el of nodes) {
      const txt = el.textContent || "";
      const hasAcc = txt.includes(VCB_CONFIG.accountNumber);
      const hasName = txt.includes(VCB_CONFIG.accountHolder);
      const hasHeading =
        txt.toUpperCase().includes("THÔNG TIN CHUYỂN KHOẢN") ||
        txt.toUpperCase().includes("VIETCOMBANK");

      if (hasAcc && (hasName || hasHeading)) {
        if (!bestMatch || txt.length < bestMatch.textContent.length) {
          bestMatch = el;
        }
      }
    }

    return bestMatch;
  }

  function enhanceTransferUI() {
    const contentText = getTransferContent();
    const section = findTransferBox();
    if (!section) return;

    const allEls = Array.from(section.querySelectorAll("*"));
    for (const el of allEls) {
      if (
        el.children.length === 0 &&
        typeof el.textContent === "string" &&
        el.textContent.trim().startsWith("SMT + Email")
      ) {
        el.textContent = contentText;
      }
    }

    const buttons = Array.from(
      section.querySelectorAll("button, [role='button']")
    );
    const copyButtons = buttons.filter((btn) => {
      const label = (btn.textContent || "").trim().toLowerCase();
      return label === "copy" || label.includes("sao chép");
    });

    copyButtons.forEach((btn, idx) => {
      if (btn.dataset.vcbBound === "1") return;
      btn.dataset.vcbBound = "1";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const currentContent = getTransferContent();
        const rowText = (
          (btn.closest("tr, div") && btn.closest("tr, div").textContent) ||
          ""
        ).toLowerCase();

        const isContentBtn =
          rowText.includes("nội dung") ||
          rowText.includes("smt") ||
          idx === copyButtons.length - 1;

        const valueToCopy = isContentBtn
          ? currentContent
          : VCB_CONFIG.accountNumber;
        copyText(valueToCopy, btn);
      });
    });

    let qrBox = document.getElementById("vcb-qr-widget");
    const qrUrl = buildVietQRUrl(contentText);

    if (!qrBox) {
      qrBox = document.createElement("div");
      qrBox.id = "vcb-qr-widget";
      qrBox.style.cssText = [
        "margin-top:12px",
        "padding:12px",
        "border-radius:10px",
        "border:1px solid rgba(56,189,248,0.28)",
        "background:rgba(15,23,42,0.65)",
        "text-align:center",
      ].join(";");

      const qrTitle = document.createElement("div");
      qrTitle.textContent = "Quét mã VietQR để chuyển khoản nhanh";
      qrTitle.style.cssText =
        "font-size:12px;font-weight:600;color:#93c5fd;margin-bottom:8px;";

      const qrImg = document.createElement("img");
      qrImg.id = "vcb-qr-image";
      qrImg.alt = "Mã QR Vietcombank";
      qrImg.src = qrUrl;
      qrImg.style.cssText = [
        "width:184px",
        "height:184px",
        "max-width:100%",
        "border-radius:8px",
        "background:#ffffff",
        "padding:6px",
        "margin:0 auto 10px auto",
        "display:block",
      ].join(";");

      const confirmBtn = document.createElement("button");
      confirmBtn.type = "button";
      confirmBtn.textContent = "Tôi đã chuyển khoản 50.000đ";
      confirmBtn.style.cssText = [
        "width:100%",
        "padding:9px 12px",
        "border:none",
        "border-radius:8px",
        "background:#0284c7",
        "color:#ffffff",
        "font-size:13px",
        "font-weight:600",
        "cursor:pointer",
      ].join(";");

      const statusNote = document.createElement("div");
      statusNote.id = "vcb-confirm-status";
      statusNote.style.cssText =
        "margin-top:8px;font-size:12px;color:#cbd5e1;line-height:1.4;";

      confirmBtn.addEventListener("click", () => {
        const latestContent = getTransferContent();
        statusNote.innerHTML =
          `Đã ghi nhận yêu cầu kiểm tra với nội dung: <b>${latestContent}</b>. ` +
          `Vui lòng giữ biên lai và kiểm tra trạng thái gói Pro sau khi chuyển khoản hoàn tất.`;
        showToast("Đã ghi nhận xác nhận chuyển khoản", confirmBtn);
      });

      qrBox.appendChild(qrTitle);
      qrBox.appendChild(qrImg);
      qrBox.appendChild(confirmBtn);
      qrBox.appendChild(statusNote);
      section.appendChild(qrBox);
    } else {
      const qrImg = document.getElementById("vcb-qr-image");
      if (qrImg && qrImg.src !== qrUrl) {
        qrImg.src = qrUrl;
      }
    }
  }

  let scheduled = false;
  function scheduleEnhance() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      enhanceTransferUI();
    });
  }

  function init() {
    enhanceTransferUI();
    if (document.body) {
      const observer = new MutationObserver(scheduleEnhance);
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.SMTVCBPayment = {
    refresh: enhanceTransferUI,
    getTransferContent,
    buildVietQRUrl,
  };
})();
