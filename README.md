# 📡 WebRTC-näytönjako

Reaaliaikainen video- ja näytönjako selaimesta toiseen, ilman kolmannen osapuolen palveluita.

> Rakennettu vanhan koulukunnan vanilla JavaScriptillä — ei React, ei build-vaihetta, ei riippuvuuksia frontendissä. Vain selain, Node.js ja WebRTC.

## Mitä tämä tekee

Avaa **vastaanottaja**-sivu kannettavalla → näet QR-koodin. Skannaat sen puhelimella → puhelimen Safari avaa **lähettäjä**-sivun valmiilla huonekoodilla. Yksi klikkaus, ja puhelimen kameran tai näytön sisältö virtaa kannettavan selaimeen — suoraan, ilman pilvipalvelua välissä.

Käyttötapauksia:

- Puhelimen kamera dokumenttikameraksi tai webkameraksi
- Näytön nopea jakaminen toiselle laitteelle samassa verkossa
- Etäkatselu (esim. tarkistuskamera puhelimesta)
- Demo siitä, miten WebRTC oikeasti toimii

## Ominaisuudet

**Yhdistäminen**
- 🔢 Automaattinen huonekoodi (4-numeroinen)
- 📷 QR-koodi yhdistämiseen puhelimella
- 🔗 URL-parametri huoneen koodille (skannattaessa avautuu valmiina)

**Lähettäjä (puhelin)**
- 📷 Kameran jako (etu- ja takakamera, vaihto lennosta)
- 🖥️ Näytön jako (jos selain tukee `getDisplayMedia`)
- 🎤 Audion mute/unmute
- 📹 Videon mute/unmute
- ⏱️ Lähetyksen kesto

**Vastaanottaja (kannettava)**
- ⛶ Koko näytön tila
- 📸 Pysäytyskuvan tallennus PNG:nä
- ⏺ Koko videovirran tallennus WebM:nä (`MediaRecorder` API)
- 📊 Reaaliaikaiset tilastot: resoluutio, FPS, bittinopeus, pakettihäviö, jitter
- 🚦 Yhteyden laadun automaattinen seuranta

**Palvelin**
- 🔒 Itse-allekirjoitettu HTTPS (vaaditaan WebRTC:lle)
- 🌐 Näyttää kaikki paikalliset IP-osoitteet käynnistyessään
- 🏠 Huonepohjainen yhdistäminen (useita yhtäaikaisia istuntoja)

## Tekninen pino

```
┌────────────────┐         ┌──────────────────┐         ┌────────────────┐
│  Lähettäjä     │ ◄────── │  Signalointi     │ ──────► │  Vastaanottaja │
│  (Safari)      │         │  Socket.IO       │         │  (Chrome/Edge) │
└───────┬────────┘         │  + Express       │         └────────┬───────┘
        │                  │  + Node.js       │                  │
        │                  └──────────────────┘                  │
        │                                                        │
        └────── WebRTC peer-to-peer (RTP/SRTP) ─────────────────►
                Video- ja audiovirta kulkee suoraan
                selainten välillä — ei palvelimen kautta
```

**Frontend:** Vanilla HTML, CSS ja JavaScript. Ei kehyksiä, ei kääntäjiä.
**Backend:** Node.js + Express + Socket.IO. Vain signalointi.
**Yhteys:** WebRTC (`RTCPeerConnection`, ICE, STUN).

## Asennus ja käyttö

### Edellytykset

- Node.js 18+
- OpenSSL (Git Bashin mukana, tai erikseen Windowsille)
- Kaksi laitetta samassa lähiverkossa

### 1. Asenna riippuvuudet

```bash
npm install
```

### 2. Luo HTTPS-sertifikaatti

WebRTC vaatii HTTPS:n toimiakseen muualla kuin localhostissa. Luo itse-allekirjoitettu sertifikaatti:

```bash
npm run cert
```

Tämä luo kansiot `cert/key.pem` ja `cert/cert.pem`.

> **Windowsissa Git Bashilla**: huomaa että polku-kysymys vaatii kaksi vinoviivaa: `"//CN=localhost"`. Tämä on otettu huomioon `npm run cert` -skriptissä.

### 3. Käynnistä palvelin

```bash
npm start
```

Palvelin tulostaa kaikki paikalliset IP-osoitteet, joiden kautta puhelin voi yhdistyä.

### 4. Käytä

