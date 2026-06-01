// 1. Selector mapping for legacy POS systems and local testing
const SELECTORS = {
  hairzzang: {
    phoneInput: "input[name='cellPhone']",
    priceText: "span.total-price",
    submitBtn: "button#savePayment"
  },
  handsos: {
    phoneInput: "#txt_cellphone",
    priceText: ".bill_total_price",
    submitBtn: "#btn_save_sale"
  },
  localhost: {
    // Selectors to allow testing directly on local preview web page
    phoneInput: "#vibe-pos-test-phone",
    priceText: "#vibe-pos-test-price",
    submitBtn: "#vibe-pos-test-submit"
  }
};

// 2. Identify current POS domain
function getPOSConfig() {
  const host = window.location.hostname;
  if (host.includes("hairzzang.com")) return SELECTORS.hairzzang;
  if (host.includes("handsos.com")) return SELECTORS.handsos;
  if (host.includes("localhost") || host.includes("127.0.0.1")) return SELECTORS.localhost;
  return null;
}

const config = getPOSConfig();

if (config) {
  console.log("[Vibe Scraper] Active POS scraping engine detected context:", window.location.hostname);
  
  // Set up live DOM observer to capture inputs when loaded or edited
  const observer = new MutationObserver(() => {
    tryDetections();
  });
  
  observer.observe(document.body, { childList: true, subtree: true });
  
  // Attempt initial capture
  tryDetections();
}

let lastPhone = "";
let lastPrice = "";

function tryDetections() {
  if (!config) return;
  
  const phoneEl = document.querySelector(config.phoneInput);
  const priceEl = document.querySelector(config.priceText);
  
  if (phoneEl && priceEl) {
    // Extract phone and price text values
    const phoneVal = phoneEl.tagName === "INPUT" ? phoneEl.value : phoneEl.textContent || "";
    const priceVal = priceEl.tagName === "INPUT" ? priceEl.value : priceEl.textContent || "";
    
    // Clean strings
    const cleanPhone = phoneVal.replace(/[^0-9]/g, "");
    const cleanPrice = priceVal.replace(/[^0-9]/g, "");
    
    if (cleanPhone && cleanPrice && (cleanPhone !== lastPhone || cleanPrice !== lastPrice)) {
      lastPhone = cleanPhone;
      lastPrice = cleanPrice;
      
      console.log(`[Vibe Scraper] Captured Customer Phone: ${cleanPhone}, Billing Amount: ${cleanPrice}`);
      injectVibeFloatingWidget(cleanPhone, parseInt(cleanPrice));
    }
  }
}

// 3. Inject Floating Vibe Wallet Integration Widget
function injectVibeFloatingWidget(phone, amount) {
  // Remove existing widget if any
  const existing = document.getElementById("vibe-floating-widget");
  if (existing) {
    existing.remove();
  }
  
  const widget = document.createElement("div");
  widget.id = "vibe-floating-widget";
  
  widget.innerHTML = `
    <div class="vibe-card">
      <div class="vibe-header">
        <span class="vibe-logo">V</span>
        <span class="vibe-title">Vibe POS 연동</span>
        <button id="vibe-close-btn" class="vibe-close">&times;</button>
      </div>
      <div class="vibe-body">
        <div class="vibe-row">
          <span class="vibe-label">고객 연락처</span>
          <span class="vibe-value font-mono">${formatPhone(phone)}</span>
        </div>
        <div class="vibe-row">
          <span class="vibe-label">청구 매출액</span>
          <span class="vibe-value text-amber font-mono">₩${amount.toLocaleString()}</span>
        </div>
        <p class="vibe-info">※ Vibe 회원 지갑의 선결제 잔액에서 차감 정산을 동기화할 수 있습니다.</p>
        <button id="vibe-deduct-btn" class="vibe-action-btn">Vibe 지갑에서 원클릭 차감</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(widget);
  
  // Close handler
  document.getElementById("vibe-close-btn")?.addEventListener("click", () => {
    widget.remove();
  });
  
  // Deduct submit handler
  const deductBtn = document.getElementById("vibe-deduct-btn");
  deductBtn?.addEventListener("click", async () => {
    deductBtn.innerText = "차감 승인 요청 중...";
    deductBtn.setAttribute("disabled", "true");
    
    try {
      // Connect to local Vibe App server to request transaction deduction
      const response = await fetch("http://localhost:3000/api/v1/ledger/deduct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          phone: phone,
          amount: amount,
          source: "chrome-extension"
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        deductBtn.innerText = "차감 성공 완료";
        deductBtn.style.backgroundColor = "#10b981";
        
        // Show success status
        const infoPara = widget.querySelector(".vibe-info");
        if (infoPara) {
          infoPara.textContent = `✅ 차감 완료! 남은 선결제 잔액: ₩${data.remainingBalance.toLocaleString()}`;
          infoPara.style.color = "#10b981";
        }
        
        // Simulate native POS confirmation
        setTimeout(() => {
          const nativeBtn = document.querySelector(config!.submitBtn) as HTMLButtonElement;
          if (nativeBtn) {
            console.log("[Vibe Scraper] Successfully deducted wallet. Auto-submitting legacy POS payment.");
            nativeBtn.click();
          } else {
            alert(`지갑 차감 완료! (POS 확인 버튼을 수동으로 눌러 전표를 최종 승인하세요.)`);
          }
          widget.remove();
        }, 1500);
        
      } else {
        alert(`차감 실패: ${data.message}`);
        resetButton();
      }
    } catch (err) {
      console.error(err);
      alert("❌ Vibe 로컬 서버 연결 실패. 어드민 서버(localhost:3000)가 켜져 있는지 확인하세요.");
      resetButton();
    }
  });
  
  function resetButton() {
    if (deductBtn) {
      deductBtn.innerText = "Vibe 지갑에서 원클릭 차감";
      deductBtn.removeAttribute("disabled");
    }
  }
}

// Utility to format phone number: 01012345678 -> 010-1234-5678
function formatPhone(num) {
  if (num.length === 11) {
    return num.replace(/(\d{3})(\d{4})(\d{4})/, "$1-$2-$3");
  }
  if (num.length === 10) {
    return num.replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3");
  }
  return num;
}
