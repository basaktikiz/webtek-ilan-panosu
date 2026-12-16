// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.
// Sayfayı Live Server ile açın. file:// ile açılan sayfada fetch çalışmaz.

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = { "on-yuz": "Ön yüz", "arka-uc": "Arka uç", veri: "Veri", sistem: "Sistem" };

let ilanlar = [];

const DEPO_ANAHTARI = "basvuracaklarim";

function listeyiOku() {
  try {
    const ham = localStorage.getItem(DEPO_ANAHTARI);
    if (!ham) return [];
    const parsed = JSON.parse(ham);
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

function listeyiKaydet(dizi) {
  localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(dizi));
}

let basvuracaklarim = listeyiOku();

function sayaciGuncelle() {
  $("#liste-sayisi").textContent = `Başvuracaklarım: ${basvuracaklarim.length}`;
}

// Dört durum tek yerden yönetilir: yukleniyor, bos, hata, veri.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// Bir ilan nesnesinden bir kart (<li>) üretir.
function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "basvur";
  dugme.textContent = basvuracaklarim.includes(ilan.id) ? "Listemden çıkar" : "Listeme ekle";

  li.append(baslik, firma, bilgi, aciklama, dugme);
  return li;
}

// Verilen listeyi #ilanlar içine çizer ve durumu günceller.
function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));
  if (liste.length === 0) durum("bos", "Gösterilecek ilan yok.");
  else durum("veri", `${liste.length} ilan`);
}

function suz() {
  const seciliAlan = $("#alan").value;
  const aranan = $("#arama").value.trim().toLocaleLowerCase("tr");

  const filtrelenmis = ilanlar.filter((ilan) => {
    const alanUygun = !seciliAlan || ilan.alan === seciliAlan;

    const pozisyon = (ilan.pozisyon ?? "").toLocaleLowerCase("tr");
    const firma = (ilan.firma ?? "").toLocaleLowerCase("tr");
    const aramaUygun = !aranan || pozisyon.includes(aranan) || firma.includes(aranan);

    return alanUygun && aramaUygun;
  });

  ciz(filtrelenmis);
}

$("#alan").addEventListener("change", suz);
$("#arama").addEventListener("input", suz);

$("#ilanlar").addEventListener("click", (event) => {
  const dugme = event.target.closest(".basvur");
  if (!dugme) return;

  const kartEl = dugme.closest(".kart");
  const id = Number(kartEl?.dataset.id);
  if (!Number.isFinite(id)) return;

  if (basvuracaklarim.includes(id)) {
    basvuracaklarim = basvuracaklarim.filter((item) => item !== id);
    dugme.textContent = "Listeme ekle";
  } else {
    basvuracaklarim.push(id);
    dugme.textContent = "Listemden çıkar";
  }

  listeyiKaydet(basvuracaklarim);
  sayaciGuncelle();
});

async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");
  sayaciGuncelle();
  try {
    const yanit = await fetch(ADRES);

    // TAMAMLAYIN 1: Yanıt başarılı değilse (örneğin 404) bir hata fırlatın.
    // Hata mesajında yanıtın durum kodu yazsın.

    if (!yanit.ok) {
      throw new Error(`HTTP durum kodu: ${yanit.status}`);
    }

    ilanlar = await yanit.json(); // TAMAMLAYIN 2: Yanıtın gövdesini JSON olarak okuyun.

    ciz(ilanlar);
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

baslat();
