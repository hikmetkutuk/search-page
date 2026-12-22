# search-page

Google'da arama yapan bir başlangıç sayfası. Arama kutusunun üstündeki bukalemunun petekleri renkle dolar; renk paleti 11 saniyede bir değişir. Üst bardan açık/koyu tema ve Türkçe/İngilizce seçilir; tarayıcı seçimi hatırlar. Seçim yapılmadıysa tema sistem ayarını, dil tarayıcının dilini izler; tarayıcının dilleri arasında Türkçe ya da İngilizce yoksa sayfa İngilizce açılır. Düzeni [openSUSE arama sayfasından](https://opensuse.github.io/searchPage/) esinlendi, çizimi özgündür.

Sayfa düz HTML, CSS ve JavaScript'ten oluşur. Derleme adımı ve bağımlılığı yoktur.

Fotoğrafla aramak için arama kutusundaki kamera düğmesiyle bir fotoğraf seç ya da kopyaladığın görseli kutuya yapıştır. Seçilen fotoğraf hemen Google Lens'e gönderilir; yapıştırılan görsel önce önizlenir ve sen onaylayınca gider. Sonuçlar Google'da açılır. Google bu yükleme adresini belgelemiyor; adres değişirse `docs/index.html` içindeki `lens` formunu güncelle.

## Yerelde çalıştırma

```sh
npm start
```

Ardından <http://localhost:8000> adresini aç. `docs/index.html` dosyasına çift tıklamak yetmez, çünkü tarayıcı JavaScript modüllerini `file://` adresinden yüklemez. `npm start` Python 3 kullanır.

## Test

```sh
npm test
```

## Yayınlama

1. Depoyu GitHub'a gönder. Ücretsiz hesapta Pages için deponun public olması gerekir.
2. Depoda Settings → Pages sayfasını aç.
3. Source olarak "Deploy from a branch", branch olarak `main`, klasör olarak `/docs` seç.

Sayfa `https://<kullanıcı-adı>.github.io/search-page/` adresinde açılır. `noindex` etiketi arama motorlarından sayfayı listelememelerini ister; adresi bilen herkes sayfayı açabilir.

## Chrome'da yeni sekme sayfası yapma

1. `chrome://extensions` sayfasını aç, Geliştirici modu'nu etkinleştir.
2. "Paketlenmemiş öğe yükle" ile bu depodaki `docs` klasörünü seç.

Uzantı dosyaları bu klasörden okur; klasörü taşırsan yeniden yüklemen gerekir. Tema ve dil seçimi yayındaki siteden ayrı saklanır.

## Değiştirme

- Üstteki GitHub ve e-posta bağlantıları: `docs/index.html` içindeki `<nav>`
- Türkçe ve İngilizce metinler: `docs/js/i18n.js` (Türkçe metinler `docs/index.html` içinde de var)
- Paylaşım önizlemesi: `docs/index.html` içindeki `og:` etiketleri ve `docs/og.png`. Adresler tam yazılır; site başka bir adrese taşınırsa güncelle.
- Bukalemunun renkleri: `docs/js/palettes.js`
- Sayfanın açık ve koyu tema renkleri: `docs/css/style.css` dosyasının başındaki değişkenler
- Renklerin değişme süresi: `docs/js/main.js` içindeki `CYCLE_MS`
