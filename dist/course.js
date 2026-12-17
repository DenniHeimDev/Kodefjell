export const chapters = [
  ['Grunnleggjande C', 12, 0, 'Frå kjeldekode til eit program som skriv til skjermen.'],
  ['Variablar og datatypar', 15, 6, 'Vel rett type, les inn tal og rekn med heiltal og desimaltal.'],
  ['Løkker', 20, 2, 'Følg teljaren gjennom for, while og do-while.'],
  ['Vilkår og val', 16, 1, 'Kombiner vilkår med if, else og switch.'],
  ['Tabellar', 20, 3, 'Arbeid med indeksar, grenser og matriser.'],
  ['Funksjonar', 22, 4, 'Del opp programmet og send tabellar til funksjonar.'],
  ['Strukturar', 18, 7, 'Samle data som høyrer saman, og bruk tabellar av strukturar.'],
  ['Teiknstrengar', 24, 8, 'Finn nullteiknet og handsam tekst teikn for teikn.'],
  ['Peikarar', 22, 5, 'Følg adresser og endre verdiar gjennom funksjonar.'],
  ['Filhandsaming', 25, 9, 'Opne, lese, skrive og lukke filer på ein trygg måte.'],
  ['Preprosessor og typar', 18, 10, 'Forstå makroar, headerfiler, typedef og enum.'],
  ['Bitoperasjonar', 20, 11, 'Les bitmønster og endre enkeltbit med masker.'],
].map(([title,minutes,art,desc],i)=>({title,minutes,art,desc,i,group:Math.floor(i/3)}));

export const groups=['Grunnlag og løkker','Val, tabellar og funksjonar','Samansette data og peikarar','Filer, makroar og bit'];
export const q=(title,question,answers,correct,why,sample='')=>({title,question,answers,correct,why,sample,xp:20});
const indent=s=>s.split('\n').map(l=>l?'    '+l:l).join('\n');
export const main=body=>'#include <stdio.h>\n\nint main(void) {\n'+indent(body)+'\n    return 0;\n}\n';
export const code=(title,question,lesson,hint,starter,solution,tests,extra={})=>({
  title,question,lesson,hint,starter,solution,xp:30,
  tests:tests.map(t=>Array.isArray(t)?{input:String(t[0]),out:String(t[1])}:t), ...extra
});
export const whole=(title,question,lesson,hint,pre,answer,tests,extra)=>
  code(title,question,lesson,hint,main(pre+'// Skriv koden din her\n'),main(pre+answer),tests,extra);

