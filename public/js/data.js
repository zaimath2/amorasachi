window.RT_DATA = (function () {
  const AGE_GROUPS = [
    { id: '15-24m', label: '15–24 Bulan', shortLabel: '15–24 Bln', stage: 'Batita Awal' },
    { id: '2-3y', label: '2–3 Tahun', shortLabel: '2–3 Thn', stage: 'Toddler Aktif' },
    { id: '3-4y', label: '3–4 Tahun', shortLabel: '3–4 Thn', stage: 'Pra-Sekolah Awal' },
    { id: '4-5y', label: '4–5 Tahun', shortLabel: '4–5 Thn', stage: 'TK A / Eksplorasi' },
    { id: '5-6y', label: '5–6 Tahun', shortLabel: '5–6 Thn', stage: 'TK B / Siap Sekolah' }
  ];

  const DOMAINS = [
    'Motorik Kasar',
    'Motorik Halus',
    'Bahasa & Komunikasi',
    'Kognitif',
    'Sosial & Kemandirian'
  ];

  const CURRICULUM_GUIDES = [
    {
      key: 'Montessori',
      cls: '',
      badge: 'Kemandirian',
      tagCls: 'tag-montessori',
      summary: '"Bantu aku melakukannya sendiri." Fokus pada lingkungan tertata setinggi anak, kebebasan dalam batasan, dan latihan kehidupan praktis.',
      byAge: {
        '15-24m': [
          'Menuang biji besar atau air dengan wadah kecil dan sendok.',
          'Meletakkan mainan kembali ke rak terbuka (rotasi 5–6 mainan).',
          'Latihan pakai kaus kaki/topi, lap meja, dan makan sendiri.',
          'Pencocokan benda nyata (buah, hewan, kartu sederhana).'
        ],
        '2-3y': [
          'Memakai & melepas baju/sepatu sederhana dengan bantuan minimal.',
          'Menyapu remah dengan sapu kecil dan menyiram tanaman.',
          'Mengelompokkan benda berdasarkan warna, ukuran, dan bentuk.',
          'Pengenalan huruf raba (sandpaper letters) secara santai saat tertarik.'
        ],
        '3-4y': [
          'Latihan menggunting garis lurus, mengancing baju, dan melipat serbet.',
          'Mengenal konsep jumlah 1–10 lewat benda nyata (batang angka/manik).',
          'Menyiapkan camilan sendiri (mengoles selai, mengupas telur/pisang).',
          'Menyelesaikan siklus kerja dari mengambil, memakai, hingga merapikan.'
        ],
        '4-5y': [
          'Eksplorasi bunyi awal kata (phonics) dan menulis di nampan pasir.',
          'Permainan berhitung konkret (penjumlahan awal dengan benda/kancing).',
          'Mengenal peta benua, bagian tumbuhan, dan daur hidup hewan.',
          'Tanggung jawab tugas harian rumah: merapikan tempat tidur dan meja makan.'
        ],
        '5-6y': [
          'Latihan membaca kata sederhana & menulis nama dengan penuh minat.',
          'Pengenalan nilai tempat (satuan–puluhan) dan pengurangan konkret.',
          'Proyek penelitian mini alam/sains yang dicatat di buku observasi.',
          'Kemandirian penuh dalam rutinitas persiapan sekolah & merapikan barang pribadi.'
        ]
      }
    },
    {
      key: 'Reggio Emilia',
      cls: 'reggio',
      badge: 'Eksplorasi & Inkuiri',
      tagCls: 'tag-reggio',
      summary: 'Anak memiliki "100 Bahasa" untuk belajar. Lingkungan berperan sebagai guru ketiga yang memicu imajinasi melalui material terbuka (loose parts).',
      byAge: {
        '15-24m': [
          'Sensory bin aman (beras sangrai, air hangat, daun kering).',
          'Melukis dengan jari menggunakan bahan aman atau cat makanan.',
          'Eksplorasi cahaya & bayangan (senter, kertas warna transparan).',
          'Mengikuti minat anak dan mendokumentasikan prosesnya di Jurnal.'
        ],
        '2-3y': [
          'Menyusun kolase dari daun, bunga gugur, dan potongan kertas alam.',
          'Bermain adonan playdough buatan rumah dengan cetakan alami.',
          'Eksplorasi bunyi dari alat dapur, botol isi biji, dan kotak kayu.',
          'Menanyakan pengamatan sederhana ("Mana daun yang besar?").'
        ],
        '3-4y': [
          'Proyek minat mingguan (misal: semut, hujan, atau kendaraan).',
          'Merancang konstruksi terbuka dari kardus, batu halus, dan stik kayu.',
          'Menggambar detail objek nyata (bunga atau serangga) sambil mengamati.',
          'Mendokumentasikan karya & cerita anak untuk dipajang di dinding rumah.'
        ],
        '4-5y': [
          'Eksperimen sederhana sebab-akibat (tenggelam–mengapung, campur warna).',
          'Membangun maket mini (kebun, kota, jembatan) dari bahan daur ulang.',
          'Berlatih mempresentasikan ide dan hasil karyanya dengan kalimat utuh.',
          'Berkolaborasi dengan saudara atau teman dalam permainan proyek.'
        ],
        '5-6y': [
          'Merancang proyek kreatif bertahap dari sketsa ide hingga produk jadi.',
          'Observasi sains harian (pertumbuhan kecambah, perubahan cuaca).',
          'Membuat buku cerita bergambar buatan sendiri lengkap dengan narasi.',
          'Diskusi terbuka ("Bagaimana menurutmu cara membuat ini lebih kuat?").'
        ]
      }
    },
    {
      key: 'Waldorf',
      cls: 'waldorf',
      badge: 'Irama & Imajinasi',
      tagCls: 'tag-waldorf',
      summary: 'Menjaga masa kecil tetap hangat, tenang, bebas gawai berlebih, selaras dengan alam, dan memiliki rutinitas harian yang terprediksi.',
      byAge: {
        '15-24m': [
          'Irama harian lembut (makan, main alam, tidur siang, cerita malam).',
          'Mainan bahan alami: kayu, kain katun/sutra, keranjang anyaman.',
          'Lagu sederhana berulang, permainan jari (fingerplay), dan buku lembut.',
          'Waktu luar ruang setiap hari menyentuh rumput, tanah, dan angin.'
        ],
        '2-3y': [
          'Ritme mingguan sederhana (misal: Selasa melukis, Kamis berkebun).',
          'Bermain peran imajinatif dengan kain, balok polos, dan boneka lembut.',
          'Aktivitas rumah tangga ritmis seperti menguleni adonan kue bersama.',
          'Cerita pendek lisan sebelum tidur dengan suara tenang tanpa layar.'
        ],
        '3-4y': [
          'Melukis cat air basah di atas kertas lembap untuk merasakan warna.',
          'Teater boneka tangan sederhana dengan alur dongeng yang menenangkan.',
          'Membuat kerajinan alam (merangkai daun, tanah liat/lilin lebah).',
          'Jalan santai alam memperhatikan musim, hujan, dan siklus tumbuhan.'
        ],
        '4-5y': [
          'Merajut jari dasar, menjahit kartu dengan jarum tumpul benang wol.',
          'Membangun benteng atau tenda bermain dari selimut dan kursi kayu.',
          'Menghafal lagu daerah, puisi pendek, dan ritme tepuk tangan.',
          'Menghargai keindahan sekitar: menyiapkan meja makan dengan bunga kecil.'
        ],
        '5-6y': [
          'Kerajinan tangan kompleks: menenun karton, melipat origami, berkebun.',
          'Mendengarkan dongeng panjang bersambung untuk melatih daya simak.',
          'Permainan tradisional luar ruang melatih keseimbangan & ketahanan fisik.',
          'Menumbuhkan rasa syukur lewat ritual pagi/malam bersama keluarga.'
        ]
      }
    },
    {
      key: 'RIE',
      cls: 'rie',
      badge: 'Pengasuhan Penuh Hormat',
      tagCls: 'tag-rie',
      summary: 'Memandang anak sebagai individu utuh yang mampu memahami bahasa, diberi waktu bereaksi, dan didukung membangun kepercayaan diri secara aman.',
      byAge: {
        '15-24m': [
          'Sportscasting: menceritakan tindakan sebelum dilakukan ("Bunda ganti popok ya").',
          'Menyediakan ruang yes-space aman untuk bermain mandiri tanpa diinterupsi.',
          'Menghargai emosi anak ("Kamu sedih ya karena mainan belum boleh dibawa").',
          'Batasan yang konsisten, tenang, dan hangat tanpa ancaman.'
        ],
        '2-3y': [
          'Menawarkan dua pilihan sehat ("Mau pakai baju biru atau hijau?").',
          'Memberi jeda tenang saat anak mulai mencoba mengatasi tantrumnya.',
          'Menjelaskan konsekuensi alami secara objektif, bukan memberi label.',
          'Tetap menyediakan waktu bermain bebas mandiri 20–30 menit setiap hari.'
        ],
        '3-4y': [
          'Melatih keterampilan resolusi konflik ("Katakan: aku belum selesai pakai").',
          'Mengajak anak terlibat dalam membuat kesepakatan aturan rumah.',
          'Mendengarkan pendapat anak tanpa langsung memotong atau menghakimi.',
          'Membangun pujian yang berfokus pada proses ("Kamu sabar sekali mencoba").'
        ],
        '4-5y': [
          'Berdiskusi soal perasaan diri sendiri dan memahami sudut pandang orang lain.',
          'Memberi ruang anak mengambil keputusan kecil beserta tanggung jawabnya.',
          'Menghindari paksaan berlebih; gunakan kolaborasi dan empati saat mengingatkan.',
          'Waktu koneksi satu lawan satu (special time) bebas distraksi gawai.'
        ],
        '5-6y': [
          'Membangun kepercayaan diri menyampaikan batasan tubuh dan pendapat.',
          'Diskusi keluarga rutin untuk mencari solusi bersama atas tantangan harian.',
          'Mendampingi manajemen kecewa/kalah saat bermain agar mental tangguh.',
          'Menghormati privasi dan memberi ruang mandiri menjelang masuk SD.'
        ]
      }
    }
  ];

  const DEFAULT_ALLERGENS = [
    {
      id: 'alg-ikan-layang',
      name: 'Ikan Layang',
      note: 'Riwayat alergi ikan layang. Hindari ikan layang & pantau reaksi dengan hati-hati saat mengenalkan jenis ikan lain.'
    }
  ];

  const DEFAULT_CURRICULUM_NOTES = [
    {
      id: 'cn-1',
      tag: 'RIE',
      text: 'Biasakan menjelaskan langkah sebelum mengganti popok atau memandikan agar anak merasa dihormati dan siap.'
    }
  ];

  const DEFAULT_DAILY_ACTIVITIES = [
    // Rutinitas berlaku untuk semua usia
    { id: 'd-all-1', ageGroup: 'all', time: '06:30 - 07:30', approach: 'Rutinitas', title: 'Bangun, peluk pagi & sarapan bersama', desc: 'Makan bersama tanpa layar, libatkan anak menyiapkan sendok atau piringnya sesuai usia.' },
    { id: 'd-all-2', ageGroup: 'all', time: '08:00 - 08:45', approach: 'Waldorf', title: 'Main bebas luar ruang & sinar matahari', desc: 'Jalan kaki santai, sentuh tanaman/tanah, amati langit dan suara alam pagi.' },
    { id: 'd-all-3', ageGroup: 'all', time: '10:00 - 10:20', approach: 'Rutinitas', title: 'Camilan pagi & minum air putih', desc: 'Latih kemandirian mengambil minum dan merapikan wadah sesudahnya.' },
    { id: 'd-all-4', ageGroup: 'all', time: '11:45 - 12:30', approach: 'Rutinitas', title: 'Makan siang & istirahat siang', desc: 'Perhatikan reaksi makanan jika ada menu baru. Beri transisi tenang.' },
    { id: 'd-all-5', ageGroup: 'all', time: '16:30 - 17:15', approach: 'Montessori', title: 'Merapikan mainan & mandi sore', desc: 'Bekerja sama mengembalikan mainan ke tempatnya dengan komunikasi hangat.' },
    { id: 'd-all-6', ageGroup: 'all', time: '19:30 - 20:00', approach: 'Waldorf', title: 'Membaca buku, ngobrol ringan & tidur malam', desc: 'Lampu redup, suara tenang, tanpa gawai minimal 1 jam sebelum tidur.' },

    // Khusus 15-24 Bulan
    { id: 'd-15-1', ageGroup: '15-24m', time: '09:00 - 09:30', approach: 'Montessori', title: 'Practical Life / Motorik Halus (15–24 Bln)', desc: 'Memindah bola kayu/pasta besar dengan sendok atau mengelap meja.' },
    { id: 'd-15-2', ageGroup: '15-24m', time: '10:25 - 11:00', approach: 'Reggio Emilia', title: 'Eksplorasi sensorik terbuka (loose parts)', desc: 'Wadah beras sangrai, cangkir ukur, atau keranjang harta dari kayu dan kain.' },
    { id: 'd-15-3', ageGroup: '15-24m', time: '15:30 - 16:15', approach: 'RIE', title: 'Bermain mandiri di ruang aman (Yes-Space)', desc: 'Biarkan anak memilih permainan sendiri sementara orang tua mengamati tenang.' },

    // Khusus 2-3 Tahun
    { id: 'd-23-1', ageGroup: '2-3y', time: '09:00 - 09:30', approach: 'Montessori', title: 'Sortir warna & menuang air dengan teko kecil', desc: 'Latih fokus tangan, koordinasi, dan tanggung jawab mengelap bila tumpah.' },
    { id: 'd-23-2', ageGroup: '2-3y', time: '10:25 - 11:05', approach: 'Reggio Emilia', title: 'Playdough alami & cap daun/ranting', desc: 'Meremas, menggulung, lalu mencetak pola dari bahan sekitar rumah.' },
    { id: 'd-23-3', ageGroup: '2-3y', time: '15:30 - 16:15', approach: 'RIE', title: 'Main bebas & latihan memilih sendiri', desc: 'Berikan dua pilihan aktivitas dan hormati pilihan serta ritme bermain anak.' },

    // Khusus 3-4 Tahun
    { id: 'd-34-1', ageGroup: '3-4y', time: '09:00 - 09:40', approach: 'Montessori', title: 'Menggunting kertas lurus & meronce manik besar', desc: 'Persiapan otot jari untuk menulis serta melatih konsentrasi.' },
    { id: 'd-34-2', ageGroup: '3-4y', time: '10:25 - 11:10', approach: 'Reggio Emilia', title: 'Proyek konstruksi kardus & bahan daur ulang', desc: 'Membuat garasi mobil, rumah boneka, atau kebun mini dari imajinasi anak.' },
    { id: 'd-34-3', ageGroup: '3-4y', time: '15:30 - 16:15', approach: 'Waldorf', title: 'Melukis cat air & cerita boneka jari', desc: 'Biarkan anak menikmati perpindahan warna di atas kertas lembap.' },

    // Khusus 4-5 Tahun
    { id: 'd-45-1', ageGroup: '4-5y', time: '09:00 - 09:45', approach: 'Montessori', title: 'Bunyi awal huruf (phonics) & berhitung benda', desc: 'Permainan menebak huruf awal benda sekitar dan menghitung 1–20 dengan kancing.' },
    { id: 'd-45-2', ageGroup: '4-5y', time: '10:25 - 11:15', approach: 'Reggio Emilia', title: 'Eksperimen sains sederhana', desc: 'Uji coba tenggelam-mengapung atau mencampur warna primer sambil berdiskusi.' },
    { id: 'd-45-3', ageGroup: '4-5y', time: '15:30 - 16:15', approach: 'RIE', title: 'Special time & cerita perasaan hari ini', desc: 'Ngobrol tanpa distraksi soal hal yang menyenangkan dan menantang hari ini.' },

    // Khusus 5-6 Tahun
    { id: 'd-56-1', ageGroup: '5-6y', time: '09:00 - 09:50', approach: 'Montessori', title: 'Sesi literasi & numerasi konkret', desc: 'Membaca buku sederhana, menulis cerita pendek, atau penjumlahan benda nyata.' },
    { id: 'd-56-2', ageGroup: '5-6y', time: '10:25 - 11:20', approach: 'Reggio Emilia', title: 'Jurnal proyek alam & sains', desc: 'Menggambar hasil observasi tanaman/cuaca dan menulis keterangan singkat.' },
    { id: 'd-56-3', ageGroup: '5-6y', time: '15:30 - 16:20', approach: 'Waldorf', title: 'Kerajinan tangan & olahraga ringan', desc: 'Menjahit kartu wol, melipat origami, atau main lompat tali / bola di halaman.' }
  ];

  const DEFAULT_WEEKLY_ACTIVITIES = [
    // 15-24 Bulan
    { id: 'w-15-1', ageGroup: '15-24m', day: 'Senin', approach: 'Montessori', title: 'Menuang & menyendok biji besar', desc: 'Koordinasi mata-tangan dan fokus mandiri.', done: false },
    { id: 'w-15-2', ageGroup: '15-24m', day: 'Senin', approach: 'RIE', title: 'Cilukba & observasi ruang aman', desc: 'Kepercayaan diri dan rasa aman.', done: false },
    { id: 'w-15-3', ageGroup: '15-24m', day: 'Selasa', approach: 'Reggio Emilia', title: 'Sensory bin daun kering & ranting aman', desc: 'Mengenal tekstur, bunyi, dan bahan alam.', done: false },
    { id: 'w-15-4', ageGroup: '15-24m', day: 'Selasa', approach: 'Waldorf', title: 'Bernyanyi lagu binatang & gerak jari', desc: 'Irama bahasa dan imajinasi.', done: false },
    { id: 'w-15-5', ageGroup: '15-24m', day: 'Rabu', approach: 'Montessori', title: 'Mencocokkan benda nyata (buah/hewan)', desc: 'Kosakata awal dan klasifikasi sederhana.', done: false },
    { id: 'w-15-6', ageGroup: '15-24m', day: 'Rabu', approach: 'RIE', title: 'Latihan memilih baju atau sepatu', desc: 'Otonomi lewat 2 pilihan sederhana.', done: false },
    { id: 'w-15-7', ageGroup: '15-24m', day: 'Kamis', approach: 'Reggio Emilia', title: 'Melukis jari dengan cat aman/yogurt', desc: 'Ekspresi warna & stimulasi sensori.', done: false },
    { id: 'w-15-8', ageGroup: '15-24m', day: 'Kamis', approach: 'Waldorf', title: 'Bermain kain sutra/katun & boneka lembut', desc: 'Bermain peran sederhana yang hangat.', done: false },
    { id: 'w-15-9', ageGroup: '15-24m', day: 'Jumat', approach: 'Montessori', title: 'Menyusun balok kayu / menara cangkir', desc: 'Keseimbangan, motorik halus, dan sabar.', done: false },
    { id: 'w-15-10', ageGroup: '15-24m', day: 'Jumat', approach: 'Reggio Emilia', title: 'Eksplorasi cahaya & bayangan senter', desc: 'Rasa ingin tahu sebab-akibat.', done: false },
    { id: 'w-15-11', ageGroup: '15-24m', day: 'Sabtu', approach: 'Waldorf', title: 'Piknik singkat / main di taman rumah', desc: 'Koneksi dengan alam & motorik kasar.', done: false },
    { id: 'w-15-12', ageGroup: '15-24m', day: 'Sabtu', approach: 'RIE', title: 'Bermain bola bersama orang tua', desc: 'Giliran sosial dan gerak aktif.', done: false },
    { id: 'w-15-13', ageGroup: '15-24m', day: 'Minggu', approach: 'Montessori', title: 'Ikut mencuci buah/sayur aman di baskom', desc: 'Kebanggaan membantu pekerjaan rumah.', done: false },
    { id: 'w-15-14', ageGroup: '15-24m', day: 'Minggu', approach: 'Waldorf', title: 'Cerita bergambar & musik lembut', desc: 'Istirahat keluarga dan ikatan hangat.', done: false },

    // 2-3 Tahun
    { id: 'w-23-1', ageGroup: '2-3y', day: 'Senin', approach: 'Montessori', title: 'Menyiram tanaman & lap daun', desc: 'Merawat alam & koordinasi tangan.', done: false },
    { id: 'w-23-2', ageGroup: '2-3y', day: 'Selasa', approach: 'Reggio Emilia', title: 'Kolase daun kering & biji-bijian', desc: 'Kreativitas dari material alam.', done: false },
    { id: 'w-23-3', ageGroup: '2-3y', day: 'Rabu', approach: 'Waldorf', title: 'Membuat adonan roti/biskuit bersama', desc: 'Sensorik, ritme, dan kerja sama.', done: false },
    { id: 'w-23-4', ageGroup: '2-3y', day: 'Kamis', approach: 'Montessori', title: 'Sortir benda warna & ukuran', desc: 'Dasar logika & klasifikasi.', done: false },
    { id: 'w-23-5', ageGroup: '2-3y', day: 'Jumat', approach: 'RIE', title: 'Bermain peran masak & berbagi giliran', desc: 'Bahasa sosial & empati awal.', done: false },
    { id: 'w-23-6', ageGroup: '2-3y', day: 'Sabtu', approach: 'Waldorf', title: 'Jalan alam mencari 5 tekstur berbeda', desc: 'Observasi lingkungan sekitar.', done: false },
    { id: 'w-23-7', ageGroup: '2-3y', day: 'Minggu', approach: 'Reggio Emilia', title: 'Eksperimen suara alat dapur & botol', desc: 'Irama musik & rasa ingin tahu.', done: false },

    // 3-4 Tahun
    { id: 'w-34-1', ageGroup: '3-4y', day: 'Senin', approach: 'Montessori', title: 'Latihan gunting kertas & lem bentuk', desc: 'Kekuatan jari untuk persiapan menulis.', done: false },
    { id: 'w-34-2', ageGroup: '3-4y', day: 'Selasa', approach: 'Reggio Emilia', title: 'Proyek bangunan kardus bekas', desc: 'Imajinasi ruang & pemecahan masalah.', done: false },
    { id: 'w-34-3', ageGroup: '3-4y', day: 'Rabu', approach: 'Waldorf', title: 'Melukis cat air basah', desc: 'Penghayatan warna & ketenangan.', done: false },
    { id: 'w-34-4', ageGroup: '3-4y', day: 'Kamis', approach: 'Montessori', title: 'Menghitung & mencocokkan angka 1–10', desc: 'Konsep jumlah dengan benda konkret.', done: false },
    { id: 'w-34-5', ageGroup: '3-4y', day: 'Jumat', approach: 'RIE', title: 'Teater boneka tentang emosi', desc: 'Mengenali marah, sedih, dan senang.', done: false },
    { id: 'w-34-6', ageGroup: '3-4y', day: 'Sabtu', approach: 'Waldorf', title: 'Sepeda roda tiga / panjat aman di taman', desc: 'Keseimbangan & motorik kasar.', done: false },
    { id: 'w-34-7', ageGroup: '3-4y', day: 'Minggu', approach: 'Montessori', title: 'Menyiapkan roti oles & merapikan meja', desc: 'Kemandirian dapur sederhana.', done: false },

    // 4-5 Tahun
    { id: 'w-45-1', ageGroup: '4-5y', day: 'Senin', approach: 'Montessori', title: 'Menulis huruf di nampan pasir', desc: 'Sensori bentuk huruf & fonetik.', done: false },
    { id: 'w-45-2', ageGroup: '4-5y', day: 'Selasa', approach: 'Reggio Emilia', title: 'Uji coba tenggelam vs mengapung', desc: 'Prediksi dan observasi sains.', done: false },
    { id: 'w-45-3', ageGroup: '4-5y', day: 'Rabu', approach: 'Waldorf', title: 'Menjahit kartu pola dengan benang wol', desc: 'Kesabaran & motorik halus presisi.', done: false },
    { id: 'w-45-4', ageGroup: '4-5y', day: 'Kamis', approach: 'Montessori', title: 'Belajar pola & penjumlahan kancing', desc: 'Logika matematika dasar konkret.', done: false },
    { id: 'w-45-5', ageGroup: '4-5y', day: 'Jumat', approach: 'Reggio Emilia', title: 'Menggambar maket peta lingkungan rumah', desc: 'Orientasi ruang & bercerita.', done: false },
    { id: 'w-45-6', ageGroup: '4-5y', day: 'Sabtu', approach: 'Waldorf', title: 'Permainan tradisional lompat / petak umpet', desc: 'Aturan bermain & ketahanan fisik.', done: false },
    { id: 'w-45-7', ageGroup: '4-5y', day: 'Minggu', approach: 'RIE', title: 'Sesi ngobrol & proyek bantu keluarga', desc: 'Rasa berguna dan kedekatan emosional.', done: false },

    // 5-6 Tahun
    { id: 'w-56-1', ageGroup: '5-6y', day: 'Senin', approach: 'Montessori', title: 'Membaca buku cerita bergambar sederhana', desc: 'Kelancaran fonetik & pemahaman isi.', done: false },
    { id: 'w-56-2', ageGroup: '5-6y', day: 'Selasa', approach: 'Reggio Emilia', title: 'Menanam kacang hijau & buku pengamatan', desc: 'Riset mini pertumbuhan makhluk hidup.', done: false },
    { id: 'w-56-3', ageGroup: '5-6y', day: 'Rabu', approach: 'Waldorf', title: 'Origami, tenun karton, atau rajut jari', desc: 'Kreativitas tangan & fokus panjang.', done: false },
    { id: 'w-56-4', ageGroup: '5-6y', day: 'Kamis', approach: 'Montessori', title: 'Konsep jam, uang mainan & berhitung', desc: 'Matematika kehidupan sehari-hari.', done: false },
    { id: 'w-56-5', ageGroup: '5-6y', day: 'Jumat', approach: 'Reggio Emilia', title: 'Membuat buku cerita mini buatan sendiri', desc: 'Ekspresi menulis, gambar & alur logis.', done: false },
    { id: 'w-56-6', ageGroup: '5-6y', day: 'Sabtu', approach: 'Waldorf', title: 'Bermain bola tim / bersepeda bersama', desc: 'Sportivitas & koordinasi tubuh penuh.', done: false },
    { id: 'w-56-7', ageGroup: '5-6y', day: 'Minggu', approach: 'RIE', title: 'Rapat keluarga mini & siapkan jadwal pekan', desc: 'Tanggung jawab & kesiapan masuk SD.', done: false }
  ];

  const DEFAULT_MILESTONES = [
    // === 15-24 BULAN (25 item) ===
    { id: 'm-1', ageGroup: '15-24m', domain: 'Motorik Kasar', age: '15–18 Bln', text: 'Berjalan sendiri dengan semakin stabil tanpa berpegangan.' },
    { id: 'm-2', ageGroup: '15-24m', domain: 'Motorik Kasar', age: '16–19 Bln', text: 'Mulai bisa berlari kecil atau berjalan cepat.' },
    { id: 'm-3', ageGroup: '15-24m', domain: 'Motorik Kasar', age: '15–18 Bln', text: 'Membungkuk mengambil mainan lalu berdiri kembali tanpa jatuh.' },
    { id: 'm-4', ageGroup: '15-24m', domain: 'Motorik Kasar', age: '17–21 Bln', text: 'Naik tangga sambil berpegangan tangan atau merangkak terarah.' },
    { id: 'm-5', ageGroup: '15-24m', domain: 'Motorik Kasar', age: '18–24 Bln', text: 'Mulai menendang atau melempar bola besar ke depan.' },

    { id: 'm-6', ageGroup: '15-24m', domain: 'Motorik Halus', age: '15–18 Bln', text: 'Menyusun menara 2–4 balok kayu kecil.' },
    { id: 'm-7', ageGroup: '15-24m', domain: 'Motorik Halus', age: '15–18 Bln', text: 'Mencoret-coret kertas secara spontan dengan krayon besar.' },
    { id: 'm-8', ageGroup: '15-24m', domain: 'Motorik Halus', age: '16–20 Bln', text: 'Membalik halaman buku papan (board book) sendiri.' },
    { id: 'm-9', ageGroup: '15-24m', domain: 'Motorik Halus', age: '16–20 Bln', text: 'Mencoba minum dari gelas terbuka dan menyendok makanan sendiri.' },
    { id: 'm-10', ageGroup: '15-24m', domain: 'Motorik Halus', age: '18–24 Bln', text: 'Membuka tutup wadah ringan atau memasukkan bentuk sederhana.' },

    { id: 'm-11', ageGroup: '15-24m', domain: 'Bahasa & Komunikasi', age: '15–18 Bln', text: 'Mengucapkan beberapa kata bermakna (mama, papa, mamam, dll.).' },
    { id: 'm-12', ageGroup: '15-24m', domain: 'Bahasa & Komunikasi', age: '15–18 Bln', text: 'Menunjuk benda yang diinginkan atau menarik untuk berbagi perhatian.' },
    { id: 'm-13', ageGroup: '15-24m', domain: 'Bahasa & Komunikasi', age: '16–20 Bln', text: 'Memahami instruksi sederhana 1 langkah ("ambil bola").' },
    { id: 'm-14', ageGroup: '15-24m', domain: 'Bahasa & Komunikasi', age: '17–22 Bln', text: 'Menunjukkan minimal 2–3 anggota tubuh saat disebutkan.' },
    { id: 'm-15', ageGroup: '15-24m', domain: 'Bahasa & Komunikasi', age: '19–24 Bln', text: 'Mulai menggabungkan 2 kata sederhana ("mau minum", "mama ikut").' },

    { id: 'm-16', ageGroup: '15-24m', domain: 'Kognitif', age: '15–18 Bln', text: 'Menirukan aktivitas sehari-hari (menyapu, menelepon, menyuapi boneka).' },
    { id: 'm-17', ageGroup: '15-24m', domain: 'Kognitif', age: '15–18 Bln', text: 'Mengetahui fungsi benda rumah tangga (sisir, sendok, cangkir).' },
    { id: 'm-18', ageGroup: '15-24m', domain: 'Kognitif', age: '17–21 Bln', text: 'Menemukan benda yang disembunyikan di bawah kain/kotak.' },
    { id: 'm-19', ageGroup: '15-24m', domain: 'Kognitif', age: '18–24 Bln', text: 'Mengelompokkan benda berdasarkan bentuk atau ukuran serupa.' },
    { id: 'm-20', ageGroup: '15-24m', domain: 'Kognitif', age: '18–24 Bln', text: 'Mencoba memecahkan masalah kecil (cara membuka kotak mainan).' },

    { id: 'm-21', ageGroup: '15-24m', domain: 'Sosial & Kemandirian', age: '15–18 Bln', text: 'Menunjukkan kasih sayang (memeluk, mencium, melambaikan tangan).' },
    { id: 'm-22', ageGroup: '15-24m', domain: 'Sosial & Kemandirian', age: '16–20 Bln', text: 'Menoleh ke orang tua saat menemui hal baru atau kaget.' },
    { id: 'm-23', ageGroup: '15-24m', domain: 'Sosial & Kemandirian', age: '16–20 Bln', text: 'Membantu saat berpakaian (mengangkat tangan/menjulurkan kaki).' },
    { id: 'm-24', ageGroup: '15-24m', domain: 'Sosial & Kemandirian', age: '17–22 Bln', text: 'Senang ikut merapikan mainan atau membantu tugas sederhana.' },
    { id: 'm-25', ageGroup: '15-24m', domain: 'Sosial & Kemandirian', age: '18–24 Bln', text: 'Menunjukkan keinginan sendiri dan belajar tenang dengan pendampingan.' },

    // === 2-3 TAHUN (15 item) ===
    { id: 'm-23-1', ageGroup: '2-3y', domain: 'Motorik Kasar', age: '2–3 Thn', text: 'Berlari dengan stabil tanpa sering tersandung atau jatuh.' },
    { id: 'm-23-2', ageGroup: '2-3y', domain: 'Motorik Kasar', age: '2–3 Thn', text: 'Melompat dengan dua kaki terangkat bersamaan.' },
    { id: 'm-23-3', ageGroup: '2-3y', domain: 'Motorik Kasar', age: '2–3 Thn', text: 'Naik-turun tangga dengan berpegangan satu tangan.' },

    { id: 'm-23-4', ageGroup: '2-3y', domain: 'Motorik Halus', age: '2–3 Thn', text: 'Menyusun menara 6 atau lebih balok kayu kecil.' },
    { id: 'm-23-5', ageGroup: '2-3y', domain: 'Motorik Halus', age: '2–3 Thn', text: 'Memutar gagang pintu, membuka tutup botol ulir, atau meronce manik besar.' },
    { id: 'm-23-6', ageGroup: '2-3y', domain: 'Motorik Halus', age: '2–3 Thn', text: 'Meniru coretan garis vertikal, horizontal, atau lingkaran kasar.' },

    { id: 'm-23-7', ageGroup: '2-3y', domain: 'Bahasa & Komunikasi', age: '2–3 Thn', text: 'Mengucapkan kalimat pendek berisi 2–3 kata dengan lebih jelas.' },
    { id: 'm-23-8', ageGroup: '2-3y', domain: 'Bahasa & Komunikasi', age: '2–3 Thn', text: 'Memahami instruksi 2 langkah ("ambil buku lalu taruh di rak").' },
    { id: 'm-23-9', ageGroup: '2-3y', domain: 'Bahasa & Komunikasi', age: '2–3 Thn', text: 'Menyebut nama sendiri dan mengenali nama benda di gambar buku.' },

    { id: 'm-23-10', ageGroup: '2-3y', domain: 'Kognitif', age: '2–3 Thn', text: 'Mengelompokkan benda berdasarkan warna atau bentuk dasar.' },
    { id: 'm-23-11', ageGroup: '2-3y', domain: 'Kognitif', age: '2–3 Thn', text: 'Bermain pura-pura yang lebih berurutan (memasak lalu menyajikan makanan).' },
    { id: 'm-23-12', ageGroup: '2-3y', domain: 'Kognitif', age: '2–3 Thn', text: 'Menyelesaikan puzzle sederhana 3–4 keping.' },

    { id: 'm-23-13', ageGroup: '2-3y', domain: 'Sosial & Kemandirian', age: '2–3 Thn', text: 'Makan sendiri memakai sendok tanpa banyak tumpah.' },
    { id: 'm-23-14', ageGroup: '2-3y', domain: 'Sosial & Kemandirian', age: '2–3 Thn', text: 'Mulai melepas baju/celana longgar sendiri dan menunjukkan kesiapan toilet training.' },
    { id: 'm-23-15', ageGroup: '2-3y', domain: 'Sosial & Kemandirian', age: '2–3 Thn', text: 'Menunjukkan empati saat melihat teman/boneka menangis atau sakit.' },

    // === 3-4 TAHUN (15 item) ===
    { id: 'm-34-1', ageGroup: '3-4y', domain: 'Motorik Kasar', age: '3–4 Thn', text: 'Berdiri seimbang di satu kaki selama 2–3 detik.' },
    { id: 'm-34-2', ageGroup: '3-4y', domain: 'Motorik Kasar', age: '3–4 Thn', text: 'Mengayuh sepeda roda tiga atau balance bike dengan lancar.' },
    { id: 'm-34-3', ageGroup: '3-4y', domain: 'Motorik Kasar', age: '3–4 Thn', text: 'Menangkap bola besar menggunakan dua tangan dari jarak dekat.' },

    { id: 'm-34-4', ageGroup: '3-4y', domain: 'Motorik Halus', age: '3–4 Thn', text: 'Menggunting kertas secara terarah mengikuti garis lurus.' },
    { id: 'm-34-5', ageGroup: '3-4y', domain: 'Motorik Halus', age: '3–4 Thn', text: 'Memegang krayon/pensil dengan lebih mantap dan meniru lingkaran.' },
    { id: 'm-34-6', ageGroup: '3-4y', domain: 'Motorik Halus', age: '3–4 Thn', text: 'Mengancing kancing besar atau menutup ritsleting sederhana.' },

    { id: 'm-34-7', ageGroup: '3-4y', domain: 'Bahasa & Komunikasi', age: '3–4 Thn', text: 'Berbicara dalam kalimat 4–5 kata yang mudah dimengerti orang lain.' },
    { id: 'm-34-8', ageGroup: '3-4y', domain: 'Bahasa & Komunikasi', age: '3–4 Thn', text: 'Rajin bertanya "apa", "mengapa", atau "siapa" saat penasaran.' },
    { id: 'm-34-9', ageGroup: '3-4y', domain: 'Bahasa & Komunikasi', age: '3–4 Thn', text: 'Menceritakan kembali pengalaman singkat dengan urutan sederhana.' },

    { id: 'm-34-10', ageGroup: '3-4y', domain: 'Kognitif', age: '3–4 Thn', text: 'Mengenal beberapa warna, bentuk dasar, dan menghitung benda hingga 5–10.' },
    { id: 'm-34-11', ageGroup: '3-4y', domain: 'Kognitif', age: '3–4 Thn', text: 'Memahami konsep posisi sederhana (di atas, di bawah, di dalam).' },
    { id: 'm-34-12', ageGroup: '3-4y', domain: 'Kognitif', age: '3–4 Thn', text: 'Menyelesaikan puzzle 6–10 keping dengan fokus.' },

    { id: 'm-34-13', ageGroup: '3-4y', domain: 'Sosial & Kemandirian', age: '3–4 Thn', text: 'Bermain bersama teman sebaya dan belajar bergantian menunggu giliran.' },
    { id: 'm-34-14', ageGroup: '3-4y', domain: 'Sosial & Kemandirian', age: '3–4 Thn', text: 'Mencuci dan mengeringkan tangan sendiri serta memakai sepatu.' },
    { id: 'm-34-15', ageGroup: '3-4y', domain: 'Sosial & Kemandirian', age: '3–4 Thn', text: 'Menyebutkan emosi sederhana yang dirasakan (senang, marah, takut, sedih).' },

    // === 4-5 TAHUN (15 item) ===
    { id: 'm-45-1', ageGroup: '4-5y', domain: 'Motorik Kasar', age: '4–5 Thn', text: 'Melompat dengan satu kaki (engklek) beberapa langkah berturut-turut.' },
    { id: 'm-45-2', ageGroup: '4-5y', domain: 'Motorik Kasar', age: '4–5 Thn', text: 'Menendang bola terarah dan menangkap bola pantul dengan lebih tepat.' },
    { id: 'm-45-3', ageGroup: '4-5y', domain: 'Motorik Kasar', age: '4–5 Thn', text: 'Menuruni tangga secara bergantian kaki tanpa kesulitan.' },

    { id: 'm-45-4', ageGroup: '4-5y', domain: 'Motorik Halus', age: '4–5 Thn', text: 'Menggambar sosok manusia sederhana (kepala, badan, tangan, kaki).' },
    { id: 'm-45-5', ageGroup: '4-5y', domain: 'Motorik Halus', age: '4–5 Thn', text: 'Meniru bentuk persegi, segitiga, serta menggunting garis lengkung.' },
    { id: 'm-45-6', ageGroup: '4-5y', domain: 'Motorik Halus', age: '4–5 Thn', text: 'Mengenakan baju, kancing, dan makan dengan rapi secara mandiri.' },

    { id: 'm-45-7', ageGroup: '4-5y', domain: 'Bahasa & Komunikasi', age: '4–5 Thn', text: 'Menceritakan kembali isi buku atau kejadian sehari-hari secara runtut.' },
    { id: 'm-45-8', ageGroup: '4-5y', domain: 'Bahasa & Komunikasi', age: '4–5 Thn', text: 'Mengenal bunyi awal kata (misal: /b/ untuk bola) dan rima sederhana.' },
    { id: 'm-45-9', ageGroup: '4-5y', domain: 'Bahasa & Komunikasi', age: '4–5 Thn', text: 'Memahami instruksi 3 langkah dan menjawab pertanyaan sebab-akibat.' },

    { id: 'm-45-10', ageGroup: '4-5y', domain: 'Kognitif', age: '4–5 Thn', text: 'Menghitung benda hingga 10–20 dan mengenali sebagian angka & huruf.' },
    { id: 'm-45-11', ageGroup: '4-5y', domain: 'Kognitif', age: '4–5 Thn', text: 'Memahami pola berulang (merah–biru–merah–biru) dan membandingkan jumlah.' },
    { id: 'm-45-12', ageGroup: '4-5y', domain: 'Kognitif', age: '4–5 Thn', text: 'Memahami perbedaan pagi–siang–malam serta fungsi benda di sekitar.' },

    { id: 'm-45-13', ageGroup: '4-5y', domain: 'Sosial & Kemandirian', age: '4–5 Thn', text: 'Bekerja sama dalam permainan berkelompok dan mengikuti aturan main.' },
    { id: 'm-45-14', ageGroup: '4-5y', domain: 'Sosial & Kemandirian', age: '4–5 Thn', text: 'Menggunakan toilet secara mandiri termasuk menyiram dan cuci tangan.' },
    { id: 'm-45-15', ageGroup: '4-5y', domain: 'Sosial & Kemandirian', age: '4–5 Thn', text: 'Mulai mencoba menyelesaikan perselisihan kecil dengan kata-kata.' },

    // === 5-6 TAHUN (15 item) ===
    { id: 'm-56-1', ageGroup: '5-6y', domain: 'Motorik Kasar', age: '5–6 Thn', text: 'Berlari cepat, melompat tali rendah, atau bersepeda roda dua dengan baik.' },
    { id: 'm-56-2', ageGroup: '5-6y', domain: 'Motorik Kasar', age: '5–6 Thn', text: 'Berdiri seimbang di satu kaki selama 8–10 detik atau berjalan di garis lurus.' },
    { id: 'm-56-3', ageGroup: '5-6y', domain: 'Motorik Kasar', age: '5–6 Thn', text: 'Melempar, menangkap, dan memantulkan bola dengan koordinasi stabil.' },

    { id: 'm-56-4', ageGroup: '5-6y', domain: 'Motorik Halus', age: '5–6 Thn', text: 'Menulis nama panggilan sendiri dan beberapa huruf/angka dengan cukup rapi.' },
    { id: 'm-56-5', ageGroup: '5-6y', domain: 'Motorik Halus', age: '5–6 Thn', text: 'Menggunting bentuk agak detail dan mewarnai gambar mengikuti batas garis.' },
    { id: 'm-56-6', ageGroup: '5-6y', domain: 'Motorik Halus', age: '5–6 Thn', text: 'Mengikat tali sepatu sendiri atau melakukan kerajinan melipat origami.' },

    { id: 'm-56-7', ageGroup: '5-6y', domain: 'Bahasa & Komunikasi', age: '5–6 Thn', text: 'Mampu membaca kata/suku kata sederhana dengan antusias.' },
    { id: 'm-56-8', ageGroup: '5-6y', domain: 'Bahasa & Komunikasi', age: '5–6 Thn', text: 'Menggunakan kalimat lengkap untuk berdiskusi dan menyampaikan alasan.' },
    { id: 'm-56-9', ageGroup: '5-6y', domain: 'Bahasa & Komunikasi', age: '5–6 Thn', text: 'Menyimak cerita agak panjang dan menjawab pertanyaan terkait alur.' },

    { id: 'm-56-10', ageGroup: '5-6y', domain: 'Kognitif', age: '5–6 Thn', text: 'Memahami penjumlahan & pengurangan sederhana memakai benda konkret.' },
    { id: 'm-56-11', ageGroup: '5-6y', domain: 'Kognitif', age: '5–6 Thn', text: 'Mengenal nama hari, konsep kemarin–hari ini–besok, dan membaca jam bulat.' },
    { id: 'm-56-12', ageGroup: '5-6y', domain: 'Kognitif', age: '5–6 Thn', text: 'Mampu merencanakan solusi sederhana dari sebuah tantangan/proyek.' },

    { id: 'm-56-13', ageGroup: '5-6y', domain: 'Sosial & Kemandirian', age: '5–6 Thn', text: 'Siap menerima kekalahan dalam permainan dengan dukungan emosional ringan.' },
    { id: 'm-56-14', ageGroup: '5-6y', domain: 'Sosial & Kemandirian', age: '5–6 Thn', text: 'Merapikan tas, perlengkapan belajar, dan melaksanakan tugas rumah rutin.' },
    { id: 'm-56-15', ageGroup: '5-6y', domain: 'Sosial & Kemandirian', age: '5–6 Thn', text: 'Mampu bekerja sama, meminta maaf, serta menjaga batasan diri & orang lain.' }
  ];

  const DEFAULT_FOOD_LOGS = [
    {
      id: 'f-sample-1',
      date: '',
      time: 'Sarapan',
      category: 'Protein Hewani',
      menu: 'Ikan layang goreng/tim (catatan riwayat alergi)',
      appetite: 'Sedikit',
      status: 'Alergi',
      notes: 'Contoh catatan riwayat alergi Ikan Layang. Anda dapat mengedit atau menghapus entri ini.',
      isNew: false
    }
  ];

  const DEFAULT_JOURNAL_ENTRIES = [
    {
      id: 'j-sample-1',
      date: '',
      tag: 'Momen Harian',
      title: 'Selamat Datang di Ruang Tumbuh',
      story: 'Ruang pribadi untuk mencatat perjalanan masa emas si kecil dari usia 15 bulan hingga 6 tahun. Simpan foto, kata-kata lucu, hingga proses belajar di sini!',
      quote: 'Langkah kecil hari ini, bekal besar di masa depan.',
      photo: ''
    }
  ];

  return {
    AGE_GROUPS,
    DOMAINS,
    CURRICULUM_GUIDES,
    DEFAULT_ALLERGENS,
    DEFAULT_CURRICULUM_NOTES,
    DEFAULT_DAILY_ACTIVITIES,
    DEFAULT_WEEKLY_ACTIVITIES,
    DEFAULT_MILESTONES,
    DEFAULT_FOOD_LOGS,
    DEFAULT_JOURNAL_ENTRIES
  };
})();
