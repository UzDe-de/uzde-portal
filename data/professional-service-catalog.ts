import type { SupportedContentLocale } from "../types/service";

type Locale = SupportedContentLocale;

type Localized<T> = Readonly<Record<Locale, T>>;

type Detail = Readonly<{
  title: string;
  description: string;
  includes: readonly string[];
  note?: string;
}>;

type ServiceDefinition = Readonly<{
  id: string;
  copy: Localized<Detail>;
}>;

type CategoryDefinition = Readonly<{
  id: string;
  title: Localized<string>;
  summary: Localized<string>;
  items: readonly ServiceDefinition[];
}>;

export type CatalogItem = Detail & Readonly<{ id: string }>;

export type CatalogGroup = Readonly<{
  id: string;
  title: string;
  summary: string;
  items: readonly CatalogItem[];
}>;

// The commercial catalogue is independent of the legacy public services directory.
// Stable IDs and the same category/item order are used in both languages.
const categories: readonly CategoryDefinition[] = [
  {
    id: "web",
    title: { uz: "Web va raqamli xizmatlar", de: "Web und digitale Dienste" },
    summary: {
      uz: "Şaxsiy loyihalar, kiçik bizneslar va mustaqil tadbirkorlar uçun raqamli yeçimlar.",
      de: "Digitale Lösungen für persönliche Projekte, kleine Unternehmen und Selbstständige.",
    },
    items: [
      {
        id: "web-development",
        copy: {
          uz: {
            title: "Web-sayt yaratiş",
            description: "Yangi iş boşlaganmisiz yoki biznesingizni internetda tanitmoqçimisiz? Sizga qaysi sahifalar kerakligini, mijozlar sizni qanday topişini va qanday boǵlanişini birgalikda aniqlaymiz. Sayt telefon, planşet va kompyuterda foydalanişga qulay qilib rejalaştiriladi.",
            includes: [
              "Biznes, mutaxassis yoki şaxsiy portfolio uçun sayt tuzilmasi va dizayni.",
              "Xizmatlar, narxlar, iş vaqti, aloqa şakli va kerakli tillar.",
              "Domen, joylaştiriş va saytni keyinçalik yangilab boriş masalalari.",
            ],
            note: "Saytning hajmi, tayyorlaş muddati va keyingi texnik xizmat loyiha boşlanişidan oldin kelişiladi.",
          },
          de: {
            title: "Websites entwickeln",
            description: "Sie gründen gerade ein Unternehmen oder möchten Ihren Betrieb online besser präsentieren? Gemeinsam klären wir, welche Seiten Sie brauchen, wie Kunden Sie finden und wie sie Kontakt aufnehmen können. Die Website wird passend für Smartphone, Tablet und Computer geplant.",
            includes: [
              "Seitenstruktur und Gestaltung für Unternehmen, Fachkräfte oder persönliche Portfolios.",
              "Leistungen, Preise, Öffnungszeiten, Kontaktformular und benötigte Sprachen.",
              "Domain, Hosting und Möglichkeiten zur späteren Pflege der Website.",
            ],
            note: "Umfang, Zeitrahmen und anschließende technische Betreuung werden vor Projektbeginn vereinbart.",
          },
        },
      },
      {
        id: "online-shop",
        copy: {
          uz: {
            title: "Onlayn dökon yaratiş",
            description: "Mahsulotlaringizni internet orqali sotmoqçi bölsangiz, avvalo dökon qanday işlaşini belgilab olamiz. Katalogdan tortib buyurtmani qabul qiliş va yetkazib berişgaça bölgan jarayon sizning mahsulotlaringiz va iş uslubingizga mos rejalaştiriladi.",
            includes: [
              "Mahsulot kategoriyalari, rasmlar, narxlar va mavjudlik ma’lumotlari.",
              "Savat, buyurtma qabul qiliş, tölov va yetkazib beriş variantlari.",
              "Buyurtmalarni kuzatiş va dökonni kundalik yuritiş uçun qulay tizim.",
            ],
            note: "Tölov provayderi va savdo bilan boǵliq şartlar alohida tanlanadi.",
          },
          de: {
            title: "Onlineshops erstellen",
            description: "Wenn Sie Ihre Produkte online verkaufen möchten, legen wir zunächst fest, wie Ihr Shop im Alltag funktionieren soll. Vom Katalog bis zur Bestellung und zum Versand wird der Ablauf auf Ihr Sortiment und Ihre Arbeitsweise abgestimmt.",
            includes: [
              "Produktkategorien, Bilder, Preise und Verfügbarkeiten.",
              "Warenkorb, Bestellablauf sowie passende Zahlungs- und Versandoptionen.",
              "Übersichtliche Auftragsverwaltung für den laufenden Shopbetrieb.",
            ],
            note: "Zahlungsanbieter und die Rahmenbedingungen des Onlinehandels werden separat abgestimmt.",
          },
        },
      },
      {
        id: "branding-design",
        copy: {
          uz: {
            title: "Brending va grafik dizayn",
            description: "Mijoz sizni logotipdan, ranglardan yoki e’lonlaringizdan taniy olişi muhim. Mavjud dizayningizni tartibga soliş yoki yangisini yaratişda biznesingizning xarakteri va auditoriyasiga mos, bir xil körinişdagi materiallar tayyorlaşni rejalaştiramiz.",
            includes: [
              "Logotip, ranglar va şriftlar uyǵunligini işlab çiqiş.",
              "Vizitka, e’lon, banner va ijtimoiy tarmoq materiallari.",
              "Tayyor dizaynlardan keyinçalik bir xil uslubda foydalaniş uçun tavsiyalar.",
            ],
          },
          de: {
            title: "Branding und Grafikdesign",
            description: "Kunden sollten Ihr Unternehmen am Logo, an den Farben oder an Ihren Anzeigen wiedererkennen. Ob ein bestehender Auftritt überarbeitet oder ein neuer entwickelt wird: Die Gestaltung orientiert sich an Ihrem Betrieb und Ihrer Zielgruppe.",
            includes: [
              "Abgestimmtes Logo, Farbkonzept und passende Typografie.",
              "Visitenkarten, Anzeigen, Banner und Social-Media-Materialien.",
              "Hinweise für eine einheitliche Weiterverwendung der Gestaltung.",
            ],
          },
        },
      },
      {
        id: "seo-local",
        copy: {
          uz: {
            title: "SEO va Google Business Profile",
            description: "Yaxşi saytning özü yetarli emas — odamlar uni topa olişi ham kerak. Saytingiz qidiruv tizimlariga qanday körinayotganini va Google Xaritalardagi biznes profilingizni körib çiqamiz. Mijozga kerakli ma’lumotlar toǵri, aniq va oson topiladigan bölişiga e’tibor beramiz.",
            includes: [
              "Sarlavha, sahifa tavsifi, tuzilma va texnik SEO holatini körib çiqiş.",
              "Google Business Profile’dagi manzil, iş vaqti, xizmatlar va rasmlarni tartibga soliş.",
              "Mahalliy qidiruv uçun mos mazmun va keyingi kuzatuv tavsiyalari.",
            ],
            note: "Google’dagi aniq örin yoki mijozlar soni kafolatlanmaydi.",
          },
          de: {
            title: "SEO und Google Business Profile",
            description: "Eine gute Website hilft wenig, wenn sie nicht gefunden wird. Wir betrachten die Auffindbarkeit Ihrer Seiten und Ihren Unternehmenseintrag bei Google Maps. Wichtige Informationen sollen korrekt, verständlich und schnell zu finden sein.",
            includes: [
              "Überprüfung von Seitentiteln, Beschreibungen, Struktur und technischen SEO-Grundlagen.",
              "Pflege von Adresse, Öffnungszeiten, Leistungen und Bildern im Google-Unternehmensprofil.",
              "Empfehlungen für lokale Suchanfragen, passende Inhalte und weitere Beobachtung.",
            ],
            note: "Ein bestimmter Google-Rang oder eine bestimmte Kundenzahl wird nicht garantiert.",
          },
        },
      },
      {
        id: "customer-management",
        copy: {
          uz: {
            title: "Mijozlarni boşqariş",
            description: "Murojaatlar e-mailda, Telegramda va alohida jadvallarda tarqalib qolsa, ularni kuzatiş qiyinlaşadi. Qaysi mijozga javob berilganini, qaysi buyurtma jarayonda ekanini va navbatdagi vazifani bir joydan körib turiş uçun CRM tizimini tanlaş yoki moslaştirişda yordam beramiz.",
            includes: [
              "Mijozlar va murojaatlar röyxatini yagona tartibga soliş.",
              "Murojaat holatlari, eslatmalar va vazifalarni belgilaş.",
              "Jamoa bilan işlaş uçun kiriş huquqlari va ma’lumotlarni köçiriş rejasini tuziş.",
            ],
            note: "CRM tizimi biznesingiz ehtiyojiga qarab tanlanadi, uni joriy etiş şartlari alohida kelişiladi.",
          },
          de: {
            title: "Kundenverwaltung",
            description: "Wenn Anfragen über E-Mail, Telegram und einzelne Tabellen verteilt sind, geht schnell der Überblick verloren. Ein geeignetes CRM kann zeigen, wem bereits geantwortet wurde, welche Aufträge offen sind und was als Nächstes ansteht. Wir unterstützen bei der Auswahl oder Anpassung eines solchen Systems.",
            includes: [
              "Kundenkontakte und Anfragen in einer gemeinsamen Struktur organisieren.",
              "Bearbeitungsstände, Erinnerungen und Aufgaben festlegen.",
              "Zugriffsrechte für das Team und Übernahme bestehender Daten planen.",
            ],
            note: "Die CRM-Lösung wird passend zu Ihrem Betrieb ausgewählt; die Einführung wird separat vereinbart.",
          },
        },
      },
      {
        id: "appointments",
        copy: {
          uz: {
            title: "Mijozlar qabuli",
            description: "Qabul vaqtlarini telefon yoki xabar orqali kelişişga köp vaqt ketayotgan bölsa, mijozlarga mavjud vaqtlarni onlayn körib, özlariga mosini tanlaş imkonini beradigan tizimni rejalaştiramiz. Bu salon, ustaxona, maslahat xizmati va uçraşuv asosida işlaydigan mutaxassislarga mos.",
            includes: [
              "Xizmat turlari, qabul davomiyligi va böş vaqtlarni belgilaş.",
              "Kalendar, tasdiq xabarlari va vaqtni özgartiriş jarayonini rejalaştiriş.",
              "Mavjud web-saytga qabul tizimini boǵlaş imkoniyatlarini baholaş.",
            ],
          },
          de: {
            title: "Terminvergabe",
            description: "Wenn Terminabsprachen per Telefon oder Nachricht viel Zeit kosten, kann eine Online-Terminvergabe helfen. Kunden können freie Zeiten einsehen und einen passenden Termin auswählen. Das eignet sich etwa für Salons, Werkstätten, Beratungsangebote und andere terminbasierte Dienstleistungen.",
            includes: [
              "Leistungsarten, Termindauer und verfügbare Zeiten festlegen.",
              "Kalender, Bestätigungen und Terminänderungen planen.",
              "Möglichkeiten zur Einbindung in eine bestehende Website prüfen.",
            ],
          },
        },
      },
      {
        id: "automation",
        copy: {
          uz: {
            title: "Biznes jarayonlarini avtomatlaştiriş",
            description: "Bir xil ma’lumotni qayta-qayta yozayapsizmi yoki har kuni eslatmalarni qölda yuborayapsizmi? Avval mavjud iş jarayonini körib çiqamiz. Şundan keyin qaysi vazifalarni soddalaştiriş yoki avtomatik bajartiriş maqsadga muvofiqligini aniqlaymiz.",
            includes: [
              "Takrorlanadigan vazifalar va ortiqça qadamlarni aniqlaş.",
              "Formalar, jadvallar, e-mail xabarlari va mavjud dasturlar orasidagi boǵlaniş.",
              "Tanlangan jarayonni sinab köriş va kundalik foydalaniş uçun yöriqnoma.",
            ],
          },
          de: {
            title: "Geschäftsprozesse automatisieren",
            description: "Erfassen Sie dieselben Daten mehrfach oder verschicken Sie Erinnerungen täglich von Hand? Zunächst schauen wir uns Ihren tatsächlichen Arbeitsablauf an. Anschließend lässt sich entscheiden, welche Aufgaben sinnvoll vereinfacht oder automatisiert werden können.",
            includes: [
              "Wiederkehrende Aufgaben und unnötige Arbeitsschritte identifizieren.",
              "Formulare, Tabellen, E-Mails und vorhandene Programme miteinander verbinden.",
              "Den gewählten Ablauf testen und die tägliche Nutzung dokumentieren.",
            ],
          },
        },
      },
    ],
  },
  {
    id: "it",
    title: { uz: "IT va texnik yordam", de: "IT und technischer Support" },
    summary: {
      uz: "Serverlar, tarmoqlar, fayllar va raqamli iş muhitini yaratiş, sozlaş hamda texnik qöllab-quvvatlaş.",
      de: "Server, Netzwerke, Dateispeicher und digitale Arbeitsumgebungen einrichten und betreuen.",
    },
    items: [
      {
        id: "computer-software",
        copy: {
          uz: {
            title: "Kompyuter va dasturlarni sozlaş",
            description: "Kompyuter, printer yoki dastur bilan boǵliq muammo işingizni töxtatib qöysa, avval sababini aniqlaymiz. Yangi iş joylarini tayyorlaş, mavjud qurilmalarni sozlaş va kundalik IT muammolarini hal qilişda yordam beramiz. Imkon bölsa, muammoni masofadan körib çiqamiz.",
            includes: [
              "Windows va macOS qurilmalarini sozlaş, dasturlar va printerlarni ulaş.",
              "1st va 2nd Level Support: dasturiy xatolar, tarmoq hamda foydalanuvçi hisoblari muammolarini tekşiriş.",
              "Yangilanişlar, takrorlanuvçi muammolarni tahlil qiliş va bajarilgan işlarni hujjatlaştiriş.",
            ],
            note: "Masofadan hal qilib bölmaydigan muammolar va joyiga boriş zarurati oldindan kelişiladi.",
          },
          de: {
            title: "Computer und Software einrichten",
            description: "Wenn ein Rechner, Drucker oder Programm den Arbeitsalltag ausbremst, suchen wir zunächst die Ursache. Wir unterstützen bei der Einrichtung neuer Arbeitsplätze, der Konfiguration vorhandener Geräte und bei alltäglichen IT-Problemen. Soweit möglich, erfolgt die Unterstützung per Fernzugriff.",
            includes: [
              "Windows- und macOS-Geräte einrichten sowie Programme und Drucker anbinden.",
              "1st- und 2nd-Level-Support bei Software-, Netzwerk- und Benutzerproblemen.",
              "Updates, Analyse wiederkehrender Störungen und Dokumentation der durchgeführten Arbeiten.",
            ],
            note: "Falls eine Fernlösung nicht möglich ist, wird der weitere Aufwand einschließlich eines möglichen Vor-Ort-Termins vorab abgestimmt.",
          },
        },
      },
      {
        id: "workspace-setup",
        copy: {
          uz: {
            title: "Microsoft 365 va Google Workspace",
            description: "Microsoft 365 orqali korxonaning elektron poçtasi, jamoaviy iş muhiti va foydalanuvçi hisoblarini bir joydan boşqariş mumkin. Yangi xodimga hisob oçiş, ketgan xodimning kiriş huquqlarini tartibga soliş yoki tarqoq poçta qutilarini bir tizimga keltiriş kabi vazifalarda yordam beramiz. Google Workspace işlatayotgan jamoalar uçun ham mavjud muhitni moslaştirişni muhokama qilamiz.",
            includes: [
              "Exchange Online: poçta qutilari, umumiy poçta manzillari va kalendarlarni sozlaş.",
              "Microsoft Teams, foydalanuvçi hisoblari, guruhlar, litsenziyalar va kiriş huquqlarini boşqariş.",
              "OneDrive, SharePoint yoki Google Drive fayllarini tartibga soliş, ma’lumotlarni köçiriş va hisoblarni himoyalaş.",
            ],
            note: "Mavjud litsenziyalar va provayder xarajatlari alohida körib çiqiladi.",
          },
          de: {
            title: "Microsoft 365 und Google Workspace",
            description: "Mit Microsoft 365 lassen sich E-Mail, Zusammenarbeit und Benutzerkonten zentral verwalten. Wir unterstützen beispielsweise bei der Einrichtung von Konten für neue Mitarbeitende, beim Anpassen der Zugriffsrechte ausscheidender Beschäftigter und beim Zusammenführen verteilter Postfächer. Für Teams mit Google Workspace stimmen wir die Möglichkeiten in der vorhandenen Umgebung ab.",
            includes: [
              "Exchange Online: Postfächer, freigegebene Postfächer und Kalender einrichten.",
              "Microsoft Teams, Benutzerkonten, Gruppen, Lizenzen und Berechtigungen administrieren.",
              "Dateien in OneDrive, SharePoint oder Google Drive organisieren, Datenmigration und Kontoschutz vorbereiten.",
            ],
            note: "Vorhandene Lizenzen und Kosten des jeweiligen Anbieters werden separat betrachtet.",
          },
        },
      },
      {
        id: "email-domain",
        copy: {
          uz: {
            title: "E-mail va domen sozlaş",
            description: "Biznes nomingiz bilan tugaydigan professional e-mail manzili mijozlar uçun qulay. Domeningizni mavjud poçta xizmatiga boǵlaş, xabar yuboriş va qabul qilişdagi muammolarni topiş hamda e-mailni qurilmalaringizda sozlaş mumkin.",
            includes: [
              "Domen nomi, DNS yozuvlari va poçta qutilarini sozlaş.",
              "Telefon va kompyuterda e-mail hisoblarini boǵlaş.",
              "Xabar yetkazilişi bilan boǵliq muammolarni, SPF, DKIM va DMARC sozlamalarini körib çiqiş.",
            ],
          },
          de: {
            title: "E-Mail und Domains einrichten",
            description: "Eine geschäftliche E-Mail-Adresse unter der eigenen Domain erleichtert Kunden die Kontaktaufnahme. Wir unterstützen bei der Verbindung Ihrer Domain mit dem Mailanbieter, bei Zustellproblemen und bei der Einrichtung des Postfachs auf Ihren Geräten.",
            includes: [
              "Domain, DNS-Einträge und Postfächer konfigurieren.",
              "E-Mail-Konten auf Smartphone und Computer einrichten.",
              "Zustellprobleme sowie SPF-, DKIM- und DMARC-Einstellungen überprüfen.",
            ],
          },
        },
      },
      {
        id: "windows-server",
        copy: {
          uz: {
            title: "Windows Server va Active Directory",
            description: "Korxonada bir neçta kompyuter va xodim bölsa, har bir qurilmani alohida sozlaş vaqt oladi. Windows Server asosida foydalanuvçi hisoblarini, qurilmalarni va kiriş huquqlarini markazdan boşqariş tizimini yaratiş yoki mavjud server infratuzilmasini takomillaştirişda yordam beramiz.",
            includes: [
              "Windows Server 2019, 2022 va 2025 ni örnatiş, sozlaş, yangilaş va kuzatiş.",
              "Active Directory, foydalanuvçilar, guruhlar, domen va Group Policy (GPO) orqali markaziy boşqaruv.",
              "DNS, DHCP va WSUS xizmatlarini sozlaş, server muammolarini tahlil qiliş.",
              "PowerShell yordamida takroriy administrator vazifalarini avtomatlaştiriş va konfiguratsiyani hujjatlaştiriş.",
            ],
            note: "Mavjud serverlarda özgartirişlar avval baholanadi va iş jarayoniga mos vaqtda kelişiladi.",
          },
          de: {
            title: "Windows Server und Active Directory",
            description: "Bei mehreren Arbeitsplätzen kostet die individuelle Verwaltung jedes Rechners viel Zeit. Mit Windows Server lassen sich Benutzer, Geräte und Berechtigungen zentral organisieren. Wir unterstützen beim Aufbau einer solchen Umgebung und bei der Weiterentwicklung bestehender Server-Infrastrukturen.",
            includes: [
              "Windows Server 2019, 2022 und 2025 installieren, konfigurieren, aktualisieren und überwachen.",
              "Active Directory, Benutzer, Gruppen, Domänen und zentrale Einstellungen per Group Policy (GPO).",
              "DNS, DHCP und WSUS einrichten und Serverstörungen analysieren.",
              "Wiederkehrende Administrationsaufgaben mit PowerShell automatisieren und die Konfiguration dokumentieren.",
            ],
            note: "Änderungen an bestehenden Servern werden vorab bewertet und zeitlich mit dem Betrieb abgestimmt.",
          },
        },
      },
      {
        id: "file-server-nas",
        copy: {
          uz: {
            title: "Fayl serverlari va NAS tizimlari",
            description: "Şartnomalar, hisobotlar va mijozlar hujjatlari turli kompyuterlarda saqlansa, kerakli faylni topiş yoki uning eng oxirgi nusxasini aniqlaş qiyin. Windows fayl serveri yoki Synology NAS asosida jamoa birgalikda foydalana oladigan markaziy fayl saqlaş tizimini taşkil etiş mumkin. Har bir xodim faqat öziga tegişli ma’lumotlarga kira oladigan qilib huquqlar belgilanadi.",
            includes: [
              "Windows File Server yoki Synology NAS ni tanlaş, saqlaş hajmi va disk konfiguratsiyasini rejalaştiriş.",
              "Umumiy papkalar, tarmoq disklari (SMB), foydalanuvçi va guruhlar uçun kiriş huquqlarini sozlaş.",
              "Mavjud fayllarni yangi tizimga tartibli köçiriş va iş joylaridan kirişni tekşiriş.",
              "Snapshot, zaxira nusxalari va masofadan himoyalangan kiriş imkoniyatlarini baholaş.",
            ],
            note: "Qurilmalar va saqlaş hajmi mavjud ma’lumotlar hamda kelajakdagi ehtiyojga qarab tanlanadi.",
          },
          de: {
            title: "Dateiserver und NAS-Systeme",
            description: "Wenn Verträge, Berichte und Kundendokumente auf verschiedenen Rechnern liegen, ist die aktuelle Version oft schwer zu finden. Ein Windows-Dateiserver oder ein Synology NAS schafft einen zentralen Speicher, den das Team gemeinsam nutzen kann. Die Zugriffsrechte werden entsprechend den Aufgaben der Mitarbeitenden organisiert.",
            includes: [
              "Windows File Server oder Synology NAS auswählen sowie Speicherkapazität und Festplattenkonfiguration planen.",
              "Freigegebene Ordner, Netzlaufwerke (SMB) sowie Benutzer- und Gruppenberechtigungen einrichten.",
              "Vorhandene Dateien strukturiert übernehmen und den Zugriff von den Arbeitsplätzen testen.",
              "Snapshots, Datensicherung und geschützte Zugriffsmöglichkeiten von unterwegs bewerten.",
            ],
            note: "Hardware und Speicherkapazität werden anhand der bestehenden Datenmenge und des erwarteten Bedarfs ausgewählt.",
          },
        },
      },
      {
        id: "data-management-systems",
        copy: {
          uz: {
            title: "Ma’lumotlar bazalari va iş tizimlari",
            description: "Bir neçta Excel jadvalida yuritilayotgan buyurtmalar, mahsulotlar yoki içki hisob-kitoblarni bir joyga jamlaş kerak bölişi mumkin. Mavjud jarayonni va ma’lumotlarning tuzilmasini örganib, biznesingizga mos ma’lumotlar bazasi yoki içki web-dastur uçun yeçim rejalaştiramiz. Maqsad — kerakli ma’lumotni topiş, yangilaş va hisobot olişni osonlaştiriş.",
            includes: [
              "Ma’lumotlar tuzilmasini loyihalaş, mavjud jadvallarni tahlil qiliş va PostgreSQL kabi mos bazani tanlaş.",
              "Qidiruv, filtr, ma’lumot kiritiş formalari va kundalik işga mos hisobotlar.",
              "Foydalanuvçi rollari, ma’lumotlarni import va eksport qiliş, eski fayllardan köçiriş.",
              "Ma’lumotlarni zaxiralaş va kelajakda tizimni kengaytiriş imkoniyatlarini rejalaştiriş.",
            ],
            note: "Tizimning funksiyalari va joriy etiş bosqiçlari aniq talablar asosida kelişiladi.",
          },
          de: {
            title: "Datenbanken und interne Geschäftssysteme",
            description: "Bestellungen, Produktdaten oder interne Übersichten werden häufig in mehreren Excel-Dateien verwaltet. Wenn diese Daten zentral zusammengeführt werden sollen, betrachten wir zunächst die bestehenden Abläufe und Datenstrukturen. Darauf aufbauend planen wir eine geeignete Datenbank oder interne Webanwendung, mit der Informationen einfacher gefunden, gepflegt und ausgewertet werden können.",
            includes: [
              "Datenstrukturen entwerfen, bestehende Tabellen analysieren und eine passende Datenbank wie PostgreSQL auswählen.",
              "Suche, Filter, Eingabeformulare und Auswertungen für den Arbeitsalltag planen.",
              "Benutzerrollen, Datenimport und -export sowie Übernahme vorhandener Dateien vorbereiten.",
              "Datensicherung und spätere Erweiterungsmöglichkeiten berücksichtigen.",
            ],
            note: "Funktionsumfang und Einführungsschritte werden anhand der konkreten Anforderungen vereinbart.",
          },
        },
      },
      {
        id: "network-firewall-vpn",
        copy: {
          uz: {
            title: "Tarmoq, Firewall va VPN",
            description: "Ofisdagi internet, Wi-Fi, tarmoq printerlari va serverlar bir-biriga toǵri ulangan bölişi kerak. Mavjud tarmoqni körib çiqib, uzilişlar yoki ulaniş muammolarining sababini topamiz. Masofadan işlaydigan xodimlar va filiallar uçun mos VPN ulanişlarini ham rejalaştiramiz.",
            includes: [
              "Fortinet FortiGate firewall sozlamalari, qoidalar, NAT, VPN va Security Policies.",
              "UniFi switch, access point, Wi-Fi va VLAN tarmoqlarini sozlaş va tartibga soliş.",
              "Tarmoq ulanişlari, internet va xizmatlarning mavjudligini tekşiriş.",
              "Tarmoq sxemasi, konfiguratsiya va kelişilgan özgartirişlarni hujjatlaştiriş.",
            ],
            note: "Mavjud xavfsizlik qoidalari va tarmoq uzilişi ehtimoli özgartirişdan oldin baholanadi.",
          },
          de: {
            title: "Netzwerk, Firewall und VPN",
            description: "Internet, WLAN, Netzwerkdrucker und Server müssen im Büro zuverlässig zusammenspielen. Wir prüfen vorhandene Netzwerke und suchen gezielt nach Ursachen für Verbindungsprobleme. Für Mitarbeitende im Homeoffice oder weitere Standorte planen wir geeignete VPN-Verbindungen.",
            includes: [
              "Fortinet FortiGate: Firewall-Regeln, NAT, VPN und Security Policies.",
              "UniFi-Switches, Access Points, WLAN und VLAN-Netze konfigurieren und strukturieren.",
              "Netzwerkverbindungen, Internetzugang und Erreichbarkeit von Diensten überprüfen.",
              "Netzwerkaufbau, Konfiguration und vereinbarte Änderungen dokumentieren.",
            ],
            note: "Bestehende Sicherheitsregeln und mögliche Unterbrechungen werden vor Änderungen bewertet.",
          },
        },
      },
      {
        id: "virtualization",
        copy: {
          uz: {
            title: "Serverlarni virtuallaştiriş",
            description: "Fayl, dastur va boşqa server xizmatlari uçun har safar alohida fizik server xarid qiliş şart emas. VMware yoki Hyper-V orqali bir fizik qurilmada bir neçta mustaqil virtual serverdan foydalaniş mumkin. Mavjud quvvat va saqlaş joyidan oqilona foydalaniş, tizimlarni köçiriş yoki yangi virtual muhitni yaratişda yordam beramiz.",
            includes: [
              "VMware va Hyper-V muhitlarini sozlaş, virtual serverlarni yaratiş va boşqariş.",
              "Protsessor, operativ xotira, disklar va virtual tarmoq resurslarini taqsimlaş.",
              "Virtual maşinalarni köçiriş, yangilaş va zaxiralaş imkoniyatlarini rejalaştiriş.",
              "Virtual muhit holatini kuzatiş va texnik hujjatlarni tayyorlaş.",
            ],
            note: "Virtual muhit server quvvati, litsenziyalar va mavjud tizimlarga qarab rejalaştiriladi.",
          },
          de: {
            title: "Servervirtualisierung",
            description: "Nicht für jeden Datei-, Anwendungs- oder anderen Serverdienst wird ein eigenes physisches Gerät benötigt. Mit VMware oder Hyper-V können mehrere unabhängige virtuelle Server auf geeigneter Hardware betrieben werden. Wir unterstützen bei der sinnvollen Nutzung vorhandener Ressourcen, der Migration und dem Aufbau virtueller Umgebungen.",
            includes: [
              "VMware- und Hyper-V-Umgebungen konfigurieren sowie virtuelle Server erstellen und verwalten.",
              "Prozessor-, Arbeitsspeicher-, Datenträger- und virtuelle Netzwerkressourcen zuordnen.",
              "Migration, Aktualisierung und Sicherung virtueller Maschinen planen.",
              "Zustand der virtuellen Umgebung überwachen und technische Dokumentation erstellen.",
            ],
            note: "Die Planung richtet sich nach Hardwarekapazität, Lizenzen und vorhandenen Systemen.",
          },
        },
      },
      {
        id: "website-maintenance",
        copy: {
          uz: {
            title: "Web-saytlarga texnik xizmat",
            description: "Saytingiz oçilmay qoldimi, forma xabar yubormayaptimi yoki ma’lumotlarni yangilaş kerakmi? Mavjud saytni körib çiqib, muammoning sababini va tuzatiş imkonini aniqlaymiz. Saytni noldan yaratiş har doim ham şart emas.",
            includes: [
              "Xatoliklar, işlamayotgan havolalar va formalarni tekşiriş.",
              "Dasturiy yangilanişlar, zaxira nusxalari va sayt tezligini baholaş.",
              "Mavjud saytdagi kelişilgan texnik tuzatişlar va mazmunni yangilaş.",
            ],
            note: "İş hajmi saytning texnologiyasi va mavjud kiriş huquqlariga boǵliq.",
          },
          de: {
            title: "Technische Website-Betreuung",
            description: "Ihre Website ist nicht erreichbar, ein Formular funktioniert nicht mehr oder Inhalte müssen aktualisiert werden? Wir sehen uns den bestehenden Stand an und klären Ursache und Reparaturmöglichkeiten. Ein kompletter Neubau ist nicht immer notwendig.",
            includes: [
              "Fehler, defekte Links und nicht funktionierende Formulare prüfen.",
              "Updates, vorhandene Sicherungen und Ladezeiten bewerten.",
              "Vereinbarte technische Korrekturen und Inhaltsaktualisierungen.",
            ],
            note: "Der Umfang hängt von der Website-Technologie und den verfügbaren Zugriffsrechten ab.",
          },
        },
      },
      {
        id: "backup-security",
        copy: {
          uz: {
            title: "Ma’lumotlarni zaxiralaş va IT xavfsizligi",
            description: "Zaxira nusxasining borligi emas, kerakli vaqtda undan fayl yoki tizimni tiklay oliş muhim. Mavjud zaxiralaş tizimingizni körib çiqamiz, qaysi ma’lumotlar saqlanişi kerakligini aniqlaymiz va tiklaş imkoniyatini sinab körişni rejalaştiramiz. Kompyuter va serverlar himoyasidagi kamçiliklarni ham alohida baholaymiz.",
            includes: [
              "Synology Active Backup for Business va Hyper Backup yordamida kompyuter, server va fayllarni zaxiralaşni sozlaş.",
              "Zaxira nusxalarini saqlaş muddati, alohida saqlaş joylari va tiklaş sinovlarini rejalaştiriş.",
              "Endpoint Security, Trellix XDR, foydalanuvçi huquqlari va tizim yangilanişlarini körib çiqiş.",
            ],
            note: "Tiklaş imkoniyati mavjud zaxiralar va tizim holatiga boǵliq; mutlaq xavfsizlik kafolatlanmaydi.",
          },
          de: {
            title: "Datensicherung und IT-Sicherheit",
            description: "Entscheidend ist nicht nur, dass eine Sicherung vorhanden ist, sondern dass sich Dateien und Systeme im Bedarfsfall wiederherstellen lassen. Wir prüfen die vorhandene Backup-Umgebung, bestimmen die zu sichernden Daten und planen Wiederherstellungstests. Schwachstellen im Schutz von Arbeitsplätzen und Servern betrachten wir gesondert.",
            includes: [
              "Sicherung von Rechnern, Servern und Dateien mit Synology Active Backup for Business und Hyper Backup einrichten.",
              "Aufbewahrungszeiten, getrennte Sicherungsziele und Wiederherstellungstests planen.",
              "Endpoint-Schutz, Trellix XDR, Benutzerrechte und Systemupdates überprüfen.",
            ],
            note: "Die Wiederherstellbarkeit hängt vom Zustand der Systeme und Sicherungen ab; vollständige Sicherheit lässt sich nicht garantieren.",
          },
        },
      },
    ],
  },
  {
    id: "career",
    title: { uz: "Karyera va iş", de: "Karriere und Beruf" },
    summary: {
      uz: "Kasbiy rivojlaniş va ariza jarayonlariga tayyorgarlik.",
      de: "Bewerbung und berufliche Entwicklung.",
    },
    items: [
      {
        id: "cv-application",
        copy: {
          uz: {
            title: "CV va Bewerbung tayyorlaş",
            description: "Yaxşi ariza hujjatlari sizning tajribangiz va qobiliyatingizni aniq körsatadi. Mavjud Lebenslauf va ariza xatingizni birgalikda körib çiqamiz. Agar birinçi marta nemis tilida ariza topşirayotgan bölsangiz, sizning haqiqiy tajribangiz asosida hujjatlarni tuzişda yordam beramiz.",
            includes: [
              "Tajriba, ta’lim, til bilimi va kasbiy könikmalarni tartibli Lebenslaufga joylaştiriş.",
              "Tanlangan vakansiyaga mos Bewerbung yoki Anschreiben tayyorlaş.",
              "Mazmun, imlo, köriniş hamda PDF hujjatlar töplamini tekşiriş.",
            ],
          },
          de: {
            title: "Lebenslauf und Bewerbung erstellen",
            description: "Gute Bewerbungsunterlagen machen Ihre tatsächliche Erfahrung und Ihre Fähigkeiten deutlich. Wir gehen Ihren Lebenslauf und Ihr Anschreiben gemeinsam durch. Wenn Sie sich erstmals auf Deutsch bewerben, unterstützen wir Sie dabei, Ihre vorhandenen Qualifikationen verständlich darzustellen.",
            includes: [
              "Berufserfahrung, Ausbildung, Sprachkenntnisse und Fähigkeiten im Lebenslauf strukturieren.",
              "Ein Anschreiben passend zur ausgewählten Stelle vorbereiten.",
              "Inhalt, Rechtschreibung, Gestaltung und die PDF-Bewerbungsunterlagen überprüfen.",
            ],
          },
        },
      },
      {
        id: "job-search",
        copy: {
          uz: {
            title: "İş qidirişda yordam",
            description: "Germaniyada qaysi lavozimlar sizning tajribangizga mos ekanini topiş har doim ham oson emas. Kasbingiz, malakangiz, til darajangiz va qayerda işlamoqçi ekaningizdan kelib çiqib, iş qidirişni tartibli rejalaştiramiz.",
            includes: [
              "Mos kasb nomlari, qidiruv sö‘zlari va iş portallarini tanlaş.",
              "E’lonlardagi talablarni tajribangiz bilan soliştirib çiqiş.",
              "Qayerga ariza yuborilganini va javoblarni kuzatiş uçun reja.",
            ],
            note: "Biz iş örni yoki işga qabul qilinişni kafolatlamaymiz.",
          },
          de: {
            title: "Unterstützung bei der Jobsuche",
            description: "Es ist nicht immer einfach, passende Stellen in Deutschland zu finden. Ausgehend von Ihrem Beruf, Ihren Qualifikationen, Ihrem Sprachniveau und der gewünschten Region strukturieren wir gemeinsam die Suche.",
            includes: [
              "Passende Berufsbezeichnungen, Suchbegriffe und Stellenportale auswählen.",
              "Anforderungen der Ausschreibungen mit Ihrem Profil abgleichen.",
              "Eine Übersicht über Bewerbungen, Rückmeldungen und nächste Schritte vorbereiten.",
            ],
            note: "Eine Arbeitsstelle oder Einstellung wird nicht garantiert.",
          },
        },
      },
      {
        id: "interview",
        copy: {
          uz: {
            title: "İş suhbatiga tayyorgarlik",
            description: "İş beruvçi bilan suhbatda özingizni, tajribangizni va nima uçun aynan şu lavozimga qiziqayotganingizni tuşunarli aytib bera olişingiz muhim. Tayyorgarlikni tanlangan vakansiyaga moslab, odatiy savollarni birgalikda maşq qilamiz.",
            includes: [
              "Özingizni tanitiriş, kuçli tomonlar va iş tajribasini bayon qiliş.",
              "Vakansiyaga mos savol-javoblar va nemis tilida namunaviy suhbat.",
              "İş beruvçiga beradigan savollaringiz va suhbatdan keyingi qadamlar.",
            ],
          },
          de: {
            title: "Vorbereitung auf Vorstellungsgespräche",
            description: "Im Gespräch mit dem Arbeitgeber sollten Sie erklären können, wer Sie sind, welche Erfahrung Sie mitbringen und warum Sie sich für genau diese Stelle interessieren. Die Vorbereitung orientiert sich an der konkreten Ausschreibung und typischen Fragen.",
            includes: [
              "Selbstvorstellung, Stärken und berufliche Erfahrungen verständlich formulieren.",
              "Stellenbezogene Fragen und ein Beispielgespräch auf Deutsch üben.",
              "Eigene Fragen an den Arbeitgeber und das Vorgehen nach dem Gespräch vorbereiten.",
            ],
          },
        },
      },
      {
        id: "professional-profiles",
        copy: {
          uz: {
            title: "LinkedIn va XING profilini optimallaştiriş",
            description: "LinkedIn yoki XING profilingiz sizning kasbiy taniştiruvingizdir. U yerda faqat lavozim nomi emas, balki qanday tajribangiz borligi, qaysi sohada işlaşni istayotganingiz va siz bilan qanday boǵlaniş mumkinligi ham aniq körinişi kerak.",
            includes: [
              "Profil sarlavhasi va özingiz haqingizdagi qisqa matnni yaxşilaş.",
              "Kasbiy tajriba, malaka, ta’lim va tegişli qidiruv kalit sö‘zlarini tartibga soliş.",
              "Profilning körinişi va iş qidiriş sozlamalarini körib çiqiş.",
            ],
          },
          de: {
            title: "LinkedIn- und XING-Profil optimieren",
            description: "Ihr LinkedIn- oder XING-Profil ist Ihre berufliche Visitenkarte. Neben der aktuellen Position sollten auch Ihre Erfahrung, Ihr gewünschter Tätigkeitsbereich und eine sinnvolle Kontaktmöglichkeit klar erkennbar sein.",
            includes: [
              "Profilüberschrift und Kurzbeschreibung überarbeiten.",
              "Berufserfahrung, Qualifikationen, Ausbildung und relevante Suchbegriffe strukturieren.",
              "Profildarstellung und Einstellungen zur Jobsuche überprüfen.",
            ],
          },
        },
      },
      {
        id: "training-internships",
        copy: {
          uz: {
            title: "Ausbildung va Praktikum arizalari",
            description: "Kasb örganmoqçi bölsangiz yoki amaliyot örni qidirayotgan bölsangiz, qiziqişlaringizga mos korxona va yönalişlarni aniqlab olişdan boşlaymiz. Korxonaning talablariga qarab, ariza hujjatlarini tayyorlaş va yuboriş jarayonida yordam beramiz.",
            includes: [
              "Mos Ausbildung kasblari, Praktikum örinlari va e’lonlarni saralaş.",
              "Lebenslauf, motivatsion xat va korxona talab qilgan ilovalarni tartibga soliş.",
              "Ariza yuboriş usuli, muddatlar va suhbatga tayyorgarlik.",
            ],
            note: "Qabul qarorini tegişli korxona yoki ta’lim muassasasi qabul qiladi.",
          },
          de: {
            title: "Bewerbungen für Ausbildung und Praktikum",
            description: "Wenn Sie eine Ausbildung beginnen oder einen Praktikumsplatz finden möchten, beginnen wir mit passenden Berufen und Betrieben. Wir unterstützen Sie bei der Vorbereitung und Organisation der Bewerbung entsprechend den Anforderungen des jeweiligen Unternehmens.",
            includes: [
              "Passende Ausbildungsberufe, Praktikumsplätze und Anzeigen auswählen.",
              "Lebenslauf, Motivationsschreiben und geforderte Anlagen strukturieren.",
              "Bewerbungsweg, Fristen und Vorbereitung auf das Gespräch.",
            ],
            note: "Über die Aufnahme entscheidet der jeweilige Betrieb oder die Bildungseinrichtung.",
          },
        },
      },
    ],
  },
  {
    id: "education",
    title: { uz: "Ta’lim va hujjatlar", de: "Bildung und Dokumente" },
    summary: {
      uz: "Öqiş va akademik jarayonlarni rejalaştiriş.",
      de: "Studium und Unterlagen strukturieren.",
    },
    items: [
      {
        id: "university-application",
        copy: {
          uz: {
            title: "Universitetga ariza tayyorlaş",
            description: "Germaniyada bakalavr yoki magistraturaga hujjat topşirişda universitet va öqiş dasturining talablarini farqlaş kerak. Sizni qiziqtirgan yönalişlarni birgalikda körib çiqib, rasmiy talablarga mos ravişda ariza jarayoni va hujjatlarni tartibga solişda yordam beramiz.",
            includes: [
              "Öqiş dasturi, til talabi va ariza qabul qiliş muddatlarini rasmiy manbalardan tekşiriş.",
              "Kerakli hujjatlar röyxati va ariza topşiriş portalini aniqlaş.",
              "Ariza töplamini tartiblaş va topşirişdan oldin töliqligini körib çiqiş.",
            ],
            note: "Universitetga qabul qiliniş haqida universitetning özü qaror beradi.",
          },
          de: {
            title: "Hochschulbewerbung vorbereiten",
            description: "Bei einer Bachelor- oder Masterbewerbung in Deutschland müssen die Anforderungen der jeweiligen Hochschule und des Studiengangs berücksichtigt werden. Wir sehen uns die gewünschten Programme gemeinsam an und unterstützen Sie dabei, die Bewerbung und Ihre Unterlagen nach den veröffentlichten Vorgaben zu organisieren.",
            includes: [
              "Studiengang, Sprachanforderungen und Bewerbungsfristen anhand offizieller Informationen prüfen.",
              "Benötigte Unterlagen und den zuständigen Bewerbungsweg ermitteln.",
              "Bewerbungsunterlagen strukturieren und vor der Einreichung auf Vollständigkeit prüfen.",
            ],
            note: "Über die Zulassung entscheidet ausschließlich die Hochschule.",
          },
        },
      },
      {
        id: "studienkolleg-scholarships",
        copy: {
          uz: {
            title: "Studienkolleg va stipendiya arizalari",
            description: "Studienkolleg yoki stipendiya dasturiga qiziqayotgan bölsangiz, dasturlarning maqsadi va qabul şartlari bir-biridan farq qilişiga e’tibor beriş kerak. Ta’lim yölingizga mos variantlarni aniqlab, hujjat topşirişni oldindan rejalaştiramiz.",
            includes: [
              "Mos dasturlar, e’lon qilingan talablar va ariza muddatlarini taqqoslaş.",
              "Hujjatlar, tasdiqlovçi nusxalar va motivatsion xatni tayyorlaş.",
              "Ariza bosqiçlari va muhim sanalarni bir joyda tartibga soliş.",
            ],
            note: "Stipendiya yoki Studienkolleg qabuli kafolatlanmaydi.",
          },
          de: {
            title: "Studienkolleg- und Stipendienbewerbungen",
            description: "Studienkollegs und Förderprogramme verfolgen unterschiedliche Ziele und haben eigene Auswahlbedingungen. Wir suchen nach Optionen, die zu Ihrem Bildungsweg passen, und helfen dabei, die Bewerbung rechtzeitig vorzubereiten.",
            includes: [
              "Passende Programme, veröffentlichte Anforderungen und Fristen vergleichen.",
              "Unterlagen, Nachweise und Motivationsschreiben vorbereiten.",
              "Bewerbungsschritte und wichtige Termine in einer Übersicht organisieren.",
            ],
            note: "Eine Aufnahme oder Förderung wird nicht garantiert.",
          },
        },
      },
      {
        id: "academic-documents",
        copy: {
          uz: {
            title: "Motivatsion xat va akademik CV",
            description: "Universitet yoki stipendiya dasturi sizdan nima uçun şu ta’lim yölini tanlaganingizni tuşuntirişni kutadi. Motivatsion xatda umumiy iboralar örniga sizning haqiqiy qiziqişlaringiz, öqiş tajribangiz va kelajakdagi rejalaringizni ifodalaşga yordam beramiz.",
            includes: [
              "Dasturga mos motivatsion xatning mazmuni va tuzilmasi.",
              "Ta’lim, akademik loyihalar va tajribani CV’da tartib bilan körsatiş.",
              "Til, imlo va hujjatlarning dastur talablariga mosligini körib çiqiş.",
            ],
            note: "Hujjatlar siz taqdim etgan haqiqiy ma’lumotlar asosida tayyorlanadi.",
          },
          de: {
            title: "Motivationsschreiben und akademischer Lebenslauf",
            description: "Eine Hochschule oder ein Förderprogramm möchte verstehen, warum Sie diesen Bildungsweg wählen. Statt allgemeiner Floskeln arbeiten wir Ihre tatsächlichen Interessen, bisherigen Studienerfahrungen und Ziele für das Motivationsschreiben heraus.",
            includes: [
              "Inhalt und Aufbau des Motivationsschreibens passend zum Programm.",
              "Ausbildung, akademische Projekte und Erfahrungen im Lebenslauf strukturieren.",
              "Sprache, Rechtschreibung und Bezug zu den Programmanforderungen überprüfen.",
            ],
            note: "Die Unterlagen beruhen auf Ihren tatsächlichen Angaben.",
          },
        },
      },
      {
        id: "document-organization",
        copy: {
          uz: {
            title: "Hujjatlarni tartibga soliş",
            description: "Ariza topşirişdan oldin qaysi hujjat bor, qaysi biri yetişmayotganini biliş muhim. Tarqoq PDF fayllar, attestatlar, diplomlar yoki tasdiqlovçi hujjatlarni kerakli tartibga keltirişda yordam beramiz.",
            includes: [
              "Hujjatlar röyxatini tuziş va mavjud nusxalarni saralaş.",
              "Fayl nomlari, tartibi, format va hajmini tegişli ariza talablariga moslaştiriş.",
              "Yetişmayotgan tarjima yoki tasdiq masalalarini aniqlaş.",
            ],
            note: "Rasmiy tarjima, notarial tasdiq yoki hujjatni tasdiqlaşni vakolatli mutaxassis bajaradi.",
          },
          de: {
            title: "Unterlagen strukturieren",
            description: "Vor einer Bewerbung oder Antragstellung sollte klar sein, welche Dokumente vorliegen und welche noch fehlen. Wir helfen dabei, verstreute PDF-Dateien, Zeugnisse, Diplome und Nachweise in eine nachvollziehbare Ordnung zu bringen.",
            includes: [
              "Dokumentenliste erstellen und vorhandene Nachweise sortieren.",
              "Dateinamen, Reihenfolge, Format und Dateigröße an die Antragsvorgaben anpassen.",
              "Fehlende Übersetzungen oder Beglaubigungen identifizieren.",
            ],
            note: "Amtliche Übersetzungen oder Beglaubigungen sind Sache der dafür befugten Stellen.",
          },
        },
      },
      {
        id: "recognition-organization",
        copy: {
          uz: {
            title: "Anerkennung jarayoni böyiça taşkiliy yordam",
            description: "Çet elda olingan kasbiy yoki akademik malakangizni Germaniyada tan oldiriş niyatingiz bormi? Qaysi idora yoki taşkilotga murojaat qiliş kerakligini rasmiy manbalar orqali aniqlab, jarayonni tuşunarli bosqiçlarga ajratişda yordam beramiz.",
            includes: [
              "Kasbingizga mos rasmiy ma’lumot manbalari va murojaat joyini topiş.",
              "E’lon qilingan hujjatlar röyxati va ariza jarayonini tartibga soliş.",
              "Murojaatga tayyorgarlik va keyingi taşkiliy qadamlarni rejalaştiriş.",
            ],
            note: "Bu taşkiliy yordam. Biz huquqiy maslahat bermaymiz; malakani tan oliş haqida vakolatli idora qaror qiladi.",
          },
          de: {
            title: "Organisatorische Hilfe bei Anerkennungsverfahren",
            description: "Möchten Sie einen im Ausland erworbenen Berufs- oder Hochschulabschluss in Deutschland anerkennen lassen? Wir unterstützen Sie bei der Orientierung anhand offizieller Informationen und dabei, die einzelnen organisatorischen Schritte des Verfahrens zu verstehen.",
            includes: [
              "Passende offizielle Informationsquellen und Anlaufstellen für Ihren Beruf finden.",
              "Veröffentlichte Dokumentenanforderungen und den Antragsablauf strukturieren.",
              "Kontaktaufnahme und weitere organisatorische Schritte vorbereiten.",
            ],
            note: "Dies ist organisatorische Unterstützung, keine Rechtsberatung. Über die Anerkennung entscheidet die zuständige Stelle.",
          },
        },
      },
    ],
  },
];

// Category presentation remains fixed. Service entries below are the original seed,
// retained for migration/regression tests, not runtime catalogue reads.
export function getServiceCategories(locale: Locale): readonly Omit<CatalogGroup, "items">[] {
  return categories.map(group => ({ id: group.id, title: group.title[locale], summary: group.summary[locale] }));
}

export function getServiceCatalogEntry(id: string, locale: Locale): { title: string; categoryTitle: string } | null {
  for (const group of categories) {
    const item = group.items.find((service) => service.id === id);
    if (item) return { title: item.copy[locale].title, categoryTitle: group.title[locale] };
  }
  return null;
}

export function getServiceCatalog(locale: Locale): readonly CatalogGroup[] {
  return categories.map((group) => ({
    id: group.id,
    title: group.title[locale],
    summary: group.summary[locale],
    items: group.items.map((service) => ({
      id: service.id,
      ...service.copy[locale],
    })),
  }));
}
