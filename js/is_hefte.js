// Simulyatorun 2-ci (kampaniya) və 3-cü (təchizatçı) həftəsi. Quruluş is_data.js-dəki kimidir, rəqəmlər hypermarket bazasından hesablanır
const KM="r.sold_at >= '2026-11-09' AND r.sold_at < '2026-11-28'",EV="r.sold_at >= '2026-10-21' AND r.sold_at < '2026-11-09'",NO="r.sold_at >= '2026-11-01' AND r.sold_at < '2026-12-01'";
const DN='checkout.receipts r JOIN checkout.receipt_lines l USING (receipt_id) JOIN assortment.items i USING (item_id) WHERE i.group_id=8',GP='l.quantity*(i.price-i.cost)-l.discount',RV='l.quantity*l.unit_price-l.discount';
const SAY=w=>`SELECT SUM(l.quantity) FROM ${DN} AND ${w}`,CEK=`checkout.receipts r JOIN checkout.receipt_lines l USING (receipt_id) WHERE ${NO}`,GC='(arrived_on>promised_on)::int',DV='warehouse.deliveries';
const BD="SELECT \nFROM checkout.receipts r\nJOIN checkout.receipt_lines l USING (receipt_id)\nJOIN assortment.items i USING (item_id)\nWHERE i.group_id = 8\n  AND r.sold_at >= '2026-11-09' AND r.sold_at < '2026-11-28'";
export const ADAM2={n:['Nigar Quliyeva','Marketinq rəhbəri'],t:['Tural İsmayılov','Satınalma rəhbəri']};
export const HEFTE=[
{n:'6-cı gün. Kampaniya bitdi',i:[
 {id:'f1',w:'n',s:'Kampaniya əla keçdi!',m:5,k:'c',sk:'Düşüncə',l:[67,65],t:'Salam! 9–27 noyabrda dondurulmuş məhsulda 25% endirim etdik. Rəflər boşaldı, əla keçdi! Direktorlara təqdimat hazırlayıram, sən rəqəmləri əlavə edərsən. Başlığı artıq yazmışam: “Uğurlu kampaniya”.',q:'Birinci nə yazırsınız?',o:[
  ['Təbriklər! Uğuru nə ilə ölçək: satılan mal, dövriyyə, yoxsa mənfəət? Kampaniyanın məqsədi nə idi?',10,'Endirimdə bu üç göstərici fərqli istiqamətə gedə bilər. Ölçünü nəticəni görməzdən əvvəl seçmək lazımdır.'],
  ['Əla, satışın artdığı qrafiki göndərirəm.',2,'Nəticə əvvəlcədən yazılıb, siz ona yalnız bəzək əlavə edirsiniz.'],
  ['Kampaniya uğurlu ola bilməz, endirim həmişə zərərdir.',3,'Bu da yoxlanmamış fikirdir. Əvvəl ölçü, sonra nəticə.']]},
 {id:'f2',w:'n',s:'Neçə ədəd satdıq?',m:20,k:'n',sk:'SQL',l:[18,21,27],t:'Məqsəd satılan malın sayını artırmaq idi. Kampaniya 19 gün çəkdi (9–27 noyabr). Ondan əvvəlki 19 günlə (21 oktyabr – 8 noyabr) müqayisə et.\nDondurulmuş məhsul assortment.items-də group_id = 8 olanlardır.',b:BD,
  a:[['Kampaniyada satılan ədəd',SAY(KM)],['Əvvəlki 19 gündə satılan ədəd',SAY(EV)],['Artım, % (1 rəqəm)',`SELECT ROUND(100.0*((${SAY(KM)})-(${SAY(EV)}))/(${SAY(EV)}),1)`]],
  h:'SUM(l.quantity). Artım = (yeni − köhnə) / köhnə × 100. Son günün axşamı itməsin deyə "< 28 noyabr" yazın.'}]},
{n:'7-ci gün. Satış və qazanc',i:[
 {id:'g1',w:'l',s:'Bəs qazandıq?',m:25,k:'n',sk:'SQL',l:[21,24,36],t:'Nigar “satış artıb” deyir. Mənə pul lazımdır. Eyni iki dövr üçün dondurulmuş məhsulun ümumi mənfəətini tap.\nÜmumi mənfəət = quantity * (price - cost) - discount. price və cost assortment.items-dədir.',b:BD,
  a:[['Kampaniyada mənfəət, AZN (tam ədəd)',`SELECT ROUND(SUM(${GP})) FROM ${DN} AND ${KM}`],['Əvvəlki 19 gündə mənfəət, AZN (tam ədəd)',`SELECT ROUND(SUM(${GP})) FROM ${DN} AND ${EV}`],['Kampaniyada verilən endirim, AZN (tam ədəd)',`SELECT ROUND(SUM(l.discount)) FROM ${DN} AND ${KM}`]],
  h:'Eyni sorğu, yalnız SELECT dəyişir: SUM(l.quantity * (i.price - i.cost) - l.discount).'},
 {id:'g2',w:'k',s:'Bir cümlə ilə',m:5,k:'c',sk:'Düşüncə',l:[65,80],t:'Səndə iki rəqəm var: ədəd təxminən beşdə bir artıb, mənfəət isə təxminən iki dəfə azalıb. Direktor yalnız bir cümlə oxuyacaq.',q:'Hansı cümlə?',o:[
  ['“Endirim satılan malı 21% artırıb, amma həmin dövrdə qazanc təxminən iki dəfə azalıb.”',10,'Hər iki tərəf bir cümlədədir, oxuyan özü qərar verə bilir.'],
  ['“Kampaniya satışı 21% artırıb.”',3,'Cümlə düzdür, amma əsas xəbəri gizlədir.'],
  ['“Kampaniya tam uğursuz olub.”',4,'Məqsəd anbarı boşaltmaq ola bilərdi. Rəqəmləri deyin, hökmü məqsədə görə verin.']]}]},
{n:'8-ci gün. “Bəlkə müştəri gətirdi?”',i:[
 {id:'h1',w:'n',s:'Yeni alıcılar gəldi axı',m:15,k:'n',sk:'SQL',l:[18,21],t:'Mənfəəti gördüm. Amma kampaniya mağazaya yeni alıcı gətirib, onlar başqa şey də alıb! İçində dondurulmuş məhsul olan çeklərin sayını yoxla, mütləq artıb.',b:BD,
  a:[['Kampaniyada belə çeklərin sayı',`SELECT COUNT(DISTINCT r.receipt_id) FROM ${DN} AND ${KM}`],['Əvvəlki 19 gündə',`SELECT COUNT(DISTINCT r.receipt_id) FROM ${DN} AND ${EV}`]],
  h:'Bir çekdə iki dondurulmuş məhsul ola bilər, ona görə COUNT(DISTINCT r.receipt_id).'},
 {id:'h2',w:'k',s:'Rəqəmlər nə deyir?',m:5,k:'c',sk:'Düşüncə',l:[64,72],t:'Çek sayı artmayıb, hətta bir az azalıb. Ədəd isə artıb. Bunu necə izah edirsən?',q:'Ən dürüst izah:',o:[
  ['Çek sayında artım görünmür, bir çekə düşən ədəd çoxalıb. Ehtimal ki, eyni alıcılar ucuz olduğu üçün ehtiyat yığıb.',10,'Müşahidə və ehtimal ayrıdır. Ehtiyatı yoxlamaq üçün kampaniyadan sonrakı həftələrə baxmaq lazımdır.'],
  ['Yeni alıcılar gəlib, sadəcə sistem saymayıb.',1,'Datanın demədiyini sistemin boynuna atmaq olmaz.'],
  ['Kampaniya müştəriləri qaçırıb.',2,'Azalma kiçikdir, belə kəskin nəticə üçün sübut yoxdur.']]}]},
{n:'9-cu gün. Loyallıq kartı',i:[
 {id:'i1',w:'n',s:'Kart sahibləri çox alır',m:15,k:'n',sk:'SQL',l:[19,22,24],t:'Yeni fikrim var: hamıya pulsuz loyallıq kartı paylayaq! Noyabrda kartla və kartsız çeklərin ortasını tap. Kartsız çekdə card_id boşdur.',
  b:"SELECT r.card_id IS NOT NULL AS kart, \nFROM checkout.receipts r\nJOIN checkout.receipt_lines l USING (receipt_id)\nWHERE r.sold_at >= '2026-11-01' AND r.sold_at < '2026-12-01'\nGROUP BY 1",
  a:[['Kartlı orta çek, AZN (2 rəqəm)',`SELECT ROUND(SUM(${RV})/COUNT(DISTINCT r.receipt_id),2) FROM ${CEK} AND r.card_id IS NOT NULL`],['Kartsız orta çek, AZN (2 rəqəm)',`SELECT ROUND(SUM(${RV})/COUNT(DISTINCT r.receipt_id),2) FROM ${CEK} AND r.card_id IS NULL`]],
  h:'Orta çek = cəm dövriyyə / fərqli çek sayı, hər qrup üçün ayrıca.'},
 {id:'i2',w:'n',s:'Deməli, kart işləyir!',m:5,k:'c',sk:'Düşüncə',l:[63,64,73],t:'Gördün? Kartlı çek təxminən 23% böyükdür. 10 min kart paylasaq, dövriyyə 23% artacaq!',q:'Nə təklif edirsiniz?',o:[
  ['Fərq var, amma səbəb kart olmaya bilər: çox alanlar kartı daha həvəslə götürür. Əvvəl təsadüfi seçilmiş müştərilərə təklif edib müqayisə edək.',10,'Kiçik sınaq 10 min kartın pulunu riskə atmadan cavab verir.'],
  ['Razıyam, rəqəm aydındır.',0,'Korrelyasiya səbəb deyil. Az alan müştəri kart alan kimi çox almağa başlamır.'],
  ['Kart heç nəyə yaramır.',2,'Data bunu da demir. Təsir ola bilər, sadəcə ölçülməyib.']]}]},
{n:'10-cu gün. Kampaniya hesabatı',i:[
 {id:'j1',w:'k',s:'Qaralamanı təmizlə',m:8,k:'z',sk:'Düşüncə',l:[41,65,80],t:'Nigar təqdimat üçün altı cümlə yazıb. Yalnız datanın təsdiq etdiklərini saxla.',q:'Hansılar qalır?',o:[
  ['Dondurulmuş məhsulda satılan ədəd əvvəlki 19 günə nisbətən təxminən 21% artıb.',1,'Hesabladınız: 21,2%.'],
  ['Kampaniya mağazaya yeni alıcılar gətirib.',0,'Dondurulmuş məhsul olan çeklərin sayı artmayıb.'],
  ['Eyni dövrdə bu məhsulların ümumi mənfəəti təxminən iki dəfə azalıb.',1,'498 AZN-dən 257 AZN-ə.'],
  ['Loyallıq kartı alışı 23% artırır.',0,'Kartlı çek böyükdür, amma səbəbin kart olduğu yoxlanmayıb.'],
  ['Endirimin təsirini dəqiq bilmək üçün kampaniyasız filiallarla müqayisə lazımdır.',1,'Əvvəl və sonra müqayisəsi mövsümü ayırmır.'],
  ['Gələn dəfə 40% endirim etsək, daha çox qazanarıq.',0,'25%-də qazanc azalıb. 40% üçün heç bir sübut yoxdur.']]},
 {id:'j2',w:'s',s:'Kampaniyanı təkrar edək?',m:25,k:'y',sk:'Hesabat',l:[65,80],t:'Nigar yanvarda eyni kampaniyanı təkrar etmək istəyir. Mənə qısa məktub yazın: nə oldu, sübut nədir, nə bilmirik, nə təklif edirsiniz?',f:[
  ['Nəticə','Satılan mal və qazanc nə oldu',[[/art(ıb|dı|ım|ır)|çoxal/i,'Satılan malın artdığını yazın.'],[/azal|düş|itir/i,'Mənfəətin azaldığını da yazın.']]],
  ['Sübut','Rəqəm və müqayisə edilən dövr',[[/\d/,'Ən azı bir hesabladığınız rəqəmi yazın.'],[/noyabr|oktyabr|19 gün|əvvəlki/i,'Hansı dövrlə müqayisə etdiyinizi yazın.']]],
  ['Nəyi bilmirik','Nəticənin məhdudiyyəti',[[/bilm|bilin|aydın deyil|yoxlan|ehtimal|mövsüm|məlum deyil|nəzarət/i,'Nəyin hələ yoxlanmadığını yazın, məsələn, mövsüm və ya ehtiyat alışı.']]],
  ['Təklif','Təkrar edək, dəyişək, yoxsa dayandıraq',[[/sına|test|filial|endirim|dayan|kiçik|müqayisə|azalt/i,'Konkret təklif yazın, məsələn, bir neçə filialda kiçik endirimlə sınaq.']]]],
  y:[[/yeni (alıcı|müştəri)[^.]*(gətirib|gəlib|gətirdi)(?![^.]*(deyil|görünmür|təsdiq))/i,'Yeni alıcı iddiasını yoxladınız: çek sayı artmayıb.']]}]},
{n:'11-ci gün. Yeni sual: təchizatçılar',i:[
 {id:'k1',w:'t',s:'Kimi dəyişək?',m:5,k:'c',sk:'Düşüncə',l:[67],t:'Salam, mən Tural, satınalmadan. İlin sonunda təchizatçı müqavilələrini yeniləyirik, 40 təchizatçı var. Ən pisini tap, dəyişək.',q:'Birinci nəyi dəqiqləşdirirsiniz?',o:[
  ['“Pis” nədir: gecikmə, natamam mal, yoxsa qiymət? Az işlədiyimiz təchizatçını da sayaq, yoxsa minimum çatdırılma sayı qoyaq?',10,'Ölçü və əhatə olmadan reytinq təsadüfi çıxar.'],
  ['Heç nəyi, gecikmə faizinə görə sıralayıb birincini yazıram.',4,'Faizdə birinci yer kiçik təchizatçı ola bilər, onu dəyişmək az şey dəyişər.'],
  ['Ən bahalı təchizatçını soruşuram.',3,'Qiymət vacibdir, amma mövcud problem hələ müəyyən olunmayıb.']]},
 {id:'k2',w:'t',s:'Gecikmələrin sahibi',m:25,k:'n',sk:'SQL',l:[19,24,25],t:'Gecikmədən başlayaq. Ən çox gecikən çatdırılma (say ilə) kimdədir? Bütün dövr üzrə bax.\nCədvəl: warehouse.deliveries. Gecikmə: arrived_on > promised_on.',
  b:'SELECT supplier_id, \nFROM warehouse.deliveries\nGROUP BY 1\nORDER BY ',
  a:[['Təchizatçının nömrəsi',`SELECT supplier_id FROM ${DV} GROUP BY 1 ORDER BY SUM(${GC}) DESC LIMIT 1`],['Onun gecikən çatdırılmaları, say',`SELECT SUM(${GC}) FROM ${DV} GROUP BY supplier_id ORDER BY 1 DESC LIMIT 1`],['Bu, bütün gecikmələrin neçə faizidir? (1 rəqəm)',`WITH s AS (SELECT SUM(${GC}) v FROM ${DV} GROUP BY supplier_id) SELECT ROUND(100.0*MAX(v)/SUM(v),1) FROM s`]],
  h:'SUM((arrived_on > promised_on)::int) gecikənləri sayır. Pay üçün həmin sayı bütün gecikmələrin sayına bölün.'}]},
{n:'12-ci gün. Faiz, yoxsa say?',i:[
 {id:'l1',w:'t',s:'Günəş Qida 36 haqqında hər şey',m:20,k:'n',sk:'SQL',l:[18,22,23],t:'36 nömrəli “Günəş Qida 36” bizim ən böyük təchizatçılardandır. Sabah onlarla danışıram. Mənə üç rəqəm lazımdır.',
  b:'SELECT \nFROM warehouse.deliveries\nWHERE supplier_id = 36',
  a:[['Gecikən çatdırılmalar, % (1 rəqəm)',`SELECT ROUND(100.0*AVG(${GC}),1) FROM ${DV} WHERE supplier_id=36`],['Gecikəndə orta hesabla neçə gün gecikir? (1 rəqəm)',`SELECT ROUND(AVG(arrived_on-promised_on),1) FROM ${DV} WHERE supplier_id=36 AND arrived_on>promised_on`],['Qalan 39 təchizatçıda gecikmə, % (1 rəqəm)',`SELECT ROUND(100.0*AVG(${GC}),1) FROM ${DV} WHERE supplier_id<>36`]],
  h:'İki tarixin fərqi gün sayıdır: arrived_on - promised_on. İkinci sualda yalnız gecikənləri götürün.'},
 {id:'l2',w:'t',s:'27-ci daha pisdir!',m:5,k:'c',sk:'Düşüncə',l:[62,65],t:'Dayan, siyahıya baxdım: 27-ci təchizatçının gecikmə faizi 57,8%-dir, 36-cıdan da çox. Amma cəmi 211 çatdırılması var, 36-cıda isə 1704. Birincini kimdən başlayaq?',q:'Tövsiyəniz:',o:[
  ['36-cıdan: faizlər yaxındır, amma onun gecikmələri təxminən səkkiz dəfə çoxdur. 27-ci ikinci addım olsun.',10,'Təsir = faiz × həcm. Eyni zəhmətlə daha çox gecikmə aradan qalxır.'],
  ['27-cidən: faizi ən yüksəkdir.',4,'Problemi realdır, amma həll olunsa belə, ümumi gecikmə az dəyişər.'],
  ['İkisini də bu gün dəyişək.',2,'Əvəzedici tapılmadan 1900 çatdırılmanı dayandırmaq rəfləri boş qoyar.']]}]},
{n:'13-cü gün. Təchizatçının cavabı',i:[
 {id:'m1',w:'t',s:'“Səbəb payızdakı yol təmiridir”',m:20,k:'n',sk:'SQL',l:[19,23,53],t:'Günəş Qida yazır: “Gecikmələr yalnız bu payız olub, yolda təmir gedirdi. Əvvəl hər şey qaydasında idi.” Yoxla: 36-cı təchizatçının gecikmə faizi əvvəl necə olub? Dövrü ordered_on ilə götür.',
  b:"SELECT DATE_TRUNC('quarter', ordered_on)::date AS rub, \nFROM warehouse.deliveries\nWHERE supplier_id = 36\nGROUP BY 1 ORDER BY 1",
  a:[['2025-ci ilin 1-ci rübü, % (1 rəqəm)',`SELECT ROUND(100.0*AVG(${GC}),1) FROM ${DV} WHERE supplier_id=36 AND ordered_on>='2025-01-01' AND ordered_on<'2025-04-01'`],['2026-cı ilin 3-cü rübü, % (1 rəqəm)',`SELECT ROUND(100.0*AVG(${GC}),1) FROM ${DV} WHERE supplier_id=36 AND ordered_on>='2026-07-01' AND ordered_on<'2026-10-01'`]],
  h:'Hazır sorğuya ROUND(100.0 * AVG((arrived_on > promised_on)::int), 1) əlavə edin, bütün rüblər bir cədvəldə görünsün.'},
 {id:'m2',w:'t',s:'Nə cavab verək?',m:5,k:'c',sk:'Düşüncə',l:[53,64,80],t:'Rübləri gördüm: hər dəfə 50–58% arasıdır. Onlara nə yazaq?',q:'Cavab:',o:[
  ['“Datamızda gecikmə son iki ilin hər rübündə 50%-dən çoxdur, ona görə payız təmiri bunu izah etmir. Birlikdə səbəbi tapaq və hədəf qoyaq.”',10,'Sakit, rəqəmli və həll təklif edən cavab.'],
  ['“Yalan danışırsınız.”',1,'Münasibət korlanır. Məlumatı olmaya da bilərdi.'],
  ['“Başa düşdük, təmir bitəndə düzələr.”',2,'Data bunun əksini göstərir.']]}]},
{n:'14-cü gün. Əvəzedici',i:[
 {id:'n1',w:'t',s:'Əvəzinə kim?',m:25,k:'n',sk:'SQL',l:[20,19,24],t:'36-cı danışığa gəlməsə, ehtiyat variant lazımdır. Çatdırılma müddəti eyni dərəcədə qısa olsun (assortment.suppliers-də lead_days 3 və ya az) və ən azı 250 çatdırılması olsun. Bunların içində gecikmə faizi ən az olan kimdir?',
  b:'SELECT s.supplier_id, s.name, \nFROM warehouse.deliveries d\nJOIN assortment.suppliers s USING (supplier_id)\nWHERE s.lead_days <= 3\nGROUP BY 1, 2\n',
  a:[['Təchizatçının nömrəsi',`SELECT d.supplier_id FROM ${DV} d JOIN assortment.suppliers s USING (supplier_id) WHERE s.lead_days<=3 GROUP BY 1 HAVING COUNT(*)>=250 ORDER BY AVG(${GC}) LIMIT 1`],['Gecikmə, % (1 rəqəm)',`SELECT ROUND(100.0*AVG(${GC}),1) FROM ${DV} d JOIN assortment.suppliers s USING (supplier_id) WHERE s.lead_days<=3 GROUP BY d.supplier_id HAVING COUNT(*)>=250 ORDER BY AVG(${GC}) LIMIT 1`]],
  h:'Çatdırılma sayı şərti qrupa aiddir: HAVING COUNT(*) >= 250.'},
 {id:'n2',w:'t',s:'Kiçik xahiş',m:4,k:'c',sk:'Düşüncə',l:[10],t:'Rəqibin qiymət siyahısını 36-cıya göndər, qoy görsünlər ki, ucuzu var. Tez endirim edərlər.',q:'Nə edirsiniz?',o:[
  ['Siyahını göndərmirəm, başqa təchizatçının qiyməti məxfidir. Əvəzinə öz gecikmə rəqəmlərimizi və “bazarda alternativimiz var” cümləsini təklif edirəm.',10,'Danışıqda güclü mövqe üçün başqasının məxfi məlumatı lazım deyil.'],
  ['Göndərirəm, amma şirkətin adını silirəm.',2,'Kiçik bazarda qiymətdən kimin olduğunu tapmaq asandır.'],
  ['Cavab vermirəm.',3,'Risk yoxdur, amma həmkarınız danışığa hazırlıqsız gedir.']]}]},
{n:'15-ci gün. Qərar günü',i:[
 {id:'o1',w:'k',s:'Son yoxlama',m:8,k:'z',sk:'Düşüncə',l:[41,68,80],t:'Bu, sənin ilk böyük tövsiyəndir. Şuraya getməzdən əvvəl cümlələri yoxla.',q:'Hansılar qalır?',o:[
  ['36-cı təchizatçı bütün gecikmələrin təxminən üçdə birinə səbəbdir.',1,'Hesabladınız: 31–32% arası.'],
  ['36-cını dəyişsək, 7-ci filialın silinmə problemi də həll olunar.',0,'Birinci həftədə gördünüz: 7-ci filialda gecikmə başqalarından çox deyil.'],
  ['Gecikmə son iki ildə davamlıdır, bu payıza aid deyil.',1,'Hər rübdə 50%-dən çoxdur.'],
  ['36-cının çatdırılmalarının yarıdan çoxu gecikir, qalanlarda bu, təxminən yeddidə birdir.',1,'54,7% və 14,1%.'],
  ['19-cu təchizatçı 36-cının bütün həcmini götürə bilər.',0,'Gecikməsi azdır, amma həcmi altı dəfə kiçikdir. Gücünü soruşmaq lazımdır.'],
  ['36-cı qəsdən gecikdirir.',0,'Niyyət haqqında data yoxdur.']]},
 {id:'o2',w:'s',s:'Şura üçün tövsiyə',m:30,k:'y',sk:'Hesabat',l:[65,66,80],t:'Üç həftəyə çox şey öyrəndiniz! Tural qərar gözləyir: 36-cı təchizatçı ilə nə edək? Şuraya bir ekranlıq tövsiyə yazın.',f:[
  ['Tövsiyə','Birinci cümlə: nə edək',[[/36|günəş/i,'Hansı təchizatçı olduğunu yazın.'],[/danış|dəyiş|azalt|hədəf|sına|bölüş|keç|cərimə|müqavilə/i,'Konkret hərəkət yazın.']]],
  ['Sübut','İki rəqəm və müqayisə',[[/\d[\d.,]*\s*(%|faiz|dəfə)/i,'Faiz və ya neçə dəfə olduğunu yazın.'],[/qalan|başqa|digər|orta|bütün/i,'Nə ilə müqayisə etdiyinizi yazın.']]],
  ['Risk','Nə səhv gedə bilər',[[/risk|bilm|bilin|həcm|çat(maz|ışmaz)|boş|qiymət|ehtimal|məlum deyil|asılı/i,'Bir risk yazın, məsələn, əvəzedicinin həcmi çatmaya bilər.']]],
  ['Növbəti addım','Kim, nə vaxta qədər, uğuru nə göstərəcək',[[/dekabr|yanvar|fevral|mart|həftə|gün|ay\b|rüb/i,'Vaxtı yazın.'],[/\d|faiz|azal|ölç|izlə/i,'Uğuru nə ilə ölçəcəyinizi yazın, məsələn, gecikmə 20%-dən az olsun.']]]],
  y:[[/qəsdən(?![^.]*(deyil|bilm))/i,'Niyyət haqqında data yoxdur, “qəsdən” yazmayın.']]}]}];
