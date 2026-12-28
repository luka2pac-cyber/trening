# Costruisce ../foods.js dalle due banche dati in dati/. Uso: python3 genera.py
import csv,json,re,unicodedata,sys,os
QUI=os.path.dirname(os.path.abspath(__file__))+'/'
rows=list(csv.reader(open(QUI+'dati/svizzera-usav.tsv',encoding='utf-8'),delimiter='\t'))[1:]
S={}
for x in rows:
    f=lambda i: float(x[i] or 0)
    ml='100ml' in x[18]; d=float(x[15]) if ml else None
    k=1/d if ml else 1
    S[x[0]]=dict(n=x[7].strip(),syn=[s.strip() for s in x[8].split(';') if s.strip()],cat=x[13],d=d,v=[round(f(21)*k),*[round(f(i)*k,1) for i in (26,41,61,56)]],src='CH')
del S['58']   # kcal incoerenti con i macro nella fonte
U={}
for x in json.load(open(QUI+'dati/usda-tempolife.json')):
    if x['source']!='usda_sr_legacy': continue
    fb=x['fiber_g'] or 0
    U.setdefault(x['name'],dict(v=[round(x['kcal_per_100g']),round(x['protein_g'],1),round(max(0,x['carbs_g']-fb),1),round(x['fat_g'],1),round(fb,1)],src='US',d=None,n=x['name']))
def get(s):
    if s[0]=='u':
        return U[s[1:]]
    return S[s]
