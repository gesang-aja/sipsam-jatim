from flask import Flask, render_template, request, jsonify, json
import pandas as pd
import os

app = Flask(__name__)

# =====================================================================
# DYNAMIC PATH RESOLUTION (Anti-Crash saat Deployment)
# =====================================================================
# Mencari letak folder dari file app.py secara otomatis
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Arahkan path file menggunakan os.path.join agar kompatibel dengan Windows & Linux Server
# Di sini diasumsikan file hasil_prepo.csv dan hasil_clustering.csv ditaruh di folder 'data'
PATH_PREPO = os.path.join(BASE_DIR, "data_clean", "hasil_prepo.csv")
PATH_CLUSTERING = os.path.join(BASE_DIR, "data_clean", "hasil_clustering.csv")
PATH_GEOJSON = os.path.join(BASE_DIR, "static", "json", "id-ji.min.geojson")

# 1. Membaca dataset secara global menggunakan path dinamis
df_global = pd.read_csv(PATH_PREPO)
df_cluster_global = pd.read_csv(PATH_CLUSTERING)


# =====================================================================
# FUNGSI HELPER UTAMA: LOGIKA PERHITUNGAN DAN FILTERING CENTRAL
# =====================================================================
def hitung_metrik_sampah(tahun, kabkota):
    df = df_global.copy()
    
    # Kunci berdasarkan tahun terpilih
    df_by_year = df[df["tahun"] == int(tahun)]
    
    if kabkota != "Semua":
        # SKENARIO 1: TAHUN SPESIFIK & KABUPATEN SPESIFIK
        df_filtered = df_by_year[df_by_year["nama_kabkota"] == kabkota]
        
        # Proteksi data kosong (Anti-Crash)
        if not df_filtered.empty:
            total_timbulan = float(df_filtered["jml_timbulan_tahun"].values[0])
            total_pengurangan = float(df_filtered["jml_pengurangan_tahun"].values[0])
            total_penanganan = float(df_filtered["jml_penanganan_tahun"].values[0])
            total_kelola = float(df_filtered["jml_kelola"].values[0])
            
            persen_pengurangan = float(df_filtered["persen_pengurangan"].values[0])
            persen_penanganan = float(df_filtered["persen_penanganan"].values[0])
            persen_kelola = float(df_filtered["persen_kelola"].values[0])
        else:
            total_timbulan = total_pengurangan = total_penanganan = total_kelola = 0.0
            persen_pengurangan = persen_penanganan = persen_kelola = 0.0
    else:
        # SKENARIO 2: TAHUN SPESIFIK & SEMUA KABUPATEN (PROVINSI)
        df_filtered = df_by_year
        
        total_timbulan = df_filtered["jml_timbulan_tahun"].sum()
        total_pengurangan = df_filtered["jml_pengurangan_tahun"].sum()
        total_penanganan = df_filtered["jml_penanganan_tahun"].sum()
        total_kelola = df_filtered["jml_kelola"].sum()
        
        if total_timbulan > 0:
            persen_pengurangan = (total_pengurangan / total_timbulan) * 100
            persen_penanganan = (total_penanganan / total_timbulan) * 100
            persen_kelola = (total_kelola / total_timbulan) * 100
        else:
            persen_pengurangan = persen_penanganan = persen_kelola = 0.0

    # -------------------------------------------------------------
    # GUARDRAIL LOGIC: Jinakkan data over-claim untuk Chart visual
    # -------------------------------------------------------------
    if persen_pengurangan > 100: persen_pengurangan = 100.0
    if persen_penanganan > 100: persen_penanganan = 100.0
    if persen_kelola > 100: persen_kelola = 100.0

    percent_belum = 100.0 - persen_kelola
    if percent_belum < 0: percent_belum = 0.0

    # Kalkulasi sisa volume belum terkelola (Ton)
    belum_terkelola = total_timbulan - total_kelola
    if belum_terkelola < 0: belum_terkelola = 0.0

    # Pack hasilnya ke dalam dictionary pack
    return {
        "total_timbulan": round(total_timbulan),
        "total_penanganan": round(total_penanganan),
        "total_pengurangan": round(total_pengurangan),
        "belum_terkelola": round(belum_terkelola),
        "persen_kelola": round(persen_kelola, 2),
        "persen_pengurangan": round(persen_pengurangan, 2),
        "persen_penanganan": round(persen_penanganan, 2),
        "persen_belum": round(percent_belum, 2)
    }


