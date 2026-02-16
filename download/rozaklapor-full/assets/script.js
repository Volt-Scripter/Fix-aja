/**
 * ROZAKLAPOR - Public Page Script
 * Developed by Rozak Kairos
 * Vanilla JavaScript - No Framework
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    API_BASE: '/api',
    CASES_ENDPOINT: '/api/cases'
  };

  // DOM Elements
  let casesContainer;
  let totalCasesEl;
  let totalTypesEl;
  let toastContainer;

  // Initialize
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    // Get DOM elements after page loads
    casesContainer = document.getElementById('casesContainer');
    totalCasesEl = document.getElementById('totalCases');
    totalTypesEl = document.getElementById('totalTypes');
    toastContainer = document.getElementById('toastContainer');
    
    loadCases();
    setupSmoothScroll();
  }

  // Load Cases from API
  async function loadCases() {
    try {
      const response = await fetch(CONFIG.CASES_ENDPOINT);
      const data = await response.json();

      if (data.success && data.cases) {
        renderCases(data.cases);
        updateStats(data.cases);
      } else {
        showError('Gagal memuat data kasus');
      }
    } catch (error) {
      console.error('Error loading cases:', error);
      renderDemoCases();
    }
  }

  // Render Cases
  function renderCases(cases) {
    if (!casesContainer) return;
    
    if (!cases || cases.length === 0) {
      casesContainer.innerHTML = `
        <div class="case-card case-loading">
          <p class="loading-text">Belum ada kasus terverifikasi saat ini.</p>
        </div>
      `;
      return;
    }

    const casesHTML = cases.map(caseItem => createCaseCard(caseItem)).join('');
    casesContainer.innerHTML = casesHTML;
  }

  // Create Case Card HTML
  function createCaseCard(caseItem) {
    const typeClass = caseItem.type.toLowerCase().includes('penipuan') || 
                      caseItem.type.toLowerCase().includes('scam') ? 'danger' : '';
    
    // Create evidence gallery if exists
    let evidenceHTML = '';
    if (caseItem.evidenceImages && caseItem.evidenceImages.length > 0) {
      evidenceHTML = `
        <div class="evidence-gallery">
          ${caseItem.evidenceImages.map((img, idx) => `
            <img src="${img}" alt="Bukti ${idx + 1}" class="evidence-thumb" onclick="openLightbox('${img}')">
          `).join('')}
        </div>
      `;
    }
    
    return `
      <article class="case-card">
        <div class="case-header">
          <span class="case-type ${typeClass}">${escapeHTML(caseItem.type)}</span>
          <span class="case-status">Terverifikasi</span>
        </div>
        <div class="case-body">
          <h3 class="case-title">${escapeHTML(caseItem.title)}</h3>
          <p class="case-chronology">${escapeHTML(caseItem.chronology)}</p>
          <p class="case-description"><strong>Modus:</strong> ${escapeHTML(caseItem.description)}</p>
          ${evidenceHTML}
        </div>
        <div class="case-footer">
          <span class="case-date">📅 ${formatDate(caseItem.dateVerified)}</span>
          <span class="case-evidence">
            📎 ${caseItem.evidence ? caseItem.evidence.length : 0} Bukti
          </span>
        </div>
      </article>
    `;
  }

  // Lightbox for viewing images
  window.openLightbox = function(imageSrc) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox-overlay';
    lightbox.innerHTML = `
      <span class="lightbox-close">&times;</span>
      <img src="${imageSrc}" alt="Bukti">
    `;
    lightbox.addEventListener('click', () => lightbox.remove());
    document.body.appendChild(lightbox);
  };

  // Render Demo Cases (fallback)
  function renderDemoCases() {
    const demoCases = [
      {
        id: 'demo_001',
        title: 'Penipuan Investasi Bodong CryptoX',
        type: 'Investasi Bodong',
        chronology: 'Korban dijanjikan keuntungan 50% per bulan dari investasi cryptocurrency. Setelah transfer dana sebesar Rp 15.000.000, pelaku menghilang dan grup WhatsApp dibubarkan.',
        description: 'Modus operandi: Pelaku membuat grup WhatsApp dengan anggota yang sebagian besar adalah akun palsu yang memamerkan keuntungan. Setelah transfer, pelaku memblokir korban.',
        evidence: ['screenshot_chat_1.jpg', 'bukti_transfer_1.jpg'],
        status: 'verified',
        dateVerified: '2024-12-18'
      },
      {
        id: 'demo_002',
        title: 'Scammer Jual Beli Online - iPhone Murah',
        type: 'Penipuan Online Shop',
        chronology: 'Pelaku menawarkan iPhone 15 Pro dengan harga di bawah pasar (Rp 8.000.000). Korban tertarik dan melakukan transfer DP. Setelah transfer, pelaku tidak mengirim barang.',
        description: 'Modus: Menawarkan barang elektronik dengan harga murah di marketplace dan media sosial. Menggunakan akun palsu dengan foto dan testimoni palsu.',
        evidence: ['screenshot_marketplace.jpg', 'bukti_tf.jpg'],
        status: 'verified',
        dateVerified: '2024-12-12'
      },
      {
        id: 'demo_003',
        title: 'Phishing Link - Hadiah Undian Bank',
        type: 'Phishing',
        chronology: 'Korban menerima SMS yang mengaku dari bank terkenal, menyatakan menang undian Rp 50.000.000. Korban mengklik link dan mengisi data kartu kredit.',
        description: 'Modus: Mengirim SMS/WA dengan link palsu yang tampilannya mirip website resmi bank. Data yang diambil digunakan untuk transaksi online.',
        evidence: ['sms_phishing.jpg', 'website_palsu.jpg'],
        status: 'verified',
        dateVerified: '2024-12-08'
      }
    ];

    renderCases(demoCases);
    updateStats(demoCases);
  }

  // Update Statistics
  function updateStats(cases) {
    if (totalCasesEl) {
      animateNumber(totalCasesEl, cases.length);
    }

    if (totalTypesEl) {
      const uniqueTypes = [...new Set(cases.map(c => c.type))];
      animateNumber(totalTypesEl, uniqueTypes.length);
    }
  }

  // Animate Number
  function animateNumber(element, target) {
    const duration = 1000;
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (target - start) * easeOut);
      
      element.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // Format Date
  function formatDate(dateString) {
    if (!dateString) return '-';
    
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    try {
      return new Date(dateString).toLocaleDateString('id-ID', options);
    } catch {
      return dateString;
    }
  }

  // Escape HTML
  function escapeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Show Error
  function showError(message) {
    if (!casesContainer) return;
    casesContainer.innerHTML = `
      <div class="case-card case-loading">
        <p class="loading-text" style="color: var(--neon-red);">${escapeHTML(message)}</p>
      </div>
    `;
  }

  // Setup Smooth Scroll
  function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        if (href) {
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });
          }
        }
      });
    });
  }

  // Show Toast Notification
  function showToast(message, type = 'success') {
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s ease reverse';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

})();