# nome | gruppo | crudo | cotto | alias ; ... | unità
# gruppi: c cereali/pasta, l legumi, p patate, m carne, f pesce  -> chiedono crudo/cotto ; v verdura, r frutta, o altro
C=[]
def F(n,g,raw,ck,al='',u=None,den=None): C.append((n,g,raw,ck,[a.strip() for a in al.split(',') if a.strip()],u or {},den))
# cereali
F('Pasta di semola','c','800','1063','pasta,pasta bianca,pasta di grano duro,spaghetti,penne,fusilli,rigatoni,farfalle,maccheroni,linguine,mezze maniche,paccheri,orecchiette,conchiglie,bucatini,ditalini,casarecce,pasta corta,pasta lunga')
F('Pasta integrale','c','801','1064','spaghetti integrali,penne integrali,fusilli integrali')
F("Pasta all'uovo",'c','799','1062','tagliatelle,fettuccine,pappardelle,tagliolini')
F('Riso bianco','c','427','1066','riso,riso basmati,basmati,riso carnaroli,riso arborio,riso jasmine,riso thai,riso bollito,riso raffinato')
F('Riso integrale','c','428','1067','riso basmati integrale')
F('Riso parboiled','c','419','1065')
F('Quinoa','c','uQuinoa, uncooked','uQuinoa, cooked')
F('Couscous','c','uCouscous, dry','uCouscous, cooked','cous cous,cuscus')
F('Bulgur','c','uBulgur, dry','uBulgur, cooked')
F('Farro (spelta)','c','uSpelt, uncooked','uSpelt, cooked','farro,spelta,farro perlato')
F('Orzo perlato','c','429',None,'orzo,orzo mondato')
F('Grano saraceno','c','421',None)
F('Miglio','c','422',None)
F('Polenta','c','425','1619','farina di mais,semolino di mais,farina per polenta')
F('Noodles di riso','c','uRice noodles, dry','uRice noodles, cooked','spaghetti di riso,noodles')
F('Noodles soba','c','uNoodles, japanese, soba, dry','uNoodles, japanese, soba, cooked','soba')
F('Tortellini freschi al formaggio','o','uTortellini, pasta with cheese filling, fresh-refrigerated',None,'tortellini')
F("Fiocchi d'avena",'o','198',None,'avena,fiocchi avena,oats,porridge secco')
F("Crusca d'avena",'o','769',None)
F('Cornflakes','o','940',None,'corn flakes,fiocchi di mais')
F('Granola','o','uCereals ready-to-eat, granola, homemade',None,'muesli croccante')
F('Farina bianca','o','205',None,'farina,farina 00,farina 0,farina di grano')
F('Farina integrale','o','206',None)
F('Pangrattato','o','750',None,'pan grattato')
F('Maizena','o','426',None,'amido di mais,fecola di mais')
F('Fecola di patate','o','497',None)
# pane
FP={'fetta':50,'pezzo':50,'':None}
F('Pane bianco','o','823',None,'pane,pane comune,pane di grano',{'fetta':50})
F('Pane integrale','o','821',None,'pane graham',{'fetta':50})
F('Pane semi-integrale','o','829',None,'pane bigio,pane semintegrale',{'fetta':50})
F('Pane di segale','o','830',None,'',{'fetta':50})
F('Pane alle noci','o','831',None,'',{'fetta':50})
F('Baguette','o','845',None)
F('Panino bianco','o','844',None,'panino,rosetta,michetta',{'pezzo':50})
F('Panino al latte','o','822',None)
F('Pane per toast','o','827',None,'pancarre,pane in cassetta,pan carre,pan bauletto')
F('Pane pita','o','uBread, pita, white',None,'pita')
F('Focaccia','o','uFocaccia, Italian flatbread, plain',None)
F('Tortilla di grano','o','uTortillas, ready-to-bake or -fry, flour, refrigerated',None,'tortilla,wrap')
F('Tortilla di mais','o','uTortillas, ready-to-bake or -fry, corn',None)
F('Fette biscottate','o','930',None,'fetta biscottata')
F('Fette biscottate integrali','o','929',None)
F('Gallette di riso','o','802',None,'galletta di riso,gallette,galletta')
F('Cracker','o','950',None,'crackers,salatini',{'pacchetto':30})
F('Cornetto al burro','o','836',None,'cornetto,croissant,brioche,cornetto vuoto',{'pezzo':50})
F('Cornetto integrale','o','834',None,'croissant integrale',{'pezzo':50})
F('Pizza margherita','o','1535',None,'pizza')
# legumi
F('Ceci','l','439','1059','ceci secchi')
F('Ceci in scatola, sgocciolati','o',None,'uChickpeas (garbanzo beans, bengal gram), mature seeds, canned, drained solids','ceci in scatola,ceci in barattolo,ceci precotti')
F('Lenticchie','l','370','1060','lenticchie secche')
F('Lenticchie rosse decorticate','l','13385','13386','lenticchie rosse,lenticchie decorticate')
F('Fagioli','l','13387','13388','fagioli secchi,fagioli borlotti,borlotti,fagioli cannellini,cannellini,fagioli rossi,fagioli bianchi')
F('Fagioli neri','l','uBeans, black, mature seeds, raw','uBeans, black, mature seeds, cooked, boiled')
F('Fagioli bianchi in scatola','o',None,'uBeans, white, mature seeds, canned','cannellini in scatola,fagioli in scatola,fagioli cannellini in scatola')
F('Fagioli rossi in scatola','o',None,'uBeans, kidney, all types, mature seeds, canned','borlotti in scatola')
F('Piselli secchi','l','13389','13390','piselli spezzati')
F('Piselli','v','369','1010','pisellini,piselli freschi,piselli surgelati')
F('Piselli in scatola','v',None,'630','piselli in barattolo')
F('Fagioli di soia','l','442','1061','soia')
F('Edamame','o','uEdamame, frozen, unprepared','uEdamame, frozen, prepared')
F('Tofu','o','490',None,'tofu al naturale')
F('Tempeh','o','uTempeh','uTempeh, cooked')
F('Glutine di frumento (per seitan)','o','uVital wheat gluten',None,'glutine')
F('Hummus','o','uHummus, commercial',None,'crema di ceci,humus')
# carne
F('Petto di pollo','m','22','13276','petto pollo,pollo petto,petto di pollo senza pelle,fettine di pollo,fesa di pollo,straccetti di pollo,bocconcini di pollo')
F('Petto di pollo con pelle','m','20',None)
F('Coscia di pollo con pelle','m','712','13310','cosce di pollo con pelle')
F('Sovracoscia di pollo senza pelle','m','uChicken, dark meat, thigh, meat only, raw','uChicken, thigh, meat only, cooked, roasted','sovracoscia di pollo,sovracosce di pollo,coscia di pollo senza pelle,cosce di pollo senza pelle')
F('Fuso di pollo con pelle','m','uChicken, drumstick, meat and skin, raw','uChicken, drumstick, meat and skin, cooked, roasted','fusi di pollo,fuso di pollo')
F('Ali di pollo con pelle','m','uChicken, wing, meat and skin, raw','uChicken, wing, meat and skin, cooked, roasted','ali di pollo,alette di pollo')
F('Pollo intero con pelle','m','711','13309','pollo intero,pollo arrosto,pollo allo spiedo')
F('Petto di tacchino','m','713','13275','tacchino,fesa di tacchino,fettine di tacchino,tacchino petto')
F('Manzo macinato','m','6','13297','macinato di manzo,carne macinata,macinato,carne macinata di manzo,trita di manzo,carne trita')
F('Manzo, fettina','m','34',None,'fettina di manzo,fettine di manzo,girello di manzo')
F('Filetto di manzo','m','639','13262')
F('Entrecôte di manzo','m','30',None,'entrecote,controfiletto di manzo,entrecote di manzo')
F('Costata di manzo','m','720','13258','costata')
F('Bistecca di manzo','m','32',None,'bistecca')
F('Manzo (media dei tagli)','m','1103',None,'manzo,carne di manzo')
F('Hamburger di manzo (con pane grattugiato)','m',None,'1583','hamburger,hamburger di manzo')
F('Vitello, fettina','m','662','13316','fettina di vitello,scaloppina di vitello,fettine di vitello')
F('Vitello (media dei tagli)','m','1106',None,'vitello,carne di vitello')
F('Vitello macinato','m','11',None,'macinato di vitello')
F('Filetto di maiale','m','677','13269','')
F('Lonza di maiale','m','42',None,'arista di maiale,lonza')
F('Fettina di maiale magra','m','679','13270','fettina di maiale,fettine di maiale,fesa di maiale')
F('Costoletta di maiale','m','8','13283','braciola di maiale,braciola')
F('Costine di maiale','m','39',None,'costine')
F('Maiale macinato','m','7',None,'macinato di maiale')
F('Maiale (media dei tagli)','m','1102',None,'maiale,carne di maiale')
F('Salsiccia di maiale','m','841','13344','salsiccia,salsicce,luganega fresca')
F('Coniglio','m','686','13329')
F('Filetto di cavallo','m','685','13328','cavallo,carne di cavallo')
F('Agnello (media dei tagli)','m','1110',None,'agnello,carne di agnello')
F("Cosciotto d'agnello",'m','4','13304')
F('Fegato di vitello','m','10',None)
# pesce
F("Salmone d'allevamento",'f','194','13354','salmone,filetto di salmone,trancio di salmone,salmone fresco')
F('Salmone selvatico','f','210',None)
F('Salmone affumicato','o','193',None)
F('Merluzzo','f','285','13350','merluzzo bianco,filetto di merluzzo,filetti di merluzzo,baccala fresco')
F('Nasello','f','760',None)
F('Tonno fresco (pinna gialla)','f','uFish, tuna, fresh, yellowfin, raw','uFish, tuna, yellowfin, fresh, cooked','tonno fresco,tonno pinna gialla,trancio di tonno,filetto di tonno')
F('Tonno al naturale, sgocciolato','o','417',None,'tonno al naturale,tonno in scatola al naturale,tonno in salamoia,scatoletta di tonno al naturale,tonno naturale',{'scatoletta':50})
F("Tonno sott'olio, sgocciolato",'o','418',None,"tonno sott'olio,tonno sottolio,tonno all'olio,tonno in scatola sott'olio,tonno olio,tonno all'olio d'oliva",{'scatoletta':50})
F('Branzino (spigola)','f','uFish, sea bass, mixed species, raw','uFish, sea bass, mixed species, cooked, dry heat','branzino,spigola,filetto di branzino')
F('Trota','f','289','13349')
F('Sogliola','f','755',None)
F('Halibut','f','uFish, halibut, Atlantic and Pacific, raw','uFish, halibut, Atlantic and Pacific, cooked, dry heat')
F('Pesce spada','f','uFish, swordfish, raw','uFish, swordfish, cooked, dry heat','trancio di pesce spada')
F('Sgombro','f','uFish, mackerel, Atlantic, raw','uFish, mackerel, Atlantic, cooked, dry heat')
F('Sardine','f','757',None,'sarde')
F("Sardine sott'olio",'o','413',None)
F("Acciughe sott'olio",'o','414',None,'acciughe,alici sott\'olio')
F('Alici fresche','f','uFish, anchovy, european, raw',None,'alici,acciughe fresche')
F('Gamberi','f','uCrustaceans, shrimp, raw','uCrustaceans, shrimp, cooked','gambero,gamberetti,mazzancolle,gamberoni')
F('Polpo','f','uMollusks, octopus, common, raw','uMollusks, octopus, common, cooked, moist heat','polipo')
F('Seppia','f','uMollusks, cuttlefish, mixed species, raw','uMollusks, cuttlefish, mixed species, cooked, moist heat','seppie')
F('Calamari','f','764',None,'calamaro,totani')
F('Cozze','f','uMollusks, mussel, blue, raw','uMollusks, mussel, blue, cooked, moist heat')
F('Vongole','f','uMollusks, clam, mixed species, raw','uMollusks, clam, mixed species, cooked, moist heat')
F('Surimi','o','770',None)
F('Bastoncini di pesce','f','773','1169')
# uova
F('Uovo intero','e','290','1070','uovo,uova,uova intere,uovo di gallina',{'pezzo':50})
F('Uovo fritto','o',None,'uEgg, whole, cooked, fried',"uova fritte,uovo all'occhio di bue",{'pezzo':50})
F('Uova strapazzate','o',None,'1602','uovo strapazzato')
F('Albume','o','411',None,"albumi,bianco d'uovo,albume d'uovo")
F("Tuorlo",'o','410',None,"tuorli,tuorlo d'uovo,rosso d'uovo")
# salumi
F('Prosciutto cotto','o','691',None)
F('Prosciutto crudo','o','693',None)
F('Bresaola','o','705',None)
F('Speck / pancetta affumicata','o','704',None,'speck,pancetta affumicata,bacon')
F('Pancetta','o','716',None)
F('Mortadella','o','819',None)
F('Salame','o','782',None,'salame di maiale')
F('Coppa','o','715',None,'capocollo')
F('Cotechino','o','758',None)
F('Würstel','o','1082',None,'wurstel,viennesi')
# latticini
Yv={'vasetto':125}; L={'bicchiere':'125ml','tazza':'250ml'}
F('Latte intero','o','62',None,'latte,latte fresco,latte intero fresco',L)
F('Latte parzialmente scremato','o','59',None,'latte ps',L)
F('Latte scremato','o','64',None,'latte magro',L)
F('Latte di capra','o','528',None,'',L)
F('Bevanda di soia','o','72',None,'latte di soia',L)
F('Bevanda di mandorla senza zuccheri','o','uBeverages, almond milk, unsweetened, shelf stable',None,'latte di mandorla,latte di mandorle,bevanda di mandorla,latte di mandorla senza zuccheri',L,1.0)
F('Bevanda di riso','o','uBeverages, rice milk, unsweetened',None,'latte di riso',L,1.0)
F('Yogurt bianco intero','o','52',None,'yogurt,yogurt naturale,yogurt bianco,yogurt intero',Yv)
F('Yogurt bianco magro','o','587',None,'yogurt magro,yogurt naturale magro',Yv)
F('Yogurt alla frutta','o','53',None,'yogurt alla fragola',Yv)
F('Yogurt greco intero','o','uYogurt, Greek, plain, whole milk',None,'')
F('Yogurt greco magro 0%','o','uYogurt, Greek, plain, nonfat',None,'yogurt greco magro,yogurt greco zero,yogurt greco 0%,yogurt greco zero grassi')
F('Yogurt greco 2%','o','uYogurt, Greek, plain, lowfat',None,'yogurt greco leggero,yogurt greco 2%')
F('Mozzarella','o','82',None,'mozzarella di mucca,mozzarella fiordilatte,fior di latte',{'pezzo':100})
F('Ricotta di latte intero','o','uCheese, ricotta, whole milk',None,'ricotta')
F('Ricotta magra','o','uCheese, ricotta, part skim milk',None,'ricotta light')
F('Fiocchi di latte','o','505',None,'cottage cheese,formaggio in fiocchi,cottage')
F('Quark magro','o','71',None,'quark')
F('Parmigiano','o','482',None,'parmigiano reggiano,grana,grana padano,parmigiano grattugiato,grana grattugiato',{'cucchiaio':10,'cucchiaino':5})
F('Feta','o','549',None)
F('Gorgonzola','o','483',None)
F('Emmental','o','555',None,'emmentaler,emmenthal')
F('Fontina','o','uCheese, fontina',None)
F('Provolone','o','uCheese, provolone',None)
F('Pecorino romano','o','uCheese, romano',None,'pecorino')
F('Brie','o','613',None)
F('Formaggio spalmabile','o','uCheese, cream',None,'philadelphia,formaggio cremoso')
F('Mascarpone','o','485',None)
F('Sottilette','o','559',None,'sottiletta,formaggio fuso a fette')
F('Panna fresca','o','65',None,'panna,panna intera,panna da montare')
F('Burro','o','51',None,'',{'cucchiaino':5})
# grassi
O={'cucchiaio':'10ml','cucchiaino':'5ml'}
F("Olio extravergine d'oliva",'o','591',None,"olio,olio d'oliva,olio evo,olio extravergine,evo",O)
F('Olio di semi di girasole','o','598',None,'olio di semi,olio di girasole',O)
F('Olio di cocco','o','601',None)
F('Maionese','o','771',None)
F('Pesto alla genovese','o','uSauce, pesto, ready-to-serve, refrigerated',None,'pesto')
# frutta secca e semi
for n,s,a in [('Mandorle','273','mandorla'),('Noci','271','noce'),('Nocciole','270','nocciola'),('Anacardi','275','anacardo'),('Pistacchi','274','pistacchio'),('Pinoli','283',''),('Arachidi','282','noccioline'),('Semi di zucca','276',''),('Semi di girasole','281',''),('Semi di lino','277',''),('Semi di sesamo','280','sesamo')]: F(n,'o',s,None,a)
F('Noci pecan','o','uNuts, pecans',None,'pecan'); F('Noci macadamia','o','uNuts, macadamia nuts, raw',None,'macadamia')
F('Semi di chia','o','uSeeds, chia seeds, dried',None,'chia'); F('Cocco grattugiato','o','742',None,'farina di cocco,cocco secco')
F('Burro di arachidi','o','751',None,"burro d'arachidi")
F('Olive verdi','o','492',None,'olive'); F('Olive nere','o','493',None)
F('Uvetta','o','477',None,'uva passa'); F('Datteri','o','384',None,'dattero',{'pezzo':10}); F('Fichi secchi','o','387',None,'',{'pezzo':10}); F('Albicocche secche','o','469',None,'',{'pezzo':10}); F('Prugne secche','o','475',None,'',{'pezzo':15})
# frutta
M={'pezzo':150}; P={'pezzo':75}
for n,r,ck,a,u in [('Mela','378','1049','mele',M),('Pera','382','1050','pere',M),('Banana','381',None,'banane',None),('Arancia','405',None,'arance',M),('Mandarino','397',None,'mandarini,clementina,clementine',P),('Pesca','401','1053x','pesche',None),('Pesca noce','404',None,'nettarina,nettarine,pesche noci',None),('Albicocca','379','1051','albicocche',P),('Prugna','474','1056','prugne,susina,susine',P),('Fragole','385',None,'fragola',None),('Lamponi','390',None,'lampone',None),('Mirtilli','389',None,'mirtillo',None),('More','383',None,'mora',None),('Ciliegie','394','1052','ciliegia',None),('Uva','478',None,'uva bianca,uva nera',None),('Kiwi','395',None,'',None),('Ananas','377',None,'',None),('Mango','396',None,'',None),('Anguria','402',None,'cocomero',None),('Melone','399',None,'',None),('Pompelmo','388',None,'',None),('Limone','398',None,'',None),('Cachi','393',None,'caco,kaki',None),('Fichi','386',None,'fico',None),('Avocado','380',None,'',None),('Castagne','272',None,'castagna',None)]:
    F(n,'r',r,None if (ck or '').endswith('x') else ck,a,u)
