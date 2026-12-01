import type { ReactNode } from "react";

import { AuthCard } from "./AuthCard";
import { LOGIN_PATH } from "./routing";
import { textLink } from "./styles";

const CONTACT_EMAIL = "schwab.vitalij@gmail.com";

const HEIGHT_BETWEEN_HEADER_AND_FOOTER =
  "max-h-[calc(100dvh-600px)] min-h-40 md:max-h-[calc(100dvh-490px)]";

export function Imprint() {
  return (
    <AuthCard title="Impressum" backHref={LOGIN_PATH}>
      <div
        tabIndex={0}
        className={`${HEIGHT_BETWEEN_HEADER_AND_FOOTER} focus-visible:outline-purple-1 mt-8 flex flex-col gap-8 overflow-y-auto rounded-md pr-2 text-lg leading-[25px] focus-visible:outline-2`}
      >
        <ImprintSection title="Angaben gemäß § 5 DDG">
          <address className="not-italic">
            Vitalij Schwab
            <br />
            Kirschbaumallee 18
            <br />
            77933 Lahr
            <br />
            Deutschland
          </address>
        </ImprintSection>

        <ImprintSection title="Kontakt">
          <p>
            E-Mail:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={textLink}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </ImprintSection>

        <ImprintSection title="Über dieses Projekt">
          <p>
            DABubble ist ein privates, nicht kommerzielles Lern- und Portfolioprojekt. Es wird nicht
            gewerblich betrieben: Es werden keine Waren oder Dienstleistungen verkauft und es gibt
            keine Werbung.
          </p>
        </ImprintSection>

        <ImprintSection title="Haftung für Inhalte">
          <p>
            Die Inhalte dieser Website wurden mit größter Sorgfalt erstellt. Für die Richtigkeit,
            Vollständigkeit und Aktualität der Inhalte kann ich jedoch keine Gewähr übernehmen. Für
            eigene Inhalte bin ich nach den allgemeinen Gesetzen verantwortlich.
          </p>
        </ImprintSection>

        <ImprintSection title="Inhalte von Nutzerinnen und Nutzern">
          <p>
            Nachrichten, Kanäle, Threads, Direktnachrichten und Profilbilder in DABubble werden von
            den Nutzerinnen und Nutzern selbst erstellt. Für diese Inhalte sind sie selbst
            verantwortlich. Ich bin nicht verpflichtet, fremde Inhalte zu überwachen. Sobald mir
            rechtswidrige Inhalte bekannt werden, entferne ich sie umgehend. Hinweise darauf senden
            Sie bitte an die oben genannte E-Mail-Adresse.
          </p>
        </ImprintSection>

        <ImprintSection title="Haftung für Links">
          <p>
            Diese Website kann Links zu externen Websites Dritter enthalten, auf deren Inhalte ich
            keinen Einfluss habe. Für diese fremden Inhalte kann ich daher keine Gewähr übernehmen.
            Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber
            verantwortlich. Zum Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar.
            Werden mir Rechtsverletzungen bekannt, entferne ich solche Links umgehend.
          </p>
        </ImprintSection>

        <ImprintSection title="Urheberrecht">
          <p>
            Die von mir erstellten Inhalte und Werke auf dieser Website unterliegen dem deutschen
            Urheberrecht. Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung
            außerhalb der Grenzen des Urheberrechts bedürfen meiner schriftlichen Zustimmung. Soweit
            Inhalte auf dieser Website nicht von mir erstellt wurden, werden die Urheberrechte
            Dritter beachtet und entsprechend gekennzeichnet. Sollten Sie trotzdem auf eine
            Urheberrechtsverletzung aufmerksam werden, bitte ich um einen entsprechenden Hinweis.
            Sobald mir Rechtsverletzungen bekannt werden, entferne ich solche Inhalte umgehend.
          </p>
        </ImprintSection>
      </div>
    </AuthCard>
  );
}

function ImprintSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-purple-1 text-xl leading-[1.2] font-bold">{title}</h2>
      {children}
    </section>
  );
}
