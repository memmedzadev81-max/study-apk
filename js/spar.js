// Köməkçinin AI-sız iki bölməsi: şpargalka (yaddan çıxan kodlar) və vizual (data üçün uyğun qrafik).
// DOM yoxdur, ekranı help.js çəkir. Sınaq: node test/spar.mjs
// Python nümunələrində eyni adlar işlənir: df, tarix, kateqoriya, seher, satis, xerc
export const SPAR={
matplotlib:[
['Başlanğıc: import və ölçü',`import matplotlib.pyplot as plt\n\nplt.figure(figsize=(9, 4))\nplt.plot(df['satis'])\nplt.show()`],
['Başlıq, ox adları, fırlatma',`plt.bar(df['seher'], df['satis'])\nplt.title('Şəhərlər üzrə satış')\nplt.xlabel('Şəhər')\nplt.ylabel('Satış')\nplt.xticks(rotation=45)\nplt.tight_layout()\nplt.show()`],
['Xətt qrafiki (zaman üzrə)',`x = df.groupby('tarix')['satis'].sum()\nplt.plot(x.index, x.values, marker='o')\nplt.show()`],
['Sütun qrafiki (müqayisə)',`x = df.groupby('kateqoriya')['satis'].sum().sort_values(ascending=False)\nplt.bar(x.index, x.values)\nplt.show()`],
['Üfüqi sütun (uzun adlar)',`x = df.groupby('seher')['satis'].sum().sort_values()\nplt.barh(x.index, x.values)\nplt.show()`],
['Histogram (paylanma)',`plt.hist(df['satis'], bins=20, edgecolor='white')\nplt.show()`],
['Nöqtə qrafiki (əlaqə)',`plt.scatter(df['xerc'], df['satis'], alpha=0.6)\nplt.xlabel('Xərc')\nplt.ylabel('Satış')\nplt.show()`],
['Dairə (pay, az kateqoriya)',`x = df.groupby('kateqoriya')['satis'].sum()\nplt.pie(x.values, labels=x.index, autopct='%1.1f%%')\nplt.show()`],
['İki qrafik yan-yana',`fig, ax = plt.subplots(1, 2, figsize=(10, 4))\nax[0].hist(df['satis'])\nax[0].set_title('Satış')\nax[1].hist(df['xerc'])\nax[1].set_title('Xərc')\nplt.tight_layout()\nplt.show()`],
['Əfsanə (legend) və rəng',`plt.plot(df['satis'], label='Satış', color='teal')\nplt.plot(df['xerc'], label='Xərc', color='orange', linestyle='--')\nplt.legend()\nplt.show()`],
['Faylı şəkil kimi saxla',`plt.plot(df['satis'])\nplt.savefig('qrafik.png', dpi=150, bbox_inches='tight')`]],
seaborn:[
['Başlanğıc',`import seaborn as sns\nimport matplotlib.pyplot as plt\n\nsns.set_theme(style='whitegrid')`],
['Sütun (orta dəyər)',`sns.barplot(data=df, x='kateqoriya', y='satis', estimator='mean', errorbar=None)\nplt.show()`],
['Say (hər qrupda neçə sətir)',`sns.countplot(data=df, x='seher')\nplt.show()`],
['Xətt',`sns.lineplot(data=df, x='tarix', y='satis', errorbar=None)\nplt.xticks(rotation=45)\nplt.show()`],
['Histogram və əyri',`sns.histplot(data=df, x='satis', bins=20, kde=True)\nplt.show()`],
['Qutu qrafiki (kənar dəyərlər)',`sns.boxplot(data=df, x='kateqoriya', y='satis')\nplt.show()`],
['Nöqtə, qrupa görə rəng',`sns.scatterplot(data=df, x='xerc', y='satis', hue='kateqoriya')\nplt.show()`],
['Reqressiya xətti',`sns.regplot(data=df, x='xerc', y='satis')\nplt.show()`],
['Korrelyasiya xəritəsi',`sns.heatmap(df.corr(numeric_only=True), annot=True, fmt='.2f', cmap='coolwarm', vmin=-1, vmax=1)\nplt.show()`],
['Bütün cütlüklər',`sns.pairplot(df[['satis', 'xerc']])\nplt.show()`]],
pandas:[
['Faylı oxu',`import pandas as pd\n\ndf = pd.read_csv('fayl.csv')\ndf.head()`],
['Data ilə tanışlıq',`df.head()\ndf.info()\ndf.describe()\ndf.shape\ndf.columns`],
['Boş dəyərlər',`df.isna().sum()\ndf = df.dropna(subset=['satis'])\ndf['satis'] = df['satis'].fillna(0)`],
['Təkrarlar',`df.duplicated().sum()\ndf = df.drop_duplicates()`],
['Süzmək',`df[df['satis'] > 100]\ndf[(df['satis'] > 100) & (df['seher'] == 'Bakı')]\ndf[df['seher'].isin(['Bakı', 'Gəncə'])]`],
['Sıralamaq',`df.sort_values('satis', ascending=False).head(10)`],
['Qruplaşdırmaq',`df.groupby('kateqoriya')['satis'].agg(['sum', 'mean', 'count'])`],
['Yeni sütun',`df['qazanc'] = df['satis'] - df['xerc']`],
['Tarix',`df['tarix'] = pd.to_datetime(df['tarix'])\ndf['ay'] = df['tarix'].dt.to_period('M')\ndf.groupby('ay')['satis'].sum()`],
['Birləşdirmək (merge)',`m = pd.DataFrame({'seher': ['Bakı', 'Gəncə'], 'region': ['Abşeron', 'Qərb']})\ndf.merge(m, on='seher', how='left')`],
['Pivot cədvəl',`df.pivot_table(index='seher', columns='kateqoriya', values='satis', aggfunc='sum', fill_value=0)`],
['Sütun adı və tip',`df = df.rename(columns={'satis': 'gelir'})\ndf['gelir'] = df['gelir'].astype(float)`]],
sklearn:[
['Təlim və test hissəsi',`from sklearn.model_selection import train_test_split\n\nX = df[['xerc']]\ny = df['satis']\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)`],
['Xətti reqressiya',`from sklearn.linear_model import LinearRegression\n\nmodel = LinearRegression()\nmodel.fit(X_train, y_train)\ny_pred = model.predict(X_test)`],
['Modelin keyfiyyəti',`from sklearn.metrics import mean_absolute_error, r2_score\n\nprint(mean_absolute_error(y_test, y_pred))\nprint(r2_score(y_test, y_pred))`]],
SQL:[
['Seç, süz, sırala',`SELECT seher, satis\nFROM sales\nWHERE satis > 100\nORDER BY satis DESC\nLIMIT 10;`],
['Qruplaşdır və qrupu süz',`SELECT seher, COUNT(*) AS say, SUM(satis) AS cem\nFROM sales\nGROUP BY seher\nHAVING SUM(satis) > 1000\nORDER BY cem DESC;`],
['LEFT JOIN',`SELECT s.satis, r.region\nFROM sales s\nLEFT JOIN regions r ON r.seher = s.seher;`],
['CASE WHEN',`SELECT satis,\n       CASE WHEN satis >= 500 THEN 'yüksək'\n            WHEN satis >= 100 THEN 'orta'\n            ELSE 'aşağı' END AS seviyye\nFROM sales;`],
['CTE (WITH)',`WITH ayliq AS (\n  SELECT date_trunc('month', tarix) AS ay, SUM(satis) AS cem\n  FROM sales\n  GROUP BY 1\n)\nSELECT * FROM ayliq ORDER BY ay;`],
['Pəncərə funksiyası',`SELECT seher, satis,\n       RANK() OVER (PARTITION BY seher ORDER BY satis DESC) AS yer,\n       SUM(satis) OVER (ORDER BY tarix) AS yigim\nFROM sales;`],
['Boş dəyər və bölmə',`SELECT COALESCE(satis, 0) AS satis,\n       satis / NULLIF(xerc, 0) AS nisbet\nFROM sales\nWHERE seher IS NOT NULL;`]],
Excel:[
['Şərtlə cəm və say',`=SUMIFS(D:D, B:B, "Bakı", C:C, "Telefon")\n=COUNTIFS(B:B, "Bakı")\n=AVERAGEIFS(D:D, B:B, "Bakı")`],
['Axtarış (XLOOKUP)',`=XLOOKUP(A2, F:F, G:G, "yoxdur")`],
['Köhnə Excel: INDEX + MATCH',`=INDEX(G:G, MATCH(A2, F:F, 0))`],
['Şərt',`=IF(D2>=500, "yüksək", IF(D2>=100, "orta", "aşağı"))\n=IFERROR(D2/E2, 0)`],
['Mətni təmizlə',`=TRIM(A2)\n=PROPER(A2)\n=LEFT(A2, 3)\n=TEXT(A2, "yyyy-mm")`],
['Dinamik siyahı',`=UNIQUE(B2:B100)\n=SORT(UNIQUE(B2:B100))\n=FILTER(A2:D100, D2:D100>100, "yoxdur")`]],
DAX:[
['Əsas ölçülər',`Cəm Satış = SUM(Sales[Satis])\nSifariş Sayı = COUNTROWS(Sales)\nMüştəri Sayı = DISTINCTCOUNT(Sales[MusteriID])`],
['Sətir-sətir hesab',`Gəlir = SUMX(Sales, Sales[Say] * Sales[Qiymet])`],
['Filtrlə hesab (CALCULATE)',`Bakı Satışı = CALCULATE([Cəm Satış], Sales[Seher] = "Bakı")`],
['Pay (faiz)',`Pay = DIVIDE([Cəm Satış], CALCULATE([Cəm Satış], ALL(Sales)))`],
['İlin əvvəlindən və keçən il',`YTD = TOTALYTD([Cəm Satış], 'Tarix'[Date])\nKeçən il = CALCULATE([Cəm Satış], SAMEPERIODLASTYEAR('Tarix'[Date]))`]]};
// Açıq alətə uyğun bölmələr önə keçir
const ILK={Python:['matplotlib','seaborn','pandas'],SQL:['SQL'],Excel:['Excel'],'Power BI':['DAX']};
export const bolmeler=tool=>[...new Set([...(ILK[tool]||[]),...Object.keys(SPAR)])];
// Adi kiçiltmə: az qaydası JOIN-i «joın» edir
const az=s=>String(s).toLowerCase().replace(/\u0307/g,'');
export const sparTap=q=>{const W=az(q).split(/\s+/).filter(Boolean);return Object.entries(SPAR).flatMap(([b,L])=>L.filter(([t,k])=>W.every(w=>az(b+' '+t+' '+k).includes(w))).map(([t,k])=>[b,t,k]))};
// ---------- Vizual ----------
// Sütunun növü: tarix, reqem, kat (kateqoriya), id, metn
export function nov(ad,dtype,dey=[],total=dey.length){const d=String(dtype).toLowerCase(),a=az(ad),V=dey.filter(x=>x!==null&&x!==''),u=new Set(V).size;
 if(d.startsWith('datetime')||V.length&&V.every(x=>/^\d{4}-\d{2}(-\d{2})?([ T]|$)/.test(String(x))))return'tarix';
 if(/(^|_)id$|[a-z]ID$|Id$/.test(ad)||/^index$|postal|zip|phone|telefon/.test(a))return'id';
 if(/int|float|decimal/.test(d))return/^(il|year|ay|month)$/.test(a)?'kat':u&&u<=2?'kat':'reqem';
 if(/bool|categor/.test(d))return'kat';
 return V.length>20&&u>Math.min(30,V.length*.6)?'metn':'kat'}
