# lkristof/userscripts

## PH Power Tools

`ph-power-tools.user.js` – kapcsolható funkciók a **prohardver.hu**, **mobilarena.hu**, **logout.hu**, **fototrend.hu** és **hardverapro.hu** oldalakon.

**[Telepítés – PH Power Tools](https://raw.githubusercontent.com/lkristof/userscripts/main/ph-power-tools.user.js)**

Tampermonkey vagy Violentmonkey ajánlott. Userscript-kezelő nélkül bookmarkletként is futtatható, de a böngésző CORS-/CSP-korlátai egyes funkciókat (például a képfeltöltést és a Gist-szinkront) korlátozhatnak.

A modulok a fejléc **PH Power Tools** menüjében, a **Megjelenés / Hozzászólások / Navigáció / Eszközök** csoportokban kapcsolhatók. A **Mentés** újratölti az oldalt. Az OFF, a széles, a Modern és a Thread nézetnek külön témaoldali kapcsolója is van.

Az **ⓘ** ikonra mutatva, kattintva vagy koppintva elolvashatod az adott beállítás súgóját. A kapcsoló állapota közben változatlan marad. A súgót az ikon újbóli megnyomásával vagy az `Esc` billentyűvel zárhatod be.

### Funkciók

| Funkció                                      | Működés                                                                                                                                                                                                                                                                             |
|----------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Hozzászólások színezése**                  | Kiemeli a saját hozzászólásaidat, a neked érkező válaszokat és a `#akció` vagy `#akcio` jelöléseket. Profilképre kattintva az adott szerzőt és a neki érkező válaszokat emelheted ki. A **Hozzászólások színei** ablakban külön állíthatod a világos és a sötét témához a színeket. |
| **Új hozzászólások jelölése**                | Témánként megjegyzi a legutóbb látott hozzászólás azonosítóját, és megjelöli az új bejegyzéseket. A lapozósáv gombjával az oldalon található első olvasatlan hozzászóláshoz ugorhatsz.                                                                                              |
| **Aktuális topik kiemelése**                 | A megnyitott témát kiemeli a jobb oldalsáv és a fejléc témalistájában.                                                                                                                                                                                                              |
| **Külön görgethető oldalsávok**              | Bekapcsolva az oldalsávok az oldaltól függetlenül, külön görgethetők: asztali nézetben mindkettő, tablet nézetben a jobb oldali.                                                                                                                                                    |
| **Témalisták rendezése**                     | A **Kedvenc fórumtémáim** és **Itt szóltam hozzá** listákat az új hozzászólások száma szerint, csökkenő sorrendbe rendezi.                                                                                                                                                          |
| **Széles nézet**                             | Szélesebb tartalom; a jobb széle húzással állítható, dupla kattintással automatikus szélességre állítható vissza.                                                                                                                                                                   |
| **Thread nézet**                             | Válaszkapcsolatok szerinti hozzászólásfa, összekötő vonalakkal és ágankénti összecsukással (**Összecsuk mind / Kibont mind**). A rejtett szerzők kártyái is lenyithatók.                                                                                                            |
| **Modern nézet**                             | A hozzászólások időrendben, hézagmentesen illeszkedő kártyákon jelennek meg. A név, a rang, a műveletgombok, a sorszám és a dátum egy sorba kerülnek.                                                                                                                               |
| **Hozzászólás kiemelése**                    | A `#msg12345` típusú hivatkozás megnyitásakor a hozzászóláshoz görget, és kiemeli a fejlécét. A fejlécet dupla kattintással is kijelölheted.                                                                                                                                        |
| **Hozzászólás-lánc**                         | A **Lánc** gombbal megtekintheted a kiválasztott hozzászólás előzményeit és válaszágait, akár több fórumoldalról is. A megnyíló ablakban az eredeti hozzászólásokhoz ugorhatsz, és a rejtett bejegyzéseket is megjelenítheted.                                                      |
| **OFF hozzászólások elrejtése**              | `[OFF]` bejegyzések elrejtése és felfedése, Modern/Thread nézetben animációval; a navigáció az elrejtett hozzászólásokat kihagyja.                                                                                                                                                  |
| **Felhasználók elrejtése**                   | Megadott szerzők hozzászólásainak összecsukása, profilképes fejlécből történő felfedése és visszarejtése Modern, Thread és Lánc nézetben; szerkeszthető tiltólista.                                                                                                                 |
| **Fórumlinkek átirányítása**                 | A PH! lapcsalád támogatott fórumhivatkozásait az éppen használt oldalhoz igazítja.                                                                                                                                                                                                  |
| **Billentyűzetes navigáció**                 | Hozzászólások közti léptetés nyilakkal, válaszelőzmény megnyitása `R`-rel és visszalépés `Shift+R`-rel.                                                                                                                                                                             |
| **Mobil navigációs panel**                   | Húzható, összecsukható lebegő panel a hozzászólások és fórumoldalak közti léptetéshez; megjegyzi a helyét.                                                                                                                                                                          |
| **Animált görgetés**                         | Kapcsolható, finom görgetés a hozzászólások közötti navigációhoz.                                                                                                                                                                                                                   |
| **Extra hangulatjelek**                      | További hangulatjeleket tesz elérhetővé a fórum- és privátüzenet-szerkesztőben.                                                                                                                                                                                                     |
| **kek.sh képfeltöltő**                       | Képfeltöltés API-kulccsal, kép/link beszúrása a szerkesztőbe, rácsos/listás galéria, törlés és opcionális Gist-szinkron.                                                                                                                                                            |
| **Nyereményjátékok válaszainak ellenőrzése** | A játék lezárása után ellenőrizheted a válaszaidat. A helyes és hibás válaszokat megjelöli, a nevedet pedig kiemeli a nyerteslistában.                                                                                                                                              |
| **Változásnapló**                            | Frissítés után megjeleníti az újdonságokat színes **ADDED / CHANGED / FIXED** címkékkel; később a menü verziószámára kattintva nyitható meg. A fórumos és GitHub-visszajelzés innen érhető el.                                                                                      |

### Hozzászólás-lánc – többoldalas betöltés

- Megnyitáskor a már betöltött hozzászólásokból építi fel a kiválasztott bejegyzés **előzményeit és saját válaszágait**.
- A **További előzmények betöltése** és **További válaszok betöltése** gombok szükség esetén, kattintásra kérnek le más fórumoldalakat. Az előzmények keresése a hiányzó szülőazonosító alapján, a válaszkeresés későbbi oldalak átvizsgálásával történik.
- A letöltés **200 hozzászólásos tartományokban** zajlik, a beállított fórum-oldalmérettől függetlenül. Példa: `#89605` → `hsz_89601-89800.html`. Egy kattintás legfeljebb **3 új előzményoldalt**, illetve **3 válaszoldalt** vizsgál meg; a keresés folytatható.
- A popup csak a lánchoz tartozó bejegyzéseket jeleníti meg. Megtartja a fórum növekvő/csökkenő sorrendjét, a válaszvonalakat, a színezést és a betöltés közbeni görgetési pozíciót.
- A rejtett szerzők hozzászólásai profilképes, összecsukható fejlécet kapnak. Az aktuális bejegyzést zárt állapotban is teljes kiemelő keret jelzi.
- A beágyazott **YouTube-videók** a popupban is megjelennek és lejátszhatók. A hibás kép-, avatar- és link-URL-ek nem akadályozzák a popup megjelenítését.
- **Gyorsítótár:** a sikeresen háttérben letöltött oldalakat megosztja az ugyanazon fórumoldalon egymás után megnyitott popupok között. **10 perc**, legfeljebb **10 darab 200-as tartomány**, témánként/domainenként elkülönítve, LRU-kidobással. A már látható hozzászólásokat közvetlenül az oldalból olvassa, nem menti ebbe a cache-be.
- A cache **csak JavaScript-memóriában létezik**: oldalfrissítéskor vagy oldalváltáskor elvész, nem része a Gistnek vagy a JSON-mentésnek. Sikertelen betöltés újrapróbálható; a popup bezárása megszakítja a folyamatban lévő kérést.

### Billentyűparancsok

| Billentyű             | Művelet                                         |
|-----------------------|-------------------------------------------------|
| `↑` / `↓`             | Előző / következő látható hozzászólás           |
| `←` / `→`             | Első / utolsó látható hozzászólás               |
| `Shift+↑` / `Shift+↓` | Előző / következő hozzászólás azonosító szerint |
| `R`                   | A kijelölt hozzászólás előzményére ugrás        |
| `Shift+R`             | Visszalépés a bejárt előzményben                |

Szövegbevitel és nyitott képgaléria közben nem aktív. A rejtett OFF hozzászólásokat kihagyja. Az `R`/`Shift+R` előzményt a mobilpanel is használja; a bejárt útvonal `sessionStorage`-ban tárolódik.

### Beállításmentés és Gist-szinkron

A **Kulcsok és szinkron** ablakban az **Összes kulcs törlése** gomb megerősítés után eltávolítja a szkriptből a mentett GitHub-tokent, a Gist azonosítóját és fájlnevét, valamint a kek.sh API-kulcsot. A távoli Gist és a feltöltött képek megmaradnak.

**JSON-export / import:** a PH Power Tools menü export ikonjával menthetők és visszaállíthatók a modulkapcsolók, színpaletták, rejtett felhasználók, nézetállapotok és navigációs beállítások. Külön opcióval az olvasottsági adatok és a kek.sh galéria, illetve az **API-/Gist-kulcsok** is menthetők. Az importálás ellenőrzi a fájlt (maximum **10 MB**), megerősítést kér és újratölti az oldalt. A kulcsokat tartalmazó export **nincs titkosítva**.

**GitHub Gist:** a modulbeállításokat, színpalettákat, rejtett felhasználókat, olvasottsági azonosítókat és kek.sh galériaadatokat szinkronizálja. A helyi nézetállapotok, mobilpanel-pozíció, billentyűzetes előzmények és API-kulcsok **nem szinkronizálódnak**.

<details>
<summary>Gist beállítása</summary>

1. Hozz létre [fine-grained GitHub-tokent](https://github.com/settings/personal-access-tokens) **Account permissions → Gists: Read and write** jogosultsággal.
2. Hozz létre egy [Gistet](https://gist.github.com) `ph_forum_settings.json` fájllal, amelynek kezdeti tartalma `{}`.
3. A scriptben nyisd meg a **Kulcsok és szinkron** menüt, és add meg a tokent, a Gist ID-t és a fájlnevet; majd **Mentés**.

**Figyelem:** meglévő beállítások mellett az első Gist-kapcsolódás előtt készíts JSON-exportot. Az üres Gist felülírhatja a még nem módosított helyi, szinkronizált adatokat; szükség esetén importáld vissza a mentést. A *Secret Gist* link birtokában a tartalma elolvasható. A hozzáférési tokenek nem kerülnek a Gistbe.

</details>

### Képernyőképek

**Menü**

[![menu-light](https://raw.githubusercontent.com/lkristof/userscripts/main/img/menu-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/menu-light.jpg)
[![menu-dark](https://raw.githubusercontent.com/lkristof/userscripts/main/img/menu-dark-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/menu-dark.jpg)

**Saját és rád válaszoló hozzászólások**

[![colorize-own-light](https://raw.githubusercontent.com/lkristof/userscripts/main/img/own-reply-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/own-reply-light.jpg)
[![colorize-own-dark](https://raw.githubusercontent.com/lkristof/userscripts/main/img/own-reply-dark-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/own-reply-dark.jpg)

**`#akcio` jelölésű hozzászólások**

[![colorize-akcio-light](https://raw.githubusercontent.com/lkristof/userscripts/main/img/akcio-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/akcio-light.jpg)
[![colorize-akcio-dark](https://raw.githubusercontent.com/lkristof/userscripts/main/img/akcio-dark-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/akcio-dark.jpg)

**Felhasználó hozzászólásainak kiemelése (arcképre kattintva)**

[![colorize-avatar-focus-light](https://raw.githubusercontent.com/lkristof/userscripts/main/img/avatar-click-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/avatar-click-light.jpg)
[![colorize-avatar-focus-dark](https://raw.githubusercontent.com/lkristof/userscripts/main/img/avatar-click-dark-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/avatar-click-dark.jpg)

### Hozzászólás-lánc

[![chain-light](https://raw.githubusercontent.com/lkristof/userscripts/main/img/chain-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/chain-light.jpg)
[![chain-dark](https://raw.githubusercontent.com/lkristof/userscripts/main/img/chain-dark-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/chain-dark.jpg)

### Hozzászólás kiemelése (`#msgXXXX`)

[![msg-anchor-highlight-light](https://raw.githubusercontent.com/lkristof/userscripts/main/img/msg-highlight-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/msg-highlight-light.jpg)
[![msg-anchor-highlight-dark](https://raw.githubusercontent.com/lkristof/userscripts/main/img/msg-highlight-dark-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/msg-highlight-dark.jpg)

**Normál vs. széles**

[![normal-view](https://raw.githubusercontent.com/lkristof/userscripts/main/img/normal-view-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/normal-view-light.jpg)
[![wide-view](https://raw.githubusercontent.com/lkristof/userscripts/main/img/wide-view-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/wide-view-light.jpg)

**Thread nézet**

[![thread-view-light](https://raw.githubusercontent.com/lkristof/userscripts/main/img/thread-view-light-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/thread-view-light.jpg)
[![thread-view-dark](https://raw.githubusercontent.com/lkristof/userscripts/main/img/thread-view-dark-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/thread-view-dark.jpg)

**Felhasználó rejtése (elrejtés, rejtve, felfedve, feloldás, menü)**

[![dropdown-hide](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-dropdown-hide-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-dropdown-hide.jpg)
[![hidden](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-hidden-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-hidden.jpg)
[![shown](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-shown-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-shown.jpg)
[![dropdown-unhide](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-dropdown-unhide-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-dropdown-unhide.jpg)
[![user-menu](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-menu-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/hide-user-menu.jpg)

**Képfeltöltés kek.sh-ra**

[![grid](https://raw.githubusercontent.com/lkristof/userscripts/main/img/keksh-grid-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/keksh-grid.jpg)
[![list](https://raw.githubusercontent.com/lkristof/userscripts/main/img/keksh-list-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/keksh-list.jpg)

**Színek testreszabása**

[![colorize-config](https://raw.githubusercontent.com/lkristof/userscripts/main/img/colorize-config-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/colorize-config.jpg)

**Kulcsok / szinkron beállítások**

[![sync-config](https://raw.githubusercontent.com/lkristof/userscripts/main/img/sync-config-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/sync-config.jpg)

**Export / Import**

[![export-import](https://raw.githubusercontent.com/lkristof/userscripts/main/img/export-import-th.jpg)](https://raw.githubusercontent.com/lkristof/userscripts/main/img/export-import.jpg)

---

## nCore Tools

`ncore-tools.user.js` – torrentlista, poszternézet, qBittorrent és nyilvántartási funkciók.

**[Telepítés – nCore Tools](https://raw.githubusercontent.com/lkristof/userscripts/main/ncore/ncore-tools.user.js)**

### Funkciók

| Funkció                              | Működés                                                                                                                                                                                                 |
|--------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **qBittorrent integráció**           | A torrenteket a torrentlistából, a lenyíló panelből, a részletező oldalról és poszternézetből is elküldheted a qBittorrentnek. A WebUI címét az **Általános** fülön adhatod meg.                        |
| **Automatikus címkézés**             | A szkripttel a qBittorrenthez adott új torrentek automatikusan megkapják a beállított címkéket. A korábban hozzáadott torrentek címkéi változatlanok maradnak.                                          |
| **Lista / poszter nézet**            | A torrentlista egy kattintással klasszikus lista- vagy kártyás poszternézetre váltható; a választott nézetet a script megjegyzi.                                                                        |
| **Poszterkártyák**                   | A kártyákon megjelenhet a borító, kategória, minőség/formátum, IMDb értékelés, méret, seed/leech adatok és feltöltési idő, valamint letöltés-, könyvjelző-, qBittorrent- és „Láttam már” műveletek.     |
| **Poszteres részletező ablak**       | Poszternézetben a borítóra vagy a címre kattintva a torrent natív lenyíló részletei felugró ablakban nyithatók meg, ahonnan a teljes részletező oldal új lapon is elérhető.                             |
| **Népszerű torrentek kiemelése**     | A pozitív visszajelzések alapján kiemeli a torrenteket. A szükséges `+` jelek minimuma a beállításokban módosítható; alapértelmezés: **3**.                                                             |
| **„Láttam már” jelölés**             | Filmek jelölhetők a listában dupla kattintással, a részletező oldalon vagy poszternézetben. A jelölt filmek elhalványulnak, a mentett lista pedig külön fülön kezelhető.                                |
| **IMDb-alapú keresés**               | A torrent részletező oldalán a „Más verziók” mellett megjelenő **Keresés** hivatkozás az IMDb-azonosítóra keres rá az nCore-on, ha az azonosító kinyerhető.                                             |
| **Látott filmek Gist-szinkronja**    | A látott filmek IMDb-azonosítóval, címmel és időbélyeggel GitHub Gistbe szinkronizálhatók több böngésző vagy eszköz között.                                                                             |
| **qBittorrent letöltési előzmények** | A qBittorrentnek elküldött torrenteket a script helyben nyilvántartja, külön **Letöltések** fülön megjeleníti, és Gist használatakor szinkronizálja is.                                                 |
| **Képek beágyazása**                 | A torrentlista lenyíló leírásában a csatolt és hivatkozott képeket közvetlenül megjeleníti, a támogatott FancyBox működését megtartva.                                                                  |
| **Reklámok elrejtése**               | A főoldalon és a torrentoldalon ismert reklámelemeket CSS-sel elrejti.                                                                                                                                  |
| **Lenyitható köszönetlista**         | A köszönetek száma mindig látszik. Az „Akik eddig megköszönték” sorra kattintva megjelennek a profillinkek. A köszönőgomb összecsukott listánál is használható.                                         |
| **Dereferer linkek eltávolítása**    | A támogatott dereferer köztes linkeket közvetlen cél-URL-re cseréli, és `nofollow` / `noreferrer` attribútumokat használ.                                                                               |

### Beállítások

Az infosáv **[nCore Tools]** hivatkozására kattintva megnyílik az **nCore Tools - beállítások** ablak.

- **Általános** – modulok, a qBittorrent WebUI címe, címkék és kiemelési küszöbérték
- **Látott filmek** – lista és törlés
- **Letöltések** – a qBittorrentnek elküldött torrentek
- **Szinkronizáció** – Gist-kapcsolat és kézi szinkron

Az **nCore Tools → Általános → Integrációk** részen kapcsold be a **qBittorrent integráció** opciót. A **qBittorrent WebUI URL** mezőbe írd be a WebUI címét, például `http://127.0.0.1:8080`. A korábban mentett cím megmarad. Ha még nincs beállított cím, a qBittorrent gomb erre a mezőre visz. Mentés után kattints újra a gombra a küldéshez.

A **Címkék** mezőbe írj egy címkét (pl. `nCore`) vagy többet vesszővel elválasztva (pl. `nCore, filmek`), majd kattints a **Mentés és újratöltés** gombra. A mező alapértelmezés szerint üres. Az automatikus címkézés kikapcsolásához töröld a mező tartalmát, majd mentsd a beállításokat.

A lista/poszter nézet és az IMDb-keresés külön modulkapcsoló nélkül használható. A választott torrentnézet megmarad.

### Gist-szinkron

A **Szinkronizáció** fülön a GitHub-token és Gist ID szükséges, az alapértelmezett fájlnév `ncore_seen.json`. A **Mentés és újratöltés** vagy a **Szinkronizálás most** gomb használható.

A Gist a `movies` (látott filmek, időbélyegek, állapotok) és `downloads` (elküldött torrentek) adatait szinkronizálja. A **Láttam már** és a **qBittorrent integráció** közül legalább egy bekapcsolt modul esetén automatikus szinkron is működik; a kézi szinkron ettől függetlenül elérhető. A jelölés visszavonása is szinkronizálódik.

A szkript a címkéket a torrent hozzáadásakor elküldi a qBittorrentnek. A címkék, a WebUI címe, a modulbeállítások és a GitHub-token nem kerülnek a Gistbe.

---

## BitHUmen Tools

**[Telepítés – BitHUmen Tools](https://raw.githubusercontent.com/lkristof/userscripts/main/bithumen/bithumen-tools.user.js)**

A BitHUmen letöltési linkjei mellett a **[qB]** gombbal küldhetsz torrentet a qBittorrentnek. A böngésző a BitHUmen-bejelentkezéseddel tölti le a `.torrent` fájlt, majd feltölti a WebUI-ba. A küldés idejére a gomb inaktív.

Az infosáv **[BitHUmen Tools]** hivatkozása a **BitHUmen Tools - beállítások** ablakot nyitja meg. A **Mentés** gombbal a módosítások oldalfrissítés nélkül életbe lépnek.

- **Általános** – Itt állíthatod be a WebUI címét és a címkéket. Ha nincs beállított cím, a **[qB]** gomb a címmezőre visz. Mentés után kattints újra a gombra a küldéshez. A címkéket vesszővel válaszd el, például `BitHUmen, filmek`. Az üres és ismétlődő elemek kimaradnak. Üres mezővel kikapcsolhatod a címkézést.
- **Letöltések** – A szkript minden sikeres küldést automatikusan ment, a legújabbat mutatja elsőként. Azonos torrentazonosítónál a legutóbbi küldés marad a listában. Nincs darabszámkorlát, és az előzmények a szkriptből nem törölhetők.
- **Szinkronizáció** – Az előzményeket több böngésző vagy eszköz között is megoszthatod GitHub Gist segítségével. Kapcsolat nélkül az előzmények helyben maradnak.

### Gist-szinkron

A **Szinkronizáció** fülön add meg a Gist olvasására és írására jogosult GitHub-tokent és a Gist ID-t. Az alapértelmezett fájlnév `bithumen_downloads.json`. Minden eszközön ugyanazt a Gist ID-t és fájlnevet állítsd be.

Beállított Gist esetén a szkript mentéskor, oldalbetöltéskor és sikeres küldések után automatikusan egyesíti a helyi és a távoli listát. A **Szinkronizálás most** gombbal ezt kézzel is elindíthatod. A **Leválasztás** eltávolítja a mentett kapcsolatot és a tokent az adott böngészőből. Az előzmények mindkét helyen megmaradnak.

A Gistbe a torrentek azonosítója, címe és küldési ideje kerül. A GitHub-tokent a szkript a userscript-kezelő tárhelyén menti. A mentett token a **Szinkronizáció** fülön olvasható és szerkeszthető. A WebUI címe, a címkék és a letöltési linkek helyben maradnak.

---

## Licenc

[MIT License](LICENSE)
