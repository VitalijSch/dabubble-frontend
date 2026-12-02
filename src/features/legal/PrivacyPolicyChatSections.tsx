import { LegalList, LegalSection } from "./LegalPage";

export function ChatSection() {
  return (
    <LegalSection title="8. Chat: Kanäle, Threads und Direktnachrichten">
      <p>Wenn Sie den Chat nutzen, verarbeite ich die Inhalte, die Sie erstellen:</p>
      <LegalList>
        <li>Nachrichten in Kanälen, Antworten in Threads und Direktnachrichten,</li>
        <li>
          Kanäle, die Sie anlegen, mit Name und Beschreibung, sowie Ihre Kanal-Mitgliedschaften,
        </li>
        <li>Reaktionen (zum Beispiel Emojis) und Erwähnungen anderer Personen,</li>
        <li>Dateien und Bilder, die Sie in Nachrichten hochladen,</li>
        <li>Datum und Uhrzeit Ihrer Nachrichten sowie Änderungen daran,</li>
        <li>Ihren Online-Status, damit andere sehen, ob Sie gerade aktiv sind.</li>
      </LegalList>
      <p>
        Nachrichten in einem Kanal sehen alle Mitglieder dieses Kanals. Direktnachrichten sehen nur
        die beteiligten Personen. Die Übertragung ist verschlüsselt (HTTPS bzw. WSS), die
        Nachrichten sind jedoch nicht Ende-zu-Ende-verschlüsselt. Teilen Sie deshalb keine besonders
        sensiblen Daten im Chat.
      </p>
      <p>
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Die Inhalte werden gespeichert, bis Sie sie
        löschen oder Ihr Konto gelöscht wird.
      </p>
    </LegalSection>
  );
}

export function UploadSection() {
  return (
    <LegalSection title="9. Profilbilder und Dateien">
      <p>
        Hochgeladene Profilbilder und Dateien speichere ich bei Supabase in Irland. Der Speicher ist
        nicht öffentlich: Dateien sind nur über zeitlich begrenzte, signierte Links abrufbar.
      </p>
    </LegalSection>
  );
}

export function CookieSection() {
  return (
    <LegalSection title="10. Cookies und lokaler Speicher">
      <p>
        DABubble verwendet ausschließlich technisch notwendige Cookies. Dafür ist nach § 25 Abs. 2
        Nr. 2 TDDDG keine Einwilligung erforderlich.
      </p>
      <LegalList>
        <li>sessionid: hält Sie angemeldet. Gültig 14 Tage, beim Gast-Zugang 24 Stunden.</li>
        <li>
          csrftoken: schützt Formulare vor gefälschten Anfragen (Cross-Site Request Forgery). Gültig
          1 Jahr.
        </li>
        <li>
          dabubble_session: merkt sich im Browser, dass Sie angemeldet sind, damit die richtige
          Seite angezeigt wird. Enthält keine persönlichen Daten. Gültig 14 Tage, beim Gast-Zugang
          24 Stunden.
        </li>
      </LegalList>
      <p>
        Außerdem speichert Ihr Browser für die Dauer der Sitzung (sessionStorage), dass die
        Start-Animation bereits gelaufen ist. Diese Angabe wird beim Schließen des Tabs gelöscht.
      </p>
      <p>
        Schriftarten werden von meinem eigenen Server geladen. Es findet keine Verbindung zu Google
        Fonts statt.
      </p>
    </LegalSection>
  );
}

export function AbuseProtectionSection() {
  return (
    <LegalSection title="11. Schutz vor Missbrauch">
      <p>
        Um Angriffe auf Konten zu verhindern, begrenze ich die Anzahl von Anmelde- und
        Registrierungsversuchen. Dafür wird Ihre IP-Adresse kurzzeitig gespeichert und spätestens
        nach einer Stunde automatisch gelöscht.
      </p>
      <p>
        Rechtsgrundlage ist mein berechtigtes Interesse an der Sicherheit des Dienstes (Art. 6 Abs.
        1 lit. f DSGVO).
      </p>
    </LegalSection>
  );
}
