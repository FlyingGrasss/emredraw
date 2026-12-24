# freedraw

Tarayıcıda çalışan, el çizimi görünümlü sonsuz beyaz tahta. Excalidraw'dan esinlenir; kodu bağımsızdır ve Excalidraw ile bağlantısı yoktur.

Canlı: https://freedraw-amber.vercel.app

Kurulum, derleme veya bağımlılık yoktur; yerelde `index.html` dosyasına çift tıklamak yeterlidir.

### YouTube için

YouTube, çift tıklanarak açılan (`file://`) sayfalarda videoyu oynatmaz (hata 153). Canlı sürümü (https://freedraw-amber.vercel.app) kullanın veya bu klasörde yerel bir sunucu başlatıp `http://localhost:8080` adresini açın:

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Diğer her şey çift tıklamayla çalışır.

## Özellikler

- **Sonsuz tuval:** tekerlek, iki parmak, el aracı veya kaydırma çubuklarıyla gezinme; %10–%3000 yakınlaştırma.
- **Araçlar:** dikdörtgen, eşkenar dörtgen, elips, ok, çizgi, serbest çizim, metin, görsel, silgi, fosforlu.
- **Düzenleme:** seçme, taşıma, boyutlandırma, çoğaltma, gruplama, katman sırası, şeklin içine yazı, bükülebilir ok ve çizgi.
- **Stil:** çizgi ve dolgu rengi, tarama deseni, kalınlık, kesikli çizgi, el çizimi düzeyi, köşeler, yazı tipi, opaklık.
- **Dosyalar:** `.freedraw` olarak kaydetme ve açma, PNG indirme veya kopyalama, tarayıcıda otomatik kayıt.
- **Üzerine çizme:** menüden görsel, PDF, YouTube videosu veya web sitesi açıp üstüne çizme. `K` ile içerik kullanılır.
- **Perde:** ekranı karartıp taşınabilir bir pencere bırakır.

## Kısayollar

| Tuş | İşlev |
| --- | --- |
| `H` | El (kaydır) |
| `V` / `1` | Seçim |
| `R` `D` `O` / `2` `3` `4` | Dikdörtgen, eşkenar dörtgen, elips |
| `A` `L` / `5` `6` | Ok, çizgi |
| `P` / `7` | Serbest çizim |
| `T` / `8` | Metin |
| `9` | Görsel ekle |
| `E` / `0` | Silgi |
| `M` | Fosforlu |
| `Q` | Aracı seçili tut |
| `K` | Arkadaki içeriği kullan |
| `Ctrl` + tekerlek | Yakınlaştır |
| `Boşluk` + sürükle | Kaydır |
| `Shift` + `1` | Tümünü sığdır |

Tam liste uygulamada `?` ile açılır.

## Sınırlamalar

- Arkadaki içerik ekrana sabittir; tuvalle birlikte kaymaz veya büyümez ve kaydedilmez.
- PDF, video ve web siteleri PNG'ye dahil edilemez. Bazı siteler gömülmeyi engeller.
- Otomatik kayıt tarayıcı deposunu kullanır (yaklaşık 5 MB). Çok görselli çizimleri dosyaya kaydedin.
- Döndürme, okları şekillere bağlama ve ortak çalışma yoktur.

## Dosyalar

| Dosya | Açıklama |
| --- | --- |
| `index.html` | Arayüz |
| `styles.css` | Görünüm |
| `sketch.js` | El çizimi geometri üretimi |
| `app.js` | Tuval, seçim, geçmiş, dosyalar |
