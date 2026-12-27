// Pillə-pillə məşqlər: Excel düsturları və DAX. "^" sətri dərsin cədvəlidir (sətirlər ; ilə, xanalar | ilə). Yoxlama iki fərqli data ilə gedir: hazır rəqəm yazmaq keçmir
const S='Satıcı|Region|Məhsul|Say|Qiymət|Plan;Aysel|Bakı|Çay|12|5|50;Orxan|Gəncə|Qəhvə|7|18|150;Nigar|Bakı|Qənd|30|2|60;Tural|Şəki|Çay|9|5|60;Leyla|Bakı|Qəhvə|4|18|70;Rəşad|Gəncə|Qənd|25|2|40;Günel|Şəki|Qəhvə|10|18|200';
export const XLS=`
#1
^ ${S}
! Düstur = ilə başlayır ¦ =D2+D3 ¦ Xananın adını yazırıq, içindəki rəqəmi yox. D2 dəyişəndə nəticə özü dəyişir.
! Mətn və rəqəm ¦ =ISNUMBER(D2) ¦ TRUE çıxırsa, xana rəqəmdir. Mətn kimi yazılmış rəqəm FALSE verir.
? Aysel ilə Orxanın say cəmi (D2 və D3). ¦ =D2+D3 ¦ =D2+D3
? Ayselin satış məbləği: say vur qiymət. ¦ =D2*E2 ¦ Vurma işarəsi *
? Ayselin məbləği planından nə qədər çoxdur? ¦ =D2*E2-F2 ¦ Əvvəl vurun, sonra F2-ni çıxın.
? Ad və regionu birləşdirin: "Aysel, Bakı". ¦ =A2&", "&B2 ¦ Mətni & birləşdirir, vergül və boşluq dırnaqda yazılır.
#2
^ ${S}
! Yerində qalan xana ¦ =D2/SUM($D$2:$D$8) ¦ Dollar işarəsi aralığı bağlayır. Düstur aşağı çəkiləndə yalnız D2 dəyişir.
? Ayselin sayının ümumi saydakı payı. Aralığı $ ilə bağlayın. ¦ =D2/SUM($D$2:$D$8) ¦ D2/SUM($D$2:$D$8)
? D sütunundakı bütün sayların cəmi. ¦ =SUM(D2:D8) ¦ =SUM(D2:D8)
? Bütün satıcıların ümumi planı ilə ümumi məbləğinin fərqi: məbləğ minus plan. ¦ =SUMPRODUCT(D2:D8,E2:E8)-SUM(F2:F8) ¦ SUMPRODUCT say və qiyməti sətir-sətir vurub toplayır.
#3
^ ${S}
! Beş əsas funksiya ¦ =AVERAGE(D2:D8) ¦ SUM, AVERAGE, MIN, MAX, COUNT eyni cür yazılır: funksiya və aralıq.
! COUNT və COUNTA ¦ =COUNTA(A2:A8) ¦ COUNT yalnız rəqəmləri, COUNTA bütün dolu xanaları sayır.
? Ən böyük say. ¦ =MAX(D2:D8) ¦ =MAX(aralıq)
? Orta say, 1 onluğa yuvarlaq. ¦ =ROUND(AVERAGE(D2:D8),1) ¦ ROUND(AVERAGE(...),1)
? Ümumi satış məbləği (say × qiymət) bir düsturla. ¦ =SUMPRODUCT(D2:D8,E2:E8) ¦ =SUMPRODUCT(D2:D8,E2:E8)
? İkinci ən böyük say. ¦ =LARGE(D2:D8,2) ¦ LARGE(aralıq,2)
? Çəkili orta qiymət: ümumi məbləğ / ümumi say, 2 onluq. ¦ =ROUND(SUMPRODUCT(D2:D8,E2:E8)/SUM(D2:D8),2) ¦ SUMPRODUCT-u SUM-a bölün.
#4
^ ${S}
! Şərt ¦ =IF(D2*E2>=F2,"doldu","dolmadı") ¦ Əvvəl şərt, sonra doğrudursa nə, sonra yanlışdırsa nə.
! Şərtlə toplamaq ¦ =SUMIFS(D2:D8,B2:B8,"Bakı") ¦ Birinci toplanan aralıq, sonra şərt aralığı və şərt.
? Orxanın (3-cü sətir) planı dolub? "hə" və ya "yox" yazın (say × qiymət plandan az deyilsə hə). ¦ =IF(D3*E3>=F3,"hə","yox") ¦ IF(D3*E3>=F3,"hə","yox")
? Bakıda neçə satıcı var? ¦ =COUNTIF(B2:B8,"Bakı") ¦ COUNTIF(B2:B8,"Bakı")
? Qəhvə üzrə say cəmi. ¦ =SUMIFS(D2:D8,C2:C8,"Qəhvə") ¦ SUMIFS(D2:D8,C2:C8,"Qəhvə")
? Bakıda sayı 10-dan böyük olan satıcıların say cəmi. ¦ =SUMIFS(D2:D8,B2:B8,"Bakı",D2:D8,">10") ¦ İkinci şərt: D2:D8,">10"
? Ayselin sayına qiymət verin: 20 və yuxarı "yüksək", 10 və yuxarı "orta", qalanı "aşağı". ¦ =IF(D2>=20,"yüksək",IF(D2>=10,"orta","aşağı")) ¦ İç-içə IF və ya IFS
#5
^ ${S}
! Adla tapmaq ¦ =XLOOKUP("Nigar",A2:A8,D2:D8) ¦ Nə axtarılır, harada axtarılır, hansı sütun qaytarılır.
! Tapılmayanda ¦ =XLOOKUP("Zaur",A2:A8,D2:D8,"yoxdur") ¦ Dördüncü hissə #N/A əvəzinə görünəcək yazıdır.
? Turalın regionu. ¦ =XLOOKUP("Tural",A2:A8,B2:B8) ¦ XLOOKUP("Tural",A2:A8,B2:B8)
? Leylanın satış məbləği (say × qiymət). ¦ =XLOOKUP("Leyla",A2:A8,D2:D8)*XLOOKUP("Leyla",A2:A8,E2:E8) ¦ İki XLOOKUP-un hasili
? Sayı ən böyük olan satıcının adı. ¦ =XLOOKUP(MAX(D2:D8),D2:D8,A2:A8) ¦ Axtarılan dəyər MAX(D2:D8) olsun.
? Eyni cavabı INDEX və MATCH ilə: Rəşadın planı. ¦ =INDEX(F2:F8,MATCH("Rəşad",A2:A8,0)) ¦ INDEX(F2:F8,MATCH("Rəşad",A2:A8,0))
#6
^ Kod|Ad|Məbləğ;AZ-101|  aysel məmmədova |1250;TR-205|ORXAN  ƏLIYEV|300;AZ-330|nigar quliyeva|75
! Artıq boşluq ¦ =LEN(B2)-LEN(TRIM(B2)) ¦ Fərq 0-dan böyükdürsə, xanada gizli boşluq var.
! Hissəsini götürmək ¦ =LEFT(A2,2) ¦ LEFT soldan, RIGHT sağdan, MID ortadan götürür.
? B2-dəki adın artıq boşluqlarını silin. ¦ =TRIM(B2) ¦ =TRIM(B2)
? A2 kodunun son 3 işarəsini rəqəm kimi alın. ¦ =VALUE(RIGHT(A2,3)) ¦ VALUE(RIGHT(A2,3))
? Kodu AZ ilə başlayanların məbləğ cəmi. ¦ =SUMIFS(C2:C4,A2:A4,"AZ*") ¦ Ulduz istənilən davamı bildirir: "AZ*"
? A3 kodunda tireni alt xətt ilə əvəz edin (TR_205). ¦ =SUBSTITUTE(A3,"-","_") ¦ SUBSTITUTE(A3,"-","_")
#201
^ ${S}
! Siyahı özü yayılır ¦ =UNIQUE(B2:B8) ¦ Bir xanaya yazırsınız, nəticə aşağıya özü yayılır.
! Süzmək ¦ =FILTER(A2:A8,B2:B8="Bakı") ¦ İkinci hissə hər sətir üçün doğru və ya yanlış verir, yalnız doğrular qalır.
? Fərqli məhsulların sayı. ¦ =ROWS(UNIQUE(C2:C8)) ¦ ROWS(UNIQUE(C2:C8))
? Məhsulların təkrarsız və sıralanmış siyahısı. ¦ =SORT(UNIQUE(C2:C8)) ¦ SORT(UNIQUE(...))
? Qəhvə satanların adları. ¦ =FILTER(A2:A8,C2:C8="Qəhvə") ¦ FILTER(A2:A8,C2:C8="Qəhvə")
? Bakı satıcılarının adlarını bir xanada, vergül və boşluqla birləşdirin. ¦ =TEXTJOIN(", ",TRUE,FILTER(A2:A8,B2:B8="Bakı")) ¦ TEXTJOIN(", ",TRUE,FILTER(...))
#9
^ ${S}
? Bakının ümumi saydakı payı. ¦ =SUMIFS(D2:D8,B2:B8,"Bakı")/SUM(D2:D8) ¦ SUMIFS / SUM
? Planını dolduran satıcıların sayı (say × qiymət plandan az deyil). ¦ =SUMPRODUCT(--(D2:D8*E2:E8>=F2:F8)) ¦ SUMPRODUCT(--(şərt)) doğru olanları sayır.
? Bakı üzrə satış məbləği (say × qiymət). ¦ =SUMPRODUCT((B2:B8="Bakı")*D2:D8*E2:E8) ¦ Şərti də vurun: (B2:B8="Bakı")*D2:D8*E2:E8
#10
^ Ad|Şöbə|Maaş|Staj|Status;Aysel|Satış|900|2|işləyir;Orxan|IT|1800|5|işləyir;Nigar|Satış|750|1|çıxıb;Tural|IT|2100|7|işləyir;Leyla|Maliyyə|1300|4|çıxıb;Rəşad|Satış|1000|3|işləyir
? İşdən çıxanların payı. ¦ =COUNTIF(E2:E7,"çıxıb")/COUNTA(A2:A7) ¦ COUNTIF / COUNTA
? Satış şöbəsində orta maaş, 1 onluq. ¦ =ROUND(AVERAGEIFS(C2:C7,B2:B7,"Satış"),1) ¦ AVERAGEIFS(C2:C7,B2:B7,"Satış")
? İşləyənlərin median maaşı. ¦ =MEDIAN(FILTER(C2:C7,E2:E7="işləyir")) ¦ MEDIAN(FILTER(...))
? Stajı ən çox olan işçinin adı. ¦ =XLOOKUP(MAX(D2:D7),D2:D7,A2:A7) ¦ XLOOKUP(MAX(...),...)
#11
^ Ay|Gəlir planı|Gəlir faktı|Xərc planı|Xərc faktı;Yanvar|10000|9200|7000|7400;Fevral|11000|12100|7200|7100;Mart|12000|11800|7500|8200
? Yanvarda gəlir planının icrası (fakt / plan). ¦ =C2/B2 ¦ C2/B2
? Üç ayın faktiki mənfəəti (gəlir minus xərc). ¦ =SUM(C2:C4)-SUM(E2:E4) ¦ İki SUM-un fərqi
? Neçə ayda xərc planı aşılıb? ¦ =SUMPRODUCT(--(E2:E4>D2:D4)) ¦ SUMPRODUCT(--(E2:E4>D2:D4))
? Faktiki mənfəəti ən böyük ayın adı. ¦ =XLOOKUP(MAX(C2:C4-E2:E4),C2:C4-E2:E4,A2:A4) ¦ Fərqi həm axtarılan, həm axtarış aralığı kimi yazın.
#12
^ Sifariş|Müştəri|Məbləğ||Müştəri|Seqment;1|M1|120||M1|VIP;2|M2|80||M2|Adi;3|M1|300||M3|VIP;4|M3|50||M4|Adi;5|M2|60||M5|Adi
? 1-ci sifarişin müştərisinin seqmenti (E və F sütunlarından). ¦ =XLOOKUP(B2,E2:E6,F2:F6) ¦ XLOOKUP(B2,E2:E6,F2:F6)
? M1 müştərisinin ümumi məbləği. ¦ =SUMIFS(C2:C6,B2:B6,"M1") ¦ SUMIFS(C2:C6,B2:B6,"M1")
? Heç sifariş verməyən müştərilərin sayı. ¦ =SUMPRODUCT(--(COUNTIF(B2:B6,E2:E6)=0)) ¦ COUNTIF hər müştəri üçün sayır, =0 olanları toplayın.`;
export const DAX=`
#34
! Sadə measure ¦ Ədəd = SUM(Sales[Qty]) ¦ Soldakı addır, sağdakı hesab. Kateqoriya sətrində yalnız həmin kateqoriyanın sətirləri toplanır.
! Sətir-sətir hesab ¦ Məbləğ = SUMX(Sales, Sales[Qty] * Sales[Price]) ¦ Hər sətirdə vurma, sonda cəm.
? Kateqoriya üzrə satılan ədəd: Qty cəmi. ¦ Ədəd = SUM(Sales[Qty]) ¦ SUM(Sales[Qty])
? Kateqoriya üzrə satış məbləği: Qty × Price. ¦ Məbləğ = SUMX(Sales, Sales[Qty] * Sales[Price]) ¦ SUMX(Sales, ...)
? Kateqoriya üzrə mənfəət: Qty × (Price − Cost). ¦ Mənfəət = SUMX(Sales, Sales[Qty] * (Sales[Price] - Sales[Cost])) ¦ Mötərizədə qiymətdən mayanı çıxın.
#35
! Sətirləri saymaq ¦ Satış sayı = COUNTROWS(Sales) ¦ Cədvəlin görünən sətirlərini sayır.
! Faiz ¦ Marja = DIVIDE(SUMX(Sales, Sales[Qty] * (Sales[Price] - Sales[Cost])), SUMX(Sales, Sales[Qty] * Sales[Price])) ¦ Surət də, məxrəc də eyni filtrlə hesablanır.
? Kateqoriya üzrə satış sətirlərinin sayı. ¦ Say = COUNTROWS(Sales) ¦ COUNTROWS(Sales)
? Kateqoriya üzrə satılan fərqli məhsul sayı. ¦ Məhsul = DISTINCTCOUNT(Sales[ProductID]) ¦ DISTINCTCOUNT(Sales[ProductID])
? Kateqoriya üzrə bir satışın orta məbləği (Qty × Price ortası). ¦ Orta = AVERAGEX(Sales, Sales[Qty] * Sales[Price]) ¦ AVERAGEX(Sales, ...)
? Çəkili orta qiymət: ümumi məbləğ / ümumi ədəd, DIVIDE ilə. ¦ Orta qiymət = DIVIDE(SUMX(Sales, Sales[Qty] * Sales[Price]), SUM(Sales[Qty])) ¦ DIVIDE(məbləğ, ədəd)
#36
! Filtri əvəz etmək ¦ Bakı = CALCULATE(SUM(Sales[Qty]), Stores[City] = "Bakı") ¦ Hər sətirdə yalnız Bakının satışı sayılır.
! Payın məxrəci ¦ Hamısı = CALCULATE(SUM(Sales[Qty]), ALL(Products)) ¦ ALL məhsul filtrini silir, hər sətirdə eyni ümumi rəqəm görünür.
? Kateqoriya üzrə Gəncə şəhərinin ədədi. ¦ Gəncə = CALCULATE(SUM(Sales[Qty]), Stores[City] = "Gəncə") ¦ CALCULATE(SUM(...), Stores[City] = "Gəncə")
? Kateqoriya üzrə qiyməti 10-dan böyük satışların ədədi. ¦ Baha = CALCULATE(SUM(Sales[Qty]), Sales[Price] > 10) ¦ Şərt: Sales[Price] > 10
? Hər kateqoriyanın ümumi ədəddə payı. ¦ Pay = DIVIDE(SUM(Sales[Qty]), CALCULATE(SUM(Sales[Qty]), ALL(Products))) ¦ Məxrəc: CALCULATE(SUM(Sales[Qty]), ALL(Products))
#208
! Aralıq ad ¦ Orta = VAR m = SUMX(Sales, Sales[Qty] * Sales[Price]) VAR n = COUNTROWS(Sales) RETURN DIVIDE(m, n) ¦ VAR hesabı bir dəfə aparır və ad verir.
! Yer vermək ¦ Yer = RANKX(ALL(Products[Category]), CALCULATE(SUM(Sales[Qty]))) ¦ Hər kateqoriya bütün kateqoriyalarla müqayisə olunur.
? VAR ilə: Bakının kateqoriya ədədində payı. ¦ Pay = VAR b = CALCULATE(SUM(Sales[Qty]), Stores[City] = "Bakı") RETURN DIVIDE(b, SUM(Sales[Qty])) ¦ VAR b = CALCULATE(...) RETURN DIVIDE(b, ...)
? Kateqoriyaların satış məbləğinə görə yeri (Qty × Price, böyük birinci). ¦ Yer = RANKX(ALL(Products[Category]), CALCULATE(SUMX(Sales, Sales[Qty] * Sales[Price]))) ¦ RANKX(ALL(Products[Category]), CALCULATE(...))
#37
! İlin əvvəlindən ¦ YTD = TOTALYTD(SUM(Sales[Qty]), 'Date'[Date]) ¦ Hər ayda ilin əvvəlindən bu aya qədər yığım.
! Əvvəlki ay ¦ Əvvəlki = CALCULATE(SUM(Sales[Qty]), DATEADD('Date'[Date], -1, MONTH)) ¦ DATEADD tarix filtrini bir ay geri çəkir.
? Ay üzrə məbləğin (Qty × Price) ilin əvvəlindən yığımı. ¦ YTD = TOTALYTD(SUMX(Sales, Sales[Qty] * Sales[Price]), 'Date'[Date]) ¦ TOTALYTD(SUMX(...), 'Date'[Date])
? Ay üzrə əvvəlki ayın ədədi. ¦ Əvvəlki = CALCULATE(SUM(Sales[Qty]), DATEADD('Date'[Date], -1, MONTH)) ¦ DATEADD('Date'[Date], -1, MONTH)
? Ay üzrə əvvəlki aya görə dəyişmə, pay kimi (0.25 = 25%). ¦ Artım = VAR e = CALCULATE(SUM(Sales[Qty]), DATEADD('Date'[Date], -1, MONTH)) RETURN DIVIDE(SUM(Sales[Qty]) - e, e) ¦ DIVIDE(bu ay − əvvəlki, əvvəlki)`;