1. Avaa kannettavalla `https://localhost:3000` ja valitse **Vastaanottaja**
2. Hyväksy sertifikaattivaroitus (kerran)
3. Skannaa QR-koodi puhelimella **TAI** avaa puhelimen selaimessa palvelimen ilmoittama IP, valitse **Lähettäjä**, ja anna huonekoodi
4. Hyväksy sertifikaatti puhelimessa (ks. ohje alla)
5. Paina puhelimessa "Jaa kamera" — kuva ilmestyy kannettavalle

### iPhonen sertifikaatin asennus

iOS:n Safari ei salli kameran käyttöä epäluotetulla sertifikaatilla. Kerran tehtävä toimenpide:

1. Lähetä `cert/cert.pem` itsellesi sähköpostilla, ja avaa viesti iPhonen Mail-sovelluksessa
2. Pidä sormea liitteen päällä → "Lataa profiili"
3. Asetukset → yläosassa "Profiili ladattu" → Asenna
4. Asetukset → Yleiset → Tietoja → **Sertifikaattien luotettavuusasetukset** → käännä localhost päälle
5. Sulje Safari kokonaan ja avaa uudelleen

Chromessa ja Edgessä Windowsilla riittää "Lisäasetukset → Jatka silti".

## Kansiorakenne

```
.
├── server.js              # Node.js-signalointipalvelin
├── package.json
├── public/
│   ├── index.html         # Etusivu, roolivalinta
│   ├── laheta.html        # Lähettäjä (puhelin)
│   ├── vastaanota.html    # Vastaanottaja (kannettava)
│   ├── shared.js          # Yhteiset apufunktiot
│   ├── style.css          # Yhtenäinen tyyli
│   └── qrcode.js          # QR-kirjasto (MIT, Kazuhiko Arase)
└── cert/                  # Itse-allekirjoitetut sertifikaatit (luodaan)
    ├── key.pem
    └── cert.pem
```

## Mitä tässä projektissa opin

Tämä oli ensimmäinen JavaScript-projektini, jossa frontendin lisäksi tehdään oikea backend ja reaaliaikaista kommunikaatiota selainten välillä.

**Verkko-osaaminen:**
- HTTPS-sertifikaattien rooli kehityksessä — miksi `getUserMedia` ei toimi `http://`:n yli
- WebRTC:n signalointi vs. itse media-virta — palvelimen rooli on alustava, ei välittäjä
- ICE, STUN ja NAT-läpäisy: miten kaksi laitetta löytävät toisensa lähiverkossa
- Mitä Socket.IO oikeastaan tekee WebSocketin päällä

**Selainrajapinnat:**
- `getUserMedia` ja `getDisplayMedia` — luvat, rajoitukset, ja eroja iOS Safarin ja Chromen välillä
- `RTCPeerConnection`-elinkaari, ICE-kandidaattien kerääminen
- `MediaRecorder` videovirran tallennukseen
- Tilastojen lukeminen `getStats()`-metodilla

**Käytännön Windows-pulmat:**
- Git Bashin "MSYS-polkukonversio" rikkoo OpenSSL-komennon `-subj`-parametrin
- Windowsin palomuurisäännön luominen PowerShellillä porttia 3000 varten
- iOS:n sertifikaattien luotettavuusasetukset — kaksivaiheinen (asennus + aktivointi)

## Tunnetut rajoitukset

- Toimii vain samassa lähiverkossa ilman TURN-palvelinta. Internetin yli pitäisi konfiguroida TURN-palvelin (esim. coturn) tai käyttää palvelua kuten Twilio.
- iPhone Safari ei tue oikeaa näytön peilausta selaimesta — vain kameran ja Safarin oman välilehden jako.
- Itse-allekirjoitettu sertifikaatti vaatii käyttäjältä luottamustoimenpiteet.
- Vain kaksi osallistujaa per huone (1-1 -yhteys). Useamman osallistujan tukea varten pitäisi rakentaa SFU.

## Mahdollisia jatkokehitysideoita

- TURN-palvelimen integraatio internet-skaalaiseen käyttöön
- Mediavirran laadun säätö verkon perusteella (`setParameters`)
- Tekstipohjainen chat samalla yhteydellä (`RTCDataChannel`)
- Useamman osallistujan tuki (mesh tai SFU)
- PWA-asennus puhelimeen offline-tukea varten
- Salasanasuojattu huone

## Lisenssi

MIT.

QR-koodi-kirjasto: qrcode-generator, © Kazuhiko Arase, MIT.