F('Melograno','r','uPomegranates, raw',None); F('Papaya','r','uPapayas, raw',None)
# verdura
F('Patate','p','813','1057','patata,patate bollite,patate lesse,patate novelle',{'pezzo':100})
F('Patata dolce','p','uSweet potato, raw, unprepared','uSweet potato, cooked, baked in skin, flesh, without salt','patate dolci,patata americana,batata')
F('Patatine fritte','o',None,'10449','patate fritte')
F('Purè di patate','o',None,'863','pure,purea di patate')
F('Chips (patatine in sacchetto)','o','12982',None,'patatine,chips')
for n,r,ck,a,u in [('Zucchine','367','1031','zucchina,zucchini',None),('Melanzane','349','1003','melanzana',None),('Pomodori','348','1027','pomodoro,pomodorini,ciliegini,datterini',None),('Carote','355','1002','carota',None),('Broccoli','351','1005','broccolo',None),('Cavolfiore','350','1004','',None),('Spinaci','365','1025','spinacini',None),('Bietole','450','1016','bietola,coste',None),('Fagiolini','353','1009','fagiolini verdi,fagiolino',None),('Finocchio','352','1008','finocchi',{'pezzo':200}),('Peperone rosso','360','1018','peperone,peperoni,peperoni rossi',{'pezzo':200}),('Peperone verde','359','1017','peperoni verdi',{'pezzo':200}),('Asparagi','443','1024','asparago',None),('Cavolo cappuccio bianco','453','1028','cavolo cappuccio,cavolo bianco,cavolo,cappuccio',None),('Cavolo cappuccio rosso','364','1022','cavolo rosso',None),('Cavoletti di Bruxelles','363','1021','cavolini di bruxelles',None),('Verza','454','1030','',None),('Porri','358','1015','porro',None),('Cipolla','368','1035','cipolle',None),('Zucca','480','1020','',None),('Sedano','366','1026','',None),('Barbabietola','451','1019','barbabietole,rapa rossa,rape rosse',None),('Funghi champignon','375','1037','funghi,champignon,champignons',None),('Funghi porcini','455','1040','porcini',None),('Mais dolce','432','1032','pannocchia',None)]:
    F(n,'v',r,ck,a,u)
F('Mais in scatola','v',None,'632','mais'); F('Carciofi','v','uArtichokes, (globe or french), raw','uArtichokes, (globe or french), cooked, boiled, drained','carciofo',{'pezzo':100})
F('Cavolo nero / kale','v','uKale, raw','uKale, cooked, boiled, drained, without salt','cavolo nero,kale'); F('Cime di rapa','v','uBroccoli raab, raw','uBroccoli raab, cooked','friarielli')
for n,r,a in [('Insalata mista (lattughe)','1127','insalata,insalata verde,insalata mista'),('Lattuga','448','lattuga cappuccio'),('Lattuga iceberg','459','iceberg'),('Rucola','468','rucola fresca'),('Radicchio rosso','458','radicchio'),('Valeriana','372','songino,formentino'),('Indivia belga','447','insalata belga'),('Cetriolo','354','cetrioli'),('Ravanelli','456','ravanello'),('Aglio','356',''),('Prezzemolo','373',''),('Basilico','464','')]: F(n,'o',r,None,a)
F('Crauti','o','647',None); F('Cetriolini sott\'aceto','o','491',None,'cetriolini')
F('Pomodori pelati','o','637',None,'pelati,polpa di pomodoro,pomodori in scatola'); F('Concentrato di pomodoro','o','636',None)
F('Salsa di pomodoro','o','667',None,'sugo al pomodoro,sugo di pomodoro,sugo,salsa al pomodoro'); F('Ragù alla bolognese','o','653',None,'ragu,sugo di carne,ragu di carne')
F('Minestrone','o','671',None)
# dolci
Z={'cucchiaino':5,'cucchiaio':10,'bustina':7}
F('Zucchero','o','470',None,'zucchero bianco',Z); F('Zucchero di canna','o','471',None,'zucchero integrale',Z)
F('Miele','o','472',None,'',{'cucchiaino':10}); F('Marmellata','o','696',None,'confettura',{'cucchiaino':10})
F("Sciroppo d'agave",'o','10536',None); F("Sciroppo d'acero",'o','uSyrups, maple',None)
F('Crema spalmabile alle nocciole e cacao','o','703',None,'nutella,crema di nocciole,crema spalmabile')
F('Cacao amaro','o','581',None,'cacao,cacao in polvere')
F('Cioccolato fondente','o','196',None,'cioccolato nero,cioccolata fondente,fondente')
F('Cioccolato fondente 70-85%','o','uChocolate, dark, 70-85% cacao solids',None,'cioccolato fondente extra,cioccolato fondente 70%,cioccolato fondente 72%,cioccolato fondente 75%,cioccolato fondente 80%,cioccolato fondente 85%')
F('Cioccolato al latte','o','195',None,'cioccolato,cioccolata al latte'); F('Cioccolato bianco','o','197',None)
F('Frollini','o','875',None,'biscotti frollini,biscotti'); F('Savoiardi','o','852',None); F('Panettone','o','202',None)
F('Gelato alla panna (frutta)','o','694',None,'gelato'); F('Sorbetto','o','892',None); F('Barretta di cereali','o','uSnacks, granola bar, chewy, reduced sugar, all flavors',None,'barretta ai cereali,barretta cereali')
F('Proteine del siero in polvere','o','uBeverages, Protein powder whey based',None,'proteine in polvere,whey,proteine whey,proteine del siero,siero proteico')
F('Popcorn','o','424',None)
# salse
F('Ketchup','o','635',None); F('Salsa di soia','o','uSoy sauce made from soy and wheat (shoyu)',None); F('Aceto','o','1693',None)
# bevande
F('Acqua','o','47',None,'acqua naturale,acqua frizzante',{'bicchiere':'200ml'})
F('Caffè senza zucchero','o','994',None,'caffe,espresso,caffe nero,caffe amaro',{'pezzo':'30ml','tazzina':'30ml'})
F('Cappuccino senza zucchero','o','1121',None,'cappuccino')
F('Latte macchiato senza zucchero','o','1184',None,'latte macchiato')
F('Tè senza zucchero','o','803',None,'te,tisana,te verde',{'pezzo':'250ml','tazza':'250ml'})
B={'bicchiere':'200ml','lattina':'330ml'}
F("Succo d'arancia",'o','576',None,"spremuta d'arancia,spremuta",B); F('Succo di mela','o','568',None,'',B); F('Succo di frutta (media)','o','1130',None,'succo di frutta,succo',B)
F('Cola','o','498',None,'coca cola,coca,pepsi',B); F('Cola zero','o','499',None,'coca cola zero,coca zero,pepsi max,coca light',B)
W={'bicchiere':'125ml'}
F('Vino rosso','o','509',None,'vino',W); F('Vino bianco','o','510',None,'',W); F('Prosecco / spumante','o','551',None,'prosecco,spumante,champagne',W)
F('Birra','o','uAlcoholic beverage, beer, all',None,'birra bionda,birra chiara',{'lattina':'330ml'},1.0)
F('Superalcolici 40%','o','646',None,'gin,vodka,rum,whisky,grappa',{'bicchierino':'40ml'})

# ---- ampliamento USDA
MISS=[]
def G(n,g,r,c,al='',u=None,den=None):
    for q in (r,c):
        if q and q[0]=='u' and q[1:] not in U: MISS.append((n,q[1:]));return
    F(n,g,r,c,al,u,den)
