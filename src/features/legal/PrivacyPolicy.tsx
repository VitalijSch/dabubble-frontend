import { ContactEmailLink, LegalList, LegalPage, LegalSection, OwnerAddress } from "./LegalPage";
import {
  GoogleLoginSection,
  GuestAccessSection,
  RegistrationSection,
  VerificationEmailSection,
} from "./PrivacyPolicyAccountSections";
import {
  AbuseProtectionSection,
  ChatSection,
  CookieSection,
  UploadSection,
} from "./PrivacyPolicyChatSections";
import {
  AccountDeletionSection,
  ChangesSection,
  DataSecuritySection,
  RecipientSection,
  RetentionSection,
  RightsSection,
} from "./PrivacyPolicyRightsSections";

const TITLE_THAT_HYPHENATES_ON_PHONES = "Daten\u00ADschutz\u00ADerklärung";

export function PrivacyPolicy() {
  return (
    <LegalPage title={TITLE_THAT_HYPHENATES_ON_PHONES}>
      <p>
        Stand: <time dateTime="2026-12-01">1. Dezember 2026</time>
      </p>
      <ControllerSection />
      <SummarySection />
      <HostingSection />
      <RegistrationSection />
      <VerificationEmailSection />
      <GoogleLoginSection />
      <GuestAccessSection />
      <ChatSection />
      <UploadSection />
      <CookieSection />
      <AbuseProtectionSection />
      <RecipientSection />
      <RetentionSection />
      <AccountDeletionSection />
      <RightsSection />
      <DataSecuritySection />
      <ChangesSection />
    </LegalPage>
  );
}

function ControllerSection() {
  return (
    <LegalSection title="1. Verantwortlicher">
      <p>Verantwortlich für die Verarbeitung personenbezogener Daten in DABubble ist:</p>
      <OwnerAddress />
      <p>
        E-Mail: <ContactEmailLink />
      </p>
    </LegalSection>
  );
}

function SummarySection() {
  return (
    <LegalSection title="2. Das Wichtigste in Kürze">
      <p>
        DABubble ist ein privates, nicht kommerzielles Lern- und Portfolioprojekt. Ich verarbeite
        nur die Daten, die für Ihr Konto und den Chat nötig sind. Es gibt kein Tracking, keine
        Analyse-Tools, keine Werbung und keine Weitergabe Ihrer Daten zu Werbezwecken. Ich verwende
        nur technisch notwendige Cookies.
      </p>
    </LegalSection>
  );
}

function HostingSection() {
  return (
    <LegalSection title="3. Hosting und Zugriffsdaten">
      <p>
        Beim Aufruf von DABubble verarbeitet Ihr Browser technisch notwendige Zugriffsdaten:
        IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, Browser und Betriebssystem. Ohne diese
        Daten kann die Website nicht ausgeliefert werden.
      </p>
      <LegalList>
        <li>Die Website (Frontend) wird bei Vercel Inc., USA, gehostet.</li>
        <li>
          Der Server mit der Programmlogik (Backend), der Echtzeit-Chat und der Zwischenspeicher
          laufen bei Oracle Cloud Infrastructure (Oracle Corporation, USA) in einem Rechenzentrum in
          Frankfurt am Main, Deutschland.
        </li>
        <li>
          Datenbank und hochgeladene Dateien liegen bei Supabase Inc. in einem Rechenzentrum in
          Irland.
        </li>
      </LegalList>
      <p>
        Auf meinem eigenen Server werden keine Zugriffsprotokolle mit IP-Adressen gespeichert.
        Vercel verarbeitet Zugriffsdaten zur Auslieferung und Absicherung der Website und speichert
        sie nur kurzzeitig.
      </p>
      <p>
        Rechtsgrundlage ist mein berechtigtes Interesse an einem sicheren und funktionierenden
        Angebot (Art. 6 Abs. 1 lit. f DSGVO).
      </p>
    </LegalSection>
  );
}