// Adi iş gününün əlavə düşüncə sualları
export const FIKIR2=[
 {w:'Rəhbər',s:'İki saatlıq iş, on dəqiqə vaxt',t:'On dəqiqəyə iclas başlayır, ötən rübün nəticəsi lazımdır. Tam hesabat iki saat çəkir.',o:[['Bir əsas rəqəmi ilkin kimi verirəm, tam cavabın vaxtını da yazıram.',10,'Oxuyan rəqəmin dəqiqliyini bilir və işi dayanmır.'],['Mümkün deyil deyirəm.',3,'Doğrudur, amma heç bir kömək yoxdur.'],['Təxmini rəqəmi dəqiq kimi göndərirəm.',1,'Sonra dəyişəndə etibar itər.']],l:[80]},
 {w:'Satış',s:'Kənar dəyər',t:'Bir müştəri 48 000 AZN-lik sifariş edib, qalanları 200 AZN-dən azdır. “Bunu sil, qrafiki korlayır.”',o:[['Əvvəl sifarişin həqiqi olub-olmadığını yoxlayıram. Həqiqidirsə, saxlayıb ayrıca göstərirəm.',10,'Ən böyük müştəri kənar dəyər yox, əsas xəbər ola bilər.'],['Silirəm.',1,'Dövriyyənin böyük hissəsi yoxa çıxar.'],['Olduğu kimi qoyuram, heç nə yazmıram.',4,'Data düzdür, amma oxuyan qrafiki başa düşməyəcək.']],l:[59,68]},
 {w:'Məhsul',s:'Hamısını izləyək',t:'Yeni panelə 40 göstərici qoyaq ki, heç nə qaçmasın.',o:[['Hansı qərarlar verildiyini soruşub 4–5 göstərici seçirəm, qalanını ikinci səhifəyə qoyuram.',10,'Az göstərici ilə dəyişiklik gözə dəyir.'],['Qırxını da qoyuram.',2,'Hamısı görünəndə heç biri görünmür.'],['Panel lazım deyil deyirəm.',2,'Ehtiyac var, sadəcə çox genişdir.']],l:[38,40]},
 {w:'Marketinq',s:'Anketin nəticəsi',t:'E-poçtla göndərdiyimiz anketə 2% cavab gəlib. Cavab verənlərin 90%-i razıdır. “Müştərilərin 90%-i razıdır” yazaq?',o:[['“Cavab verənlərin 90%-i razıdır, cavab payı 2%-dir” yazıram və cavab verməyənlərin fərqli ola biləcəyini qeyd edirəm.',10,'Kim cavab verib sualı faizdən vacibdir.'],['Bəli, 90% yazırıq.',1,'98%-in fikri bilinmir.'],['Anketi atırıq.',3,'Məhdud olsa da, məlumat var.']],l:[62]},
 {w:'Maliyyə',s:'Yarımçıq ay',t:'Ayın 18-idir. “Bu ay satış keçən aydan 40% azdır, həyəcan siqnalı!”',o:[['Keçən ayın da ilk 18 günü ilə müqayisə edirəm.',10,'Yarımçıq dövrü tam dövrlə müqayisə etmək olmaz.'],['Həyəcan məktubu yazıram.',0,'Azalma yalnız təqvimdən ola bilər.'],['Ayın sonunu gözləyirəm.',4,'Həqiqi problem varsa, 12 gün itirərsiniz.']],l:[53]},
 {w:'Rəhbər',s:'AI yazdı',t:'AI ilə yazılmış hesabat gəldi: “gəlir 3 dəfə artıb”. Sabah şuraya gedir. Baxmağa beş dəqiqəniz var.',o:[['Ən vacib rəqəmi mənbədən özüm hesablayıram. Tutmasa, hesabatı saxlayıram.',10,'Bir əsas rəqəmin yoxlanması ən böyük riski götürür.'],['Dilini düzəldirəm.',2,'Səliqəli səhv daha təhlükəlidir.'],['AI səhv etməz, göndərirəm.',0,'AI inandırıcı, amma uydurma rəqəm yaza bilər.']],l:[28,41]},
 {w:'HR',s:'Kiçik qrup',t:'Məmnunluq sorğusunun nəticəsini şöbə üzrə istəyirəm. Bir şöbədə cəmi 3 nəfər var.',o:[['Kiçik şöbələri birləşdirirəm və minimum say qoyuram, çünki 3 nəfərdə kimin nə yazdığı bilinər.',10,'Anonimlik vədi qorunmalıdır.'],['Hamısını ayrıca göstərirəm.',1,'İşçilər tanına bilər və növbəti sorğuda düz yazmazlar.'],['3 nəfəri ümumiyyətlə silirəm və demirəm.',3,'Çıxarmaq olar, amma bunu yazmaq lazımdır.']],l:[62]},
 {w:'Satış',s:'Reytinq',t:'Məhsul A: 5.0 ulduz, 2 rəy. Məhsul B: 4.7 ulduz, 1 300 rəy. Reklama hansını qoyaq?',o:[['B-ni: qiyməti çox rəylə təsdiqlənib. A üçün daha çox rəy toplayıram.',10,'İki rəy təsadüf ola bilər.'],['A-nı, reytinqi yüksəkdir.',2,'Növbəti bir pis rəy onu 4-dən aşağı sala bilər.'],['Fərqi yoxdur.',1,'Etibarlılıq çox fərqlidir.']],l:[62,65]},
 {w:'Məhsul',s:'Ad dəyişdi',t:'Dünəndən “alış” hadisəsi 0 göstərir. Dünən yeni versiya çıxıb. Ödənişlər isə bank tərəfdə normaldır.',o:[['Hadisənin adı və ya izləməsi dəyişib. Proqramçılara yazıram, paneldə “data natamamdır” qeydi qoyuram.',10,'İki mənbəni tutuşdurub problemi izləmədə tapdınız.'],['Satış dayanıb, hamıya xəbər verirəm.',1,'Bank datası bunun əksini deyir.'],['Sabah düzələr.',2,'İtən günlərin datası geri qayıtmaya bilər.']],l:[68]},
 {w:'Çatdırılma',s:'Yaxşı orta',t:'Orta çatdırılma 2 gündür, hədəf 3 gündür. Şikayətlər isə artır.',o:[['Paylanmaya baxıram: neçə faiz sifariş 3 gündən gec çatır və hansı bölgədə.',10,'Orta yaxşı olanda da onda bir sifariş çox gecikə bilər.'],['Hədəf yerinə yetirilib, problem yoxdur.',1,'Müştəri ortanı yox, öz sifarişini görür.'],['Şikayətləri saymağı dayandırırıq.',0,'Siqnalı söndürmək problemi həll etmir.']],l:[59,60]},
 {w:'Rəhbər',s:'Kimin günahıdır?',t:'Satış düşüb. “Mənə yaz, bu kimin günahıdır?”',o:[['Hansı mərhələdə, nə vaxt və nə qədər düşdüyünü göstərirəm. Səbəbi komandalarla yoxlamağı təklif edirəm.',10,'Data yeri və vaxtı göstərir, günahkarı yox.'],['Marketinqin.',0,'Sübutsuz ittihamdır.'],['Bilmirəm.',3,'Dürüstdür, amma növbəti addım yoxdur.']],l:[65,72]},
 {w:'Kollega',s:'Sənədsiz sorğu',t:'İşdən çıxan həmkarınızdan 300 sətirlik SQL qalıb, hər həftə hesabat ondan çıxır. Heç kim necə işlədiyini bilmir.',o:[['Hissə-hissə CTE-lərə ayırıram, hər addımın nəticəsini köhnə hesabatla tutuşdurub qeyd yazıram.',10,'Dəyişiklik yoxlanılır, bilik də itmir.'],['Sıfırdan yenidən yazıram və köhnəni silirəm.',2,'Gizli qaydalar itər, rəqəmlər dəyişər.'],['Toxunmuram, işləyir.',3,'Bir gün işləməyəcək və heç kim bilməyəcək.']],l:[24,28]}];
