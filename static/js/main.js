// ==========================================================================
// INISIALISASI BOOTSTRAP SCROLLSPY OTOMATIS VIA JAVASCRIPT
// ==========================================================================
document.addEventListener('DOMContentLoaded', function () {
    // Jalankan scrollspy dengan target navbar lo
    const dataSpy = new bootstrap.ScrollSpy(document.body, {
        target: '#navbarNav', // Mengunci ID pembungkus menu navbar lo
        offset: 100           // Jarak toleransi pixel saat scroll mendekati section
    });
});





document.addEventListener("DOMContentLoaded", function () {
    // =================================================================
    // DOM ELEMENTS SELECTOR
    // =================================================================
    const dropdownTahun = document.getElementById("tahun");
    const dropdownKabkota = document.getElementById("kabkota");
    const dropdownTrendKabkota = document.getElementById("trendKabkota");

    // Deklarasi variabel chart global agar bisa diakses oleh fungsi AJAX
    let penangananChart;
    let penguranganChart;
    let kelolaChart;
    let trendChart;

    // =================================================================
    // NEW FEATURE: INTEGRASI SELECT2 (SEARCH DROPDOWN)
    // =================================================================
    if (typeof jQuery !== 'undefined' && jQuery().select2) {
        // Mengubah class .select2-enable menjadi input yang bisa dicari
        $('.select2-enable').select2({
            theme: 'bootstrap-5',
            width: '100%',
            placeholder: 'Cari atau Pilih...',
            allowClear: false
        });

        // FIXED: Pemicu event listener dinamis berdasarkan dropdown mana yang diklik user
        $('.select2-enable').on('select2:select', function (e) {
            const currentId = e.target.id;
            
            if (currentId === 'trendKabkota') {
                // Jika yang di-search adalah filter trend, update line chart trend
                updateTrendChart();
            } else if (currentId === 'tahun' || currentId === 'kabkota') {
                // Jika yang di-search adalah filter utama dashboard KPI, update KPI atas
                triggerFilter();
            }
        });
    }

    // =================================================================
    // 1. LOGIKA UTAMA DASHBOARD ATAS (KPI & DONUT CHARTS)
    // =================================================================
    async function triggerFilter() {
        // Fallback guardrail jika element dropdown belum ter-load sempurna
        const tahun = dropdownTahun ? dropdownTahun.value : "";
        const kabkota = dropdownKabkota ? dropdownKabkota.value : "Semua";

        if (!tahun) return; // Jangan fetch kalau tahun kosong

        try {
            const response = await fetch(
                `/api/dashboard?tahun=${tahun}&kabkota=${encodeURIComponent(kabkota)}`
            );
            const data = await response.json();

            // UPDATE ANGKA METRIK DI CARD KPI
            if(document.getElementById("totalTimbulan")) {
                document.getElementById("totalTimbulan").innerText = data.total_timbulan.toLocaleString();
            }
            if(document.getElementById("totalPenanganan")) {
                document.getElementById("totalPenanganan").innerText = data.total_penanganan.toLocaleString();
            }
            if(document.getElementById("totalPengurangan")) {
                document.getElementById("totalPengurangan").innerText = data.total_pengurangan.toLocaleString();
            }
            if(document.getElementById("belumTerkelola")) {
                document.getElementById("belumTerkelola").innerText = data.belum_terkelola.toLocaleString();
            }

            // REFRESH DATA CHART 1: PENANGANAN
            if (penangananChart) {
                penangananChart.data.datasets[0].data = [data.persen_penanganan, 100 - data.persen_penanganan];
                penangananChart.update();
            }

            // REFRESH DATA CHART 2: PENGURANGAN
            if (penguranganChart) {
                penguranganChart.data.datasets[0].data = [data.persen_pengurangan, 100 - data.persen_pengurangan];
                penguranganChart.update();
            }

            // REFRESH DATA CHART 3: STATUS KELOLA
            if (kelolaChart) {
                kelolaChart.data.datasets[0].data = [data.persen_kelola, data.persen_belum];
                kelolaChart.update();
            }
            
        } catch (error) {
            console.error("Gagal mengambil data dashboard:", error);
        }
    }

    // =================================================================
    // 2. LOGIKA UTAMA TREND CHART (FILTER INDEPENDEN)
    // =================================================================
    async function updateTrendChart() {
        const kabkota = dropdownTrendKabkota ? dropdownTrendKabkota.value : "Semua";

        try {
            const response = await fetch(`/api/trend?kabkota=${encodeURIComponent(kabkota)}`);
            const trendData = await response.json();

            if (trendChart) {
                trendChart.data.labels = trendData.tahun; // Sumbu X
                trendChart.data.datasets[0].data = trendData.timbulan;
                trendChart.data.datasets[1].data = trendData.pengurangan;
                trendChart.data.datasets[2].data = trendData.penanganan;
                trendChart.update();
            }
        } catch (error) {
            console.error("Gagal mengambil data trend:", error);
        }
    }

    // LISTENER DROPDOWN EVENT (Fallback jika Select2 tidak aktif)
    if (dropdownTahun) dropdownTahun.addEventListener("change", triggerFilter);
    if (dropdownKabkota) dropdownKabkota.addEventListener("change", triggerFilter);
    if (dropdownTrendKabkota) dropdownTrendKabkota.addEventListener("change", updateTrendChart);

    // =================================================================
    // INITIALIZATION & CONFIGURATION CHART.JS (BUILD OBJECT)
    // =================================================================
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: "bottom", labels: { padding: 15, font: { size: 12 } } },
            datalabels: {
                color: "#fff",
                font: { weight: "bold", size: 13 },
                formatter: function(value) { return value.toFixed(1) + "%"; }
            }
        }
    };

    // Build Chart Penanganan
    const ctx3 = document.getElementById("penangananChart");
    if (ctx3) {
        penangananChart = new Chart(ctx3, {
            type: "doughnut",
            data: { labels: ["Penanganan", "Sisa"], datasets: [{ data: [0, 100], backgroundColor: ["#0d6efd", "#9dbfe1"] }] },
            options: commonOptions,
            plugins: [ChartDataLabels]
        });
    }

    // Build Chart Pengurangan
    const ctx2 = document.getElementById("penguranganChart");
    if (ctx2) {
        penguranganChart = new Chart(ctx2, {
            type: "doughnut",
            data: { labels: ["Pengurangan", "Sisa"], datasets: [{ data: [0, 100], backgroundColor: ["#28a745", "#b1d7ba"] }] },
            options: commonOptions,
            plugins: [ChartDataLabels]
        });
    }

    // Build Chart Status Kelola
    const ctx1 = document.getElementById("kelolaChart");
    if (ctx1) {
        kelolaChart = new Chart(ctx1, {
            type: "doughnut",
            data: { labels: ["Terkelola", "Belum Terkelola"], datasets: [{ data: [0, 100], backgroundColor: ["#198754", "#dc3545"] }] },
            options: commonOptions,
            plugins: [ChartDataLabels]
        });
    }

    // Build Trend Line Chart
    const ctxTrend = document.getElementById("trendChart");
    if (ctxTrend) {
        trendChart = new Chart(ctxTrend, {
            type: "line",
            data: {
                labels: [],
                datasets: [
                    { label: "Total Timbulan (Ton)", data: [], borderColor: "#343a40", backgroundColor: "transparent", tension: 0.2, borderWidth: 3 },
                    { label: "Total Pengurangan (Ton)", data: [], borderColor: "#28a745", backgroundColor: "transparent", tension: 0.2, borderWidth: 3 },
                    { label: "Total Penanganan (Ton)", data: [], borderColor: "#0d6efd", backgroundColor: "transparent", tension: 0.2, borderWidth: 3 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: "bottom" },
                    datalabels: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { callback: function(value) { return value.toLocaleString() + " Ton"; } } }
                }
            }
        });
    }

    // EXECUTE FIRST LOAD
    triggerFilter();
    updateTrendChart();


    // =================================================================
    // 3. LOGIKA UTAMA PETA CHOROPLETH JAWA TIMUR (LEAFLET)
    // =================================================================
    if (typeof clusterMapData !== 'undefined' && typeof jajatimGeoJSON !== 'undefined' && jajatimGeoJSON.features) {
        
        // 1. Inisialisasi Peta Leaflet (Fokus Tengah Jawa Timur)
        const map = L.map('map').setView([-7.5360, 112.2384], 8);

        // 2. Base Layer Peta Terang
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
        }).addTo(map);

        // 3. Fungsi Pewarnaan Cluster (KALIBRASI CENTROID)
        function getColor(clusterId) {
            const id = parseInt(clusterId);
            if (id === 0) return '#28a745'; // Hijau -> Terkelola Tinggi (73%)
            if (id === 2) return '#ffc107'; // Kuning -> Terkelola Sedang (51%)
            if (id === 1) return '#dc3545'; // Merah -> Terkelola Sangat Rendah (12%)
            return '#e9ecef';               // Abu-abu jika data kosong
        }

        // Helper membersihkan string nama wilayah agar sinkron 100%
        function cleanName(name) {
            if (!name) return "";
            return name.trim().toLowerCase();
        }

        // Lookup table versi "Clean Name" biar gak ada wilayah yang gagal terwarnai
        const cleanClusterMap = {};
        Object.keys(clusterMapData).forEach(key => {
            cleanClusterMap[cleanName(key)] = clusterMapData[key];
        });

        // 4. Atur Style Poligon GeoJSON
        function styleFeature(feature) {
            const namaDaerah = feature.properties.name; 
            const dataWilayah = cleanClusterMap[cleanName(namaDaerah)];
            const clusterId = dataWilayah !== undefined ? dataWilayah.cluster : undefined;

            return {
                fillColor: getColor(clusterId),
                weight: 1.5,
                opacity: 1,
                color: '#ffffff',
                fillOpacity: 0.75
            };
        }

        // 5. Fungsi Interaksi Mouse & Pembuatan Tabel Popup
        function onEachFeature(feature, layer) {
            const namaDaerah = feature.properties.name;
            const dataWilayah = cleanClusterMap[cleanName(namaDaerah)];

            let clusterId = "Tidak Diketahui";
            let timbulan = 0;
            let pKelola = 0;
            let pBelum = 0;
            let pKurang = 0;
            let pTangani = 0;

            if (dataWilayah) {
                clusterId = dataWilayah.cluster;
                timbulan = dataWilayah.timbulan;
                pKelola = dataWilayah.persen_kelola;
                pBelum = dataWilayah.persen_belum;
                pKurang = dataWilayah.persen_kurang;
                pTangani = dataWilayah.persen_tangani;
            }

            function formatAngka(num) {
                return Number(num).toLocaleString('id-ID', { maximumFractionDigits: 0 });
            }

            function formatPersen(num) {
                let val = parseFloat(num);
                if (isNaN(val)) return '0.0%';
                if (val > 0 && val <= 1) val = val * 100; // Mengubah desimal murni (0.31 -> 31%)
                return val.toFixed(1) + '%';
            }

            layer.bindPopup(`
                <div style="font-family: sans-serif; width: 260px; padding: 5px;">
                    <h6 style="margin: 0 0 5px 0; font-weight: bold; color: #198754;">${namaDaerah}</h6>
                    <span class="badge" style="background-color: ${getColor(clusterId)}; color: #fff; padding: 4px 8px; border-radius: 4px; font-size: 11px; display: inline-block; margin-bottom: 8px;">
                        Status: Cluster ${clusterId}
                    </span>
                    <hr style="margin: 6px 0; border: 0; border-top: 1px solid #ddd;">
                    
                    <table style="width: 100%; font-size: 12px; border-collapse: collapse; line-height: 1.8;">
                        <tr>
                            <td style="color: #666; padding: 2px 0;">📦 Total Timbulan</td>
                            <td style="text-align: right; font-weight: bold; color: #333;">${formatAngka(timbulan)} <span style="font-size: 10px; font-weight: normal; color: #888;">ton/th</span></td>
                        </tr>
                        <tr>
                            <td style="color: #666; padding: 2px 0;">✅ Sampah Terkelola</td>
                            <td style="text-align: right; font-weight: bold; color: #198754;">${formatPersen(pKelola)}</td>
                        </tr>
                        <tr style="font-size: 11px; background-color: #f9f9f9;">
                            <td style="color: #888; padding-left: 12px;">♻️ Pengurangan</td>
                            <td style="text-align: right; color: #555;">${formatPersen(pKurang)}</td>
                        </tr>
                        <tr style="font-size: 11px; background-color: #f9f9f9;">
                            <td style="color: #888; padding-left: 12px;">⚙️ Penanganan</td>
                            <td style="text-align: right; color: #555;">${formatPersen(pTangani)}</td>
                        </tr>
                        <tr>
                            <td style="color: #666; padding: 2px 0;">⚠️ Belum Terkelola</td>
                            <td style="text-align: right; font-weight: bold; color: #dc3545;">${formatPersen(pBelum)}</td>
                        </tr>
                    </table>
                </div>
            `);

            layer.on({
                mouseover: function (e) {
                    var layer = e.target;
                    layer.setStyle({ weight: 3, color: '#666', fillOpacity: 0.9 });
                    layer.bringToFront();
                },
                mouseout: function (e) {
                    geojsonLayer.resetStyle(e.target);
                }
            });
        }

        // Gambar Layer Choropleth
        const geojsonLayer = L.geoJSON(jajatimGeoJSON, {
            style: styleFeature,
            onEachFeature: onEachFeature
        }).addTo(map);

        // Tombol Reset View (Home)
        const homeButton = L.control({ position: 'topleft' }); 
        homeButton.onAdd = function () {
            const div = L.DomUtil.create('div', 'leaflet-bar leaflet-control leaflet-control-custom');
            div.innerHTML = `
                <button title="Pusatkan Kembali ke Jawa Timur" style="background-color: #fff; border: none; width: 30px; height: 30px; cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 2px; transition: background-color 0.2s;" onmouseover="this.style.backgroundColor='#f4f4f4'" onmouseout="this.style.backgroundColor='#fff'">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#333333" class="bi bi-house-door-fill" viewBox="0 0 16 16">
                        <path d="M6.5 14.5v-3.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v3.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5V7a.5.5 0 0 0-.196-.393L8.304 2.15a.5.5 0 0 0-.608 0L.197 6.607A.5.5 0 0 0 0 7v6.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5Z"/>
                    </svg>
                </button>
            `;
            div.onclick = function (e) {
                e.stopPropagation(); 
                map.setView([-7.5360, 112.2384], 8); 
            };
            return div;
        };
        homeButton.addTo(map);
    }
});





