// Only prose is translated. Keep the C examples, required output and test data shared.
import {chapters,groups,all} from './course.js';


const chapterText = [
  ['Grunnleggende C','Fra kildekode til et program som skriver til skjermen.'],
  ['Variabler og datatyper','Velg riktig type, les inn tall og regn med heltall og desimaltall.'],
  ['Løkker','Følg telleren gjennom for, while og do-while.'],
  ['Vilkår og valg','Kombiner vilkår med if, else og switch.'],
  ['Tabeller','Arbeid med indekser, grenser og matriser.'],
  ['Funksjoner','Del opp programmet og send tabeller til funksjoner.'],
  ['Strukturer','Samle data som hører sammen, og bruk tabeller av strukturer.'],
  ['Tegnstrenger','Finn nulltegnet og behandle tekst tegn for tegn.'],
  ['Pekere','Følg adresser og endre verdier gjennom funksjoner.'],
  ['Filbehandling','Åpne, les, skriv og lukk filer på en trygg måte.'],
  ['Preprosessor og typer','Forstå makroer, headerfiler, typedef og enum.'],
  ['Bitoperasjoner','Les bitmønstre og endre enkeltbiter med masker.']
];

const quiz = (title,question,why,answers) => answers ? {title,question,why,answers} : {title,question,why};
const code = (title,question,lesson,hint) => ({title,question,lesson,hint});
const text = {
  'c0-0':code('Hei, fjell!','Skriv ut «Hei, fjell!» på én linje, uten anførselstegnene. Bytt ut kommentaren i main med kodelinjen din.',
    'Programmet starter i main. Med printf("Hei!\\n"); skriver du ut tekst og avslutter linjen. stdio.h gjør printf tilgjengelig, og return 0 signaliserer at programmet gikk bra.',
    'Skriv printf med teksten i doble anførselstegn. Husk parenteser og semikolon.'),
  'c0-1':quiz('Fra kode til program','Hva er rollen til kompilatoren når du bygger et C-program?',
    'Kompilatoren oversetter C-koden og melder fra om for eksempel syntaksfeil. Lenkeren kobler objektkoden sammen med bibliotekene til et kjørbart program.',
    ['Å styre minne og prosesser på maskinen','Å oversette kildekode til objektkode','Å kjøre hver linje direkte fra tekstfilen','Å skrive testene for deg']),
  'c0-2':quiz('Hvem styrer maskinen?','Hvilken setning beskriver et operativsystem?',
    'Linux og Windows er operativsystemer. De styrer blant annet prosesser, minne og inn- og utdata. En trinnvis løsning på et problem kaller vi en algoritme.',
    ['Et sett med trinn for å løse en oppgave','En editor som fargelegger C-kode','Programvare som fordeler ressurser og styrer kjøring av programmer','Et bibliotek for utskrift']),
  'c0-3':code('To linjer i turboka','Skriv «Start» på første linje og «Maal» på neste. Bruk stor forbokstav begge steder.',
    'Et linjeskift skrives som \\n inne i strengen. To kall til printf gir i seg selv ingen linjeskift.',
    'Prøv ett kall til printf med \\n mellom ordene.'),

  'c1-0':quiz('Velg riktig type','Hvilken deklarasjon tar vare på en temperatur med desimaler?',
    "double og float lagrer flyttall. Ved konvertering av 4.75 til int faller desimaldelen bort. char brukes ofte til ett tegn, for eksempel 'A'."),
  'c1-1':code('Høydemeter','Programmet leser starthøyde og slutthøyde i meter. Skriv ut hvor mange meter du har steget. Resultatet skal være negativt når du går nedover.',
    'scanf leser inn to heltall med %d. Tegnet & gir adressen til variabelen som skal få verdien. printf("%d\\n", tall); skriver ut et heltall.',
    'Trekk start fra slutt. Du kan skrive uttrykket direkte som det andre argumentet til printf.'),
  'c1-2':quiz('Heltallsdivisjon','Hva skriver programmet ut?',
    'Begge operandene er heltall. / gir heltallskvotienten, mens % gir resten. Her er 7 = 2 · 3 + 1.'),
  'c1-3':code('Gjennomsnittsfart','Les to heltall fra inndata, meter og sekunder. Skriv gjennomsnittsfarten i m/s med nøyaktig to desimaler. Tiden er alltid positiv.',
    'Når minst én operand er double, bruker / flyttallsdivisjon. Formatet %.2f viser to desimaler.',
    'Bruk scanf("%d %d", &meter, &sekund); og gjør meter om til double før du deler.'),

  'c2-0':quiz('Følg telleren','Hva blir skrevet ut?',
    'Telleren starter på 0 og øker med 2 etter hver runde. Når i blir 6, er i < 6 usant.'),
  'c2-1':code('Stein på stein','Les n mellom 0 og 100. Bruk en for-løkke til å summere alle heltall fra 1 til og med n. Skriv ut summen.',
    'I for (start; vilkår; steg) kjøres start én gang. Vilkåret testes før hver runde. Lagre summen i en variabel utenfor løkken.',
    'Start med sum = 0 og la i gå fra 1 så lenge i <= n. Legg til i med +=.'),
  'c2-2':quiz('Minst én runde','Hva blir verdien av steg etter løkken?',
    'do-while tester vilkåret etter at blokken har kjørt. En vanlig while tester det først.',['0','1','2','Løkken stopper aldri']),
  'c2-3':code('Siste siffer først','Les et positivt heltall og bruk en while-løkke til å skrive sifrene i motsatt rekkefølge. Ta med alle nuller, for eksempel blir 120 til 021.',
    'Resten ved divisjon med 10 er det siste sifferet. Heltallsdivisjon med 10 fjerner det fra tallet.',
    'Skriv ut n % 10 uten mellomrom og oppdater n med n /= 10 i hver runde.'),

  'c3-0':quiz('To vilkår','Hvilket uttrykk er sant bare når x ligger i intervallet fra og med 2 til og med 8?',
    '&& krever at begge sammenligningene er sanne. I C gir 2 <= x først 0 eller 1, så 2 <= x <= 8 blir alltid sant.'),
  'c3-1':code('Føremelding','Skriv ut «is» når temperaturen er under 0, «slaps» fra og med 0 til og med 2, ellers «vatn». Temperaturen er et heltall.',
    'if og else if testes ovenfra. Når en betingelse er sann, hopper programmet over resten av kjeden.',
    'Test t < 0 først. I neste gren vet du allerede at t er minst 0.'),
  'c3-2':quiz('Stopp i switch','Hva blir skrevet ut?',
    'Programmet hopper til case 2. Uten break fortsetter det til neste setning, også gjennom en ny case-etikett.'),
  'c3-3':code('Riktig veivalg','Les to heltall. Skriv «vest» hvis det første er minst, «aust» hvis det andre er minst og «likt» hvis de er like.',
    'Bruk == når du sammenligner. Ett = er en tilordning og endrer verdien i variabelen.',
    'Test a < b, deretter b < a. Det eneste tilfellet som gjenstår, er at tallene er like.'),

  'c4-0':quiz('Første og siste','Hva er siste gyldige indeks i hogder?',
    'Den første indeksen er 0. Fem elementer har indeksene 0 til 4. Tilgang utenfor tabellen gir udefinert oppførsel.'),
  'c4-1':code('Høyeste topp','Finn og skriv ut den største av de fem innleste verdiene i tabellen a.',
    'Velg det første elementet som foreløpig maksimum. Hvis du starter på 0, feiler løsningen når alle tallene er negative.',
    'Sammenlign a[i] med maks for i fra 1 til 4.'),
  'c4-2':quiz('Rad og kolonne','Hva er verdien til kart[1][2]?',
    'Første indeks er rad, andre indeks er kolonne. Med indeks fra 0 får du den andre raden og den tredje kolonnen.'),
  'c4-3':code('To dager, tre etapper','Les seks heltall radvis inn i en 2 × 3-tabell. Skriv summen av hver rad på en egen linje.',
    'Bruk en ytre løkke for radene og en indre for kolonnene. Summen skal starte på 0 for hver ny rad.',
    'Inne i den indre løkken kan du lese inn i &a[r][k] og legge a[r][k] til summen.'),

  'c5-0':quiz('Les en prototype','Hva forteller denne deklarasjonen?',
    'Den første int er returtypen. Parameteren v behandles som en peker til konstante heltall. Lengden n må sendes separat.',
    ['Funksjonen returnerer en tabell','Funksjonen tar to heltall og returnerer ingen verdi','Funksjonen tar en tabell og en lengde og returnerer et heltall','Funksjonen kan endre elementene gjennom v']),
  'c5-1':code('Dobbel avstand','Fullfør dobbel slik at funksjonen returnerer det dobbelte av argumentet sitt.',
    'Når du kaller en funksjon, får parameteren en kopi av argumentverdien. return sender resultatet tilbake til koden som kalte funksjonen.',
    'Bruk return med et uttrykk som inneholder x.'),
  'c5-2':quiz('Kopi eller original?','Hva skriver programmet ut?',
    'Funksjonen får en lokal kopi av tallet. For å endre originalen kan du returnere en ny verdi eller bruke en peker. void betyr at ingen verdi returneres.',
    ['7','8','0','Det kompilerer ikke']),
  'c5-3':code('Over tregrensen','Returner hvor mange av de n verdiene i a som er strengt større enn grense. Tabellen kan være tom.',
    'En tabellparameter gir funksjonen tilgang til elementene, men ikke antallet. Bruk n som øvre grense.',
    'Start telleren på null. Øk den bare når a[i] > grense.'),

  'c6-0':quiz('En samlet måling','Hvordan henter du ut høyden fra variabelen topp?',
    'Punktum velger et felt i en struktur. Pilen -> bruker du på en peker til en struktur.'),
  'c6-1':code('Tid på stien','Regn om en tid med hele timer og minutter til minutter totalt.',
    'En struct samler flere felt under ett navn. Når du sender strukturen til en funksjon som verdi, får funksjonen en kopi av feltene.',
    'Multipliser t.timar med 60 før du legger til t.minutt.'),
  'c6-2':quiz('Startverdier','Hvilken verdi har p.y etter initialiseringen?',
    'Når en struktur blir delvis initialisert, blir heltallsfelt som ikke er oppgitt, satt til null. Det er annerledes enn en lokal variabel uten initialisering.',
    ['Verdien er ukjent','4','1','0']),
  'c6-3':code('Beste rute','Returner indeksen til den korteste av n ruter. Ved lik lengde skal du velge den første. Det finnes alltid minst én rute.',
    'a[i] er en hel struktur. Du kan sammenligne feltene a[i].km og a[best].km og bruke indeksen til å hente navnet etterpå.',
    'Oppdater best bare ved strengt kortere avstand.'),

  'c7-0':quiz('Den skjulte byten','Hvor mange byte tar tabellen i minnet?',
    'Etter de tre bokstavene kommer nulltegnet \\0. sizeof tar med plassen til dette tegnet, mens strlen bare teller de tre bokstavene.'),
  'c7-1':code('Lengden på stedsnavnet','Returner antall tegn før nulltegnet. Ikke bruk strlen. Testene bruker ASCII-tekst.',
    "En C-streng er en tabell av char som slutter med verdien null. Tegnet '0' er sifferet null og har en annen verdi enn '\\0'.",
    "Start i på 0. Så lenge s[i] ikke er '\\0', øker du i."),
  'c7-2':quiz('Plass i sekken','Hva er den største trygge feltbredden for %s her?',
    '%7s leser opptil sju tegn og skriver deretter en avsluttende nullbyte. %s stopper også ved mellomrom.',
    ['%8s','%9s','%7s','%s uten grense']),
  'c7-3':code('Slå sammen to ord','Kopier først a og så b til ut, uten mellomrom. Avslutt med nulltegn. Det er nok plass. Løs oppgaven uten string.h.',
    'Bruk én indeks for hvor du skriver i ut. Når du går videre til neste ord, fortsetter du fra samme skriveposisjon.',
    "Bruk to løkker og sett ut[k] til '\\0' etter at begge er ferdige."),

  'c8-0':quiz('Adresse og verdi','Hva blir verdien av n?',
    '&n gir adressen til n. Når p peker dit, er *p verdien som er lagret der. Endringen skjer i selve n.',
    ['6','8','Adressen til p','2']),
  'c8-1':code('Bytt plass','Skriv en funksjon som bytter verdiene i de to heltallene som a og b peker på.',
    'Pekerne er kopier av adresser, men *a og *b viser til de opprinnelige heltallene. Du trenger en midlertidig verdi for å unngå å miste den ene.',
    'Lagre *a i en int før du gir *a verdien fra *b.'),
  'c8-2':quiz('Neste element','Hva er verdien av *(p + 1)?',
    'p peker allerede på a[1]. Når du legger til 1, flytter du pekeren ett element videre, til a[2].',
    ['9','4','7','Adressen til a[1]']),
  'c8-3':code('To svar fra én utregning','Lagre heltallskvotient og rest i variablene som q og r peker på. a er ikke-negativ og b er positiv.',
    'En funksjon kan bruke flere utparametere. Den som kaller funksjonen, sender inn adressene til variablene som skal ta imot svarene.',
    'Skriv til *q og *r med / og %.'),

  'c9-0':quiz('Åpne turboka','Hva skjer hvis du åpner en eksisterende fil med modusen "w"?',
    'Modusen "w" lager eller tømmer filen. Bruk "a" for å legge til og "r" for å lese. Kontroller alltid resultatet fra fopen.',
    ['Innholdet slettes hvis filen åpnes','Tekst legges alltid til på slutten','Bare lesing er tillatt','fopen returnerer alltid NULL']),
  'c9-1':code('Les fra fil','Åpne tur.txt for lesing. Skriv ut heltallet i filen. Hvis filen mangler, skal du skrive «feil». Lukk filen hvis du fikk åpnet den.',
    'Her er filene virtuelle. Hver test får sine egne filer. fopen returnerer en FILE-peker eller NULL ved feil. fscanf tar filen som første argument.',
    'Bruk fopen("tur.txt", "r"). Test om f er NULL før du kaller fscanf eller fclose.'),
  'c9-2':quiz('Stopp ved slutten','Hvorfor bør c være en int i denne løkken?',
    'fgetc returnerer en byte som unsigned char konvertert til int, eller EOF. Hvis du lagrer verdien i en char, kan skillet gå tapt.',
    ['fgetc leser alltid fire byte','For å kunne representere både alle byteverdier og EOF','En char kan ikke skrives med putchar','EOF er alltid lik 255']),
  'c9-3':code('Kopier turloggen','Kopier hele tur.txt til kopi.txt, også linjeskift. Skriv bare «feil» til skjermen hvis en fil ikke kan åpnes. Lukk alle filene du åpnet.',
    'Åpne kilden først, og opprett bare målfilen når kilden finnes. Testen leser innholdet i kopi.txt etter kjøringen.',
    'Bruk int c og while ((c = fgetc(f)) != EOF). Skriv med fputc(c, g).'),

  'c10-0':quiz('Før kompilering','Hva gjør #include "tur.h"?',
    'Preprosessoren behandler direktiver som #include og #define. Headerfiler deler ofte funksjonsprototyper og typer mellom flere .c-filer.',
    ['Kjører alle funksjonene i tur.h','Oppretter en ny type','Tar inn innholdet i headerfilen under forhåndsbehandlingen','Lager en ny fil på disken']),
  'c10-1':code('Trygg makro','Definer makroen KVADRAT(x). Den skal gi riktig resultat også når argumentet er et uttrykk.',
    'Preprosessoren erstatter makrotekst før kompilering. Bruk parenteser rundt hvert argument og hele uttrykket. Unngå argumenter med sideeffekter som i++ når et argument brukes flere ganger.',
    'Bruk (x) som begge faktorene i et produkt.'),
  'c10-2':quiz('Navngitte verdier','Hvilken verdi får TOPP?',
    'Når en enum-verdi er oppgitt, teller de neste videre fra den. typedef gir typen et nytt navn, her Stad.'),
  'c10-3':code('Ny datatype','Lag typen Etappe med typedef og struct. Den skal ha heltallsfeltene meter og minutt i denne rekkefølgen.',
    'Med typedef struct { ... } Navn; kan du deklarere en variabel som Navn x; uten ordet struct.',
    'Sett inn to int-felt mellom klammene og avslutt deklarasjonen med Etappe;.'),

  'c11-0':quiz('Les bitmønsteret','Hva blir resultatet av 1100 & 1010 i binær form?',
    'Bitvis OG setter en bit bare når begge tilsvarende biter er 1. Bare biten helt til venstre oppfyller dette. | ville gitt 1110 og ^ ville gitt 0110.'),
  'c11-1':code('Er flagget satt?','Returner 1 når bit nummer k i x er satt, ellers 0. Den laveste biten har nummer 0. k er mellom 0 og 7.',
    '1u << k gir en maske med bare bit k satt. Etter bitvis OG må resultatet gjøres om til enten 0 eller 1.',
    'Sammenlign (x & (1u << k)) med 0.'),
  'c11-2':quiz('Åtte bit','Hva blir bitmønsteret i y når unsigned char har åtte bit?',
    'Venstreskiftet flytter bitene to plasser og fyller på med nuller fra høyre. Ved konvertering til åtte bit blir bare de åtte laveste bitene igjen.'),
  'c11-3':code('Toppflagget','Snu bit nummer k i x og returner det nye tallet. De andre bitene skal være uendret. k er fra 0 til 7.',
    'XOR (^) gir 1 der bitene er ulike. En maskebit på 1 snur den opprinnelige biten, og 0 bevarer den.',
    'Kombiner x og masken 1u << k med ^.'),

};

const translate = task => ({...task, ...text[task.id]});
const nbChapters = chapters.map(c => ({
  ...c, title:chapterText[c.i][0], desc:chapterText[c.i][1], tasks:c.tasks.map(translate)
}));

export const courses = {
  nn: {chapters,groups,all},
  nb: {
    chapters:nbChapters, all:nbChapters.flatMap(c=>c.tasks),
    groups:['Grunnlag og løkker','Valg, tabeller og funksjoner','Sammensatte data og pekere','Filer, makroer og bit']
  }
};