u_=lambda x:'u'+x if x else None
for row in """
Amaranto|c|Amaranth grain, uncooked|Amaranth grain, cooked|
Teff|c|Teff, uncooked|Teff, cooked|
Riso selvaggio|c|Wild rice, raw|Wild rice, cooked|
Riso glutinoso (sushi)|c|Rice, white, glutinous, uncooked|Rice, white, glutinous, cooked|riso per sushi,riso glutinoso
Pasta fresca|c|Pasta, fresh-refrigerated, plain|Pasta, fresh-refrigerated, plain, cooked|pasta fresca all'uovo
Pasta senza glutine di mais|c|Pasta, gluten-free, corn, dry|Pasta, gluten-free, corn, cooked|pasta senza glutine,pasta di mais
Spaghetti di soia|c|Noodles, chinese, cellophane or long rice (mung beans), dehydrated||vermicelli di soia
Crusca di grano|o|Wheat bran, crude||crusca
Farina di riso|o|Rice flour, white||
Farina d'avena|o|Oat flour, partially debranned||
Farina di soia|o|Soy flour, full-fat, raw||
Farina di arachidi sgrassata|o|Peanut flour, defatted||farina di arachidi
Tapioca|o|Tapioca, pearl, dry||
Fagioli azuki|l|Beans, adzuki, mature seeds, raw|Beans, adzuki, mature seed, cooked, boiled|azuki
Fagioli navy piccoli bianchi|l|Beans, navy, mature seeds, raw|Beans, navy, mature seeds, cooked, boiled|
Fave secche|l|Broadbeans (fava beans), mature seeds, raw|Broadbeans (fava beans), mature seeds, cooked, boiled, without salt|
Fave fresche|v|Broadbeans, immature seeds, raw|Broadbeans, immature seeds, cooked, boiled, drained|fave
Lupini|l|Lupins, mature seeds, raw|Lupins, mature seeds, cooked, boiled, without salt|
Falafel|o|Falafel, home-prepared||
Miso|o|Miso||
Natto|o|Natto||
Proteine di soia isolate|o|Soy protein isolate||proteine della soia,proteine vegetali della soia
Tahina|o|Seeds, sesame butter, tahini, from raw and stone ground kernels||tahin,tahini,crema di sesamo,salsa tahina
Crema di mandorle|o|Nuts, almond butter, plain, without salt added||burro di mandorle
Crema di anacardi|o|Nuts, cashew butter, plain, without salt added||burro di anacardi
Mandorle pelate|o|Nuts, almonds, blanched||
Pistacchi tostati|o|Nuts, pistachio nuts, dry roasted, without salt added||
Frutta secca mista|o|Nuts, mixed nuts, dry roasted, with peanuts, without salt added||mix di frutta secca,noci miste
Semi di canapa decorticati|o|Seeds, hemp seed, hulled||semi di canapa
Castagne arrostite|o|Nuts, chestnuts, european, roasted||caldarroste
Castagne lesse|o|Nuts, chestnuts, european, boiled and steamed||
Latte di cocco (lattina)|o|Nuts, coconut milk, canned (liquid expressed from grated meat and water)||latte di cocco
Acqua di cocco|o|Nuts, coconut water (liquid from coconuts)|||1
Manzo macinato magro 5%|m|Beef, ground, 95% lean meat / 5% fat, raw|Beef, ground, 95% lean meat / 5% fat, patty, cooked|macinato magro,macinato magro di manzo
Manzo macinato 10%|m|Beef, ground, 90% lean meat / 10% fat, raw|Beef, ground, 90% lean meat / 10% fat, patty, cooked|
Manzo macinato 15%|m|Beef, ground, 85% lean meat / 15% fat, raw|Beef, ground, 85% lean meat / 15% fat, patty, cooked|
Manzo macinato 20%|m|Beef, ground, 80% lean meat / 20% fat, raw|Beef, ground, 80% lean meat / 20% fat, patty, cooked|
Pollo macinato|m|Chicken, ground, raw|Chicken, ground, crumbles, cooked, pan-browned|macinato di pollo
Tacchino macinato|m|Turkey, ground, 93% lean, 7% fat, raw|Turkey, ground, 93% lean, 7% fat, patties|macinato di tacchino,hamburger di tacchino
Sovracoscia di tacchino senza pelle|m|Turkey, retail parts, thigh, meat only, raw|Turkey, retail parts, thigh, meat only, cooked|coscia di tacchino,cosce di tacchino,sovracoscia di tacchino
Fegato di pollo|m|Chicken, liver, all classes, raw|Chicken, liver, all classes, cooked, simmered|fegatini,fegatini di pollo
Anatra senza pelle|m|Duck, domesticated, meat only, raw|Duck, domesticated, meat only, cooked, roasted|anatra,petto d'anatra
Oca senza pelle|m|Goose, domesticated, meat only, raw|Goose, domesticated, meat only, cooked, roasted|oca
Struzzo macinato|m|Ostrich, ground, raw|Ostrich, ground, cooked, pan-broiled|
Struzzo|m|Ostrich, inside leg, raw|Ostrich, inside leg, cooked|bistecca di struzzo
Capra|m|Game meat, goat, raw|Game meat, goat, cooked, roasted|capretto
Pancetta fresca di maiale|m|Pork, fresh, belly, raw||pancia di maiale
Pastrami di manzo|o|Beef, cured, pastrami||pastrami
Affettato di petto di pollo arrosto|o|Chicken breast, oven-roasted, fat-free, sliced||affettato di pollo,arrosto di pollo affettato,petto di pollo affettato
Eglefino|f|Fish, haddock, raw|Fish, haddock, cooked, dry heat|
Pollack d'Alaska|f|Fish, pollock, Alaska, raw|Fish, pollock, Alaska, cooked|pollack,merluzzo d'alaska
Aringa|f|Fish, herring, Atlantic, raw|Fish, herring, Atlantic, cooked, dry heat|aringhe
Aringa affumicata|o|Fish, herring, Atlantic, kippered||
Carpa|f|Fish, carp, raw|Fish, carp, cooked, dry heat|
Anguilla|f|Fish, eel, mixed species, raw|Fish, eel, mixed species, cooked, dry heat|
Cernia|f|Fish, grouper, mixed species, raw|Fish, grouper, mixed species, cooked, dry heat|
Rombo|f|Fish, turbot, european, raw|Fish, turbot, european, cooked, dry heat|filetto di rombo
Tilapia|f|Fish, tilapia, raw|Fish, tilapia, cooked, dry heat|
Dentice (snapper)|f|Fish, snapper, mixed species, raw|Fish, snapper, mixed species, cooked, dry heat|dentice,snapper
Pagello (scup)|f|Fish, scup, raw|Fish, scup, cooked, dry heat|pagello
Cefalo|f|Fish, mullet, striped, raw|Fish, mullet, striped, cooked, dry heat|muggine
Rana pescatrice|f|Fish, monkfish, raw|Fish, monkfish, cooked, dry heat|coda di rospo
Salmone rosso (sockeye)|f|Fish, salmon, sockeye, raw|Fish, salmon, sockeye, cooked, dry heat|salmone sockeye,salmone rosso
Salmone in scatola|o|Fish, salmon, pink, canned, drained solids||
Baccalà secco salato|o|Fish, cod, Atlantic, dried and salted||baccala,stoccafisso
Caviale|o|Fish, caviar, black and red, granular||
Capesante|f|Mollusks, scallop, mixed species, raw|Mollusks, scallop, (bay and sea), cooked, steamed|cappesante,capasanta
Ostriche|f|Mollusks, oyster, Pacific, raw|Mollusks, oyster, Pacific, cooked, moist heat|ostrica
Lumache|f|Mollusks, snail, raw||
Aragosta / astice|f|Crustaceans, lobster, northern, raw|Crustaceans, lobster, northern, cooked, moist heat|aragosta,astice
Granchio|f|Crustaceans, crab, blue, raw|Crustaceans, crab, blue, cooked, moist heat|polpa di granchio
Uovo in camicia|o||Egg, whole, cooked, poached|uova in camicia
Frittata semplice|o||Egg, whole, cooked, omelet|frittata,omelette
Uovo di quaglia|o|Egg, quail, whole, fresh, raw||uova di quaglia
Cheddar|o|Cheese, cheddar|||
Gouda|o|Cheese, gouda|||
Edam|o|Cheese, edam|||edamer
Formaggio di capra fresco|o|Cheese, goat, soft type||caprino,formaggio di capra
Formaggio di capra stagionato|o|Cheese, goat, hard type||
Latte di bufala|o|Milk, indian buffalo, fluid|||1
Yogurt greco alla vaniglia magro|o|Yogurt, Greek, vanilla, nonfat||yogurt greco alla vaniglia
Yogurt greco alla fragola magro|o|Yogurt, Greek, strawberry, nonfat||yogurt greco alla fragola,yogurt greco alla frutta
Kefir|o|Kefir, lowfat, plain, LIFEWAY||kefir bianco,kefir naturale
Panna montata spray|o|Cream, whipped, cream topping, pressurized||panna spray,panna montata
Lime|r|Limes, raw||
Litchi|r|Litchis, raw||lychee
Guava|r|Guavas, common, raw||
Fico d'India|r|Prickly pears, raw||fichi d'india
Platano|r|Plantains, yellow, raw|Plantains, yellow, baked|
Cranberry disidratati|o|Cranberries, dried, sweetened||mirtilli rossi secchi,cranberry
Mango disidratato|o|Mango, dried, sweetened||mango secco
Bacche di goji|o|Goji berries, dried||goji
Ananas sciroppato nel succo|o|Pineapple, canned, juice pack, solids and liquids||ananas in scatola
Purea di mela senza zucchero|o|Applesauce, canned, unsweetened, without added ascorbic acid||purea di mela,mela frullata
Zucca butternut|v|Squash, winter, butternut, raw|Squash, winter, butternut, cooked, baked|butternut
Cime di senape|v|Mustard greens, raw|Mustard greens, cooked, boiled, drained, without salt|
Rape|v|Turnips, raw|Turnips, cooked, boiled, drained, without salt|rapa
Pastinaca|v|Parsnips, raw|Parsnips, cooked, boiled, drained, without salt|
Tarassaco|v|Dandelion greens, raw|Dandelion greens, cooked, boiled, drained, without salt|
Okra|v|Okra, raw|Okra, cooked, boiled, drained, without salt|
Manioca|v|Cassava, raw||cassava,yuca
Topinambur|o|Jerusalem-artichokes, raw||
Peperone giallo|v|Peppers, sweet, yellow, raw||peperoni gialli
Peperoncino rosso|o|Peppers, hot chili, red, raw||peperoncino,peperoncini
Cipollotto|o|Onions, spring or scallions, raw||cipollotti
Scalogno|o|Shallots, raw||
Zenzero|o|Ginger root, raw||
Funghi shiitake|v|Mushrooms, shiitake, raw|Mushrooms, shiitake, cooked, without salt|shiitake
Funghi pleurotus|v|Mushrooms, oyster, raw||pleurotus,funghi orecchioni
Pomodori secchi|o|Tomatoes, sun-dried||
Pomodori secchi sott'olio|o|Tomatoes, sun-dried, packed in oil, drained||
Alga wakame|o|Seaweed, wakame, raw||wakame
Alga nori|o|Seaweed, laver, raw||nori
Spirulina|o|Seaweed, spirulina, dried||
Germogli di bambù|o|Bamboo shoots, canned, drained solids||bambu
Pane ai cereali|o|Bread, multi-grain||pane multicereali,pane ai 5 cereali
Pane proteico|o|Bread, protein||
Pane naan|o|Bread, naan, plain, refrigerated||naan
Pane chapati|o|Bread, chapati or roti, plain||chapati,roti
Grissini|o|Bread, sticks, plain||grissino
Bagel|o|Bagels, plain, with calcium propionate||
Pane senza glutine|o|Bread, gluten-free, white, made with tapioca starch and brown rice flour||
Tortilla integrale|o|Tortillas, ready-to-bake or -fry, whole wheat||
Pancake|o|Pancakes, plain||pancakes
Waffle|o|Waffles, plain||waffles
Muffin ai mirtilli|o|Muffins, blueberry||muffin
Ciambella fritta glassata|o|Doughnuts, cake-type, plain, sugared or glazed||donut,ciambella
Biscotti secchi (tipo Marie)|o|Cookies, Marie biscuit||biscotti secchi
Biscotti con gocce di cioccolato|o|Cookies, chocolate chip, higher fat||cookies
Cheesecake|o|Cake, cheesecake||
Budino di riso|o|Puddings, rice||
Barretta muesli dura|o|Snacks, granola bars, hard, plain||barretta muesli,barretta di muesli
Gelato alla vaniglia|o|Ice creams, vanilla||
Gelato al cioccolato|o|Ice creams, chocolate||
Senape|o|Mustard, prepared, yellow|||
Salsa barbecue|o|Sauce, barbecue||salsa bbq,bbq
Salsa teriyaki|o|Sauce, teriyaki, ready-to-serve||teriyaki
Salsa sriracha|o|Sauce, hot chile, sriracha||sriracha
Salsa hoisin|o|Sauce, hoisin, ready-to-serve||
Salsa Caesar|o|Salad dressing, caesar dressing||caesar
Salsiccia italiana di maiale|m|Sausage, Italian, pork, mild, raw|Sausage, Italian, pork, mild, cooked|
Salsa messicana|o|Sauce, salsa, ready-to-serve||salsa piccante messicana
Tabasco|o|Sauce, ready-to-serve, pepper, TABASCO||
Aceto balsamico|o|Vinegar, balsamic||glassa balsamica
Aceto di mele|o|Vinegar, cider||
Capperi|o|Capers, canned||
Latte di avena|o|||
Energy drink|o|Beverages, Energy drink, RED BULL||red bull,redbull||1
Energy drink senza zucchero|o|Beverages, Energy drink, RED BULL, sugar free, with added caffeine||red bull zero,red bull senza zucchero,monster zero||1
Birra leggera|o|Alcoholic beverage, beer, light||birra light||1
Vino rosé|o|Alcoholic beverages, wine, rose||rosato,vino rosato||1
Hamburger vegetale|o|Veggie burgers or soyburgers, unprepared||burger vegetale,veggie burger
Sushi: riso cotto condito|o|||
Avena istantanea|o|Cereals, oats, instant, plain, dry||avena instantanea,fiocchi d'avena istantanei,avena solubile,porridge istantaneo
Porridge d'avena con acqua|o||Cereals, oats, regular and quick, cooked with water, without salt|porridge,porridge con acqua,avena cotta
Avena istantanea zuccherata|o|Cereals, oats, instant, maple and brown sugar, dry||porridge zuccherato
Strudel di mele|o|Strudel, apple||strudel,apfelstrudel
Weetabix|o|Cereals ready-to-eat, WEETABIX whole grain cereal||biscotti di frumento integrale
Riso soffiato|o|Cereals ready-to-eat, rice, puffed||
Frumento soffiato|o|Cereals ready-to-eat, wheat, puffed||grano soffiato
Cereali al cioccolato|o|Cereals ready-to-eat, chocolate-flavored frosted puffed corn||palline al cioccolato
Germe di grano tostato|o|Cereals ready-to-eat, wheat germ, toasted, plain||
Pane alla banana|o|Bread, banana, made with margarine||banana bread
Pane all'uvetta|o|Bread, raisin||pane con uvetta,pane alle uvette
Pane all'uovo|o|Bread, egg||challah
Pane pita integrale|o|Bread, pita, whole-wheat||pita integrale
Pane naan integrale|o|Bread, naan, whole wheat, refrigerated||
Pane tostato bianco|o|Bread, white, toasted||pane tostato
Pane tostato integrale|o|Bread, wheat, toasted||
Cornetto al formaggio|o|Croissants, cheese||croissant al formaggio
Cornetto alle mele|o|Croissants, apple||croissant alle mele
Danese alla cannella|o|Danish pastry, cinnamon||girella alla cannella,cinnamon roll
Danese alla frutta|o|Danish pastry, raspberry||
Pasta fillo|o|Phyllo dough||pasta phyllo
Pasta sfoglia pronta|o|Puff pastry, frozen, ready-to-bake|Puff pastry, frozen, ready-to-bake, baked|pasta sfoglia
Torta al cioccolato|o|Cake, chocolate, prepared from recipe without frosting||
Torta al cioccolato glassata|o|Cake, chocolate, commercially prepared with chocolate frosting, in-store bakery||
Torta paradiso / bianca|o|Cake, white, prepared from recipe without frosting||torta bianca
Torta allo yogurt o margherita|o|Cake, yellow, prepared from recipe without frosting||torta margherita,torta soffice
Plumcake al burro|o|Cake, pound, butter||plumcake,plum cake,quattro quarti
Torta all'ananas rovesciata|o|Cake, pineapple upside-down||torta all'ananas
Pan di zenzero (dolce)|o|Cake, gingerbread||gingerbread
Crumble di mele (dolce)|o|Desserts, apple crisp, prepared-from-recipe||crumble
Crostata di mele (apple pie)|o|Pie, Dutch Apple||apple pie
Torta meringata al limone|o|Pie, lemon meringue||
Torta di zucca|o|Pie, pumpkin||pumpkin pie
Torta alle noci pecan|o|Pie, pecan||pecan pie
Crème caramel|o|Desserts, flan, caramel custard, prepared-from-recipe||creme caramel,flan
Crema pasticcera cotta al forno|o|Desserts, egg custard, baked, prepared-from-recipe||
Mousse al cioccolato|o|Desserts, mousse, chocolate, prepared-from-recipe||
Bignè alla crema glassato|o|Cream puff, eclair, custard or cream filled, iced||bigne,bignè,eclair,profiterole,profiteroles,bigne alla crema
Muffin alla crusca d'avena|o|Muffins, oat bran||
Muffin semplice|o|Muffins, plain, made with low fat (2%) milk||
Brownie|o|Cookies, fudge, cake-type||
Biscotti al burro|o|Cookies, butter||
Biscotti d'avena|o|Cookies, oatmeal||biscotti all'avena
Biscotti d'avena con uvetta|o|Cookies, oatmeal, with raisins||
Biscotti integrali tipo digestive|o|Cookies, graham crackers, plain or honey||digestive,biscotti digestive,biscotti integrali,biscotti graham
Biscotti digestive ricoperti al cioccolato|o|Cookies, graham crackers, chocolate-coated||digestive al cioccolato
Biscotti al cacao farciti alla crema (tipo Oreo)|o|Cookies, chocolate sandwich, with creme filling||oreo,biscotti oreo
Biscotti farciti alla vaniglia|o|Cookies, vanilla sandwich with creme filling||
Wafer farciti|o|Cookies, sugar wafers with creme filling||wafer,wafers
Wafer ricoperti al cioccolato|o|Cookies, sugar wafer, chocolate-covered||
Biscotti al burro di arachidi|o|Cookies, peanut butter||
Biscotti allo zenzero|o|Cookies, gingersnaps||
Biscotti al cocco (macaroon)|o|Cookies, coconut macaroon||macaroon
Marshmallow|o|Candies, marshmallows||marshmallows
Caramelle gelée|o|Candies, gumdrops, starch jelly pieces||gelee,gelatine di frutta
Caramelle dure senza zucchero|o|Candies, hard, dietetic or low calorie (sorbitol)||caramelle senza zucchero
Mou (caramella morbida al caramello)|o|Candies, caramels||caramella mou,caramelle mou
Torrone alle mandorle|o|Candies, nougat, with almonds||torrone
Croccante al sesamo|o|Candies, sesame crunch||
Halva|o|Candies, halavah, plain||halva di sesamo
Tartufo al cioccolato (dolce)|o|Candies, truffles, prepared-from-recipe||tartufi al cioccolato,cioccolatini
Confetti alle mandorle|o|Candies, sugar-coated almonds||confetti
Arachidi al cioccolato|o|Candies, milk chocolate coated peanuts||
M&M's|o|Candies, MARS SNACKFOOD US, M&M's Milk Chocolate Candies||emmeemms,m&m
M&M's alle arachidi|o|Candies, MARS SNACKFOOD US, M&M's Peanut Chocolate Candies||
Kit Kat|o|Candies, KIT KAT Wafer Bar||kitkat
Twix|o|Candies, MARS SNACKFOOD US, TWIX Caramel Cookie Bars||
Snickers|o|Candies, MARS SNACKFOOD US, SNICKERS Bar||
Barretta al cocco e cioccolato (tipo Bounty)|o|Candies, MOUNDS Candy Bar||bounty
Toblerone|o|Candies, TOBLERONE, milk chocolate with honey and almond nougat||
After Eight|o|Candies, NESTLE, AFTER EIGHT Mints||
Gelato alla fragola|o|Ice creams, strawberry||
Gelato alla vaniglia light|o|Ice creams, vanilla, light||gelato light
Yogurt gelato alla vaniglia|o|Frozen yogurts, vanilla, soft-serve||frozen yogurt
Yogurt gelato al cioccolato|o|Frozen yogurts, chocolate||
Stecco gelato ricoperto di cioccolato|o|Ice cream, bar or stick, chocolate covered||stecco ricoperto,gelato ricoperto,magnum
Cono gelato confezionato|o|Ice cream sundae cone||cono gelato,cornetto gelato
Cialda per gelato|o|Ice cream cones, cake or wafer-type||cono di cialda
Biscotto gelato|o|Ice cream sandwich||
Budino alla vaniglia pronto|o|Puddings, vanilla||
Budino al cioccolato pronto|o|Puddings, chocolate||
Gelatina dolce pronta|o|Gelatin desserts, dry mix, prepared with water||gelatina,gelatina di frutta
Marmellata senza zuccheri aggiunti|o|Jams, preserves, marmalades, sweetened with fruit juice||composta di frutta,marmellata senza zucchero
Hamburger nel panino con salse|o|Fast foods, hamburger, single, regular patty, with condiments||panino con hamburger,hamburger nel panino
Cheeseburger|o|Fast foods, cheeseburger, single, regular patty, with condiments||panino cheeseburger
Doppio cheeseburger|o|Fast foods, cheeseburger, double, regular patty, with condiments||double cheeseburger
Panino con pollo croccante|o|Fast foods, chicken fillet sandwich, plain with pickles||chicken burger,panino al pollo fritto
Panino con pesce fritto|o|Fast foods, fish sandwich, with tartar sauce||fish burger
Bocconcini di pollo fritti|o|Fast foods, chicken, breaded and fried, boneless pieces, plain||nuggets,chicken nuggets,crocchette di pollo,nuggets di pollo
Strisce di pollo impanate|o|Fast foods, chicken tenders||chicken tenders
Piadina/wrap con pollo alla griglia|o|Fast foods, grilled chicken in tortilla, with lettuce, cheese, and ranch sauce||wrap di pollo,piadina con pollo,wrap con pollo
Piadina/wrap con pollo croccante|o|Fast foods, crispy chicken in tortilla, with lettuce, cheese, and ranch sauce||
Patatine fritte fast food|o|Fast foods, potato, french fried in vegetable oil||
Anelli di cipolla fritti|o|Fast foods, onion rings, breaded and fried||onion rings,anelli di cipolla
Burrito con fagioli e carne|o|Fast foods, burrito, with beans and beef||burrito,burritos
Burrito con fagioli e formaggio|o|Fast foods, burrito, with beans and cheese||
Taco con carne e formaggio|o|Fast foods, taco with beef, cheese and lettuce, hard shell||taco,tacos
Taco messicano con carne di pollo|o|Fast foods, taco with chicken, lettuce and cheese, soft||
Quesadilla con pollo|o|Fast foods, quesadilla, with chicken||quesadilla
Nachos con formaggio|o|Fast foods, nachos, with cheese||nachos
Gamberi fritti impanati|o|Fast foods, shrimp, breaded and fried||gamberi fritti
Frullato fragola e banana con yogurt|o|Fast foods, strawberry banana smoothie made with ice and low-fat yogurt||smoothie
Frullato di gelato alla vaniglia|o|Milk shakes, thick vanilla||milkshake,frappe
Frullato di gelato al cioccolato|o|Milk shakes, thick chocolate||frappe al cioccolato
Involtini primavera alle verdure|o|Egg rolls, vegetable, frozen, prepared||involtini primavera,involtino primavera
Noodles istantanei secchi|o|Soup, ramen noodle, any flavor, dry||ramen,ramen istantaneo
Polpette surgelate|o|Meatballs, frozen, Italian style||polpette,polpetta
Polpette vegetali|o|Meatballs, meatless||
Zuppa di pollo e noodles|o|Soup, chicken noodle, canned, prepared with equal volume water||zuppa di pollo,brodo di pollo con pasta
Zuppa di verdure|o|Soup, vegetable beef, canned, prepared with equal volume water||
Zuppa di lenticchie con prosciutto|o|Soup, lentil with ham, canned, ready-to-serve||zuppa di lenticchie
Pesto pronto|o|Sauce, pesto, ready-to-serve, refrigerated||
Salsa al formaggio|o|Cheese sauce||
Wurstel di pollo|o|Frankfurter, chicken||
Wurstel di tacchino|o|Frankfurter, turkey||
Wurstel di maiale|o|Frankfurter, pork||
Wurstel vegetale|o|Frankfurter, meatless||wurstel vegetali
Bacon di tacchino|o|Bacon, turkey, unprepared|Bacon, turkey, microwaved|
Pollo in scatola|o|Chicken, canned, no broth||
Pollo intero senza pelle|m|Chicken, meat only, raw|Chicken, meat only, cooked, roasted|
Ali di pollo senza pelle|m|Chicken, wing, meat only, raw|Chicken, wing, meat only, cooked, roasted|
Ventrigli di pollo|m|Chicken, gizzard, all classes, raw|Chicken, gizzard, all classes, cooked, simmered|
Cuori di pollo|m|Chicken, heart, all classes, raw|Chicken, heart, all classes, cooked, simmered|
Albume in polvere|o|Egg, white, dried, powder, stabilized||albume disidratato
Uovo d'anatra|o|Egg, duck, whole, fresh, raw||
Mozzarella light|o|Cheese, mozzarella, nonfat||
Mozzarella parzialmente scremata|o|Cheese, mozzarella, part skim milk||
Fiocchi di latte magri 1%|o|Cheese, cottage, lowfat, 1% milkfat||cottage cheese magro,fiocchi di latte light
Formaggio spalmabile magro|o|Cheese, cream, fat free||philadelphia light,formaggio spalmabile light
Latte magro in polvere|o|Milk, dry, nonfat, without added vitamin A and vitamin D||
Latte al cioccolato|o|Milk, chocolate, fluid, commercial, whole||latte al cacao|1
Cioccolata calda con latte|o|Milk, chocolate beverage, hot cocoa, homemade||cioccolata calda|1
Yogurt alla vaniglia magro|o|Yogurt, vanilla, low fat.||
Mandorle tostate senza sale|o|Nuts, almonds, dry roasted, without salt added||mandorle tostate
Anacardi tostati|o|Nuts, cashew nuts, dry roasted, without salt added||
Nocciole tostate|o|Nuts, hazelnuts or filberts, dry roasted, without salt added||
Noci macadamia tostate|o|Nuts, macadamia nuts, dry roasted, without salt added||
Noci pecan tostate|o|Nuts, pecans, dry roasted, without salt added||
Crema di cocco|o|Nuts, coconut cream, raw (liquid expressed from grated meat)||
Olive verdi in salamoia|o|Olives, pickled, canned or bottled, green||
Cetriolini agrodolci|o|Pickles, cucumber, sweet||
Chips di patate light|o|Potato chips, without salt, reduced fat||
Farina di patate|o|Potato flour||
Patate al forno con buccia|o||Potatoes, baked, flesh and skin, without salt|patate al cartoccio
Lampuga|f|Fish, mahimahi, raw||mahi mahi
Scorfano|f|Fish, rockfish, Pacific, mixed species, raw|Fish, rockfish, Pacific, mixed species, cooked|
Squalo / palombo|f|Fish, shark, mixed species, raw||palombo
Ricciola|f|Fish, yellowtail, mixed species, raw|Fish, yellowtail, mixed species, cooked, dry heat|
Storione|f|Fish, sturgeon, mixed species, raw|Fish, sturgeon, mixed species, cooked, dry heat|
Uova di pesce|o|Fish, roe, mixed species, raw||bottarga fresca
Aringa marinata|o|Fish, herring, Atlantic, pickled||
Insalata di tonno con maionese|o|Fish, tuna salad||
Sardine al pomodoro|o|Fish, sardine, Pacific, canned in tomato sauce, drained solids with bone||
Mele disidratate|o|Apples, dried, sulfured, uncooked||
Mela Granny Smith|r|Apples, raw, granny smith, with skin||mela verde
Mela Golden|r|Apples, raw, golden delicious, with skin||mela golden delicious
Mela Fuji|r|Apples, raw, fuji, with skin||
Mela Gala|r|Apples, raw, gala, with skin||mela royal gala
Amarene fresche|r|Cherries, sour, red, raw||visciole
Pasta agli spinaci fresca|c|Pasta, fresh-refrigerated, spinach|Pasta, fresh-refrigerated, spinach, cooked|pasta verde
Limonata pronta|o|Beverages, lemonade, frozen concentrate, pink, prepared with water|||1
Sprite|o|Beverages, carbonated, SPRITE, lemon-lime, without caffeine||gassosa|1
Aranciata|o|Beverages, carbonated, orange||fanta|1
Acqua tonica|o|Beverages, carbonated, tonic water||tonica|1
Energy drink Monster|o|Beverages, Energy Drink, Monster, fortified with vitamins C, B2|||1
Bevanda sportiva (tipo Gatorade)|o|Beverages, COCA-COLA, POWERADE, lemon-lime flavored, ready-to-drink||gatorade,powerade,bevanda sportiva,integratore salino|1
Tè freddo al limone zuccherato|o|Beverages, ARIZONA, tea, ready-to-drink, lemon||te al limone|1
Latte di mandorla dolce alla vaniglia|o|Beverages, almond milk, sweetened, vanilla flavor, ready-to-drink||latte di mandorla zuccherato|1
Latte di mandorla al cioccolato|o|Beverages, almond milk, chocolate, ready-to-drink|||1
Succo di aloe vera|o|Beverages, aloe vera juice drink, fortified with Vitamin C|||1
Succo di mirtillo rosso zuccherato|o|Beverages, Cranberry juice cocktail||succo di cranberry|1
Vino analcolico|o|Beverages, Wine, non-alcoholic|||1
Birra forte|o|Alcoholic beverages, beer, higher alcohol||birra doppio malto|1
Sake|o|Alcoholic beverage, rice (sake)|||1
Piña colada|o|Alcoholic beverage, pina colada, prepared-from-recipe||pina colada|1
Liquore al caffè|o|Alcoholic beverage, liqueur, coffee, 53 proof|||1
Vino dolce da dessert|o|Alcoholic beverage, wine, dessert, sweet||passito,vin santo|1
Proteine isolate del siero|o|Beverages, Whey protein powder isolate||whey isolate,proteine isolate,isolate
Proteine della soia in polvere|o|Beverages, Protein powder soy based||proteine vegane in polvere
Crackers di segale|o|Crackers, crispbread, rye||pane croccante di segale,wasa
Cracker integrali|o|Crackers, whole-wheat||crackers integrali
Cracker multicereali|o|Crackers, multigrain||
Cracker al formaggio|o|Crackers, cheese||
Cracker senza glutine ai semi|o|Crackers, gluten-free, multi-seeded and multigrain||cracker senza glutine
Pane azzimo|o|Crackers, matzo, plain||matzo
Gallette di mais|o|Snacks, corn cakes||galletta di mais
Bretzel croccanti salati|o|Snacks, pretzels, hard, plain, salted||pretzel,bretzel
Popcorn senza olio|o|Snacks, popcorn, air-popped||popcorn ad aria
Popcorn all'olio|o|Snacks, popcorn, oil-popped, microwave, regular flavor||popcorn da cinema,popcorn al microonde
Popcorn al caramello|o|Snacks, popcorn, caramel-coated, without peanuts||
Chips di tortilla di mais|o|Snacks, tortilla chips, plain, white corn, salted||tortilla chips
Mix di frutta secca e uvetta|o|Snacks, trail mix||trail mix
Chips di patata dolce|o|Snacks, sweet potato chips, unsalted||
Pane per hamburger|o|Rolls, hamburger or hotdog, plain||bun,panino per hot dog
Pane per hamburger integrale|o|Rolls, hamburger or hot dog, wheat/cracked wheat||
Pane ciabatta tipo francese|o|Bread, french or vienna||ciabatta,pane francese
Lievito per dolci|o|Leavening agents, baking powder, double-acting, straight phosphate||lievito istantaneo
Dolcificante aspartame in polvere|o|Sweeteners, tabletop, aspartame, EQUAL, packets||dolcificante
Zucchero a velo|o|Sugars, powdered||
Tofu fritto|o|Tofu, fried||
Tofu compatto|o|Tofu, extra firm, prepared with nigari||
Farina di ceci|o|Chickpea flour (besan)||besan
Farina di grano saraceno integrale|o|Buckwheat flour, whole-groat||
Lasagne al ragù (ristorante)|o|Restaurant, Italian, lasagna with meat||lasagne,lasagna,lasagne al forno,lasagne al ragù,pasta al forno
Spaghetti al ragù (piatto pronto)|o||Restaurant, Italian, spaghetti with meat sauce|pasta al ragù,spaghetti al ragù,spaghetti alla bolognese,pasta alla bolognese
Spaghetti al pomodoro (piatto pronto)|o||Restaurant, Italian, spaghetti with pomodoro sauce (no meat)|pasta al pomodoro,spaghetti al pomodoro,pasta al sugo
Ravioli di formaggio al pomodoro (piatto pronto)|o||Restaurant, Italian, cheese ravioli with marinara sauce|ravioli,ravioli al pomodoro
Spaghetti con polpette (piatto pronto)|o||Restaurant, family style, spaghetti and meatballs|spaghetti con polpette
Bastoncini di mozzarella fritti|o|Restaurant, family style, fried mozzarella sticks||mozzarelline fritte,mozzarella fritta
Riso alla cantonese senza carne|o||Restaurant, Chinese, fried rice, without meat|riso alla cantonese,riso cantonese,riso fritto
Pollo in agrodolce (cinese)|o||Restaurant, Chinese, sweet and sour chicken|pollo in agrodolce
Pollo al limone (cinese)|o||Restaurant, Chinese, lemon chicken|
Pollo kung pao (cinese)|o||Restaurant, Chinese, kung pao chicken|pollo kung pao,pollo alle arachidi
Pollo con verdure (cinese)|o||Restaurant, Chinese, chicken and vegetables|
Maiale in agrodolce (cinese)|o||Restaurant, Chinese, sweet and sour pork|maiale in agrodolce
Manzo con verdure (cinese)|o||Restaurant, Chinese, beef and vegetables|
Noodles con verdure (cinese)|o||Restaurant, Chinese, vegetable lo mein, without meat|noodles saltati
Chips di banana|o|Snacks, banana chips||
Lievito di birra fresco|o|Leavening agents, yeast, baker's, compressed||lievito fresco
Zuppa di fagioli neri|o|Soup, black bean, canned, prepared with equal volume water||
Dolcificante sucralosio|o|Sweeteners, tabletop, sucralose, SPLENDA packets||sucralosio
""".strip().split('\n')+[r for r in open(QUI+'nuovi.txt',encoding='utf-8').read().split('\n') if r.strip()]:
    p=(row.split('|')+['']*7)[:7]
    if not p[2] and not p[3]: continue
    al=','.join(x for x in p[4:] if x and x!='1'); den=1.0 if '1' in p[4:] else None
    G(p[0],p[1],u_(p[2]),u_(p[3]),al,{'fetta':50} if p[0] in('Pane ai cereali','Pane proteico','Pane senza glutine') else None,den)
