import { ContactEmailLink, LegalPage, LegalSection, OwnerAddress } from "./LegalPage";

export function Imprint() {
  return (
    <LegalPage title="Impressum">
      <LegalSection title="Angaben gemäß § 5 DDG">
        <OwnerAddress />
      </LegalSection>

      <LegalSection title="Kontakt">
        <p>
          E-Mail: <ContactEmailLink />
        </p>
      </LegalSection>

      <LegalSection title="Über dieses Projekt">
        <p>
          DABubble ist ein privates, nicht kommerzielles Lern- und Portfolioprojekt. Es wird nicht
          gewerblich betrieben: Es werden keine Waren oder Dienstleistungen verkauft und es gibt
          keine Werbung.
        </p>
      </LegalSection>

      <LegalSection title="Haftung für Inhalte">
        <p>
          Die Inhalte dieser Website wurden mit größter Sorgfalt erstellt. Für die Richtigkeit,
          Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Für
          eigene Inhalte bin ich nach den allgemeinen Gesetzen verantwortlich.
        </p>
      </LegalSection>

      <LegalSection title="Inhalte von Nutzerinnen und Nutzern">
        <p>
          Nachrichten, Kanäle, Threads, Direktnachrichten und Profilbilder in DABubble werden von
          den Nutzerinnen und Nutzern selbst erstellt. Für diese Inhalte sind sie selbst
          verantwortlich. Ich bin nicht verpflichtet, fremde Inhalte zu überwachen. Sobald mir
          rechtswidrige Inhalte bekannt werden, entferne ich sie umgehend. Hinweise darauf senden
          Sie bitte an die oben genannte E-Mail-Adresse.
        </p>
      </LegalSection>

      <LegalSection title="Haftung für Links">
        <p>
          Diese Website kann Links zu externen Websites Dritter enthalten, auf deren Inhalte ich
          keinen Einfluss habe. Für diese fremden Inhalte kann ich daher keine Gewähr übernehmen.
          Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber
          verantwortlich. Zum Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar. Werden
          mir Rechtsverletzungen bekannt, entferne ich solche Links umgehend.
        </p>
      </LegalSection>

      <LegalSection title="Urheberrecht">
        <p>
          Die von mir erstellten Inhalte und Werke auf dieser Website unterliegen dem deutschen
          Urheberrecht. Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung
          außerhalb der Grenzen des Urheberrechts bedürfen meiner schriftlichen Zustimmung. Soweit
          Inhalte auf dieser Website nicht von mir erstellt wurden, werden die Urheberrechte Dritter
          beachtet und entsprechend gekennzeichnet. Sollten Sie trotzdem auf eine
          Urheberrechtsverletzung aufmerksam werden, bitte ich um einen entsprechenden Hinweis.
          Sobald mir Rechtsverletzungen bekannt werden, entferne ich solche Inhalte umgehend.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
