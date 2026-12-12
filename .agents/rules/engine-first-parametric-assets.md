# Motor-Öncelikli Varlık ve Parametrik Piksel Üretimi

- **Sıfır Ham Matris İlkesi:** LLM sohbet bağlamında 32x32'lik ham karakter matrisleri (`"....ggg..."`) veya satır satır koordinat listesi `p(x, y, c)` basmak KESİNLİKLE YASAKTIR. Bu durum sprite başına 5.000-15.000 token israfına ve rate-limit tükenmesine yol açar.
- **Parametrik Motor & Yerel CPU Rasterizasyonu:** Model, pikselleri LLM token'ı olarak üretmez; yerel çizim motoruna (`pxl.js`, Canvas DSL, procedural script) 15-30 satırlık matematiksel fırça/geometri fonksiyonları (`drawBox`, `strokeBox`, `fillDiamond`, dikey simetri `mx: true` / `mirrorX`) yazar. Pikselleri hesaplama ve PNG basma işini yerel CPU (`npm run build`) yapar.
- **Sıfır Kalite Kaybı:** Parametrik döngüler ve renk rampaları ile sıfır görsel kayıp, %100 keskinlik ve %90+ token tasarrufu sağlanır.