for n,q in MISS: print('MANCA',n,'|',q)
F('Formaggio stagionato (media)','o','1193',None,'formaggio')
F('Pesce (media)','f','1098','13345','pesce')
F('Frutta (media)','r','1123','1124','frutta')
F('Verdura (media)','o','1152',None,'verdura,verdure')
# nome semplice e dettaglio per i cibi generici; l'id resta quello di prima
BASE={'Pasta di semola':('Pasta','normale, di semola'),'Riso bianco':('Riso','bianco'),'Pane bianco':('Pane','bianco, comune'),'Latte intero':('Latte','intero'),
'Yogurt bianco intero':('Yogurt','bianco intero'),"Olio extravergine d'oliva":("Olio d'oliva",'extravergine'),'Uovo intero':('Uovo','intero'),'Pizza margherita':('Pizza','margherita'),
'Manzo (media dei tagli)':('Manzo','media dei tagli'),'Vitello (media dei tagli)':('Vitello','media dei tagli'),'Maiale (media dei tagli)':('Maiale','media dei tagli'),'Agnello (media dei tagli)':('Agnello','media dei tagli'),
"Salmone d'allevamento":('Salmone',"d'allevamento"),'Insalata mista (lattughe)':('Insalata','verde, media delle lattughe'),'Funghi champignon':('Funghi','champignon'),'Peperone rosso':('Peperone','rosso'),
'Farina bianca':('Farina','bianca, di grano'),'Caffè senza zucchero':('Caffè','senza zucchero'),'Tè senza zucchero':('Tè','senza zucchero'),'Cappuccino senza zucchero':('Cappuccino','senza zucchero'),
'Gelato alla panna (frutta)':('Gelato','alla panna, gusto frutta'),'Farro (spelta)':('Farro','spelta'),'Proteine del siero in polvere':('Proteine in polvere','whey, dal siero'),
'Formaggio stagionato (media)':('Formaggio','media, stagionati'),'Pesce (media)':('Pesce','media'),'Frutta (media)':('Frutta','media'),'Verdura (media)':('Verdura','media, a crudo'),
'Ricotta di latte intero':('Ricotta','di latte intero'),'Branzino (spigola)':('Branzino','spigola'),'Merluzzo':('Merluzzo','bianco'),'Cavolo cappuccio bianco':('Cavolo cappuccio','bianco'),'Manzo macinato':('Carne macinata','di manzo'),'Salsiccia di maiale':('Salsiccia','di maiale')}
SEMPLICI='Petto di pollo;Petto di tacchino;Patate;Pomodori;Zucchine;Carote;Mela;Banana;Pera;Arancia;Parmigiano;Mozzarella;Burro;Zucchero;Miele;Marmellata;Ceci;Lenticchie;Fagioli;Piselli;Polenta;Prosciutto cotto;Prosciutto crudo;Bresaola;Salame;Mandorle;Noci;Avocado;Birra;Vino rosso;Tonno al naturale, sgocciolato;Gamberi;Cracker;Frollini;Cioccolato al latte;Panna fresca;Olive verdi;Spinaci;Broccoli;Cipolla;Mais in scatola;Salsa di pomodoro;Acqua;Cornetto al burro;Bistecca di manzo;Albume;Succo di frutta (media);Quinoa;Couscous;Fette biscottate;Barretta di cereali;Yogurt greco magro 0%'.split(';')
CERCA={'Petto di pollo':'pollo','Tonno al naturale, sgocciolato':'tonno','Prosciutto cotto':'prosciutto','Frollini':'biscotti','Yogurt greco magro 0%':'yogurt greco','Bistecca di manzo':'bistecca'}
# ---- costruzione
foods=[];used=set(['756'])  # 'Tonno' generico crudo: confondeva con quello in scatola
for i,(n,g,r,c,al,u,den) in enumerate(C):
    e={'n':n,'g':g}
    for k,s in (('r',r),('c',c)):
        if s:
            q=get(s); used.add(s); e[k]=q['v']; e[k+'s']=[q['src'],q['n']]
            d=q['d'] or den
            if d: e['d']=d
    if al: e['a']=al
    if u: e['u']=u
    e['id']='x'+re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',n).encode('ascii','ignore').decode().lower()).strip('-')
    foods.append(e)
