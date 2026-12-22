# search-page

Google'da arama yapan bir başlangıç sayfası. Arama kutusunun üstündeki bukalemunun petekleri renkle dolar; renk paleti 11 saniyede bir değişir. Düzeni [openSUSE arama sayfasından](https://opensuse.github.io/searchPage/) esinlendi, çizimi özgündür.

Sayfa düz HTML, CSS ve JavaScript'ten oluşur. Derleme adımı ve bağımlılığı yoktur.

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

## Değiştirme

- Üstteki bağlantılar: `docs/index.html` içindeki `<nav>`
- Bukalemunun renkleri: `docs/js/palettes.js`
- Sayfanın açık ve koyu tema renkleri: `docs/css/style.css` dosyasının başındaki değişkenler
- Renklerin değişme süresi: `docs/js/main.js` içindeki `CYCLE_MS`
