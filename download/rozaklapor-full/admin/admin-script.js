/**
 * ROZAKLAPOR - Admin Panel Script
 * Developed by Rozak Kairos
 * Vanilla JavaScript - No Framework
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    API: {
      LOGIN: '/api/admin/login',
      VERIFY: '/api/admin/verify',
      CASES: '/api/cases',
      ADD_CASE: '/api/cases/add',
      EDIT_CASE: '/api/cases/edit',
      DELETE_CASE: '/api/cases/delete',
      UPLOAD: '/api/upload'
    }
  };

  // State
  let authToken = null;
  let uploadedFiles = [];

  // DOM Elements - will be initialized after DOM loads
  let loginSection, adminPanel, loginForm, passwordInput, loginError, loginBtn, logoutBtn;
  let tabBtns, addTab, manageTab, addCaseForm, casesList;
  let uploadArea, evidenceInput, previewGrid, resetFormBtn;
  let editModal, deleteModal, editCaseForm, toastContainer, lightbox, lightboxImg;

  // Initialize
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    // Initialize DOM elements
    loginSection = document.getElementById('loginSection');
    adminPanel = document.getElementById('adminPanel');
    loginForm = document.getElementById('loginForm');
    passwordInput = document.getElementById('passwordInput');
    loginError = document.getElementById('loginError');
    loginBtn = document.getElementById('loginBtn');
    logoutBtn = document.getElementById('logoutBtn');
    tabBtns = document.querySelectorAll('.tab-btn');
    addTab = document.getElementById('addTab');
    manageTab = document.getElementById('manageTab');
    addCaseForm = document.getElementById('addCaseForm');
    casesList = document.getElementById('casesList');
    uploadArea = document.getElementById('uploadArea');
    evidenceInput = document.getElementById('evidenceInput');
    previewGrid = document.getElementById('previewGrid');
    resetFormBtn = document.getElementById('resetFormBtn');
    editModal = document.getElementById('editModal');
    deleteModal = document.getElementById('deleteModal');
    editCaseForm = document.getElementById('editCaseForm');
    toastContainer = document.getElementById('toastContainer');
    lightbox = document.getElementById('lightbox');
    lightboxImg = document.getElementById('lightboxImg');

    checkExistingSession();
    setupEventListeners();
  }

  // Check Existing Session
  async function checkExistingSession() {
    const storedToken = sessionStorage.getItem('adminToken');
    if (storedToken) {
      try {
        const response = await fetch(CONFIG.API.VERIFY, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: storedToken })
        });

        const data = await response.json();
        if (data.success) {
          authToken = storedToken;
          showAdminPanel();
        }
      } catch (error) {
        sessionStorage.removeItem('adminToken');
      }
    }
  }

  // Setup Event Listeners
  function setupEventListeners() {
    // Login
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    // Tabs
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Add Case Form
    if (addCaseForm) addCaseForm.addEventListener('submit', handleAddCase);
    if (resetFormBtn) resetFormBtn.addEventListener('click', resetAddForm);

    // File Upload
    if (uploadArea) {
      uploadArea.addEventListener('click', (e) => {
        if (e.target === uploadArea || uploadArea.contains(e.target)) {
          evidenceInput.click();
        }
      });
      uploadArea.addEventListener('dragover', handleDragOver);
      uploadArea.addEventListener('dragleave', handleDragLeave);
      uploadArea.addEventListener('drop', handleDrop);
    }
    if (evidenceInput) evidenceInput.addEventListener('change', handleFileSelect);

    // Edit Modal
    const closeModal = document.getElementById('closeModal');
    const cancelEdit = document.getElementById('cancelEdit');
    if (closeModal) closeModal.addEventListener('click', closeEditModal);
    if (cancelEdit) cancelEdit.addEventListener('click', closeEditModal);
    if (editCaseForm) editCaseForm.addEventListener('submit', handleEditCase);

    // Delete Modal
    const closeDeleteModal = document.getElementById('closeDeleteModal');
    const cancelDelete = document.getElementById('cancelDelete');
    const confirmDelete = document.getElementById('confirmDelete');
    if (closeDeleteModal) closeDeleteModal.addEventListener('click', closeDeleteModalFn);
    if (cancelDelete) cancelDelete.addEventListener('click', closeDeleteModalFn);
    if (confirmDelete) confirmDelete.addEventListener('click', handleDeleteCase);

    // Close modals on overlay click
    if (editModal) {
      editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
      });
    }
    if (deleteModal) {
      deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModalFn();
      });
    }

    // Lightbox close
    if (lightbox) {
      lightbox.addEventListener('click', closeLightbox);
    }
  }

  // Handle Login
  async function handleLogin(e) {
    e.preventDefault();
    
    const password = passwordInput.value;
    if (!password) {
      showLoginError('Masukkan password');
      return;
    }

    setLoading(loginBtn, true);
    loginError.textContent = '';

    try {
      const response = await fetch(CONFIG.API.LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      const data = await response.json();

      if (data.success && data.token) {
        authToken = data.token;
        sessionStorage.setItem('adminToken', authToken);
        showAdminPanel();
        showToast('Login berhasil!', 'success');
      } else {
        showLoginError(data.message || 'Password salah');
      }
    } catch (error) {
      console.error('Login error:', error);
      showLoginError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(loginBtn, false);
    }
  }

  // Handle Logout
  function handleLogout() {
    authToken = null;
    sessionStorage.removeItem('adminToken');
    loginSection.style.display = 'flex';
    adminPanel.style.display = 'none';
    passwordInput.value = '';
    showToast('Berhasil logout', 'success');
  }

  // Show Admin Panel
  function showAdminPanel() {
    loginSection.style.display = 'none';
    adminPanel.style.display = 'block';
    loadCases();
  }

  // Show Login Error
  function showLoginError(message) {
    loginError.textContent = message;
    loginError.style.display = 'block';
  }

  // Switch Tab
  function switchTab(tabName) {
    tabBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    addTab.style.display = tabName === 'add' ? 'block' : 'none';
    manageTab.style.display = tabName === 'manage' ? 'block' : 'none';

    if (tabName === 'manage') {
      loadCases();
    }
  }

  // Load Cases
  async function loadCases() {
    try {
      const response = await fetch(CONFIG.API.CASES);
      const data = await response.json();

      if (data.success && data.cases) {
        renderCasesList(data.cases);
      } else {
        casesList.innerHTML = '<p style="padding: 40px; text-align: center; color: var(--text-muted);">Belum ada kasus.</p>';
      }
    } catch (error) {
      console.error('Error loading cases:', error);
      casesList.innerHTML = '<p style="padding: 40px; text-align: center; color: var(--neon-red);">Gagal memuat data.</p>';
    }
  }

  // Render Cases List
  function renderCasesList(cases) {
    if (cases.length === 0) {
      casesList.innerHTML = '<p style="padding: 40px; text-align: center; color: var(--text-muted);">Belum ada kasus terverifikasi.</p>';
      return;
    }

    casesList.innerHTML = cases.map(caseItem => `
      <div class="admin-case-item" data-id="${caseItem.id}">
        <div class="case-info">
          <h4>${escapeHTML(caseItem.title)}</h4>
          <p><span class="case-type">${escapeHTML(caseItem.type)}</span> • ${formatDate(caseItem.dateVerified)}</p>
        </div>
        <div class="case-actions">
          <button class="btn-edit" onclick="openEditModal('${caseItem.id}')">Edit</button>
          <button class="btn-delete" onclick="openDeleteModal('${caseItem.id}')">Hapus</button>
        </div>
      </div>
    `).join('');
  }

  // Handle Add Case
  async function handleAddCase(e) {
    e.preventDefault();

    const caseData = {
      title: document.getElementById('caseTitle').value,
      type: document.getElementById('caseType').value,
      chronology: document.getElementById('caseChronology').value,
      description: document.getElementById('caseDescription').value,
      dateReported: document.getElementById('caseDateReported').value || new Date().toISOString().split('T')[0],
      evidence: uploadedFiles.map(f => f.name),
      evidenceImages: uploadedFiles.map(f => f.data)
    };

    if (!caseData.title || !caseData.type || !caseData.chronology) {
      showToast('Lengkapi semua field yang wajib diisi', 'error');
      return;
    }

    const submitBtn = addCaseForm.querySelector('button[type="submit"]');
    setLoading(submitBtn, true);

    try {
      const response = await fetch(CONFIG.API.ADD_CASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(caseData)
      });

      const data = await response.json();

      if (data.success) {
        showToast('Kasus berhasil ditambahkan!', 'success');
        resetAddForm();
      } else {
        showToast(data.message || 'Gagal menambahkan kasus', 'error');
      }
    } catch (error) {
      console.error('Add case error:', error);
      showToast('Terjadi kesalahan', 'error');
    } finally {
      setLoading(submitBtn, false);
    }
  }

  // Reset Add Form
  function resetAddForm() {
    addCaseForm.reset();
    uploadedFiles = [];
    previewGrid.innerHTML = '';
  }

  // File Upload Handlers
  function handleDragOver(e) {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--neon-cyan)';
    uploadArea.style.background = 'rgba(0, 255, 255, 0.05)';
  }

  function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--border-color)';
    uploadArea.style.background = 'transparent';
  }

  function handleDrop(e) {
    e.preventDefault();
    handleDragLeave(e);
    const files = e.dataTransfer.files;
    processFiles(files);
  }

  function handleFileSelect(e) {
    const files = e.target.files;
    processFiles(files);
  }

  function processFiles(files) {
    Array.from(files).forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        showToast(`File ${file.name} terlalu besar (max 5MB)`, 'error');
        return;
      }

      if (!file.type.startsWith('image/')) {
        showToast(`${file.name} bukan file gambar`, 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        uploadedFiles.push({
          name: file.name,
          data: e.target.result,
          size: file.size
        });
        renderPreview();
      };
      reader.readAsDataURL(file);
    });
  }

  function renderPreview() {
    previewGrid.innerHTML = uploadedFiles.map((file, index) => `
      <div class="preview-item" onclick="openLightbox('${file.data}')">
        <img src="${file.data}" alt="${escapeHTML(file.name)}">
        <button class="preview-remove" onclick="event.stopPropagation(); removeFile(${index})">×</button>
        <div class="preview-name">${escapeHTML(file.name.substring(0, 15))}${file.name.length > 15 ? '...' : ''}</div>
      </div>
    `).join('');
  }

  // Remove file from preview
  window.removeFile = function(index) {
    uploadedFiles.splice(index, 1);
    renderPreview();
  };

  // Lightbox functions
  window.openLightbox = function(imageSrc) {
    lightboxImg.src = imageSrc;
    lightbox.style.display = 'flex';
  };

  function closeLightbox() {
    lightbox.style.display = 'none';
  }

  // Edit Modal
  window.openEditModal = async function(caseId) {
    try {
      const response = await fetch(`${CONFIG.API.CASES}?id=${caseId}`);
      const data = await response.json();

      if (data.success && data.case) {
        const caseItem = data.case;
        document.getElementById('editCaseId').value = caseItem.id;
        document.getElementById('editTitle').value = caseItem.title;
        document.getElementById('editType').value = caseItem.type;
        document.getElementById('editChronology').value = caseItem.chronology;
        document.getElementById('editDescription').value = caseItem.description || '';
        editModal.style.display = 'flex';
      }
    } catch (error) {
      showToast('Gagal memuat data kasus', 'error');
    }
  };

  function closeEditModal() {
    editModal.style.display = 'none';
  }

  async function handleEditCase(e) {
    e.preventDefault();

    const caseData = {
      id: document.getElementById('editCaseId').value,
      title: document.getElementById('editTitle').value,
      type: document.getElementById('editType').value,
      chronology: document.getElementById('editChronology').value,
      description: document.getElementById('editDescription').value
    };

    const submitBtn = editCaseForm.querySelector('button[type="submit"]');
    setLoading(submitBtn, true);

    try {
      const response = await fetch(CONFIG.API.EDIT_CASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(caseData)
      });

      const data = await response.json();

      if (data.success) {
        showToast('Kasus berhasil diupdate!', 'success');
        closeEditModal();
        loadCases();
      } else {
        showToast(data.message || 'Gagal mengupdate kasus', 'error');
      }
    } catch (error) {
      showToast('Terjadi kesalahan', 'error');
    } finally {
      setLoading(submitBtn, false);
    }
  }

  // Delete Modal
  window.openDeleteModal = function(caseId) {
    document.getElementById('deleteCaseId').value = caseId;
    deleteModal.style.display = 'flex';
  };

  function closeDeleteModalFn() {
    deleteModal.style.display = 'none';
  }

  async function handleDeleteCase() {
    const caseId = document.getElementById('deleteCaseId').value;
    const confirmBtn = document.getElementById('confirmDelete');
    setLoading(confirmBtn, true);

    try {
      const response = await fetch(CONFIG.API.DELETE_CASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ id: caseId })
      });

      const data = await response.json();

      if (data.success) {
        showToast('Kasus berhasil dihapus!', 'success');
        closeDeleteModalFn();
        loadCases();
      } else {
        showToast(data.message || 'Gagal menghapus kasus', 'error');
      }
    } catch (error) {
      showToast('Terjadi kesalahan', 'error');
    } finally {
      setLoading(confirmBtn, false);
    }
  }

  // Utility Functions
  function setLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
      btn.disabled = true;
      btn.dataset.originalText = btn.innerHTML;
      btn.innerHTML = '<span class="spinner"></span>LOADING...';
    } else {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.originalText || btn.textContent.replace('LOADING...', '').trim();
    }
  }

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

  function formatDate(dateString) {
    if (!dateString) return '-';
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    try {
      return new Date(dateString).toLocaleDateString('id-ID', options);
    } catch {
      return dateString;
    }
  }

  function escapeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

})();