const p=s=>JSON.stringify(String(s));
const PLT='import matplotlib.pyplot as plt',SNS=PLT+'\nimport seaborn as sns';
const son=(t,x='')=>`plt.title(${p(t)})${x}\nplt.tight_layout()\nplt.show()`;
// df: DataFrame-in adı, C: [{n:ad,t:növ}]
export function teklifler(df,C){const G=t=>C.filter(c=>c.t===t).map(c=>c.n),T=G('tarix')[0],N=G('reqem'),K=G('kat'),o=[];
 // Əsas rəqəm pul və satış sütunu, əsas qrup kateqoriya tipli ad olur
 const once=(L,r)=>L.sort((x,y)=>r.test(az(y))-r.test(az(x)));once(N,/sales|satis|satış|revenue|gelir|gəlir|amount|mebleg|məbləğ|total|profit|qazanc/);once(K,/categ|kateq|region|segment|city|seher|şəhər|product|mehsul|məhsul/);const n=N[0],k=K[0];
 const E=(ad,niye,alet,imp,kod)=>o.push({ad,niye,alet,kod:imp+'\n\n'+kod});
 if(T&&n)E('Xətt qrafiki: zaman üzrə dəyişmə',`"${n}" vaxt keçdikcə artır, yoxsa azalır?`,'Excel: Line · Power BI: Line chart',PLT+'\nimport pandas as pd',`${df}[${p(T)}] = pd.to_datetime(${df}[${p(T)}])\nx = ${df}.groupby(${df}[${p(T)}].dt.to_period('M'))[${p(n)}].sum()\nplt.figure(figsize=(9, 4))\nplt.plot(x.index.astype(str), x.values, marker='o')\nplt.xticks(rotation=45)\n${son(n+': aylar üzrə')}`);
 if(k&&n)E('Sütun qrafiki: qrupları müqayisə',`Hansı "${k}" üzrə "${n}" daha çoxdur?`,'Excel: Bar · Power BI: Clustered bar chart',PLT,`x = ${df}.groupby(${p(k)})[${p(n)}].sum().sort_values().tail(10)\nplt.barh(x.index.astype(str), x.values)\n${son(k+' üzrə '+n)}`);
 if(n)E('Histogram: paylanma',`"${n}" dəyərləri əsasən harada toplanıb, kənar dəyər varmı?`,'Excel: Histogram · Power BI: bin yaradıb Column chart',SNS,`sns.histplot(data=${df}, x=${p(n)}, bins=20, kde=True)\n${son(n+': paylanma')}`);
 if(k&&n)E('Qutu qrafiki: qruplarda yayılma',`"${n}" hər "${k}" daxilində nə qədər fərqlənir?`,'Excel: Box and Whisker',SNS,`sns.boxplot(data=${df}, x=${p(k)}, y=${p(n)})\nplt.xticks(rotation=45)\n${son(n+': '+k+' üzrə')}`);
 if(N.length>1)E('Nöqtə qrafiki: iki rəqəmin əlaqəsi',`"${N[1]}" artanda "${n}" da artırmı?`,'Excel: Scatter · Power BI: Scatter chart',SNS,`sns.scatterplot(data=${df}, x=${p(N[1])}, y=${p(n)})\n${son(n+' və '+N[1])}`);
 if(N.length>2)E('Korrelyasiya xəritəsi','Hansı rəqəm sütunları bir-biri ilə bağlıdır?','Excel: Conditional formatting · Power BI: Matrix',SNS,`sns.heatmap(${df}[[${N.slice(0,8).map(p).join(', ')}]].corr(), annot=True, fmt='.2f', cmap='coolwarm', vmin=-1, vmax=1)\n${son('Korrelyasiya')}`);
 if(k)E('Say qrafiki: hər qrupda neçə sətir',`"${k}" üzrə sətirlər necə bölünüb?`,'Excel: Pivot + Column · Power BI: Column chart (Count)',SNS,`sns.countplot(data=${df}, y=${p(k)}, order=${df}[${p(k)}].value_counts().head(10).index)\n${son(k+': say')}`);
 return o}
// DataFrame yoxdursa (Excel, Power BI, SQL): eyni təkliflər nümunə adlarla
export const NUMUNE=[{n:'tarix',t:'tarix'},{n:'kateqoriya',t:'kat'},{n:'satis',t:'reqem'},{n:'xerc',t:'reqem'},{n:'say',t:'reqem'}];
