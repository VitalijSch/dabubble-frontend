import { ExternalLink, LegalList, LegalSection } from "./LegalPage";

const GOOGLE_PRIVACY_POLICY_URL = "https://policies.google.com/privacy";

export function RegistrationSection() {
  return (
    <LegalSection title="4. Registrierung und Benutzerkonto">
      <p>Wenn Sie ein Konto anlegen, verarbeite ich:</p>
      <LegalList>
        <li>Ihren vollständigen Namen,</li>
        <li>Ihre E-Mail-Adresse,</li>
        <li>Ihr Passwort (nur als sicherer, nicht umkehrbarer Hash, nie im Klartext),</li>
        <li>Ihr Profilbild (ein selbst hochgeladenes Bild oder einen vorgegebenen Avatar),</li>
        <li>den Zeitpunkt der Registrierung und der Bestätigung Ihrer E-Mail-Adresse,</li>
        <li>
          den Zeitpunkt, zu dem Sie dieser Datenschutzerklärung zugestimmt haben, und deren Version.
        </li>
      </LegalList>
      <p>
        Ihr Name und Ihr Profilbild sind für andere Nutzerinnen und Nutzer von DABubble sichtbar.
        Ihre E-Mail-Adresse kann im Profil für andere Mitglieder angezeigt werden, damit diese Sie
        finden und erkennen können.
      </p>
      <p>
        Rechtsgrundlage ist die Bereitstellung des Dienstes, den Sie nutzen möchten (Art. 6 Abs. 1
        lit. b DSGVO). Die Daten werden gespeichert, solange Ihr Konto besteht.
      </p>
    </LegalSection>
  );
}

export function VerificationEmailSection() {
  return (
    <LegalSection title="5. Bestätigungs-E-Mails">
      <p>
        Nach der Registrierung sende ich Ihnen eine E-Mail mit einem Link, mit dem Sie Ihre
        E-Mail-Adresse bestätigen. Für den Versand nutze ich Gmail von Google Ireland Limited,
        Irland. Dabei werden Ihre E-Mail-Adresse, Ihr Name und der Inhalt der E-Mail an Google
        übermittelt.
      </p>
      <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.</p>
    </LegalSection>
  );
}

export function GoogleLoginSection() {
  return (
    <LegalSection title="6. Anmeldung mit Google">
      <p>
        Sie können sich mit Ihrem Google-Konto anmelden. Dabei werden Sie zu Google (Google Ireland
        Limited, Irland) weitergeleitet und melden sich dort an. Google teilt mir anschließend Ihren
        Namen, Ihre E-Mail-Adresse und eine eindeutige Google-Kennung mit. Ich speichere diese
        Kennung, um Ihr Google-Konto Ihrem DABubble-Konto zuzuordnen. Zugriffs-Token von Google
        werden nicht gespeichert, und ich greife nicht auf weitere Daten Ihres Google-Kontos zu.
      </p>
      <p>
        Die Anmeldung mit Google ist freiwillig. Sie können sich auch mit E-Mail und Passwort
        registrieren. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Für die Verarbeitung bei
        Google gilt die Datenschutzerklärung von Google:{" "}
        <ExternalLink href={GOOGLE_PRIVACY_POLICY_URL} />
      </p>
    </LegalSection>
  );
}

export function GuestAccessSection() {
  return (
    <LegalSection title="7. Gast-Zugang">
      <p>
        Mit dem Gast-Zugang können Sie DABubble ohne Registrierung ausprobieren. Dafür lege ich ein
        vorübergehendes Gastkonto ohne Ihre persönlichen Angaben an. Das Gastkonto wird nach 24
        Stunden automatisch gelöscht, zusammen mit allen Inhalten, die Sie als Gast erstellt haben.
      </p>
      <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.</p>
    </LegalSection>
  );
}