# resto della banca dati svizzera, abbinando crudo/cotto con lo stesso nome base
COOK=r"(,?\s*(al vapore|alla griglia|cotto al forno|cotta al forno|arrosta al forno|arrostit[oa]|arrosto|bollit[oa]|brasat[oa]|stufat[oa]|cott[oaie]|in acqua salata|riscaldat[oa]|ben cotta|cottura media|cottura al sangue|bollito))"
def clean(n):
    n=re.sub(r'\s*\((senza aggi?unta|senza agg|sale non|senza agigunta)[^)]*\)?','',n); n=n.replace('"','')
    return re.sub(r'\s+',' ',n).strip(' ,')
base={}
for k,x in S.items():
    if k in used: continue
    n=clean(x['n'])
    raw=bool(re.search(r'\b(crud[oaie]|secc[oa]|secchi|secche|fresc[oa])\b',n)); ck=bool(re.search(COOK,' '+n)) and not raw
    key=n
    if x['cat'].split('/')[0] in('Carne','Pesce','Verdura','Frutta','Cereali, legumi e patate','Uova') or raw or ck:
        pass
    st='r' if re.search(r'\bcrud[oaie]\b',n) else 'c' if ck else ''
    disp=n
    if st=='r': disp=re.sub(r',?\s*\bcrud[oaie]\b','',n).strip(' ,'); 
    base.setdefault((disp),{})
    slot=st or 'r'
    if slot in base[disp]: disp=n; base.setdefault(disp,{})
    base[disp][slot]=x; base[disp]['st']=st; base[disp]['id']='s'+k
