import { ContactEmailLink, ExternalLink, LegalList, LegalSection } from "./LegalPage";

const SUPERVISORY_AUTHORITY_URL = "https://www.baden-wuerttemberg.datenschutz.de";

export function RecipientSection() {
  return (
    <LegalSection title="12. Empfänger und Übermittlung in Drittländer">
      <p>
        Ich gebe Ihre Daten nur an diese Dienstleister weiter, die sie in meinem Auftrag
        verarbeiten:
      </p>
      <LegalList>
        <li>Vercel Inc., USA (Hosting der Website),</li>
        <li>Oracle Corporation, USA, Rechenzentrum in Frankfurt am Main (Server),</li>
        <li>Supabase Inc., USA, Rechenzentrum in Irland (Datenbank und Dateien),</li>
        <li>Google Ireland Limited, Irland (E-Mail-Versand und Anmeldung mit Google).</li>
      </LegalList>
      <p>
        Einige dieser Unternehmen haben ihren Sitz in den USA oder gehören zu US-Konzernen, sodass
        ein Zugriff aus den USA nicht ausgeschlossen werden kann. Die Übermittlung ist durch das
        EU-US Data Privacy Framework (Angemessenheitsbeschluss der EU-Kommission) oder durch
        Standardvertragsklauseln der EU-Kommission abgesichert.
      </p>
      <p>
        Eine Weitergabe an andere Dritte findet nicht statt, außer ich bin gesetzlich dazu
        verpflichtet.
      </p>
    </LegalSection>
  );
}

export function RetentionSection() {
  return (
    <LegalSection title="13. Speicherdauer">
      <p>
        Ich speichere personenbezogene Daten nur so lange, wie es für den jeweiligen Zweck nötig
        ist:
      </p>
      <LegalList>
        <li>Kontodaten und Chat-Inhalte: bis zur Löschung Ihres Kontos,</li>
        <li>Gastkonten mit allen Inhalten: 24 Stunden,</li>
        <li>IP-Adressen zum Schutz vor Missbrauch: höchstens eine Stunde.</li>
      </LegalList>
    </LegalSection>
  );
}

export function AccountDeletionSection() {
  return (
    <LegalSection title="14. Konto löschen">
      <p>
        Sie können Ihr Konto jederzeit in Ihrem Profil löschen oder die Löschung per E-Mail an{" "}
        <ContactEmailLink /> verlangen. Dabei werden Ihre Kontodaten, Ihr Profilbild sowie Ihre
        Nachrichten und hochgeladenen Dateien gelöscht.
      </p>
    </LegalSection>
  );
}

export function RightsSection() {
  return (
    <LegalSection title="15. Ihre Rechte">
      <p>Sie haben das Recht auf:</p>
      <LegalList>
        <li>Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO),</li>
        <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
        <li>Löschung Ihrer Daten (Art. 17 DSGVO),</li>
        <li>Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
        <li>Datenübertragbarkeit (Art. 20 DSGVO),</li>
        <li>
          Widerspruch gegen Verarbeitungen, die auf meinem berechtigten Interesse beruhen (Art. 21
          DSGVO).
        </li>
      </LegalList>
      <p>
        Wenden Sie sich dafür formlos an <ContactEmailLink />.
      </p>
      <p>
        Sie haben außerdem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren
        (Art. 77 DSGVO). Für mich zuständig ist der Landesbeauftragte für den Datenschutz und die
        Informationsfreiheit Baden-Württemberg: <ExternalLink href={SUPERVISORY_AUTHORITY_URL} />
      </p>
    </LegalSection>
  );
}

export function DataSecuritySection() {
  return (
    <LegalSection title="16. Datensicherheit">
      <p>
        Alle Verbindungen zu DABubble sind per HTTPS verschlüsselt. Passwörter werden nur als
        sicherer Hash gespeichert. Hochgeladene Dateien sind nicht öffentlich abrufbar.
      </p>
    </LegalSection>
  );
}

export function ChangesSection() {
  return (
    <LegalSection title="17. Änderungen dieser Datenschutzerklärung">
      <p>
        Ich passe diese Datenschutzerklärung an, wenn sich DABubble oder die rechtlichen Vorgaben
        ändern. Es gilt die jeweils aktuelle Fassung auf dieser Seite.
      </p>
    </LegalSection>
  );
}
