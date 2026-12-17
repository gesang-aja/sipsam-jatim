# SIPSAM — Sistem Informasi Pemetaan Pengelolaan Sampah Jawa Timur

![Status](https://img.shields.io/badge/Status-Completed-success)
![Python](https://img.shields.io/badge/Python-3.13-blue)
![Framework](https://img.shields.io/badge/Framework-Flask-lightgrey)
![Context](https://img.shields.io/badge/Magang-DPRKPCK%20Jawa%20Timur-blue)

**SIPSAM** adalah sistem informasi berbasis web yang dirancang untuk mengintegrasikan, menganalisis, dan memvisualisasikan data pengelolaan sampah kabupaten/kota di Provinsi Jawa Timur (periode data **2021–2025**). Proyek ini dikembangkan untuk mendukung penyusunan kebijakan persampahan yang tepat sasaran (*evidence-based policy*) di lingkungan **Dinas Perumahan Rakyat, Kawasan Permukiman dan Cipta Karya (DPRKPCK) Provinsi Jawa Timur**, khususnya pada Bidang Penyusunan Program dan Anggaran (Sungram).

---

## 📌 Latar Belakang & Tujuan

Kabupaten/kota di Jawa Timur memiliki karakteristik pengelolaan sampah yang beragam, baik dari sisi timbulan sampah, cakupan pelayanan, maupun ketersediaan sarana dan prasarana. Data persampahan dari SIPSN KLHK yang sebelumnya tersebar dalam berbagai file tahunan menyulitkan proses analisis serta identifikasi karakteristik wilayah secara cepat.

SIPSAM hadir untuk:
1. Mengintegrasikan dan membersihkan data (*data wrangling*) persampahan Jawa Timur tahun 2021–2025 menjadi satu dataset terpadu.
2. Melakukan segmentasi karakteristik daerah menggunakan metode ***Unsupervised Learning* (K-Means Clustering)** untuk memetakan prioritas intervensi.
3. Menyajikan visualisasi interaktif dan pemetaan spasial berbasis web agar mudah dipahami oleh pemangku kepentingan dalam mendukung pengambilan keputusan.

---

## ✨ Fitur Utama

Sistem ini terdiri dari beberapa halaman utama yang saling terintegrasi:
- **Halaman Home:** Pengenalan singkat mengenai sistem, tujuan, dan ringkasan informasi SIPSAM.
- **Halaman Dashboard:** Ringkasan metrik dan *Key Performance Indicators* (KPI) utama terkait pengelolaan sampah di Jawa Timur.
- **Halaman Trend:** Visualisasi tren historis timbulan, reduksi, dan penanganan sampah lintas wilayah (2021–2025).
- **Halaman Peta:** Pemetaan spasial interaktif kabupaten/kota di Jawa Timur menggunakan data GeoJSON berdasarkan hasil *clustering* karakteristik pengelolaan sampah.
- **Halaman Detail:** Informasi spesifik per daerah (kabupaten/kota) mengenai profil dan karakteristik persampahannya.

---

## 📊 Hasil Evaluasi & Visualisasi Clustering

Evaluasi penentuan jumlah klaster optimal menggunakan metode *Elbow* dan *Silhouette Score*:

| Metode Elbow | Silhouette Score | Visualisasi Cluster |
| :---: | :---: | :---: |
| ![Elbow Method](elbow.png) | ![Silhouette Score](sihloute.png) | ![Hasil Clustering](cluster.png) |

---

## 🛠️ Tech Stack

- **Backend:** Python, Flask
- **Frontend:** HTML (`Jinja2` Templates), CSS, JavaScript
- **Data Processing & Modeling:** Pandas, Scikit-Learn (K-Means Clustering) — *Jupyter Notebook*
- **Geospasial & Peta:** GeoJSON (`id-ji.min.geojson`)

---

## 📁 Struktur Proyek

```text
SIPSAM/
├── data_clean/                 # Dataset bersih siap pakai
│   ├── hasil_clustering.csv    # Output segmentasi K-Means
│   ├── hasil_prepo.csv         # Data hasil preprocessing
│   └── Sampah_2021_2025.csv    # Data gabungan 2021–2025
├── data_raw/                   # Dataset mentah SIPSN KLHK (2021–2025)
│   ├── Data_Capaian_SIPSN_KLHK_2021.xlsx
│   ├── ...
│   └── Sampah_2021_2025.xlsx
├── notebooks/
│   └── cluster.ipynb           # Eksplorasi data & pemodelan K-Means
├── static/                     # Aset statis frontend
│   ├── css/
│   ├── img/
│   ├── js/
│   └── json/                   # File GeoJSON peta Jawa Timur
├── templates/                  # Template HTML (Flask/Jinja2)
│   ├── base.html
│   └── index.html
├── app.py                      # Entry point aplikasi Flask
├── cluster.png                 # Grafik hasil clustering
├── elbow.png                   # Grafik metode Elbow
├── sihloute.png                # Grafik Silhouette Score
├── requirements.txt            # Daftar dependensi Python
└── README.md
```

---

## 🚀 Cara Instalasi & Menjalankan Secara Lokal

1. **Clone repository ini**
   ```bash
   git clone [https://github.com/gesang-aja/sipsam-jatim.git](https://github.com/gesang-aja/sipsam-jatim.git)
   cd sipsam-jatim
   ```

2. **Buat dan aktifkan virtual environment (disarankan)**
   ```bash
   python -m venv .venv
   # Untuk Windows (Git Bash):
   source .venv/Scripts/activate
   # Untuk Windows (PowerShell / CMD):
   .venv\Scripts\activate
   # Untuk macOS / Linux:
   source .venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Jalankan aplikasi**
   ```bash
   python app.py
   ```

5. **Akses aplikasi**
   Buka browser dan kunjungi `http://127.0.0.1:5000` (atau sesuai alamat lokal yang muncul di terminal).

---

## 👨‍💻 Pengembang

Proyek ini dikembangkan sebagai bagian dari program **Magang Mandiri (Maret – Juli 2026)** di DPRKPCK Provinsi Jawa Timur.

- **Nama:** Gesang Nur Zamroji
- **Program Studi:** S1 Sains Data, FMIPA — Universitas Negeri Surabaya (UNESA)
- **GitHub:** [@gesang-aja](https://github.com/gesang-aja)