# altri modi di chiamare le voci svizzere (inizio del nome: alias)
ALIAS_CH={'Bombolone farcito':['bombolone','krapfen','bomboloni'],'Torta di mele, cotta nel forno (pasta per torta)':['torta di mele','crostata di mele'],'Torta di frutta, cotta nel forno, pasta frolla dolce':['crostata di frutta','crostata','crostata alla frutta'],
'Kebab in schiacciata':['kebab','doner kebab','piadina kebab','panino kebab'],'Cannelloni con carne':['cannelloni','cannelloni di carne'],'Cannelloni con ricotta':['cannelloni ricotta e spinaci'],'Crêpes al naturale':['crepes','crepe','crêpe'],'Crêpes alla Nutella':['crepes alla nutella','crepe alla nutella'],
'Risotto senza formaggio':['risotto','risotto in bianco'],'Risotto ai funghi':['risotto ai funghi','risotto funghi'],'Pizza Calzone':['calzone'],'Amaretti (biscotti':['amaretti'],'Salsa Béchamel':['besciamella'],'Zuppa gulasch':['goulash','gulasch'],'Limonata con aromi':['limonata'],
'Té freddo, zuccherato':['tè freddo','te freddo','the freddo','tè freddo al limone','estathe'],'Brodo di verdura':['brodo vegetale','brodo'],'Formaggio Camembert, grasso':['camembert'],'Formaggio Brie, alla panna':['brie'],'Lievito di birra, secco':['lievito','lievito secco'],'Caramella dura':['caramelle','caramelle dure'],
'Caramella gommosa':['gommose','caramelle gommose','orsetti gommosi'],'Salatini tipo sils':['salatini bretzel'],'Insalata di pasta con salsa italiana':['insalata di pasta','pasta fredda'],'Birchermüesli':['muesli','bircher'],'Ciambellone al cioccolato':['ciambellone al cioccolato'],"Ciambellone a la nonna":['ciambellone'],
'Polpettone, cotto':['polpettone'],'Panna semigrassa, UHT':['panna da cucina light'],'Crema alla vaniglia, cotta':['crema pasticcera'],'Lasagne di verdura':['lasagne vegetariane','lasagne alle verdure'],'Zuppa al pomodoro':['zuppa di pomodoro','vellutata di pomodoro'],'Tomino':['tomini'],'Uovo strapazzato al formaggio':['uova strapazzate al formaggio'],'Uovo strapazzato al prosciutto':['uova strapazzate al prosciutto'],
'Sandwich (baguette) al prosciutto':['panino al prosciutto'],'Sandwich (baguette) con salame':['panino al salame'],'Sandwich (baguette) con mozzarella':['panino con mozzarella','panino caprese'],'Sandwich (Baguette) al formaggio':['panino al formaggio'],'Hot Dog in pane':['hot dog'],'Scaloppina di vitello, cotta':['scaloppina di vitello'],'Vitello tonnato con':['vitello tonnato']}
presi={a.lower() for f in foods for a in [f['n']]+f.get('a',[])};trovati=set()
have={f['n'].lower() for f in foods}
for n,b in base.items():
    x=b.get('r') or b.get('c'); 
    if n.lower() in have: n+=' (CH)'
    e={'n':n,'g':'z','id':b['id']}
    s=b['st']; k='c' if s=='c' else 'r'; e[k]=x['v']; e[k+'s']=['CH',x['n']]
    if s=='r': e['only']=1
    if x['d']: e['d']=x['d']
    if x['syn']: e['a']=x['syn']
    for q,l in ALIAS_CH.items():
        if n.startswith(q) and q not in trovati: trovati.add(q); e['a']=e.get('a',[])+[a for a in l if a.lower() not in presi]
    foods.append(e)
