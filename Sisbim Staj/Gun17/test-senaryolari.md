# Gun 17 - Test Senaryolari ve Hata Kayitlari

## 1. Test Senaryolari (12 Senaryo)
- TC-01 (Pozitif): Gecerli adSoyad ve eposta ile musteri olusturma -> 201 Created (PASS)
- TC-02 (Negatif): Gecersiz eposta ile musteri olusturma -> 400 Bad Request (PASS)
- TC-03 (Pozitif): Musteri arama ve temizleme -> Filtrelenmis ve tam liste (PASS)
- TC-04 (Pozitif): Musteri silme -> 200 OK ve bagli kayitlarin temizlenmesi (PASS)
- TC-05 (Pozitif): Gecerli CustomerId ile proje olusturma -> 201 Created (PASS)
- TC-06 (Negatif): Olmayan CustomerId (999999) ile proje olusturma -> 400 Bad Request (PASS)
- TC-07 (Pozitif): Proje durumunu PATCH ile guncelleme -> 200 OK (PASS)
- TC-08 (Pozitif): Yuksek oncelikli gorev olusturma -> 201 Created (PASS)
- TC-09 (Negatif): Bos gorev basligi veya projesiz ekleme -> Dogrulama hatasi (PASS)
- TC-10 (Pozitif): Gorev onceligini PATCH ile guncelleme -> 200 OK (PASS)
- TC-11 (Negatif): Gecersiz oncelik degeri ile PATCH -> 400 Bad Request (PASS)
- TC-12 (Pozitif): Durum ve oncelik filtrelerinin birlikte calismasi -> Eslesen gorevler (PASS)

## 2. Hatali Giris Denemeleri (5 Deneme)
1. Gecersiz e-posta formati (gecersiz-mail) ile musteri kaydi.
2. Bos veya yalnizca bosluk iceren adSoyad / baslik girisi.
3. Var olmayan CustomerId (999999) ile proje olusturma.
4. Izinli liste disinda gorev onceligi (Acil-Gecersiz) gonderme.
5. Secili musteri silindikten sonra aktif filtre/secim durumunun korunmasi.

## 3. Hata Kayitlari ve Duzeltmeler (2 Duzeltme)
- BUG-01: Gecersiz e-posta formatinin kabul edilmesi -> Program.cs icine IsValidEmail eklendi ve 400 Bad Request zorunlu kilindi.
- BUG-02: Musteri silindikten sonra secili musteri/proje/gorev state senkronizasyonu -> App.jsx icinde handleConfirmDelete guncellendi.

## 4. Otomatik Backend Dogrulama Testi
.\run-api-tests.ps1 betigi ile API test edilip test kaydi temizlenir.