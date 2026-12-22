# search-page

Google'da arama yapan bir başlangıç sayfası. Arama kutusunun üstündeki bukalemunun petekleri renkle dolar; renk paleti 11 saniyede bir değişir. Üst bardan açık/koyu tema ve Türkçe/İngilizce seçilir; tarayıcı seçimi hatırlar. Seçim yapılmadıysa tema sistem ayarını, dil tarayıcının dilini izler; tarayıcının dilleri arasında Türkçe ya da İngilizce yoksa sayfa İngilizce açılır. Düzeni [openSUSE arama sayfasından](https://opensuse.github.io/searchPage/) esinlendi, çizimi özgündür.

Üst bardaki durdur düğmesi animasyonu durdurur, yeniden basınca sürdürür; tarayıcı bu seçimi de hatırlar. Seçim yapılmadıysa sistemin hareketi azaltma ayarı geçerlidir.

![Arama kutusunun üstünde petekleri renkli bir bukalemun olan sayfa](.github/screenshot.png)

**In English:** A start page that searches Google with text or a photo, under a chameleon whose honeycomb skin keeps changing color. It has light and dark themes, Turkish and English texts, `!gh`-style shortcuts to other sites, a pomodoro timer, and can be loaded as a Chrome new tab extension. It is plain HTML, CSS and JavaScript with no build step or dependencies. Try it at <https://hikmetkutuk.github.io/search-page/>, or run `npm start` and open <http://localhost:8000>.

Sayfa düz HTML, CSS ve JavaScript'ten oluşur. Derleme adımı ve bağımlılığı yoktur.

Fotoğrafla aramak için arama kutusundaki kamera düğmesiyle bir fotoğraf seç ya da kopyaladığın görseli kutuya yapıştır. Seçilen fotoğraf hemen Google Lens'e gönderilir; yapıştırılan görsel önce önizlenir ve sen onaylayınca gider. Sonuçlar Google'da açılır. Google bu yükleme adresini belgelemiyor; adres değişirse `docs/index.html` içindeki `lens` formunu güncelle.

## Pomodoro

Sol üstteki düğme 25 dakikalık odak süresini başlatır ve sayacı açar. Sayaçtaki düğmeler pomodoroyu bitirir, süreyi duraklatıp sürdürür ve sonraki süreye geçer. Sol üstteki düğmeye yeniden basınca sayaç gizlenir ama süre işler.

Odak bitince 5 dakikalık mola, dördüncü odaktan sonra 15 dakikalık uzun mola gelir. Sayacın rengi bukalemunla birlikte değişir; pomodoro renk döngüsünü etkilemez. Yeni süre sen düğmeye basınca başlar. Ses ya da bildirim yoktur; kalan süre sekme başlığında da görünür. Açık bütün sekmeler aynı süreyi gösterir, süre sekme kapalıyken de işler.

## Arama kısayolları

Aramaya bir kısayolla başlarsan sonuçlar Google yerine o sitede açılır. Örneğin `!gh bukalemun` GitHub'da arar. Yalnızca kısayolu yazarsan sitenin kendisi açılır. Kutuya `!` yazınca kısayollar altta listelenir.

| Kısayol | Site |
|---|---|
| `!gh` | GitHub |
| `!yt` | YouTube |
| `!w` | Vikipedi (sayfanın dilinde) |
| `!m` | Google Haritalar |

## Yerelde çalıştırma

```sh
npm start
```

Ardından <http://localhost:8000> adresini aç. `docs/index.html` dosyasına çift tıklamak yetmez, çünkü tarayıcı JavaScript modüllerini `file://` adresinden yüklemez. `npm start` Python 3 kullanır.

## Test

```sh
npm test
```

GitHub Actions testleri `main` branch'ine her push'ta ve her pull request'te çalıştırır (`.github/workflows/test.yml`).

## Yayınlama

1. Depoyu GitHub'a gönder. Ücretsiz hesapta Pages için deponun public olması gerekir.
2. Depoda Settings → Pages sayfasını aç.
3. Source olarak "Deploy from a branch", branch olarak `main`, klasör olarak `/docs` seç.

Sayfa `https://<kullanıcı-adı>.github.io/search-page/` adresinde açılır. `noindex` etiketi arama motorlarından sayfayı listelememelerini ister; adresi bilen herkes sayfayı açabilir.

## Chrome'da yeni sekme sayfası yapma

1. `chrome://extensions` sayfasını aç, Geliştirici modu'nu etkinleştir.
2. "Paketlenmemiş öğe yükle" ile bu depodaki `docs` klasörünü seç.

Uzantı dosyaları bu klasörden okur; klasörü taşırsan yeniden yüklemen gerekir. Tema, dil ve animasyon seçimi ile pomodoro yayındaki siteden ayrı saklanır.

## Değiştirme

- Üstteki GitHub ve e-posta bağlantıları: `docs/index.html` içindeki `<nav>`
- Türkçe ve İngilizce metinler: `docs/js/i18n.js` (Türkçe metinler `docs/index.html` içinde de var)
- Paylaşım önizlemesi: `docs/index.html` içindeki `og:` etiketleri ve `docs/og.png`. Adresler tam yazılır; site başka bir adrese taşınırsa güncelle.
- Bukalemunun renkleri: `docs/js/palettes.js`
- Sayfanın açık ve koyu tema renkleri: `docs/css/style.css` dosyasının başındaki değişkenler
- Arama kısayolları: `docs/js/shortcuts.js` ve `docs/index.html` içindeki `shortcuts` listesi
- Pomodoro süreleri: `docs/js/pomodoro.js` içindeki `PHASE_MS`
- Renklerin değişme süresi: `docs/js/cycle.js` içindeki `CYCLE_MS`

## Lisans

[MIT](LICENSE)
