// Pillə-pillə məşqlər: SQL. Quruluş: "#dərs", "! başlıq ¦ kod ¦ izah" nümunə, "? sual ¦ həll ¦ ipucu" məşq. ¶ yeni sətirdir. Yoxlama: node test/pille.mjs
export const SQL=String.raw`
#15
! Bir cədvəldə açarı görmək ¦ SELECT customer_id, name FROM customers¶ORDER BY customer_id LIMIT 5; ¦ customer_id hər sətirdə fərqlidir, bu, primary key-dir. Ad isə təkrarlana bilər.
! Açar o biri cədvəldə ¦ SELECT order_id, customer_id FROM orders¶WHERE customer_id = 7; ¦ Burada customer_id təkrarlanır: bir müştərinin çox sifarişi var. Bu, foreign key-dir.
? products cədvəlinin bütün sütunlarını və sətirlərini göstərin. ¦ SELECT * FROM products ¦ SELECT * FROM cədvəlin_adı
? categories cədvəlində neçə sətir var? Bir rəqəm. ¦ SELECT COUNT(*) FROM categories ¦ COUNT(*) sətirləri sayır.
? products cədvəlində neçə fərqli category_id var? Bir rəqəm. ¦ SELECT COUNT(DISTINCT category_id) FROM products ¦ COUNT(DISTINCT sütun) təkrarları bir dəfə sayır.
? 3 nömrəli müştərinin (customer_id = 3) bütün sifarişlərini göstərin: order_id, order_date, amount. ¦ SELECT order_id, order_date, amount FROM orders WHERE customer_id = 3 ¦ Foreign key ilə süzün: WHERE customer_id = 3
#16
! Sütuna yeni ad ¦ SELECT name AS musteri, region AS seher¶FROM customers¶LIMIT 5; ¦ AS yalnız nəticədəki başlığı dəyişir, cədvəldəki ad olduğu kimi qalır.
! Sütunla hesab ¦ SELECT name, price, price * 0.9 AS endirimli¶FROM products; ¦ SELECT-də hesab yazmaq olur. Hər sətir üçün ayrıca hesablanır.
? customers cədvəlindən name və segment sütunlarını göstərin. ¦ SELECT name, segment FROM customers ¦ Sütun adlarını vergüllə ayırın.
? products cədvəlindən ad və ƏDV-li qiyməti (price * 1.18) göstərin. Sütunlar: name, edvli. ¦ SELECT name, price * 1.18 AS edvli FROM products ¦ price * 1.18 AS edvli
? Müştərilərin olduğu fərqli regionları göstərin, hər biri bir dəfə. ¦ SELECT DISTINCT region FROM customers ¦ SELECT DISTINCT sütun
? orders-dən sifariş nömrəsi və bir ədədin qiymətini (amount / quantity) göstərin. Sütunlar: order_id, bir_eded. ¦ SELECT order_id, amount / quantity AS bir_eded FROM orders ¦ İki sütunu bir-birinə bölmək olar.
#17
! İki şərt birdən ¦ SELECT order_id, amount, status FROM orders¶WHERE amount > 1000 AND status = 'paid'; ¦ AND hər iki şərti istəyir. OR yazsanız, biri kifayət edər.
! Mətnin bir hissəsi ¦ SELECT customer_id, name FROM customers¶WHERE name LIKE 'A%'; ¦ % "istənilən davam" deməkdir. 'A%' A ilə başlayanlardır.
? Məbləği 2000-dən böyük olan sifarişlər: order_id, amount. ¦ SELECT order_id, amount FROM orders WHERE amount > 2000 ¦ WHERE amount > 2000
? Statusu new və ya cancelled olan sifarişlər: order_id, status. ¦ SELECT order_id, status FROM orders WHERE status IN ('new','cancelled') ¦ status IN ('new', 'cancelled')
? Qiyməti 100 ilə 400 arasında olan məhsullar (hədlər daxil): name, price. ¦ SELECT name, price FROM products WHERE price BETWEEN 100 AND 400 ¦ BETWEEN hər iki həddi daxil edir.
? Statusu boş olan sifarişlər: order_id, amount. ¦ SELECT order_id, amount FROM orders WHERE status IS NULL ¦ Boş dəyər üçün = yox, IS NULL yazılır.
? Bakıdakı A seqmenti müştəriləri və bütün C seqmenti müştəriləri: name, region, segment. ¦ SELECT name, region, segment FROM customers WHERE (region = 'Bakı' AND segment = 'A') OR segment = 'C' ¦ AND olan hissəni mötərizəyə alın, sonra OR.
#18
! Ən bahalı üç məhsul ¦ SELECT name, price FROM products¶ORDER BY price DESC¶LIMIT 3; ¦ DESC böyükdən kiçiyə düzür. LIMIT sıralamadan sonra işləyir.
! Bir sətirdə bir neçə göstərici ¦ SELECT COUNT(*) AS say, MIN(price) AS en_ucuz, MAX(price) AS en_baha¶FROM products; ¦ GROUP BY yoxdursa, bütün cədvəl bir qrupdur və nəticə bir sətirdir.
? Məhsulları ucuzdan bahaya düzün: name, price. ¦ SELECT name, price FROM products ORDER BY price ¦ Artan sıra susmaqla belədir: ORDER BY price
? Ödənilmiş (paid) sifarişlərin məbləğ cəmi. Bir rəqəm. ¦ SELECT SUM(amount) FROM orders WHERE status = 'paid' ¦ Əvvəl WHERE ilə süzün, SELECT-də SUM(amount).
? Orta sifariş məbləği, 2 onluqla. ¦ SELECT ROUND(AVG(amount), 2) FROM orders ¦ ROUND(AVG(...), 2)
? Ən son 5 sifariş: order_id, order_date. Tarix eyni olanda böyük nömrə əvvəl gəlsin. ¦ SELECT order_id, order_date FROM orders ORDER BY order_date DESC, order_id DESC LIMIT 5 ¦ ORDER BY-da iki sütun yazmaq olar.
#19
! Region üzrə say ¦ SELECT region, COUNT(*) AS say¶FROM customers¶GROUP BY region; ¦ Hər region bir sətir oldu. SELECT-də ya qrup sütunu, ya aqreqat durur.
! Qrupa şərt ¦ SELECT status, SUM(amount) AS cem¶FROM orders¶GROUP BY status¶HAVING SUM(amount) > 20000; ¦ HAVING cəm hesablanandan sonra işləyir.
? Hər seqmentdə neçə müştəri var? Sütunlar: segment, say. ¦ SELECT segment, COUNT(*) AS say FROM customers GROUP BY segment ¦ GROUP BY segment
? Hər məhsul üzrə satılan ədəd: product_id, SUM(quantity). ¦ SELECT product_id, SUM(quantity) AS eded FROM orders GROUP BY product_id ¦ SUM(quantity) və GROUP BY product_id
? Yalnız ödənilmiş sifarişlərlə: hər müştərinin cəmi, customer_id və cəm. Müştərisi boş olanlar da qrup kimi qalsın. ¦ SELECT customer_id, SUM(amount) AS cem FROM orders WHERE status = 'paid' GROUP BY customer_id ¦ Sətir şərti WHERE-də, GROUP BY-dan əvvəl.
? Region və seqment üzrə müştəri sayı, yalnız 3 və daha çox olanlar: region, segment, say. ¦ SELECT region, segment, COUNT(*) AS say FROM customers GROUP BY region, segment HAVING COUNT(*) >= 3 ¦ GROUP BY-da iki sütun, şərt HAVING-də.
#20
! Sifarişin yanında ad ¦ SELECT o.order_id, c.name, o.amount¶FROM orders o¶JOIN customers c ON c.customer_id = o.customer_id¶LIMIT 5; ¦ o və c qısa adlardır. ON hansı sütunla bağlandığını deyir.
! İtən sətirləri görmək ¦ SELECT COUNT(*) AS hamisi, COUNT(c.customer_id) AS tapilan¶FROM orders o¶LEFT JOIN customers c ON c.customer_id = o.customer_id; ¦ LEFT JOIN hamısını saxladı. İki rəqəmin fərqi müştərisi bilinməyən sifarişlərdir.
? Sifariş nömrəsi və məhsulun adını göstərin (INNER JOIN): order_id, name. ¦ SELECT o.order_id, p.name FROM orders o JOIN products p ON p.product_id = o.product_id ¦ JOIN products p ON p.product_id = o.product_id
? Bakı müştərilərinin sifarişləri: order_id, name, amount. ¦ SELECT o.order_id, c.name, o.amount FROM orders o JOIN customers c ON c.customer_id = o.customer_id WHERE c.region = 'Bakı' ¦ JOIN-dan sonra WHERE c.region = 'Bakı'
? Region üzrə satış cəmi: region, cəm. ¦ SELECT c.region, SUM(o.amount) AS satis FROM orders o JOIN customers c ON c.customer_id = o.customer_id GROUP BY c.region ¦ Birləşdirin, sonra c.region üzrə qruplaşdırın.
? Hər müştərinin sifariş sayı, sifarişi olmayanlar 0 ilə görünsün: customer_id, say. ¦ SELECT c.customer_id, COUNT(o.order_id) AS say FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.customer_id ¦ customers-dən başlayın, LEFT JOIN, COUNT(o.order_id).
#21
! Üç cədvəl birdən ¦ SELECT o.order_id, p.name, k.name AS kateqoriya¶FROM orders o¶JOIN products p ON p.product_id = o.product_id¶JOIN categories k ON k.category_id = p.category_id¶LIMIT 5; ¦ Hər JOIN yeni cədvəli zəncirə bağlayır: sifariş, məhsul, kateqoriya.
! Heç satılmayan məhsul ¦ SELECT p.name¶FROM products p¶LEFT JOIN orders o ON o.product_id = p.product_id¶WHERE o.order_id IS NULL; ¦ Sağ tərəfi boş qalan məhsullar heç satılmayıb.
? Məhsulun adı və kateqoriyasının adı: name, kateqoriya. ¦ SELECT p.name, k.name AS kateqoriya FROM products p JOIN categories k ON k.category_id = p.category_id ¦ İki name sütunu var: p.name və k.name
? Kateqoriya üzrə satış cəmi: kateqoriya, satis. ¦ SELECT k.name AS kateqoriya, SUM(o.amount) AS satis FROM orders o JOIN products p ON p.product_id = o.product_id JOIN categories k ON k.category_id = p.category_id GROUP BY k.name ¦ orders, products, categories zənciri, sonra GROUP BY k.name
? Region və kateqoriya üzrə satılan ədəd: region, kateqoriya, eded. ¦ SELECT c.region, k.name AS kateqoriya, SUM(o.quantity) AS eded FROM orders o JOIN customers c ON c.customer_id = o.customer_id JOIN products p ON p.product_id = o.product_id JOIN categories k ON k.category_id = p.category_id GROUP BY c.region, k.name ¦ Dörd cədvəl, üç JOIN.
? Bütün məhsullar və satılan ədədi, satılmayanda 0: name, eded. ¦ SELECT p.name, COALESCE(SUM(o.quantity), 0) AS eded FROM products p LEFT JOIN orders o ON o.product_id = p.product_id GROUP BY p.name ¦ LEFT JOIN və COALESCE(SUM(...), 0)
#22
! Rəqəmi qrupa çevirmək ¦ SELECT name, price,¶       CASE WHEN price < 100 THEN 'ucuz' WHEN price < 400 THEN 'orta' ELSE 'baha' END AS qrup¶FROM products; ¦ Şərtlər yuxarıdan aşağı yoxlanır, birinci uyğun gələn seçilir.
! Boşu əvəz etmək ¦ SELECT order_id, COALESCE(amount, 0) AS mebleg¶FROM orders¶WHERE amount IS NULL; ¦ COALESCE birinci boş olmayan dəyəri götürür.
? Müştərilər: name və yer. Bakı üçün 'paytaxt', qalanı 'region'. ¦ SELECT name, CASE WHEN region = 'Bakı' THEN 'paytaxt' ELSE 'region' END AS yer FROM customers ¦ CASE WHEN region = 'Bakı' THEN ... ELSE ... END
? Sifarişlər: order_id və status, boş status əvəzinə 'məlum deyil'. ¦ SELECT order_id, COALESCE(status, 'məlum deyil') AS status FROM orders ¦ COALESCE(status, 'məlum deyil')
? Bir sətirdə: ödənilmiş sifariş sayı və ləğv edilənlərin sayı (cancelled). ¦ SELECT COUNT(*) FILTER (WHERE status = 'paid') AS odenilen, COUNT(*) FILTER (WHERE status = 'cancelled') AS legv FROM orders ¦ COUNT(*) FILTER (WHERE ...) və ya SUM(CASE WHEN ... THEN 1 ELSE 0 END)
? Ləğv faizi: cancelled sifarişlərin bütün sifarişlərdə payı, faizlə, 1 onluq. ¦ SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'cancelled') / COUNT(*), 1) FROM orders ¦ 100.0 ilə vurun ki, tam ədəd bölməsi olmasın.
#23
! Tarixi hissələrə ayırmaq ¦ SELECT order_date,¶       EXTRACT(MONTH FROM order_date) AS ay,¶       TO_CHAR(order_date, 'DD.MM.YYYY') AS yazilis¶FROM orders LIMIT 5; ¦ EXTRACT rəqəm verir, TO_CHAR görünüş üçün mətn.
! Gizli boşluq ¦ SELECT customer_id, LENGTH(name) AS evvel, LENGTH(TRIM(name)) AS sonra¶FROM customers¶WHERE name <> TRIM(name); ¦ Uzunluq fərqlidirsə, adın sonunda boşluq var.
? Müştəri adlarını təmiz və böyük hərflə göstərin: customer_id, ad (UPPER və TRIM). ¦ SELECT customer_id, UPPER(TRIM(name)) AS ad FROM customers ¦ UPPER(TRIM(name))
? Adında artıq boşluq olan müştərilərin sayı. Bir rəqəm. ¦ SELECT COUNT(*) FROM customers WHERE name <> TRIM(name) ¦ Adı təmizlənmiş variantı ilə müqayisə edin.
? Ay üzrə sifariş sayı: ay (ayın ilk günü, tarix), say. ay üzrə artan. ¦ SELECT DATE_TRUNC('month', order_date)::date AS ay, COUNT(*) AS say FROM orders GROUP BY 1 ORDER BY 1 ¦ DATE_TRUNC('month', order_date)::date
? 2026-cı ilin mart sifarişləri: order_id, order_date. ¦ SELECT order_id, order_date FROM orders WHERE order_date >= '2026-03-01' AND order_date < '2026-04-01' ¦ Martın 1-i daxil, aprelin 1-i daxil deyil.
#24
! Mötərizədə hazır rəqəm ¦ SELECT name, price FROM products¶WHERE price > (SELECT AVG(price) FROM products); ¦ Əvvəl içəridəki sorğu bir rəqəm verir, sonra çöldəki onunla müqayisə edir.
! Eyni iş addım-addım ¦ WITH m AS (¶    SELECT customer_id, SUM(amount) AS cem FROM orders GROUP BY customer_id¶)¶SELECT COUNT(*) FROM m WHERE cem > 5000; ¦ CTE aralıq cədvələ ad verir. Oxuyan nə baş verdiyini yuxarıdan aşağı izləyir.
? Ən bahalı məhsulun adı, LIMIT olmadan: name. ¦ SELECT name FROM products WHERE price = (SELECT MAX(price) FROM products) ¦ WHERE price = (SELECT MAX(price) ...)
? Heç olmasa bir ləğv edilmiş sifarişi olan müştərilər: customer_id, name. ¦ SELECT customer_id, name FROM customers WHERE customer_id IN (SELECT customer_id FROM orders WHERE status = 'cancelled') ¦ IN (SELECT customer_id FROM orders WHERE ...)
? Müştərilərin orta ümumi xərci: əvvəl hər müştərinin cəmi, sonra o cəmlərin ortası, 2 onluq. Boş müştərini çıxarın. ¦ WITH m AS (SELECT customer_id, SUM(amount) AS cem FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id) SELECT ROUND(AVG(cem), 2) FROM m ¦ CTE-də GROUP BY, aşağıda AVG(cem)
? Orta müştəridən çox xərcləyənlər: customer_id, cem. Boş müştərini çıxarın. ¦ WITH m AS (SELECT customer_id, SUM(amount) AS cem FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id) SELECT customer_id, cem FROM m WHERE cem > (SELECT AVG(cem) FROM m) ¦ Eyni CTE-dən həm sətirləri, həm ortanı götürün.
#25
! Hər sətirdə qrupun cəmi ¦ SELECT name, category_id, price,¶       SUM(price) OVER (PARTITION BY category_id) AS kateqoriya_cemi¶FROM products; ¦ Sətirlər yığılmadı, hər birinin yanına öz kateqoriyasının cəmi yazıldı.
! Yer vermək ¦ SELECT name, price,¶       RANK() OVER (ORDER BY price DESC) AS yer¶FROM products; ¦ OVER içindəki ORDER BY sıranı müəyyən edir.
? Hər məhsulun qiymətinin kateqoriya ortasından fərqi: name, ferq (price minus orta, 2 onluq). ¦ SELECT name, ROUND(price - AVG(price) OVER (PARTITION BY category_id), 2) AS ferq FROM products ¦ AVG(price) OVER (PARTITION BY category_id)
? Hər kateqoriyanın ən bahalı məhsulu: category_id, name. ¦ WITH x AS (SELECT category_id, name, ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY price DESC) AS n FROM products) SELECT category_id, name FROM x WHERE n = 1 ¦ ROW_NUMBER() CTE-də, WHERE n = 1 çöldə.
? Ay üzrə satış və yığım: ay, satis, yigim. ay üzrə artan. ¦ WITH a AS (SELECT DATE_TRUNC('month', order_date)::date AS ay, SUM(amount) AS satis FROM orders GROUP BY 1) SELECT ay, satis, SUM(satis) OVER (ORDER BY ay) AS yigim FROM a ORDER BY ay ¦ SUM(satis) OVER (ORDER BY ay)
? Ay üzrə satış və əvvəlki ayın satışı: ay, satis, evvelki. ay üzrə artan. ¦ WITH a AS (SELECT DATE_TRUNC('month', order_date)::date AS ay, SUM(amount) AS satis FROM orders GROUP BY 1) SELECT ay, satis, LAG(satis) OVER (ORDER BY ay) AS evvelki FROM a ORDER BY ay ¦ LAG(satis) OVER (ORDER BY ay)
#204
! Əvvəlki günlə fərq ¦ WITH g AS (SELECT DISTINCT order_date AS gun FROM orders)¶SELECT gun, gun - LAG(gun) OVER (ORDER BY gun) AS ferq¶FROM g ORDER BY gun LIMIT 8; ¦ Fərq 1 olanda günlər ardıcıldır, böyük olanda boşluq var.
! Seriyanı tanıdan sütun ¦ WITH g AS (SELECT DISTINCT order_date AS gun FROM orders)¶SELECT gun, gun - (ROW_NUMBER() OVER (ORDER BY gun))::int AS seriya¶FROM g ORDER BY gun LIMIT 8; ¦ Ardıcıl günlərdə tarix də, nömrə də 1 artır, fərq sabit qalır.
? Neçə fərqli gündə sifariş olub? Bir rəqəm. ¦ SELECT COUNT(DISTINCT order_date) FROM orders ¦ COUNT(DISTINCT order_date)
? İki sifariş günü arasında ən uzun fasilə neçə gündür? ¦ WITH g AS (SELECT DISTINCT order_date AS gun FROM orders), f AS (SELECT gun - LAG(gun) OVER (ORDER BY gun) AS ferq FROM g) SELECT MAX(ferq) FROM f ¦ LAG ilə fərqi CTE-də tapın, çöldə MAX.
? Ən uzun ardıcıl seriya neçə gündür? ¦ WITH g AS (SELECT DISTINCT order_date AS gun FROM orders), s AS (SELECT gun - (ROW_NUMBER() OVER (ORDER BY gun))::int AS k FROM g) SELECT MAX(n) FROM (SELECT COUNT(*) AS n FROM s GROUP BY k) x ¦ Seriya sütununa görə sayın, sonra ən böyüyü.
#205
! Orta və median yan-yana ¦ SELECT ROUND(AVG(amount), 2) AS orta,¶       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount) AS median¶FROM orders; ¦ Orta mediandan böyükdürsə, bir neçə iri sifariş onu yuxarı çəkir.
! Qrup üzrə median ¦ SELECT status, PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount) AS median¶FROM orders GROUP BY status; ¦ GROUP BY ilə də adi aqreqat kimi işləyir.
? Məhsul qiymətlərinin medianı. Bir rəqəm. ¦ SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY price) FROM products ¦ PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY price)
? Sifariş məbləğinin 25-ci və 75-ci persentili, iki sütun: q1, q3. ¦ SELECT PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY amount) AS q1, PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY amount) AS q3 FROM orders ¦ Eyni funksiya iki dəfə: 0.25 və 0.75
? Region üzrə median sifariş: region, median. ¦ SELECT c.region, PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY o.amount) AS median FROM orders o JOIN customers c ON c.customer_id = o.customer_id GROUP BY c.region ¦ JOIN, sonra GROUP BY c.region
? 90-cı persentildən böyük sifarişlərin sayı. ¦ SELECT COUNT(*) FROM orders WHERE amount > (SELECT PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY amount) FROM orders) ¦ Persentili mötərizədə hesablayın.
#206
! Özünü çağıran sorğu ¦ WITH RECURSIVE n AS (¶    SELECT 1 AS i¶    UNION ALL¶    SELECT i + 1 FROM n WHERE i < 5¶)¶SELECT i FROM n; ¦ Birinci SELECT başlanğıcdır. İkincisi özündən əvvəlki sətrə 1 əlavə edir, WHERE dayandırır.
! Günlərin siyahısı ¦ SELECT generate_series(DATE '2026-01-01', DATE '2026-01-05', INTERVAL '1 day')::date AS gun; ¦ PostgreSQL-də hazır funksiya da var. Boş günləri göstərmək üçün lazımdır.
? Rekursiya ilə 1-dən 10-a qədər ədədlər: i. ¦ WITH RECURSIVE n AS (SELECT 1 AS i UNION ALL SELECT i + 1 FROM n WHERE i < 10) SELECT i FROM n ¦ WHERE i < 10
? 2-dən başlayıb hər dəfə ikiqat: 2, 4, 8 ... 256-ya qədər. ¦ WITH RECURSIVE n AS (SELECT 2 AS i UNION ALL SELECT i * 2 FROM n WHERE i < 256) SELECT i FROM n ¦ SELECT i * 2 FROM n WHERE i < 256
? 2026-02-01-dən 2026-02-28-ə qədər günlər və sifariş sayı, sifarişsiz gündə 0: gun, say. gun üzrə artan. ¦ SELECT t.gun, COUNT(o.order_id) AS say FROM (SELECT generate_series(DATE '2026-02-01', DATE '2026-02-28', INTERVAL '1 day')::date AS gun) t LEFT JOIN orders o ON o.order_date = t.gun GROUP BY t.gun ORDER BY t.gun ¦ Təqvimdən başlayın, orders-i LEFT JOIN edin.
#207
! View yaratmaq ¦ CREATE OR REPLACE VIEW boyuk_sifaris AS¶SELECT order_id, customer_id, amount FROM orders WHERE amount > 1000;¶SELECT COUNT(*) FROM boyuk_sifaris; ¦ View data saxlamır, sorğunu saxlayır. Hər çağıranda təzə nəticə verir.
! View ilə işləmək ¦ CREATE OR REPLACE VIEW m_cem AS¶SELECT customer_id, SUM(amount) AS cem FROM orders GROUP BY customer_id;¶SELECT * FROM m_cem ORDER BY cem DESC NULLS LAST LIMIT 3; ¦ View-u adi cədvəl kimi süzmək və sıralamaq olur.
? pille_paid adlı view yaradın: ödənilmiş (paid) sifarişlərin order_id və amount sütunları. Altında SELECT COUNT(*) FROM pille_paid; yazın. ¦ CREATE OR REPLACE VIEW pille_paid AS SELECT order_id, amount FROM orders WHERE status = 'paid';¶SELECT COUNT(*) FROM pille_paid ¦ CREATE OR REPLACE VIEW ad AS SELECT ...; sonra ayrıca SELECT.
? pille_region adlı view yaradın: region və müştəri sayı (region, say). Altında ondan sayı 5-dən çox olanları seçin. ¦ CREATE OR REPLACE VIEW pille_region AS SELECT region, COUNT(*) AS say FROM customers GROUP BY region;¶SELECT region, say FROM pille_region WHERE say > 5 ¦ View-da GROUP BY hazırdırsa, çöldə WHERE say > 5 yazmaq olur.
#27
! Bir sətirlik xülasə ¦ SELECT COUNT(*) AS sifaris, COUNT(DISTINCT customer_id) AS musteri,¶       SUM(amount) AS satis¶FROM orders WHERE status = 'paid'; ¦ Layihə həmişə belə başlayır: əvvəl ümumi mənzərə.
! Bir qat dərinə ¦ SELECT c.segment, SUM(o.amount) AS satis, ROUND(AVG(o.amount), 1) AS orta_cek¶FROM orders o JOIN customers c USING (customer_id)¶WHERE o.status = 'paid' GROUP BY c.segment; ¦ Sonra eyni göstəricini bir kəsik üzrə bölürük.
? Ödənilmiş satışda hər məhsulun payı, faizlə 1 onluq: name, pay. Ən böyük pay birinci. ¦ SELECT p.name, ROUND(100.0 * SUM(o.amount) / SUM(SUM(o.amount)) OVER (), 1) AS pay FROM orders o JOIN products p USING (product_id) WHERE o.status = 'paid' GROUP BY p.name ORDER BY SUM(o.amount) DESC ¦ SUM(SUM(o.amount)) OVER () bütün satışın cəmidir.
? Birdən çox ödənilmiş sifarişi olan müştərilərin sayı. ¦ SELECT COUNT(*) FROM (SELECT customer_id FROM orders WHERE status = 'paid' AND customer_id IS NOT NULL GROUP BY customer_id HAVING COUNT(*) > 1) x ¦ Əvvəl HAVING COUNT(*) > 1, sonra onları sayın.
? Hər regionda ən çox satılan məhsul (ödənilmiş məbləğə görə): region, name. ¦ WITH s AS (SELECT c.region, p.name, ROW_NUMBER() OVER (PARTITION BY c.region ORDER BY SUM(o.amount) DESC) AS n FROM orders o JOIN customers c USING (customer_id) JOIN products p USING (product_id) WHERE o.status = 'paid' GROUP BY 1, 2) SELECT region, name FROM s WHERE n = 1 ¦ ROW_NUMBER() OVER (PARTITION BY region ORDER BY SUM(amount) DESC)
#28
! Plana baxmaq ¦ EXPLAIN ANALYZE¶SELECT * FROM orders WHERE amount > 3000; ¦ Seq Scan bütün cədvəli oxuyur. 300 sətirdə bu normaldır, milyon sətirdə baha başa gəlir.
! Lazım olanı oxumaq ¦ SELECT order_id, amount FROM orders¶WHERE order_date >= '2026-11-01' AND order_date < '2026-12-01'; ¦ İki sütun və aralıq şərti. SELECT * və EXTRACT-dan yüngüldür.
? Bu şərti funksiyasız yazın: DATE_TRUNC('month', order_date) = '2026-05-01'. Sütunlar: order_id, order_date. ¦ SELECT order_id, order_date FROM orders WHERE order_date >= '2026-05-01' AND order_date < '2026-06-01' ¦ Ayın əvvəli daxil, növbəti ayın əvvəli daxil deyil.
? NOT IN əvəzinə NOT EXISTS ilə: heç sifarişi olmayan müştərilər, customer_id. ¦ SELECT c.customer_id FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id) ¦ NOT EXISTS (SELECT 1 FROM orders o WHERE ...)
? Əvvəl toplayıb sonra birləşdirin: customer_id, name, cem. Yalnız sifarişi olanlar. ¦ SELECT c.customer_id, c.name, s.cem FROM customers c JOIN (SELECT customer_id, SUM(amount) AS cem FROM orders GROUP BY customer_id) s ON s.customer_id = c.customer_id ¦ JOIN (SELECT customer_id, SUM(amount) ... GROUP BY customer_id) s`;