// =====================================================================
// FEATURE 1: FILTER CLUSTER & SEARCH JALUR UTAMA (FIXED & AKTIF!)
// =====================================================================

// Simpan status filter cluster yang sedang aktif (default: all)
let currentClusterFilter = 'all';

function setClusterFilter(clusterId, element) {
    // 1. Atur efek active pada tombol filter yang diklik
    const buttons = element.closest('.btn-group').querySelectorAll('.btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
    
    // 2. Update status filter saat ini lalu jalankan fungsi filter utama
    currentClusterFilter = clusterId.toString();
    filterTableDetail();
}

function filterTableDetail() {
    // Ambil input pencarian nama daerah
    const searchInput = document.getElementById('search-wilayah').value.toLowerCase();
    const rows = document.querySelectorAll('#body-tabel-detail .cluster-row');
    
    rows.forEach(row => {
        const rowCluster = row.getAttribute('data-cluster').toString();
        const rowNama = row.getAttribute('data-nama');
        
        // Cek kecocokan filter cluster dan filter teks pencarian sekaligus
        const matchCluster = (currentClusterFilter === 'all' || rowCluster === currentClusterFilter);
        const matchSearch = rowNama.includes(searchInput);
        
        if (matchCluster && matchSearch) {
            row.style.display = ''; // Tampilkan baris jika lolos semua kriteria
        } else {
            row.style.display = 'none'; // Sembunyikan jika salah satu gagal
        }
    });
}

// =====================================================================
// FEATURE 2: SORTING INTERAKTIF (HANYA KABUPATEN & KOLOM PERSEN)
// =====================================================================

// Variabel arah sorting untuk 5 kolom utama (true = ascending, false = descending)
let sortDirections = [true, true, true, true, true];

function sortTable(columnIndex) {
    // Proteksi: jangan eksekusi kalau yang diklik kolom cluster (indeks 5)
    if (columnIndex > 4) return;

    const tableBody = document.getElementById("body-tabel-detail");
    if (!tableBody) return;
    
    // Ambil semua baris data di dalam body tabel
    const rows = Array.from(tableBody.querySelectorAll("tr.cluster-row"));
    
    // Balik arah sort khusus untuk kolom yang sedang diklik
    sortDirections[columnIndex] = !sortDirections[columnIndex];
    const isAscending = sortDirections[columnIndex];

    rows.sort((rowA, rowB) => {
        const cellA = rowA.getElementsByTagName("td")[columnIndex].innerText.trim();
        const cellB = rowB.getElementsByTagName("td")[columnIndex].innerText.trim();

        // Bersihkan data persen untuk keperluan kalkulasi angka desimal
        const cleanA = cellA.replace(/%/g, '').trim();
        const cleanB = cellB.replace(/%/g, '').trim();

        const isNumA = !isNaN(cleanA) && cleanA !== '';
        const isNumB = !isNaN(cleanB) && cleanB !== '';

        if (isNumA && isNumB) {
            const numA = parseFloat(cleanA);
            const numB = parseFloat(cleanB);
            return isAscending ? numA - numB : numB - numA;
        } else {
            return isAscending 
                ? cellA.localeCompare(cellB, undefined, { numeric: true, sensitivity: 'base' })
                : cellB.localeCompare(cellA, undefined, { numeric: true, sensitivity: 'base' });
        }
    });

    // Masukkan kembali baris data yang sudah rapi ke HTML tabel
    rows.forEach(row => tableBody.appendChild(row));

    // =====================================================================
    // UPDATE LOGIKA PANAH DEKAT TEKS (KHUSUS KOLOM AKTIF)
    // =====================================================================
    const indukTabel = tableBody.closest("table");
    if (indukTabel) {
        const headers = indukTabel.querySelectorAll("thead th");
        
        headers.forEach((th, idx) => {
            const iconContainer = th.querySelector(".sort-icon");
            if (iconContainer) {
                if (idx === columnIndex) {
                    // Kolom Aktif: Panah tegas biru mepet teks
                    iconContainer.innerText = isAscending ? "↑" : "↓";
                    iconContainer.className = "sort-icon text-primary fw-bold ms-2";
                    iconContainer.style.fontSize = "16px";
                } else {
                    // Kolom Pasif: Balikin jadi netral abu-abu
                    iconContainer.innerText = "↕";
                    iconContainer.className = "sort-icon text-muted opacity-75 ms-2";
                    iconContainer.style.fontSize = "15px";
                }
            }
        });
    }
}