# =====================================================================
# ROUTE WEB UTAMA (HOME)
# =====================================================================
@app.route("/")
def home():
    df = df_global.copy()
    df_cluster = df_cluster_global.copy()
    print("\n=== DATA KOLOM RECYCLING RATE DI CSV ===")
    
    # 1. Buat cluster_dict untuk kebutuhan Map/JS
    cluster_dict = {}
    for index, row in df_cluster.iterrows():
        cluster_dict[row['nama_kabkota']] = {
            'cluster': int(row['cluster']),
            'timbulan': float(row.get('jml_timbulan_tahun', 0)),
            'persen_kelola': float(row.get('persen_kelola', 0)),
            'persen_belum': float(row.get('persen_belum_terkelola', 0)),
            'persen_kurang': float(row.get('persen_pengurangan', 0)),
            'persen_tangani': float(row.get('persen_penanganan', 0))
        }

    # 2. Mengonversi dataframe cluster menjadi format list yang dibaca oleh Jinja2 HTML
    kabupaten_data = []
    for index, row in df_cluster.iterrows():
        kabupaten_data.append({
            "nama_kabupaten": row['nama_kabkota'],
            "cluster_id": int(row['cluster']),
            "persen_kelola": round(float(row.get('persen_kelola', 0)), 2),
            "persen_penanganan": round(float(row.get('persen_penanganan', 0)), 2),
            "persen_pengurangan": round(float(row.get('persen_pengurangan', 0)), 2),
            "recycling_rate": round(float(row.get('persen_recycling_rate', 0)), 2) 
        })

    # 3. Baca file GeoJSON menggunakan PATH dinamis
    try:
        with open(PATH_GEOJSON, 'r', encoding='utf-8') as f:
            geojson_data = json.load(f)
    except Exception as e:
        print("Gagal load GeoJSON:", e)
        geojson_data = {}
    
    list_tahun = sorted(df["tahun"].unique(), reverse=True)
    selected_tahun = request.args.get("tahun")
    selected_kabkota = request.args.get("kabkota")
    
    if not selected_tahun or selected_tahun == "Semua":
        selected_tahun = str(list_tahun[0])
        
    if not selected_kabkota:
        selected_kabkota = "Semua"

    df_by_year = df[df["tahun"] == int(selected_tahun)]
    list_kabkota = sorted(df_by_year["nama_kabkota"].unique())

    metrik = hitung_metrik_sampah(selected_tahun, selected_kabkota)
    data_heatmap = []
    
    return render_template(
        "index.html",
        total_timbulan=metrik["total_timbulan"],
        total_penanganan=metrik["total_penanganan"],
        total_pengurangan=metrik["total_pengurangan"],
        belum_terkelola=metrik["belum_terkelola"],
        
        persen_kelola=metrik["persen_kelola"],
        persen_pengurangan=metrik["persen_pengurangan"],
        persen_penanganan=metrik["persen_penanganan"],
        persen_belum=metrik["persen_belum"],
        
        data_heatmap=data_heatmap,
        list_tahun=list_tahun,
        list_kabkota=list_kabkota,
        selected_tahun=selected_tahun,
        selected_kabkota=selected_kabkota,
        
        cluster_data=json.dumps(cluster_dict),
        geojson_data=json.dumps(geojson_data),
        kabupaten_data=kabupaten_data
    )

# =====================================================================
# ROUTE API DROPDOWN KABKOTA DINAMIS
# =====================================================================
@app.route("/api/kabkota/<tahun>")
def get_kabkota_by_tahun(tahun):
    df_by_year = df_global[df_global["tahun"] == int(tahun)]
    list_kabkota = sorted(df_by_year["nama_kabkota"].unique())
    return jsonify(list_kabkota)


# =====================================================================
# ROUTE API DASHBOARD (UNTUK REFRESH DATA VIA AJAX KLIEN)
# =====================================================================
@app.route("/api/dashboard")
def api_dashboard():
    tahun = request.args.get("tahun")
    kabkota = request.args.get("kabkota")

    if not tahun:
        return jsonify({"error": "Parameter tahun required"}), 400

    metrik = hitung_metrik_sampah(tahun, kabkota)
    return jsonify(metrik)


@app.route("/api/trend")
def api_trend():
    kabkota = request.args.get("kabkota", "Semua")
    df = df_global.copy()
    
    if kabkota != "Semua":
        df_filtered = df[df["nama_kabkota"] == kabkota]
    else:
        df_filtered = df

    df_trend = df_filtered.groupby("tahun").agg({
        "jml_timbulan_tahun": "sum",
        "jml_pengurangan_tahun": "sum",
        "jml_penanganan_tahun": "sum"
    }).reset_index().sort_values("tahun")

    return jsonify({
        "tahun": df_trend["tahun"].tolist(),
        "timbulan": [round(x) for x in df_trend["jml_timbulan_tahun"].tolist()],
        "pengurangan": [round(x) for x in df_trend["jml_pengurangan_tahun"].tolist()],
        "penanganan": [round(x) for x in df_trend["jml_penanganan_tahun"].tolist()]
    })

if __name__ == "__main__":
    app.run(debug=True)