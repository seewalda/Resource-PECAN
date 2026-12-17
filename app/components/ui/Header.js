"use client";

import LanguageSwitcher from "./LanguageSwitcher";
import Image from "next/image";
import Overlay from "./Overlay";
import { useTranslation } from "../../i18n/i18n-client";

export default function Header() {
  const { i18n, t } = useTranslation();
  const locale = i18n.language || "de";

  const citationContent =
    locale === "en" ? (
      <div className="max-h-[70vh] overflow-y-auto text-left text-sm space-y-4">
        <p>
          <span className="font-semibold">Development:</span>
          <br />
          The network construction was developed by Dr. Anna Seewald, Junior
          Research Group Leader at the Division of Clinical Psychology and
          Psychotherapy, University of Marburg, Germany and licensed
          psychotherapist in cognitive behavioral therapy.
          <br />
          The web app was implemented and programmed by Svote (
          <a
            href="https://www.svote.io/"
            className="underline"
            style={{ color: "#3b8bbe" }}
            target="_blank"
            rel="noopener noreferrer"
          >
            https://www.svote.io/
          </a>
          ). It was supported by the DYNAMIC Center, funded by the Hessian
          Ministry of Science and Arts (Grant No.
          LOEWE1/16/519/03/09.001(0009)/98).
        </p>
        <p>
          <span className="font-semibold">Acknowledgment:</span>
          <br />
          We thank Björn Siepe, Kilian Stenzel, Anna Bienkowski, Lisanne
          Engert, and Sara Franz for their support in the development of
          Resource PECAN.
        </p>
        <p>
          <span className="font-semibold">
            For questions regarding the web app, please contact:
          </span>
          <br />
          Dr. Anna Seewald (
          <a
            href="mailto:anna.seewald@uni-marburg.de"
            className="underline"
            style={{ color: "#3b8bbe" }}
          >
            anna.seewald@uni-marburg.de
          </a>
          )
        </p>
        <p>
          <span className="font-semibold">Citation of the web app:</span>
          <br />
          Seewald, A. (2025). Resource PECAN [Web app]. [
          <a
            href="https://seewalda.github.io/Resource-PECAN/"
            className="underline"
            style={{ color: "#3b8bbe" }}
            target="_blank"
            rel="noopener noreferrer"
          >
            https://seewalda.github.io/Resource-PECAN/
          </a>
          ]
        </p>
        <p>
          <span className="font-semibold">
            Paper-Pencil versions of the web app are published here:
          </span>
        </p>
        <p className="ml-4 mt-1">
          {" "}
          Seewald, A., Schummer, S. E., Franz, S., Franz, M., & Rief, W. (2025).
          Networks for treatment selection in psychotherapy: providing a manual
          for process-based perceived causal networks. Cognitive Behaviour
          Therapy, 1-13.{" "}
          <a
            href="https://doi.org/10.1080/16506073.2025.2568000"
            className="underline"
            style={{ color: "#3b8bbe" }}
            target="_blank"
            rel="noopener noreferrer"
          >
            https://doi.org/10.1080/16506073.2025.2568000
          </a>
        </p>
        <p className="ml-4 mt-1">
          Franz, S., Seewald, A., & Franz, M. (2026).
          Psychotherapie-Specials in der Psychiatrie: Effektive Interventionen
          für die individuelle Therapie—Ein modularer Ansatz.
          Schattauer-Verlag.
        </p>
      </div>
    ) : (
      <div className="max-h-[70vh] overflow-y-auto text-left text-sm space-y-4">
        <p>
          <span className="font-semibold">Entwicklung:</span>
          <br />
          Der Aufbau des Netzwerks wurde von Dr. Anna Seewald,
          Nachwuchsgruppenleiterin in der Abteilung für Klinische Psychologie
          und Psychotherapie der Universität Marburg und approbierte
          Psychotherapeutin für kognitive Verhaltenstherapie, entwickelt.
          <br />
          Die Web-App wurde von Svote (
          <a
            href="https://www.svote.io/"
            className="underline"
            style={{ color: "#3b8bbe" }}
            target="_blank"
            rel="noopener noreferrer"
          >
            https://www.svote.io/
          </a>
          ) implementiert und programmiert. Sie wurde vom DYNAMIC Center
          unterstützt, das vom Hessischen Ministerium für Wissenschaft und Kunst
          gefördert wird (Förderkennzeichen: LOEWE1/16/519/03/09.001(0009)/98).
        </p>
        <p>
          <span className="font-semibold">Danksagung:</span>
          <br />
          Wir danken Björn Siepe, Kilian Stenzel, Anna Bienkowski, Lisanne
          Engert und Sara Franz für ihre Unterstützung bei der Entwicklung von
          Resource PECAN.
        </p>
        <p>
          <span className="font-semibold">
            Bei Fragen zur Web-App wenden Sie sich bitte an:
          </span>
          <br />
          Dr. Anna Seewald (
          <a
            href="mailto:anna.seewald@uni-marburg.de"
            className="underline"
            style={{ color: "#3b8bbe" }}
          >
            anna.seewald@uni-marburg.de
          </a>
          )
        </p>
        <p>
          <span className="font-semibold">Zitation der Web-App:</span>
          <br />
          Seewald, A. (2025). Resource PECAN [Web-App]. [
          <a
            href="https://seewalda.github.io/Resource-PECAN/"
            className="underline"
            style={{ color: "#3b8bbe" }}
            target="_blank"
            rel="noopener noreferrer"
          >
            https://seewalda.github.io/Resource-PECAN/
          </a>
          ]
        </p>
        <p>
          <span className="font-semibold">
            Papier-und-Stift Versionen der Web-App sind hier verfügbar:
          </span>
        </p>
        <p className="ml-4 mt-1">
          Seewald, A., Schummer, S. E., Franz, S., Franz, M., & Rief, W. (2025).
          Networks for treatment selection in psychotherapy: providing a manual
          for process-based perceived causal networks. Cognitive Behaviour
          Therapy, 1-13.{" "}
          <a
            href="https://doi.org/10.1080/16506073.2025.2568000"
            className="underline"
            style={{ color: "#3b8bbe" }}
            target="_blank"
            rel="noopener noreferrer"
          >
            https://doi.org/10.1080/16506073.2025.2568000
          </a>
        </p>
        <p className="ml-4 mt-1">
          Franz, S., Seewald, A., & Franz, M. (2026).
          Psychotherapie-Specials in der Psychiatrie: Effektive Interventionen
          für die individuelle Therapie—Ein modularer Ansatz.
          Schattauer-Verlag.
        </p>
      </div>
    );

  return (
    <header className="bg-white">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-3">
        <div className="flex items-center space-x-3">
          <div className="w-20 h-20 flex items-center justify-center">
            <Image
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/dynamic-logo.png`}
              alt="Dynamic Logo"
              width={80}
              height={80}
              className="object-contain"
            />
          </div>
          <h1 className="text-xl">{t("header.appName")}</h1>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Overlay
            title={t("header.aboutTitle")}
            content={citationContent}
            buttonLabel={t("header.citationButtonLabel")}
            className="px-4 py-2 text-sm"
            variant="secondary"
          />
        </div>
      </div>
    </header>
  );
}
