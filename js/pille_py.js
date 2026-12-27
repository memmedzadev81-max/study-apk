// Pillə-pillə məşqlər: Python və statistika. "^" sətri dərsin hazır başlanğıc kodudur. Cavab həmişə "cavab" dəyişənindədir
export const PY=String.raw`
#42
! Hesablayıcı kimi ¦ gelir = 5000¶xerc = 3200¶print(gelir - xerc) ¦ Bərabər işarəsi sağdakını soldakı ada yazır. print ekrana çıxarır.
! Ən sonda ad ¦ ay = 12¶ayliq = 450¶ayliq * ay ¦ Xananın son sətri print olmadan da görünür.
? cavab dəyişəninə 25 * 48 hasilini yazın. ¦ cavab = 25 * 48 ¦ cavab = ...
? satis = 1200 və xerc = 950 yazın, cavab mənfəət olsun. ¦ satis = 1200¶xerc = 950¶cavab = satis - xerc ¦ Üç sətir: iki ad və fərq.
? 3 günün satışı 120, 340 və 90-dır. Ortanı tapın, 2 onluğa yuvarlaqlaşdırın. ¦ cavab = round((120 + 340 + 90) / 3, 2) ¦ Cəmi mötərizəyə alın, sonra bölün.
#43
! Mətn ilə rəqəm ¦ say = "5"¶print(say * 3)¶print(int(say) * 3) ¦ Mətni vurmaq onu təkrarlayır: 555. int() rəqəmə çevirir: 15.
! Mətnin içində dəyər ¦ mehsul, qiymet = "Çay", 4.5¶print(f"{mehsul}: {qiymet} AZN") ¦ Dırnaqdan əvvəlki f hərfi {} içindəki adı dəyəri ilə əvəz edir.
? "250" və "175" mətnlərini rəqəm kimi toplayın. ¦ cavab = int("250") + int("175") ¦ int("250")
? qiymet = "12.5" mətnini 4-ə vurun. ¦ qiymet = "12.5"¶cavab = float(qiymet) * 4 ¦ Onluq üçün int yox, float.
? ad = "Aysel", bal = 91 üçün "Aysel: 91" mətnini f-string ilə qurun. ¦ ad = "Aysel"¶bal = 91¶cavab = f"{ad}: {bal}" ¦ f"{ad}: {bal}"
? "  BAKI " mətnini boşluqsuz və kiçik hərflə yazın (baki). ¦ cavab = "  BAKI ".strip().lower() ¦ .strip() və .lower() ardıcıl yazılır.
#44
! Şərtlə seçim ¦ satis, plan = 900, 1000¶if satis >= plan:¶    print("Plan dolub")¶else:¶    print("Çatmır:", plan - satis) ¦ Sağa sürüşdürülmüş sətirlər şərtin içindədir.
! Qalıq ¦ dəqiqə = 135¶print(dəqiqə // 60, "saat", dəqiqə % 60, "dəqiqə") ¦ // tam hissə, % qalıqdır.
? 1000 qutunu 24-lük yeşiklərə yığanda neçə qutu artıq qalır? ¦ cavab = 1000 % 24 ¦ Qalıq işarəsi: %
? mebleg = 640. 500-dən böyükdürsə 10% endirim edin, yoxsa olduğu kimi qalsın. cavab ödəniləcək məbləğdir. ¦ mebleg = 640¶if mebleg > 500:¶    cavab = mebleg * 0.9¶else:¶    cavab = mebleg ¦ if ... : və else:
? bal = 78. 90 və yuxarı "A", 70 və yuxarı "B", qalanı "C". cavab hərf olsun. ¦ bal = 78¶if bal >= 90:¶    cavab = "A"¶elif bal >= 70:¶    cavab = "B"¶else:¶    cavab = "C" ¦ if, elif, else
? yas = 30, seher = "Bakı". Yaş 18-dən böyük və şəhər Bakıdırsa cavab True olsun. ¦ yas = 30¶seher = "Bakı"¶cavab = yas > 18 and seher == "Bakı" ¦ and ilə iki şərt, bərabərlik üçün ==
#45
^ satislar = [120, 640, 75, 980, 310]
! Hər elementə baxmaq ¦ satislar = [120, 640, 75]¶for s in satislar:¶    print(s, s * 0.18) ¦ Hər dövrdə s siyahının növbəti elementi olur.
! Şərtlə saymaq ¦ satislar = [120, 640, 75, 980]¶say = 0¶for s in satislar:¶    if s > 100:¶        say += 1¶print(say) ¦ Sayğac dövrdən əvvəl sıfırlanır.
? Dövrlə satislar siyahısının cəmini tapın. ¦ cavab = 0¶for s in satislar:¶    cavab += s ¦ cavab = 0 ilə başlayın, sonra cavab += s
? 300-dən böyük satışların sayı. ¦ cavab = 0¶for s in satislar:¶    if s > 300:¶        cavab += 1 ¦ Dövrün içində if
? 300-dən böyük satışların cəmi. ¦ cavab = sum(s for s in satislar if s > 300) ¦ Dövrlə və ya sum(s for s in ... if ...)
? Hesabda 1000 AZN var, hər ay 5% artır. Neçə aydan sonra 1500-ü keçir? while ilə tapın. ¦ h = 1000¶cavab = 0¶while h <= 1500:¶    h *= 1.05¶    cavab += 1 ¦ while h <= 1500: içində h *= 1.05 və sayğac
#46
^ qiymet = {"Noutbuk": 1800, "Siçan": 25, "Monitor": 420}¶satis = ["Siçan", "Monitor", "Siçan", "Noutbuk", "Siçan"]
! Lüğətdən dəyər ¦ qiymet = {"Çay": 4, "Qəhvə": 9}¶print(qiymet["Çay"])¶print(qiymet.get("Su", 0)) ¦ get olmayan açar üçün xəta yox, verdiyiniz dəyəri qaytarır.
! Təkrarları atmaq ¦ print(set(["A", "B", "A"]))¶print(len(set(["A", "B", "A"]))) ¦ set hər elementi bir dəfə saxlayır.
? Monitorun qiyməti. ¦ cavab = qiymet["Monitor"] ¦ qiymet["Monitor"]
? satis siyahısında neçə fərqli məhsul var? ¦ cavab = len(set(satis)) ¦ len(set(...))
? Siçan neçə dəfə satılıb? ¦ cavab = satis.count("Siçan") ¦ .count("Siçan")
? Bütün satışların ümumi məbləği: hər məhsulu öz qiyməti ilə toplayın. ¦ cavab = sum(qiymet[m] for m in satis) ¦ sum(qiymet[m] for m in satis)
#47
! Funksiya yazmaq ¦ def edv(m, faiz=18):¶    return m * faiz / 100¶print(edv(200), edv(200, 5)) ¦ faiz verilməyəndə 18 götürülür. return nəticəni geri verir.
! Hazır modul ¦ import math¶print(math.ceil(4.1), math.sqrt(81)) ¦ import başqasının yazdığı funksiyaları gətirir.
? endirim(m, faiz) funksiyası yazın: endirimdən sonrakı məbləği qaytarsın. cavab = endirim(400, 15) ¦ def endirim(m, faiz):¶    return m * (100 - faiz) / 100¶cavab = endirim(400, 15) ¦ return m * (100 - faiz) / 100
? orta(siyahi) funksiyası yazın, boş siyahı üçün 0 qaytarsın. cavab = orta([10, 20, 60]) + orta([]) ¦ def orta(s):¶    return sum(s) / len(s) if s else 0¶cavab = orta([10, 20, 60]) + orta([]) ¦ if len(s) == 0: return 0
? 130 nəfər üçün 48 yerlik neçə avtobus lazımdır? math.ceil işlədin. ¦ import math¶cavab = math.ceil(130 / 48) ¦ math.ceil yuxarı yuvarlaqlaşdırır.
#48
^ import csv
! CSV-ni sətir-sətir oxumaq ¦ import csv, pandas as pd¶pd.read_csv("satis.csv").to_csv("n.csv", index=False)¶with open("n.csv", encoding="utf-8") as f:¶    r = csv.DictReader(f)¶    print(next(r)) ¦ DictReader hər sətri başlıqları açar olan lüğətə çevirir. Bütün dəyərlər mətndir.
! Fayla yazmaq ¦ with open("qeyd.txt", "w", encoding="utf-8") as f:¶    f.write("Şəki, 120")¶print(open("qeyd.txt", encoding="utf-8").read()) ¦ encoding yazmasanız, ə, ş, ğ hərfləri korlana bilər.
? "Bakı;120;4" sətrini nöqtəli vergüllə bölün, cavab ikinci hissə olsun, rəqəm kimi. ¦ cavab = int("Bakı;120;4".split(";")[1]) ¦ .split(";") siyahı verir, ikinci element [1]
? a.txt faylına üç sətir yazın: 10, 20, 30. Sonra oxuyub cəmini tapın. ¦ with open("a.txt", "w") as f:¶    f.write("10\n20\n30")¶with open("a.txt") as f:¶    cavab = sum(int(x) for x in f) ¦ "10\n20\n30" və for x in f
? pandas ilə satis.csv-ni oxuyun, sətir sayını tapın. ¦ import pandas as pd¶cavab = len(pd.read_csv("satis.csv")) ¦ len(pd.read_csv("satis.csv"))
#49
^ import numpy as np¶s = np.array([120, 640, 75, 980, 310])
! Hamısına birdən ¦ import numpy as np¶a = np.array([100, 200, 300])¶print(a * 1.18) ¦ Dövr lazım deyil, vurma hər elementə tətbiq olunur.
! Şərt də massivdir ¦ import numpy as np¶a = np.array([100, 200, 300])¶print(a > 150, a[a > 150]) ¦ Kvadrat mötərizədə şərt yalnız uyğun gələnləri saxlayır.
? s massivinin ortası. ¦ cavab = s.mean() ¦ s.mean()
? 200-dən böyük elementlərin cəmi. ¦ cavab = s[s > 200].sum() ¦ s[s > 200].sum()
? Ən böyük satış neçənci yerdədir? (birinci element 1-ci yerdir) ¦ cavab = s.argmax() + 1 ¦ argmax sıfırdan sayır, 1 əlavə edin.
? Hər satışın payını faizlə tapın, cavab ən böyük pay olsun, 1 onluq. ¦ cavab = round((100 * s / s.sum()).max(), 1) ¦ 100 * s / s.sum()
#50
^ import pandas as pd¶df = pd.read_csv("satis.csv")
! İlk baxış ¦ import pandas as pd¶df = pd.read_csv("satis.csv")¶print(df.shape)¶df.head() ¦ shape sətir və sütun sayını verir, head ilk beş sətri göstərir.
! Sütun seçmək ¦ import pandas as pd¶df = pd.read_csv("satis.csv")¶df[["region", "amount"]].head(3) ¦ Bir sütun üçün bir, bir neçə sütun üçün iki cüt mötərizə.
? Neçə sütun var? ¦ cavab = df.shape[1] ¦ df.shape iki rəqəm verir: sətir, sütun.
? amount sütununun cəmi, 2 onluq. ¦ cavab = round(df["amount"].sum(), 2) ¦ df["amount"].sum()
? Neçə fərqli product var? ¦ cavab = df["product"].nunique() ¦ .nunique()
? Ən böyük amount hansı regiondadır? ¦ cavab = df.loc[df["amount"].idxmax(), "region"] ¦ idxmax sətrin nömrəsini verir, .loc[nömrə, "region"]
#51
^ import pandas as pd¶df = pd.DataFrame({"region": [" Bakı", "Bakı ", "Gəncə", "Gəncə", None], "mebleg": ["100", "250,5", "80", "80", "yoxdur"]})
! Boşları saymaq ¦ import pandas as pd¶s = pd.Series([1, None, 3])¶print(s.isna().sum(), s.mean()) ¦ mean boşu özü buraxır: (1 + 3) / 2.
! Mətni rəqəmə çevirmək ¦ import pandas as pd¶pd.to_numeric(pd.Series(["5", "x"]), errors="coerce") ¦ Oxunmayan dəyər xəta vermir, boş (NaN) olur.
? region sütununda neçə boş dəyər var? ¦ cavab = df["region"].isna().sum() ¦ .isna().sum()
? Boşluqlar təmizlənəndən sonra neçə fərqli region qalır? ¦ cavab = df["region"].str.strip().nunique() ¦ .str.strip().nunique()
? mebleg sütununu rəqəmə çevirib cəmini tapın (vergül onluq ayırıcıdır, oxunmayan atılsın). ¦ cavab = pd.to_numeric(df["mebleg"].str.replace(",", "."), errors="coerce").sum() ¦ Əvvəl .str.replace(",", "."), sonra pd.to_numeric(..., errors="coerce")
? Tam təkrar sətirləri silin, neçə sətir qalır? ¦ cavab = len(df.drop_duplicates()) ¦ df.drop_duplicates()
#213
^ import pandas as pd¶df = pd.DataFrame({"kod": ["AZ-101-B", "AZ-205-G", "TR-101-B", "az-330-b"], "ad": ["əli  quliyev", "Nigar Əliyeva", "murad", "Leyla  X"]})
! Hissəsini götürmək ¦ import pandas as pd¶s = pd.Series(["AZ-101", "TR-205"])¶print(s.str[:2].tolist(), s.str.split("-").str[1].tolist()) ¦ .str bütün sütuna mətn əməliyyatı tətbiq edir.
! Naxışla axtarmaq ¦ import pandas as pd¶s = pd.Series(["sifariş 45", "yoxdur"])¶s.str.extract(r"(\d+)") ¦ \d+ bir və ya bir neçə rəqəm deməkdir. Tapılmayanda boş qalır.
? kod sütunu AZ ilə (böyük-kiçik fərq etmədən) başlayan neçə sətir var? ¦ cavab = df["kod"].str.upper().str.startswith("AZ").sum() ¦ .str.upper().str.startswith("AZ").sum()
? Kodun ortasındakı rəqəmləri çıxarıb cəmləyin. ¦ cavab = df["kod"].str.extract(r"(\d+)")[0].astype(int).sum() ¦ .str.extract(r"(\d+)")[0].astype(int)
? Birinci adı düzəldin: tək boşluqla və baş hərflərlə (.str.title()). cavab birinci sətir olsun. ¦ cavab = df["ad"].str.replace(r"\s+", " ", regex=True).str.title().iloc[0] ¦ \s+ bir neçə boşluqdur, .str.title() baş hərfləri böyüdür.
#52
^ import pandas as pd¶df = pd.read_csv("satis.csv")
! Süzmək ¦ import pandas as pd¶df = pd.read_csv("satis.csv")¶b = df[(df["region"] == "Bakı") & (df["amount"] > 500)]¶print(len(b)) ¦ Hər şərt mötərizədə, aralarında & işarəsi.
! Qruplaşdırmaq ¦ import pandas as pd¶df = pd.read_csv("satis.csv")¶df.groupby("region", as_index=False).agg(say=("order_id", "count"), cem=("amount", "sum")) ¦ agg ilə bir neçə hesabı adlandırıb birdən almaq olur.
? Bakı üzrə satışların cəmi, 2 onluq. ¦ cavab = round(df.loc[df["region"] == "Bakı", "amount"].sum(), 2) ¦ df.loc[şərt, "amount"].sum()
? Satışı ən böyük olan regionun adı. ¦ cavab = df.groupby("region")["amount"].sum().idxmax() ¦ groupby, sum, idxmax
? Region üzrə orta amount-un ən kiçiyi, 2 onluq. ¦ cavab = round(df.groupby("region")["amount"].mean().min(), 2) ¦ .mean().min()
? Kiçik cədvəl qurun: Bakı üçün menecer Aysel, Gəncə üçün Orxan. df ilə soldan birləşdirin, meneceri boş qalan sətirləri sayın. ¦ m = pd.DataFrame({"region": ["Bakı", "Gəncə"], "menecer": ["Aysel", "Orxan"]})¶cavab = df.merge(m, on="region", how="left")["menecer"].isna().sum() ¦ df.merge(m, on="region", how="left")
#53
^ import pandas as pd¶df = pd.read_csv("satis.csv")¶df["order_date"] = pd.to_datetime(df["order_date"])
! Tarixin hissələri ¦ import pandas as pd¶t = pd.to_datetime(pd.Series(["2026-03-15"]))¶print(t.dt.month[0], t.dt.day_name()[0]) ¦ .dt tarix sütununun hissələrini açır.
! Ay üzrə yığmaq ¦ import pandas as pd¶df = pd.read_csv("satis.csv", parse_dates=["order_date"])¶df.set_index("order_date")["amount"].resample("ME").sum().head(3) ¦ ME ayın sonu deməkdir. Satışsız ay da 0 ilə görünür.
? İlk və son satış arasında neçə gün var? ¦ cavab = (df["order_date"].max() - df["order_date"].min()).days ¦ Fərqin .days hissəsi
? Mart ayında (istənilən il) neçə satış var? ¦ cavab = (df["order_date"].dt.month == 3).sum() ¦ df["order_date"].dt.month == 3
? Satışı ən böyük ayın nömrəsi. ¦ cavab = df.groupby(df["order_date"].dt.month)["amount"].sum().idxmax() ¦ groupby(df["order_date"].dt.month)
#214
^ import sqlite3¶import pandas as pd¶con = sqlite3.connect(":memory:")¶pd.read_csv("satis.csv").to_sql("satis", con, index=False)
! Sorğudan cədvələ ¦ import sqlite3¶import pandas as pd¶con = sqlite3.connect(":memory:")¶pd.DataFrame({"a": [1, 2]}).to_sql("t", con, index=False)¶pd.read_sql("SELECT SUM(a) AS cem FROM t", con) ¦ read_sql sorğunun nəticəsini DataFrame kimi gətirir.
! Dəyəri təhlükəsiz ötürmək ¦ import sqlite3¶import pandas as pd¶con = sqlite3.connect(":memory:")¶pd.DataFrame({"a": [1, 2, 3]}).to_sql("t", con, index=False)¶pd.read_sql("SELECT * FROM t WHERE a > ?", con, params=(1,)) ¦ Dəyər mətnə yapışdırılmır, ? yerinə ayrıca gedir. Bu, SQL injection-dan qoruyur.
? SQL ilə satis cədvəlinin sətir sayını tapın. ¦ cavab = pd.read_sql("SELECT COUNT(*) AS n FROM satis", con)["n"][0] ¦ pd.read_sql("SELECT COUNT(*) AS n FROM satis", con)["n"][0]
? SQL ilə satış cəmi ən böyük regionun adını tapın. ¦ cavab = pd.read_sql("SELECT region FROM satis GROUP BY region ORDER BY SUM(amount) DESC LIMIT 1", con)["region"][0] ¦ GROUP BY region ORDER BY SUM(amount) DESC LIMIT 1
? params ilə: Gəncə üzrə satışların sayı. ¦ cavab = pd.read_sql("SELECT COUNT(*) AS n FROM satis WHERE region = ?", con, params=("Gəncə",))["n"][0] ¦ WHERE region = ? və params=("Gəncə",)
#54
^ import pandas as pd¶df = pd.read_csv("satis.csv")
! Bir baxışda ¦ import pandas as pd¶df = pd.read_csv("satis.csv")¶df["amount"].describe() ¦ Orta (mean) ilə mediana (50%) baxın: uzaqdırsa, iri satışlar var.
! Payı görmək ¦ import pandas as pd¶df = pd.read_csv("satis.csv")¶df["region"].value_counts(normalize=True).mul(100).round(1) ¦ normalize=True say əvəzinə pay verir.
? amount sütununun medianı. ¦ cavab = df["amount"].median() ¦ .median()
? Orta mediandan neçə dəfə böyükdür? 2 onluq. ¦ cavab = round(df["amount"].mean() / df["amount"].median(), 2) ¦ mean() / median()
? IQR qaydası ilə yuxarı kənar dəyərlərin sayı: amount > q3 + 1.5 * (q3 - q1). ¦ q1, q3 = df["amount"].quantile([0.25, 0.75])¶cavab = (df["amount"] > q3 + 1.5 * (q3 - q1)).sum() ¦ q1, q3 = df["amount"].quantile([0.25, 0.75])
? quantity ilə amount arasında korrelyasiya, 2 onluq. ¦ cavab = round(df["quantity"].corr(df["amount"]), 2) ¦ df["quantity"].corr(df["amount"])
#55
^ import pandas as pd¶import matplotlib.pyplot as plt¶df = pd.read_csv("satis.csv")¶fig, ax = plt.subplots()
! Sütun qrafiki ¦ import pandas as pd¶import matplotlib.pyplot as plt¶s = pd.Series([30, 12, 8], index=["Bakı", "Gəncə", "Şəki"])¶s.sort_values().plot(kind="barh", title="Satış, min AZN")¶plt.show() ¦ Üfüqi sütunlarda adlar rahat oxunur. Sıralamaq müqayisəni asanlaşdırır.
? Region üzrə satışın sütun qrafikini ax üzərində çəkin, başlıq "Region üzrə satış". cavab = ax.get_title() ¦ df.groupby("region")["amount"].sum().plot(kind="bar", title="Region üzrə satış", ax=ax)¶cavab = ax.get_title() ¦ .plot(kind="bar", title="...", ax=ax)
? Həmin qrafikdə y oxunu adlandırın: "AZN". cavab = ax.get_ylabel() ¦ df.groupby("region")["amount"].sum().plot(kind="bar", ax=ax)¶ax.set_ylabel("AZN")¶cavab = ax.get_ylabel() ¦ ax.set_ylabel("AZN")
? 10 sütunlu histoqram çəkin (amount). cavab = len(ax.patches) ¦ df["amount"].plot(kind="hist", bins=10, ax=ax)¶cavab = len(ax.patches) ¦ .plot(kind="hist", bins=10, ax=ax)
#215
^ import pandas as pd¶s = pd.Series([50, 60, 55, 70, 65, 80])
! Sadə proqnoz ¦ import pandas as pd¶s = pd.Series([50, 60, 55])¶print(s.iloc[-1], s.tail(3).mean()) ¦ İki ən sadə proqnoz: "keçən ay kimi" və "son üç ayın ortası". Mürəkkəb model bunlardan yaxşı olmalıdır.
? Növbəti ay üçün son 3 ayın ortası, 2 onluq. ¦ cavab = round(s.tail(3).mean(), 2) ¦ s.tail(3).mean()
? "Keçən ay kimi" proqnozunun orta mütləq səhvi (MAE). ¦ cavab = (s - s.shift(1)).abs().mean() ¦ (s - s.shift(1)).abs().mean()
? Həmin proqnozun faizlə orta səhvi (MAPE), 1 onluq. ¦ cavab = round(((s - s.shift(1)).abs() / s).mean() * 100, 1) ¦ Səhvi faktiki dəyərə bölün, ortasını alın.
#56
^ import pandas as pd¶df = pd.read_csv("satis.csv")
! Yoxlama ilə başlamaq ¦ import pandas as pd¶df = pd.read_csv("satis.csv")¶assert df["order_id"].is_unique, "Təkrar sifariş var"¶print("Yoxlama keçdi") ¦ assert şərt pozulanda dayanır. Səhv data ilə hesabat çıxmır.
? Neçə sətirdə amount quantity * price-dan 0.01-dən çox fərqlənir? ¦ cavab = ((df["quantity"] * df["price"] - df["amount"]).abs() > 0.01).sum() ¦ Fərqin .abs() dəyərini 0.01 ilə müqayisə edin.
? Ən çox satılan (quantity cəmi) məhsulun adı. ¦ cavab = df.groupby("product")["quantity"].sum().idxmax() ¦ groupby("product")["quantity"].sum().idxmax()
? Ən böyük regionun ümumi satışda payı, faizlə 1 onluq. ¦ g = df.groupby("region")["amount"].sum()¶cavab = round(100 * g.max() / g.sum(), 1) ¦ g.max() / g.sum()
#58
^ rey = [5, 4, 4, 3, 5, 1, 4]
! Hansı orta? ¦ import statistics as st¶rey = ["yaxşı", "pis", "yaxşı"]¶print(st.mode(rey)) ¦ Ad tipli dəyərlərin ortası olmur, ən çox təkrarlananı (moda) olur.
? Rəylərin modası (statistics.mode). ¦ import statistics as st¶cavab = st.mode(rey) ¦ st.mode(rey)
? 4 və yuxarı rəylərin payı, faizlə 1 onluq. ¦ cavab = round(100 * sum(r >= 4 for r in rey) / len(rey), 1) ¦ sum(r >= 4 for r in rey)
#59
^ import numpy as np¶m = np.array([40, 45, 50, 55, 60, 62, 70, 75, 900])
! Bir iri dəyərin təsiri ¦ import numpy as np¶a = np.array([10, 12, 14])¶b = np.array([10, 12, 140])¶print(a.mean(), b.mean(), np.median(b)) ¦ Orta 12-dən 54-ə qalxdı, median yerində qaldı.
? Medianı tapın. ¦ cavab = np.median(m) ¦ np.median(m)
? Ortanın mediandan fərqi, 1 onluq. ¦ cavab = round(m.mean() - np.median(m), 1) ¦ m.mean() - np.median(m)
? Standart kənarlaşma (ddof=1), 1 onluq. ¦ cavab = round(m.std(ddof=1), 1) ¦ m.std(ddof=1)
? 900-ü çıxarandan sonra orta, 1 onluq. ¦ cavab = round(m[m < 900].mean(), 1) ¦ m[m < 900].mean()
#60
^ import numpy as np¶orta, sk = 200, 30
! 68–95 qaydası ¦ orta, sk = 100, 10¶print(orta - sk, orta + sk)¶print(orta - 2 * sk, orta + 2 * sk) ¦ Normal paylanmada dəyərlərin təxminən 68%-i birinci, 95%-i ikinci aralıqdadır.
? 95%-lik aralığın yuxarı həddi (orta + 2 standart kənarlaşma). ¦ cavab = orta + 2 * sk ¦ orta + 2 * sk
? 275 dəyərinin z-balı: ortadan neçə standart kənarlaşma uzaqdır? ¦ cavab = (275 - orta) / sk ¦ (dəyər - orta) / sk
? scipy ilə: 230-dan böyük dəyərin ehtimalı, faizlə 1 onluq. ¦ from scipy import stats¶cavab = round(100 * (1 - stats.norm.cdf(230, orta, sk)), 1) ¦ 1 - stats.norm.cdf(230, orta, sk)
#61
^ alan, email_alan, email, hami = 30, 18, 40, 100
! Şərti ehtimal ¦ alan_ve_email, email = 18, 40¶print(alan_ve_email / email) ¦ "E-poçt alanlar arasında" deyiriksə, məxrəc yalnız onlardır.
? Təsadüfi müştərinin alma ehtimalı. ¦ cavab = alan / hami ¦ alan / hami
? E-poçt almayanlar arasında alma ehtimalı. ¦ cavab = (alan - email_alan) / (hami - email) ¦ Suret də, məxrəc də e-poçt almayanlardır.
? E-poçt alanlarda alma ehtimalı almayanlardan neçə dəfə böyükdür? 2 onluq. ¦ cavab = round((email_alan / email) / ((alan - email_alan) / (hami - email)), 2) ¦ İki ehtimalı bir-birinə bölün.
#62
^ import numpy as np¶sk = 50
! Nümunə böyüdükcə ¦ import numpy as np¶for n in [25, 100, 400]:¶    print(n, 50 / np.sqrt(n)) ¦ Nümunə 4 dəfə böyüyəndə səhv yalnız 2 dəfə azalır.
? n = 100 üçün standart səhv: sk / √n. ¦ cavab = sk / np.sqrt(100) ¦ np.sqrt(100)
? Standart səhvin 2 olması üçün n neçə olmalıdır? ¦ cavab = (sk / 2) ** 2 ¦ n = (sk / səhv) ** 2
#63
^ import numpy as np¶n1, a1, n2, a2 = 1000, 100, 1000, 130
! Etibarlılıq aralığı ¦ import numpy as np¶p, n = 0.10, 1000¶s = np.sqrt(p * (1 - p) / n)¶print(round(p - 1.96 * s, 3), round(p + 1.96 * s, 3)) ¦ Bir rəqəm yox, aralıq deyin: 10% deyil, təxminən 8–12%.
? İki variantın payının fərqi, faiz bəndi. ¦ cavab = 100 * (a2 / n2 - a1 / n1) ¦ 100 * (a2 / n2 - a1 / n1)
? Fərqin standart səhvi (birləşdirilməmiş), 4 onluq. ¦ p1, p2 = a1 / n1, a2 / n2¶cavab = round(np.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2), 4) ¦ np.sqrt(p1*(1-p1)/n1 + p2*(1-p2)/n2)
? Həmin fərqin z dəyəri, 2 onluq. 1.96-dan böyükdürsə, fərq əhəmiyyətlidir. ¦ p1, p2 = a1 / n1, a2 / n2¶cavab = round((p2 - p1) / np.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2), 2) ¦ fərq / standart səhv
#216
! Kobud düstur ¦ p, d = 0.20, 0.02¶print(round(16 * p * (1 - p) / d ** 2)) ¦ 80% güc və 5% səhv üçün təxmini say, hər qrupa.
? p = 0.05, tapmaq istədiyimiz fərq 0.01. Hər qrupa neçə nəfər lazımdır? ¦ p, d = 0.05, 0.01¶cavab = round(16 * p * (1 - p) / d ** 2) ¦ 16 * p * (1 - p) / d ** 2
? Gündə 800 gəliş var, iki qrupa bölünür. Həmin test neçə gün çəkər? Yuxarı yuvarlaqlaşdırın. ¦ import math¶p, d = 0.05, 0.01¶n = round(16 * p * (1 - p) / d ** 2)¶cavab = math.ceil(2 * n / 800) ¦ math.ceil(2 * n / 800)
#64
^ import numpy as np¶reklam = np.array([10, 20, 30, 40, 50])¶satis = np.array([120, 150, 210, 230, 290])
! Xətt keçirmək ¦ import numpy as np¶x, y = np.array([1, 2, 3]), np.array([3, 5, 7])¶print(np.polyfit(x, y, 1).round(2)) ¦ Birinci rəqəm meyildir (x 1 artanda y nə qədər artır), ikinci başlanğıcdır.
? Reklam ilə satışın korrelyasiyası, 3 onluq. ¦ cavab = round(np.corrcoef(reklam, satis)[0, 1], 3) ¦ np.corrcoef(reklam, satis)[0, 1]
? Reklam 1 vahid artanda satış nə qədər artır? (meyil, 2 onluq) ¦ cavab = round(np.polyfit(reklam, satis, 1)[0], 2) ¦ np.polyfit(reklam, satis, 1)[0]
? Reklam 45 olanda gözlənilən satış, 1 onluq. ¦ b, a = np.polyfit(reklam, satis, 1)¶cavab = round(a + b * 45, 1) ¦ a + b * 45`;