export const tasks=[
[
whole('Hei, fjell!','Skriv ut «Hei, fjell!» på éi linje, utan hermeteikna. Byt ut kommentaren i main med kodelinja di.',
'Programmet startar i main. Med printf("Hei!\\n"); skriv du ut tekst og avsluttar linja. stdio.h gjer printf tilgjengeleg, og return 0 signaliserer at programmet gjekk bra.',
'Skriv printf med teksten i doble hermeteikn. Hugs parentesar og semikolon.',
'','printf("Hei, fjell!\\n");',[['','Hei, fjell!']]),
q('Frå kode til program','Kva er rolla til kompilatoren når du byggjer eit C-program?',
['Å styre minne og prosessar på maskina','Å omsetje kjeldekode til objektkode','Å køyre kvar linje direkte frå tekstfila','Å skrive testane for deg'],1,
'Kompilatoren omset C-koden og melder frå om til dømes syntaksfeil. Lenkjaren koplar objektkoden saman med biblioteka til eit køyrbart program.'),
q('Kven styrer maskina?','Kva setning skildrar eit operativsystem?',
['Eit sett steg for å løyse ei oppgåve','Ein editor som fargelegg C-kode','Programvare som fordeler ressursar og styrer køyring av program','Eit bibliotek for utskrift'],2,
'Linux og Windows er operativsystem. Dei styrer mellom anna prosessar, minne og inn- og utdata. Ei stegvis løysing på eit problem kallar vi ein algoritme.'),
whole('To linjer i turboka','Skriv «Start» på første linje og «Maal» på neste. Bruk stor forbokstav begge stadene.',
'Eit linjeskift blir skrive som \\n inne i strengen. To kall til printf gir i seg sjølve ingen linjeskift.',
'Prøv eitt kall til printf med \\n mellom orda.','',
'printf("Start\\nMaal\\n");',[['','Start\nMaal']])
],[
q('Vel riktig type','Kva deklarasjon tek vare på ein temperatur med desimalar?',['int t = 4.75;','double t = 4.75;','char t = 4;','unsigned t = 4.75;'],1,
'double og float lagrar flyttal. Ved konvertering av 4.75 til int fell desimaldelen bort. char blir ofte brukt til eitt teikn, til dømes \'A\'.'),
whole('Høgdemeter','Programmet les starthøgd og slutthøgd i meter. Skriv ut kor mange meter du har stige. Resultatet skal vere negativt når du går nedover.',
'scanf les inn to heiltal med %d. Teiknet & gir adressa til variabelen som skal få verdien. printf("%d\\n", tal); skriv ut eit heiltal.',
'Trekk start frå slutt. Du kan skrive uttrykket direkte som det andre argumentet til printf.',
'int start, slutt;\nscanf("%d %d", &start, &slutt);\n',
'printf("%d\\n", slutt - start);',[['210 870',660],['810 700',-110],['400 400',0]]),
q('Heiltalsdivisjon','Kva skriv programmet ut?',['3 0','3.5 1','4 1','3 1'],3,
'Begge operandane er heiltal. / gir heiltalskvotienten, medan % gir resten. Her er 7 = 2 · 3 + 1.','int a = 7, b = 2;\nprintf("%d %d", a / b, a % b);'),
whole('Gjennomsnittsfart','Les to heiltal frå inndata, meter og sekund. Skriv gjennomsnittsfarten i m/s med nøyaktig to desimalar. Tida er alltid positiv.',
'Når minst éin operand er double, brukar / flyttalsdivisjon. Formatet %.2f viser to desimalar.',
'Bruk scanf("%d %d", &meter, &sekund); og gjer meter om til double før du deler.',
'int meter, sekund;\n','scanf("%d %d", &meter, &sekund);\nprintf("%.2f\\n", (double)meter / sekund);',[['15 2','7.50'],['5 3','1.67'],['0 10','0.00'],['2 8','0.25']])
],[
q('Følg teljaren','Kva blir skrive ut?',['0 2 4 ','0 2 4 6 ','2 4 6 ','0 1 2 3 4 5 '],0,
'Teljaren startar på 0 og aukar med 2 etter kvar runde. Når i blir 6, er i < 6 usant.','for (int i = 0; i < 6; i += 2)\n    printf("%d ", i);'),
whole('Stein på stein','Les n mellom 0 og 100. Bruk ei for-løkke til å summere alle heiltal frå 1 til og med n. Skriv ut summen.',
'I for (start; vilkår; steg) køyrer start éin gong. Vilkåret blir testa før kvar runde. Hald på summen i ein variabel utanfor løkka.',
'Start med sum = 0 og la i gå frå 1 så lenge i <= n. Legg til i med +=.',
'int n, sum = 0;\nscanf("%d", &n);\n','for (int i = 1; i <= n; i++) {\n    sum += i;\n}\nprintf("%d\\n", sum);',[[0,0],[1,1],[5,15],[64,2080]],{need:'for'}),
q('Minst éin runde','Kva blir verdien av steg etter løkka?',['0','1','2','Løkka stoppar aldri'],1,
'do-while testar vilkåret etter at blokka har køyrt. Ein vanleg while testar det først.','int steg = 0;\ndo {\n    steg++;\n} while (steg < 0);'),
whole('Siste siffer først','Les eit positivt heiltal og bruk ei while-løkke til å skrive sifra i motsett rekkjefølgje. Ta med alle nullar, til dømes blir 120 til 021.',
'Resten ved divisjon med 10 er det siste sifferet. Heiltalsdivisjon med 10 fjernar det frå talet.',
'Skriv ut n % 10 utan mellomrom og oppdater n med n /= 10 i kvar runde.',
'int n;\nscanf("%d", &n);\n','while (n > 0) {\n    printf("%d", n % 10);\n    n /= 10;\n}',[[4,'4'],[120,'021'],[1042,'2401'],[10000,'00001']],{need:'while'})
],[
q('To vilkår','Kva uttrykk er sant berre når x ligg i intervallet frå og med 2 til og med 8?',['2 <= x <= 8','x >= 2 || x <= 8','x >= 2 && x <= 8','x > 2 && x < 8'],2,
'&& krev at begge samanlikningane er sanne. I C gir 2 <= x først 0 eller 1, så 2 <= x <= 8 vert alltid sant.'),
whole('Føremelding','Skriv ut is når temperaturen er under 0, slaps frå og med 0 til og med 2, elles vatn. Temperaturen er eit heiltal.',
'if og else if blir testa ovanfrå. Når ei grein slår til, hoppar programmet over resten av kjeda.',
'Test t < 0 først. I neste grein veit du alt at t er minst 0.',
'int t;\nscanf("%d", &t);\n','if (t < 0) puts("is");\nelse if (t <= 2) puts("slaps");\nelse puts("vatn");',[[-4,'is'],[0,'slaps'],[2,'slaps'],[3,'vatn']]),
q('Stopp i switch','Kva blir skrive ut?',['B','AB','BC','C'],2,
'Programmet hoppar til case 2. Utan break held det fram til neste setning, også gjennom ei ny case-merkelapp.','int val = 2;\nswitch (val) {\n    case 1: printf("A"); break;\n    case 2: printf("B");\n    case 3: printf("C"); break;\n}'),
whole('Rett vegval','Les to heiltal. Skriv vest om det første er minst, aust om det andre er minst og likt om dei er like.',
'Bruk == når du samanliknar. Eitt = er ei tilordning og endrar verdien i variabelen.',
'Test a < b, deretter b < a. Det einaste attverande tilfellet er likskap.',
'int a, b;\nscanf("%d %d", &a, &b);\n','if (a < b) puts("vest");\nelse if (b < a) puts("aust");\nelse puts("likt");',[['1 2','vest'],['4 -1','aust'],['0 0','likt'],['-5 -3','vest']])
],[
q('Første og siste','Kva er siste gyldige indeks i høgder?',['1','4','5','6'],1,
'Den første indeksen er 0. Fem element har indeksane 0 til 4. Tilgang utanfor tabellen gir udefinert åtferd.','int hogder[5] = {90, 85, 70, 71, 84};'),
whole('Høgaste topp','Finn og skriv ut den største av dei fem innlesne verdiane i tabellen a.',
'Vel det første elementet som førebels maksimum. Dersom du startar på 0, feilar løysinga når alle tala er negative.',
'Samanlikn a[i] med maks for i frå 1 til 4.',
'int a[5];\nfor (int i = 0; i < 5; i++) scanf("%d", &a[i]);\n','int maks = a[0];\nfor (int i = 1; i < 5; i++) {\n    if (a[i] > maks) maks = a[i];\n}\nprintf("%d", maks);',[['2 4 8 1 4',8],['-3 -6 -8 -4 -12',-3],['1 1 1 2 3',3],['3 3 3 3 3',3]]),
q('Rad og kolonne','Kva er verdien til kart[1][2]?',['7','2','3','5'],3,
'Første indeks er rad, andre indeks er kolonne. Med indeks frå 0 får du den andre rada og den tredje kolonnen.','int kart[2][3] = {{1, 9, 7}, {2, 3, 5}};'),
whole('To dagar, tre etappar','Les seks heiltal radvis inn i ein 2 × 3-tabell. Skriv summen av kvar rad på ei eiga linje.',
'Bruk ei ytre løkke for radene og ei indre for kolonnane. Summen skal starte på 0 for kvar ny rad.',
'Inni den indre løkka kan du lese inn i &a[r][k] og leggje a[r][k] til summen.',
'int a[2][3];\n','for (int r = 0; r < 2; r++) {\n    int sum = 0;\n    for (int k = 0; k < 3; k++) {\n        scanf("%d", &a[r][k]);\n        sum += a[r][k];\n    }\n    printf("%d\\n", sum);\n}',[['1 2 3 4 5 6','6\n15'],['-1 -2 -3 4 -4 0','-6\n0'],['11 23 10 9 8 7','44\n24']])
],
[
q('Les ein prototype','Kva fortel denne deklarasjonen?',['Funksjonen returnerer ein tabell','Funksjonen tek to heiltal og returnerer ingen verdi','Funksjonen tek ein tabell og ei lengd og returnerer eit heiltal','Funksjonen kan endre elementa gjennom v'],2,
'Den første int er returtypen. Parameteren v blir behandla som ein peikar til konstante heiltal. Lengda n må sendast separat.','int sum(const int v[], int n);'),
fn('Dobbel avstand','Fullfør dobbel slik at funksjonen returnerer to gonger argumentet sitt.',
'Når du kallar ein funksjon, får parameteren ein kopi av argumentverdien. return sender resultatet tilbake til koden som kalla funksjonen.',
'Bruk return med eit uttrykk som inneheld x.','int dobbel(int x)','return 2 * x;',
'int x;\nscanf("%d", &x);\nprintf("%d", dobbel(x));',[[3,6],[0,0],[-9,-18],[21,42]]),
q('Kopi eller original?','Kva skriv programmet ut?',['7','8','0','Det kompilerer ikkje'],0,
'Funksjonen får ein lokal kopi av talet. For å endre originalen kan du returnere ein ny verdi eller bruke ein peikar. void tyder at ingen verdi blir returnert.','void auk(int x) { x++; }\nint main(void) {\n    int n = 7;\n    auk(n);\n    printf("%d", n);\n}'),
fn('Over tregrensa','Returner kor mange av dei n verdiane i a som er strengt større enn grense. Tabellen kan vere tom.',
'Ein tabellparameter gir funksjonen tilgang til elementa, men ikkje talet på dei. Bruk n som øvre grense.',
'Start teljaren på null. Auk han berre når a[i] > grense.','int tel(const int a[], int n, int grense)',
'int treff = 0;\nfor (int i = 0; i < n; i++)\n    if (a[i] > grense) treff++;\nreturn treff;',
'int a[10], n, g;\nscanf("%d %d", &n, &g);\nfor (int i = 0; i < n; i++) scanf("%d", &a[i]);\nprintf("%d", tel(a,n,g));',
[['4 2 1 2 3 4',2],['3 -5 -4 -3 -5',2],['0 4',0],['5 7 7 7 7 7 7',0],['2 0 1 1',2]])
],[
q('Ei samla måling','Korleis hentar du ut høgda frå variabelen topp?',['topp->h','topp[h]','topp.h','Punkt.h'],2,
'Punktum vel eit felt i ein struktur. Pila -> brukar du på ein peikar til ein struktur.','struct Punkt { int x, h; };\nstruct Punkt topp = {4, 900};'),
fn('Tid på stien','Rekn om ei tid med heile timar og minutt til minutt totalt.',
'Ein struct samlar fleire felt under eitt namn. Når du sender strukturen til ein funksjon som verdi, får funksjonen ein kopi av felta.',
'Multipliser t.timar med 60 før du legg til t.minutt.','int varigheit(struct Tid t)','return t.timar * 60 + t.minutt;',
'struct Tid tur;\nscanf("%d %d", &tur.timar, &tur.minutt);\nprintf("%d", varigheit(tur));',[['1 30',90],['0 59',59],['12 0',720]],{prefix:'struct Tid { int timar, minutt; };\n\n'}),
q('Startverdiar','Kva verdi har p.y etter initialiseringa?',['Verdien er ukjend','4','1','0'],3,
'Når ein struktur blir delvis initialisert, blir heiltalsfelt som ikkje er oppgitte, sette til null. Det er annleis enn ein lokal variabel utan initialisering.','struct Punkt { int x, y; };\nstruct Punkt p = {.x = 4};'),
fn('Beste rute','Returner indeksen til den kortaste av n ruter. Ved lik lengd skal du velje den første. Det finst alltid minst éi rute.',
'a[i] er ein heil struktur. Du kan samanlikne felta a[i].km og a[best].km, og bruke indeksen til å hente namnet etterpå.',
'Oppdater best berre ved strengt kortare avstand.','int kortast(const struct Rute a[], int n)',
'int best = 0;\nfor (int i = 1; i < n; i++)\n    if (a[i].km < a[best].km) best = i;\nreturn best;',
'struct Rute r[3] = {{"Li",0},{"Dal",0},{"Os",0}};\nfor(int i=0;i<3;i++) scanf("%d",&r[i].km);\nprintf("%s",r[kortast(r,3)].namn);',
[['7 5 9','Dal'],['2 2 2','Li'],['3 2 1','Os']],{prefix:'struct Rute { char namn[8]; int km; };\n\n'})
],[
q('Den skjulte byten','Kor mange byte tek tabellen i minnet?',['3','4','5','8'],1,
'Etter dei tre bokstavane kjem nullteiknet \\0. sizeof tek med plassen til dette teiknet, medan strlen berre tel dei tre bokstavane.','char ord[] = "tur";'),
fn('Lengda på staden','Returner talet på teikn før nullteiknet. Ikkje bruk strlen. Testane nyttar ASCII-tekst.',
'Ein C-streng er ein tabell av char som sluttar med verdien null. Teiknet \'0\' er sifferet null og har ein annan verdi enn \'\\0\'.',
'Start i på 0. Så lenge s[i] ikkje er \'\\0\', aukar du i.','int lengd(const char s[])',
"int i = 0;\nwhile (s[i] != '\\0') i++;\nreturn i;",
'char s[64] = "";\nfgets(s, sizeof s, stdin);\nprintf("%d", lengd(s));',[['Topp',4],['',0],['0 12',4],['Bratt sti',9]],{ban:'strlen'}),
q('Plass i sekken','Kva er største trygge feltbreidd for %s her?',['%8s','%9s','%7s','%s utan grense'],2,
'%7s les opptil sju teikn og skriv deretter ein avsluttande nullbyte. %s stoppar også ved mellomrom.','char namn[8];\nscanf("…", namn);'),
fn('Slå saman to ord','Kopier først a og så b til ut, utan mellomrom. Avslutt med nullteikn. Det er nok plass. Løys oppgåva utan string.h.',
'Bruk éin indeks for kor du skriv i ut. Når du går vidare til neste ord, held du fram frå den same skriveposisjonen.',
'Bruk to løkker og set ut[k] til \'\\0\' etter at begge er ferdige.','void flett(char ut[], const char a[], const char b[])',
"int k = 0;\nfor (int i=0; a[i]; i++) ut[k++] = a[i];\nfor (int i=0; b[i]; i++) ut[k++] = b[i];\nut[k] = '\\0';",
'char a[32], b[32], ut[64];\nfor(int i=0;i<64;i++) ut[i]=\'?\';\nut[63]=0;\nscanf("%31s %31s", a,b);\nflett(ut,a,b);\nputs(ut);',[['fjell tur','fjelltur'],['A BC','ABC'],['skog grense','skoggrense']],{ban:'string.h'})
],[
q('Adresse og verdi','Kva blir verdien av n?',['6','8','Adressa til p','2'],1,
'&n gir adressa til n. Når p peikar dit, er *p verdien som er lagra der. Endringa skjer i sjølve n.','int n = 6;\nint *p = &n;\n*p += 2;'),
fn('Byt plass','Skriv ein funksjon som byter verdiane i dei to heiltala som a og b peikar på.',
'Peikarane er kopiar av adresser, men *a og *b viser til dei opphavlege heiltala. Du treng ein mellombels verdi for å unngå å miste den eine.',
'Lagre *a i ein int før du gir *a verdien frå *b.','void byt(int *a, int *b)',
'int tmp = *a;\n*a = *b;\n*b = tmp;','int a,b;\nscanf("%d %d",&a,&b);\nbyt(&a,&b);\nprintf("%d %d",a,b);',[['1 7','7 1'],['-6 0','0 -6'],['4 4','4 4']]),
q('Neste element','Kva er verdien av *(p + 1)?',['9','4','7','Adressa til a[1]'],2,
'p peikar allereie på a[1]. Når du legg til 1, flyttar du peikaren eitt element vidare, til a[2].','int a[] = {9, 4, 7};\nint *p = &a[1];'),
fn('To svar frå ei utrekning','Lagre heiltalskvotient og rest i variablane som q og r peikar på. a er ikkje-negativ og b er positiv.',
'Ein funksjon kan bruke fleire utparameterar. Kallaren sender inn adressene til variablane som skal ta imot svara.',
'Skriv til *q og *r med / og %.','void del(int a, int b, int *q, int *r)',
'*q = a / b;\n*r = a % b;','int a,b,q=0,r=0;\nscanf("%d %d",&a,&b);\ndel(a,b,&q,&r);\nprintf("%d %d",q,r);',[['17 5','3 2'],['3 7','0 3'],['50 5','10 0']])
],[
q('Opne turboka','Kva skjer om du opnar ei eksisterande fil med modusen "w"?',['Innhaldet blir sletta ved vellukka opning','Tekst blir alltid lagd til på slutten','Berre lesing er tillate','fopen returnerer alltid NULL'],0,
'Modusen "w" lagar eller tømmer fila. Bruk "a" for å leggje til og "r" for å lese. Kontroller alltid resultatet frå fopen.'),
whole('Les frå fil','Opne tur.txt for lesing. Skriv ut heiltalet i fila. Dersom fila manglar, skal du skrive feil. Lukk ei opna fil.',
'Her er filene virtuelle. Kvar test får sine eigne filer. fopen returnerer ein FILE-peikar eller NULL ved feil. fscanf tek fila som første argument.',
'Bruk fopen("tur.txt", "r"). Test om f er NULL før du kallar fscanf eller fclose.',
'','FILE *f = fopen("tur.txt", "r");\nif (!f) {\n    puts("feil");\n} else {\n    int n;\n    if (fscanf(f,"%d",&n)==1) printf("%d",n);\n    fclose(f);\n}',[{file:'231',out:'231'},{file:'-6\n',out:'-6'},{out:'feil'}],{files:true,need:'fclose'}),
q('Stopp ved slutten','Kvifor bør c vere ein int i denne løkka?',['fgetc les alltid fire byte','For å kunne representere både alle byteverdiar og EOF','Ein char kan ikkje skrivast med putchar','EOF er alltid lik 255'],1,
'fgetc returnerer ein byte som unsigned char konvertert til int, eller EOF. Ei lagring i char kan miste skiljet.','int c;\nwhile ((c = fgetc(f)) != EOF)\n    putchar(c);'),
whole('Kopier turloggen','Kopier heile tur.txt til kopi.txt, også linjeskift. Skriv berre feil til skjermen dersom ei fil ikkje kan opnast. Lukk alle filene du opna.',
'Opne kjelda først, og opprett berre målet når kjelda finst. Testen les innhaldet i kopi.txt etter køyringa.',
'Bruk int c og while ((c = fgetc(f)) != EOF). Skriv med fputc(c, g).',
'','FILE *f = fopen("tur.txt", "r");\nif (!f) { puts("feil"); return 0; }\nFILE *g = fopen("kopi.txt", "w");\nif (!g) {\n    puts("feil");\n} else {\n    int c;\n    while ((c=fgetc(f))!=EOF) fputc(c,g);\n    fclose(g);\n}\nfclose(f);',
[{file:'Dal\nLi\n',out:'',copy:'Dal\nLi\n'},{file:'',out:'',copy:''},{file:'105 m',out:'',copy:'105 m'},{out:'feil'}],{files:true,need:'fclose'})
],[
q('Før kompilering','Kva gjer #include "tur.h"?',['Køyrer alle funksjonane i tur.h','Opprettar ein ny type','Tek inn innhaldet i headerfila under førehandsbehandlinga','Lagar ei ny fil på disken'],2,
'Preprosessoren handsamar direktiv som #include og #define. Headerfiler deler ofte funksjonsprototypar og typar mellom fleire .c-filer.'),
code('Trygg makro','Definer makroen KVADRAT(x). Han skal gi rett resultat også når argumentet er eit uttrykk.',
'Preprosessoren erstattar makrotekst før kompilering. Bruk parentesar rundt kvart argument og heile uttrykket. Unngå argument med sideeffektar som i++ når eit argument blir brukt fleire gonger.',
'Bruk (x) som begge faktorane i eit produkt.',
'#define KVADRAT(x) 0\n','#define KVADRAT(x) ((x) * (x))\n',[['2 3',25],['-5 4',1],['0 3',9],['4 2',36]],
{tail:'\n#include <stdio.h>\nint main(void) {\n    int a,b;\n    scanf("%d %d",&a,&b);\n    printf("%d", KVADRAT(a+b));\n}',need:'#define'}),
q('Namngjevne verdiar','Kva verdi får TOPP?',['2','4','5','6'],3,
'Når ein enum-verdi er oppgitt, tel dei neste vidare frå han. typedef gir typen eit nytt namn, her Stad.','typedef enum { DAL = 4, LI, TOPP } Stad;'),
code('Ny datatype','Lag typen Etappe med typedef og struct. Han skal ha heiltalsfelta meter og minutt, i denne rekkjefølgja.',
'Med typedef struct { ... } Namn; kan du deklarere ein variabel som Namn x; utan ordet struct.',
'Set inn to int-felt mellom klammene og avslutt deklarasjonen med Etappe;.',
'// Definer Etappe her\n','typedef struct {\n    int meter;\n    int minutt;\n} Etappe;\n',[['450 15','30'],['600 60','10'],['40 10','4']],
{tail:'\n#include <stdio.h>\nint main(void) {\n    Etappe e;\n    scanf("%d %d", &e.meter, &e.minutt);\n    printf("%d", e.meter / e.minutt);\n}',need:'typedef'})
],[
q('Les bitmønsteret','Kva blir resultatet av 1100 & 1010 i binær form?',['1110','1000','0110','0001'],1,
'Bitvis OG set ein bit berre når begge tilsvarande bit er 1. Berre biten heilt til venstre oppfyller dette. | ville gitt 1110 og ^ ville gitt 0110.'),
fn('Er flagget sett?','Returner 1 når bit nummer k i x er sett, elles 0. Den lågaste biten har nummer 0. k er mellom 0 og 7.',
'1u << k gir ei maske med berre bit k sett. Etter bitvis OG må resultatet gjerast om til anten 0 eller 1.',
'Samanlikn (x & (1u << k)) med 0.','int flagg(unsigned x, unsigned k)','return (x & (1u << k)) != 0;',
'unsigned x,k;\nscanf("%u %u",&x,&k);\nprintf("%d",flagg(x,k));',[['8 3',1],['8 2',0],['255 7',1],['2 0',0],['7 0',1]]),
q('Åtte bit','Kva blir bitmønsteret i y når unsigned char har åtte bit?',['0000 0110','1000 0011','0000 1100','1100 0011'],2,
'Venstreskiftet flyttar bitane to plassar og fyller på med nullar frå høgre. Ved konvertering til åtte bit blir berre dei åtte lågaste bitane att.','unsigned x = 195;  // 1100 0011\nunsigned char y = (unsigned char)(x << 2);'),
fn('Toppflagget','Snu bit nummer k i x og returner det nye talet. Dei andre bitane skal vere uendra. k er frå 0 til 7.',
'XOR (^) gir 1 der bitane er ulike. Ein maskebit på 1 snur den opphavlege biten, og 0 bevarer han.',
'Kombiner x og maska 1u << k med ^.','unsigned snu(unsigned x, unsigned k)','return x ^ (1u << k);',
'unsigned x,k;\nscanf("%u %u",&x,&k);\nprintf("%u",snu(x,k));',[['0 7',128],['3 0',2],['255 5',223],['34 2',38]])
]
];

export function fn(title,question,lesson,hint,signature,body,driver,tests,{prefix='',...extra}={}){
  const wrap=b=>prefix+signature+' {\n'+indent(b)+'\n}\n';
  return code(title,question,lesson,hint,wrap('// Skriv koden din her'),wrap(body),tests,
    {tail:'\n'+main(driver),...extra});
}
chapters.forEach((ch,i)=>ch.tasks=tasks[i].map((t,j)=>({...t,id:'c'+i+'-'+j,ch:i,index:j})));
export const all=chapters.flatMap(ch=>ch.tasks);