print('ALIAS NON TROVATI',set(ALIAS_CH)-trovati) if set(ALIAS_CH)-trovati else None
ids=[f['id'] for f in foods]; assert len(ids)==len(set(ids)),[i for i in ids if ids.count(i)>1]
old=set()
for f in foods[:len(C)]:
    o=f['n']
    if o in BASE:
        f['n'],f['s']=BASE[o]; f['a']=[x for x in [o]+f.get('a',[]) if x.lower()!=f['n'].lower()]; f['b']=1; old.add(o)
    if o in SEMPLICI: f['b']=1; old.add(o)
    if o in CERCA: f['p']=CERCA[o]
assert not (set(BASE)|set(SEMPLICI))-old,(set(BASE)|set(SEMPLICI))-old
al={}
for f in foods[:len(C)]:
    for a in [f['n'].lower()]+f.get('a',[]):
        if a in al and al[a]!=f['n']: print('ALIAS DOPPIO',a,al[a],f['n'])
        al[a]=f['n']
# piatti pronti: valori calcolati dagli ingredienti, mai scritti a mano
ORD=foods[:len(C)]+foods[len(C):]; byid={f['id']:f for f in foods}; R_={}
NOMI_USATI={a.lower() for f in foods for a in [f['n']]+f.get('a',[])}
def slug(n): return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',n.lower()).encode('ascii','ignore').decode()).strip('-')
def trova(t):
    t=t.strip(); st=None
    if t.startswith('='): f=R_[t[1:]]; return f,'r'
    if t[-2:] in(':r',':c'): st=t[-1]; t=t[:-2]
    if t.startswith('@'): f=next(f for f in foods if f['n'].lower().startswith(t[1:]))
    else: f=byid['x'+t]
    k=st or('r' if 'r' in f else 'c'); assert k in f,(t,k); return f,k
for row in open(QUI+'ricette.txt',encoding='utf-8').read().split('\n'):
    if not row.strip() or row[0]=='#': continue
    n,ing,peso,al=(row.split('|')+['','',''])[:4]; tot=[0]*5; som=0; L=[]
    for q in re.split(r', (?=[^,]*? \d+(?:,|$))',ing):
        t,gr=q.rsplit(' ',1); gr=float(gr); f,k=trova(t); som+=gr
        L.append((gr,f['n'].split(',')[0].split(' (')[0].lower())); tot=[a+b*gr/100 for a,b in zip(tot,f[k])]
    p=float(peso) if peso else som; v=[x*100/p for x in tot]
    e={'n':n,'g':'o','id':'k'+slug(n),'r':[round(v[0])]+[round(x,1) for x in v[1:]],'rs':['RIC',''],'rt':[x for _,x in sorted(L,key=lambda x:-x[0])],'po':round(p)}
    a=[x.strip() for x in al.split(',') if x.strip()]; dop=[x for x in a if x.lower() in NOMI_USATI]
    if dop: print('ALIAS GIA USATO',n,dop)
    a=[x for x in a if x.lower() not in NOMI_USATI]; NOMI_USATI|={x.lower() for x in a+[n]}
    if a: e['a']=a
    R_[n]=e; foods.append(e)
ids=[f['id'] for f in foods]; assert len(ids)==len(set(ids))
for f in foods:
    if f['n']=='Bacche (in media)': f['a']=f.get('a',[])+['frutti di bosco','bacche miste']
# prodotti di marca, dall'etichetta (dati/marche.txt)
for row in open(QUI+'dati/marche.txt',encoding='utf-8').read().split('\n'):
    if not row.strip() or row[0]=='#': continue
    n,k,p,c,f_,b,al,po,un,src=row.split('|')
    e={'n':n,'g':'o','id':'b'+slug(n),'r':[float(x) if '.' in x else int(x) for x in(k,p,c,f_,b)],'rs':['ET',src],'br':1,'a':al.split(','),'po':int(po)}
    if un: u,w=un.split(':'); e['u']={u:int(w)}
    foods.append(e)
ids=[f['id'] for f in foods]; assert len(ids)==len(set(ids))
# controllo coerenza energetica
for f in foods:
    for k in 'rc':
        if k in f:
            v=f[k]; e=4*v[1]+4*v[2]+9*v[3]+2*v[4]
            if abs(e-v[0])>max(15,.12*v[0]) and not re.search('vino|birra|acqua|sidro|sherry|porto|vermut|calimocho|super|prosecco',f['n'].lower()): print('KCAL?',f['n'],k,v,round(e))
        if k in f and len(f[k])!=5: raise SystemExit(f)
open(QUI+'../foods.js','w').write('/* Generato: Banca dati svizzera dei valori nutritivi (USAV) + USDA SR Legacy (via TempoLife, CC-BY-4.0). Valori per 100 g: [kcal, proteine, carboidrati, grassi, fibre]. r = crudo/secco/pronto, c = cotto. */\nvar FOODS='+json.dumps(foods,ensure_ascii=False,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports=FOODS;\n')
print('TOT',len(foods),len(C),sum('r' in f and 'c' in f for f in foods))
