export const metadata = {
  title: 'RozakLapor - Portal Laporan Kejahatan Digital',
  description: 'Portal publik untuk melaporkan dan mengakses informasi kasus scammer, penipuan, dan kejahatan digital lainnya.',
};

export default function HomePage() {
  return (
    <>
      {/* Background Effects */}
      <div className="bg-grid" />
      <div className="bg-glow" />

      {/* Header */}
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <div className="logo-icon">R</div>
              <div className="logo-text">
                <h1>ROZAKLAPOR</h1>
                <p>Portal Kejahatan Digital</p>
              </div>
            </div>
            <nav className="nav-links">
              <a href="#kasus">Daftar Kasus</a>
              <a href="#panduan">Panduan Pengaduan</a>
              <a href="#lapor">Kirim Laporan</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <span className="hero-badge">🔒 VERIFIED REPORTS</span>
          <h2>Bersama Melawan <span>Kejahatan Digital</span></h2>
          <p>Portal publik untuk melaporkan dan mengakses informasi kasus scammer, penipuan, dan kejahatan digital lainnya. Semua laporan telah diverifikasi.</p>
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number" id="totalCases">0</span>
              <span className="stat-label">Kasus Terverifikasi</span>
            </div>
            <div className="stat-item">
              <span className="stat-number" id="totalTypes">0</span>
              <span className="stat-label">Jenis Kejahatan</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Pengaduan Online</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cases Section */}
      <section className="section" id="kasus">
        <div className="container">
          <div className="section-header">
            <h2>📋 Daftar Kasus Terverifikasi</h2>
            <p>Informasi lengkap mengenai kasus-kasus penipuan dan kejahatan digital yang telah diverifikasi oleh tim kami.</p>
            <div className="section-line" />
          </div>
          
          <div className="cases-grid" id="casesContainer">
            <div className="case-card case-loading">
              <p className="loading-text">Memuat data kasus...</p>
            </div>
          </div>
        </div>
      </section>

      {/* Guide Section */}
      <section className="section" id="panduan">
        <div className="container">
          <div className="section-header">
            <h2>📖 Panduan Pengaduan</h2>
            <p>Ikuti panduan lengkap berikut untuk mengajukan laporan dengan benar dan efektif.</p>
            <div className="section-line" />
          </div>

          <div className="guide-section">
            <div className="guide-grid">
              {/* Step by Step */}
              <div className="guide-block">
                <h3><span className="icon">1</span> Cara Mengajukan Pengaduan</h3>
                <ul className="guide-list step-list">
                  <li>Kumpulkan bukti yang valid dan relevan</li>
                  <li>Siapkan kronologi kejadian secara runtut dan jelas</li>
                  <li>Kirim laporan ke email resmi yang tertera</li>
                  <li>Lampirkan foto / screenshot bukti pendukung</li>
                  <li>Pastikan laporan sesuai format yang ditentukan</li>
                </ul>
              </div>

              {/* Bukti yang Diterima */}
              <div className="guide-block">
                <h3><span className="icon">✓</span> Bukti yang DITERIMA</h3>
                <ul className="guide-list">
                  <li>Screenshot percakapan chat</li>
                  <li>Bukti transfer / pembayaran</li>
                  <li>Foto aktivitas penipuan</li>
                  <li>Kronologi waktu & kejadian</li>
                  <li>Link atau identitas target (opsional)</li>
                </ul>
              </div>

              {/* Proses Verifikasi */}
              <div className="guide-block">
                <h3><span className="icon">🔍</span> Proses Verifikasi</h3>
                <ul className="guide-list">
                  <li>Diperiksa manual oleh admin</li>
                  <li>Dicek keaslian & konsistensi bukti</li>
                  <li>Laporan valid → dipublikasikan</li>
                  <li>Laporan tidak valid → ditolak</li>
                  <li>Proses 1-3 hari kerja</li>
                </ul>
              </div>

              {/* Laporan yang Ditolak */}
              <div className="guide-block">
                <h3><span className="icon">✗</span> Laporan yang DITOLAK</h3>
                <ul className="guide-list rejected">
                  <li>Tanpa bukti pendukung</li>
                  <li>Bukti tidak relevan</li>
                  <li>Laporan palsu / fitnah</li>
                  <li>Spam / duplikat laporan</li>
                  <li>Opini tanpa kejadian nyata</li>
                </ul>
              </div>
            </div>

            {/* Format Laporan */}
            <div className="guide-block guide-format">
              <h3><span className="icon">📝</span> Format Laporan</h3>
              <div className="format-box">
                <pre className="format-text">{`SUBJEK: [JENIS KASUS] - Judul Singkat

DATA PELAPOR (Opsional):
- Nama: (boleh samar)
- Kontak: email/wa (untuk follow-up)

KRONOLOGI:
[Tuliskan kronologi kejadian secara runtut]

BUKTI PENDUKUNG:
[Lampirkan screenshot/foto/bukti transfer]

IDENTITAS PELAKU:
- Nama/Akun: 
- Platform:
- Kontak yang digunakan:

KRONOLOGI WAKTU:
[Tanggal dan waktu kejadian]`}</pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Email CTA Section */}
      <section className="section" id="lapor">
        <div className="container">
          <div className="email-cta">
            <h3>📧 Kirim Laporan Anda Sekarang</h3>
            <p>Gunakan email resmi di bawah ini untuk mengirimkan laporan. Tim kami akan memverifikasi setiap laporan yang masuk.</p>
            <a href="mailto:lapor.rozak@gmail.com?subject=Laporan%20Kasus%20-%20RozakLapor" className="email-link">
              <span>✉️</span>
              lapor.rozak@gmail.com
            </a>
            <p className="email-note">
              Setiap laporan akan diverifikasi dalam 1-3 hari kerja.<br />
              Laporan valid akan dipublikasikan di halaman ini.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-logo">ROZAKLAPOR</div>
            <p className="footer-text">Portal Publik Laporan Kejahatan Digital<br />Setiap laporan telah diverifikasi untuk keakuratan informasi.</p>
            <p className="footer-credit">Developed by Rozak Kairos</p>
          </div>
        </div>
      </footer>

      {/* Toast Container */}
      <div className="toast-container" id="toastContainer" />

      {/* Script */}
      <script src="/assets/script.js" defer />
    </>
  );
}
