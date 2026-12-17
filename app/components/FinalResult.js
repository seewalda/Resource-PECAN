"use client";

import { useFormContext } from "./context/FormContext";
import { useTranslation } from "../i18n/i18n-client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label,
} from "recharts";
import Button from "./ui/Button";
import Overlay from "./ui/Overlay";
import dynamic from "next/dynamic";
import {
  calculateNetworkAnalysis,
  getTherapyOrder,
} from "../utils/networkAnalysis";
import { useIsEmbedded } from "../utils/sosciBridge";

// In SoSci (eingebettet) ausblenden. Auf false setzen, um die Option wieder anzuzeigen.
const HIDE_CALCULATION_INFO_WHEN_EMBEDDED = true; // "Info zur Berechnung"
const HIDE_EXPORT_WHEN_EMBEDDED = true; // "Exportiere als CSV/JSON" inkl. Hinweistext
const HIDE_START_NEW_WHEN_EMBEDDED = true; // "Neues Netzwerk erstellen" (würde die an SoSci übertragenen Daten überschreiben)

// Dynamic import for the connections map component to avoid SSR issues
const ConnectionsMapClient = dynamic(() => import("./ConnectionsMapClient"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-96 bg-gray-50 rounded-lg flex items-center justify-center">
      <div className="text-gray-500">Loading network visualization...</div>
    </div>
  ),
});

export default function FinalResult() {
  const { formData, connections, prevStep, exportData } = useFormContext();
  const { t } = useTranslation();
  const embedded = useIsEmbedded();
  const showCalculationInfo =
    !HIDE_CALCULATION_INFO_WHEN_EMBEDDED || embedded === false;
  const showExport = !HIDE_EXPORT_WHEN_EMBEDDED || embedded === false;
  const showStartNew = !HIDE_START_NEW_WHEN_EMBEDDED || embedded === false;

  // Calculate network analysis data for each element
  const networkAnalysisData = calculateNetworkAnalysis(formData, connections);

  // Custom tooltip for the network analysis chart
  const NetworkTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      const data = payload[0]?.payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg max-w-xs">
          <p className="font-semibold mb-2">{data.fullName}</p>
          <div className="space-y-1 text-sm">
            <p style={{ color: "#2786c1ff" }}>
              {t("finalResult.overallScore")}: {data.overallScore}
            </p>
            <p style={{ color: "#5ba3d1" }}>
              {t("finalResult.rankFrequency")}: {data.rankFrequency}{" "}
              <span className="text-gray-500">
                ({t("finalResult.haeufigkeit")}: {data.frequency})
              </span>
            </p>
            <p style={{ color: "#8fbbd8ff" }}>
              {t("finalResult.rankCentrality")}: {data.rankCentrality}{" "}
              <span className="text-gray-500">
                ({t("finalResult.centrality")}: {data.centrality})
              </span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  // Find all reactions with the highest frequency
  const sortedByFrequency = [...networkAnalysisData].sort(
    (a, b) => b.frequency - a.frequency
  );
  const highestFrequency =
    sortedByFrequency.length > 0 ? sortedByFrequency[0].frequency : null;
  const mostFrequentReactions =
    highestFrequency !== null
      ? sortedByFrequency
          .filter((r) => r.frequency === highestFrequency)
          .map((r) => r.fullName)
      : [];

  // Find all reactions with the highest centrality
  const sortedByCentrality = [...networkAnalysisData].sort(
    (a, b) => b.centrality - a.centrality
  );
  const highestCentrality =
    sortedByCentrality.length > 0 ? sortedByCentrality[0].centrality : null;
  const highestCentralityReactions =
    highestCentrality !== null
      ? sortedByCentrality
          .filter((r) => r.centrality === highestCentrality)
          .map((r) => r.fullName)
      : [];

  // Generate recommended order based on highest Gesamtbewertung (overallScore)
  const { uniqueScores, highestRanked, middleRanked, lowestRanked } =
    getTherapyOrder(networkAnalysisData);

  // CSV export handler
  function handleExportCSV() {
    // Get selected reactions from Step 6 (same logic as in calculateNetworkAnalysis)
    const selectedReactions = formData.selectedReactionsForResults || {};

    // Define all nodes in the network based on selected reactions
    const allNodes = [];

    // Add selected gedanken reaction if exists
    if (selectedReactions.gedanken) {
      const intensity =
        formData.gedankenReactionsIntensities?.[selectedReactions.gedanken] ||
        1;
      allNodes.push({
        id: "selected-gedanken",
        name:
          selectedReactions.gedanken.length > 25
            ? selectedReactions.gedanken.substring(0, 25) + "..."
            : selectedReactions.gedanken,
        fullName: selectedReactions.gedanken,
        type: "reaction",
        intensity: intensity,
        category: "gedanken",
      });
    }

    // Add selected gefuehle reaction if exists
    if (selectedReactions.gefuehle) {
      const intensity =
        formData.gefuehleReactionsIntensities?.[selectedReactions.gefuehle] ||
        1;
      allNodes.push({
        id: "selected-gefuehle",
        name:
          selectedReactions.gefuehle.length > 25
            ? selectedReactions.gefuehle.substring(0, 25) + "..."
            : selectedReactions.gefuehle,
        fullName: selectedReactions.gefuehle,
        type: "reaction",
        intensity: intensity,
        category: "gefuehle",
      });
    }

    // Add selected koerper reaction if exists
    if (selectedReactions.koerper) {
      const intensity =
        formData.koerperReactionsIntensities?.[selectedReactions.koerper] || 1;
      allNodes.push({
        id: "selected-koerper",
        name:
          selectedReactions.koerper.length > 25
            ? selectedReactions.koerper.substring(0, 25) + "..."
            : selectedReactions.koerper,
        fullName: selectedReactions.koerper,
        type: "reaction",
        intensity: intensity,
        category: "koerper",
      });
    }

    // Add selected behavioral reactions
    if (
      selectedReactions.behavioral &&
      selectedReactions.behavioral.length > 0
    ) {
      selectedReactions.behavioral.forEach((reaction, index) => {
        // Find the intensity from the appropriate category
        let intensity = 1;
        const behavioralCategories = [
          {
            key: "behaviorReactions",
            intensities: formData.behaviorReactionsIntensities || {},
          },
          {
            key: "thoughtManagementReactions",
            intensities: formData.thoughtManagementReactionsIntensities || {},
          },
          {
            key: "feelingManagementReactions",
            intensities: formData.feelingManagementReactionsIntensities || {},
          },
          {
            key: "socialBehaviorReactions",
            intensities: formData.socialBehaviorReactionsIntensities || {},
          },
        ];

        for (const category of behavioralCategories) {
          if (category.intensities[reaction]) {
            intensity = category.intensities[reaction];
            break;
          }
        }

        allNodes.push({
          id: `selected-behavioral-${index}`,
          name:
            reaction.length > 25 ? reaction.substring(0, 25) + "..." : reaction,
          fullName: reaction,
          type: "reaction",
          intensity: intensity,
          category: "behavioral",
        });
      });
    }

    // Collect step data
    const stepData = [];
    // Step 2: Gedanken
    if (formData.gedankenReactionsIntensities) {
      Object.entries(formData.gedankenReactionsIntensities).forEach(
        ([reaction, intensity]) => {
          stepData.push({
            Kategorie: "Gedanken",
            Reaktion: reaction,
            Intensität: intensity,
          });
        }
      );
    }
    // Step 3: Gefühle
    if (formData.gefuehleReactionsIntensities) {
      Object.entries(formData.gefuehleReactionsIntensities).forEach(
        ([reaction, intensity]) => {
          stepData.push({
            Kategorie: "Gefühle",
            Reaktion: reaction,
            Intensität: intensity,
          });
        }
      );
    }
    // Step 4: Körper
    if (formData.koerperReactionsIntensities) {
      Object.entries(formData.koerperReactionsIntensities).forEach(
        ([reaction, intensity]) => {
          stepData.push({
            Kategorie: "Körper",
            Reaktion: reaction,
            Intensität: intensity,
          });
        }
      );
    }
    // Step 5: Verhaltensreaktionen
    const behaviorCategories = [
      { key: "behaviorReactionsIntensities", label: "Verhalten" },
      {
        key: "thoughtManagementReactionsIntensities",
        label: "Reaktion Gedanken",
      },
      {
        key: "feelingManagementReactionsIntensities",
        label: "Reaktion Gefühle",
      },
      { key: "socialBehaviorReactionsIntensities", label: "Reaktion Sozial" },
    ];
    behaviorCategories.forEach((cat) => {
      if (formData[cat.key]) {
        Object.entries(formData[cat.key]).forEach(([reaction, intensity]) => {
          stepData.push({
            Kategorie: cat.label,
            Reaktion: reaction,
            Intensität: intensity,
          });
        });
      }
    });

    // Prepare CSV header for steps
    const stepHeader = ["Kategorie", "Reaktion", "Intensität"];
    const stepRows = stepData.map((row) => [
      row.Kategorie,
      `"${row.Reaktion}"`,
      row.Intensität,
    ]);

    // Prepare connections data
    const connectionData = [];
    connections.forEach((conn) => {
      // Find the source and target node names
      const sourceNode = allNodes.find((node) => node.id === conn.source);
      const targetNode = allNodes.find((node) => node.id === conn.target);

      if (sourceNode && targetNode) {
        connectionData.push({
          Von: sourceNode.fullName || sourceNode.name,
          Nach: targetNode.fullName || targetNode.name,
          Intensität: conn.data?.intensity || 1,
        });
      }
    });

    // Prepare CSV header for connections
    const connectionHeader = ["Von", "Nach", "Intensität"];
    const connectionRows = connectionData.map((row) => [
      `"${row.Von}"`,
      `"${row.Nach}"`,
      row.Intensität,
    ]);

    // Prepare CSV header for final table
    const resultHeader = [
      "Reaktion",
      "Häufigkeit",
      "Zentralität",
      "Rangwert Häufigkeit",
      "Rangwert Zentralität",
      "Gesamtwert",
    ];
    const resultRows = networkAnalysisData.map((row) => [
      `"${row.fullName}"`,
      row.frequency,
      row.centrality,
      row.rankFrequency,
      row.rankCentrality,
      row.overallScore,
    ]);

    // Combine all CSV sections
    let csvContent = "";
    csvContent += "--- Antworten aus den Schritten ---\n";
    csvContent += stepHeader.join(",") + "\n";
    csvContent += stepRows.map((r) => r.join(",")).join("\n") + "\n\n";
    csvContent += "--- Verbindungen ---\n";
    csvContent += connectionHeader.join(",") + "\n";
    csvContent += connectionRows.map((r) => r.join(",")).join("\n") + "\n\n";
    csvContent += "--- Ergebnisse der Netzwerkanalyse ---\n";
    csvContent += resultHeader.join(",") + "\n";
    csvContent += resultRows.map((r) => r.join(",")).join("\n");

    // Create blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "netzwerkanalyse.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          {t("finalResult.title")}
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          {t("finalResult.subtitle")}
        </p>
      </div>

      {/* Network Visualization Section */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 mb-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {t("finalResult.networkVisualization", "Network Visualization")}
        </h2>
        <p className="text-gray-600 mb-6">
          {t(
            "finalResult.networkVisualizationDescription",
            "This visualization shows the relationships between your selected reactions and their connection intensities."
          )}
        </p>

        <ConnectionsMapClient
          formData={formData}
          connections={connections}
          updateConnections={() => {}} // Dummy function since this is read-only
          exportData={exportData}
          prevStep={() => {}} // Dummy function since navigation is handled elsewhere
          nextStep={() => {}} // Dummy function since navigation is handled elsewhere
          readOnly={true}
        />
      </div>

      {/* Summary Section */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 mb-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {t("finalResult.summaryTitle")}
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            {t("finalResult.mostFrequentReaction")}{" "}
            <strong>
              {mostFrequentReactions.length > 0
                ? mostFrequentReactions.join(", ")
                : "N/A"}
            </strong>
          </li>
          <li>
            {t("finalResult.highestCentralityReaction")}{" "}
            <strong>
              {highestCentralityReactions.length > 0
                ? highestCentralityReactions.join(", ")
                : "N/A"}
            </strong>
          </li>
          <li>
            {highestRanked.length > 0 && (
              <>
                {/* All reactions have the same score: only show first sentence */}
                {uniqueScores.length === 1 && (
                  <>
                    {t("finalResult.therapyRecommendationText")}{" "}
                    <strong>{highestRanked.join(", ")}</strong>
                  </>
                )}
                {/* At least 2 reactions have the same score (but not all): show first and middle sentence */}
                {uniqueScores.length === 2 && (
                  <>
                    {t("finalResult.therapyRecommendationText")}{" "}
                    <strong>{highestRanked.join(", ")}</strong>.
                    {lowestRanked.length > 0 && (
                      <>
                        {" "}
                        {t("finalResult.therapyRecommendationMiddlePart1")}{" "}
                        <strong>{lowestRanked.join(", ")}</strong>.
                      </>
                    )}
                  </>
                )}
                {/* All reactions have different scores: show all sentences */}
                {uniqueScores.length === 3 && (
                  <>
                    {t("finalResult.therapyRecommendationText")}{" "}
                    <strong>{highestRanked.join(", ")}</strong>.
                    {middleRanked.length > 0 && (
                      <>
                        {" "}
                        {t("finalResult.therapyRecommendationMiddlePart1")}{" "}
                        <strong>{middleRanked.join(", ")}</strong>.
                      </>
                    )}
                    {lowestRanked.length > 0 && (
                      <>
                        {" "}
                        {t("finalResult.therapyRecommendationLowest")}{" "}
                        <strong>{lowestRanked.join(", ")}</strong>.
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </li>
        </ul>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          <Button
            onClick={prevStep}
            className="px-8 py-3 text-lg"
            variant="secondary"
          >
            {t("common.previous")}
          </Button>
          {showStartNew && (
          <Button
            onClick={() => window.location.reload()}
            className="px-8 py-3 text-lg"
            variant="secondary"
          >
            {t("finalResult.startNew")}
          </Button>
          )}
          {showCalculationInfo && (
          <Overlay
            title={t(
              "finalResult.infoTitle",
              "Informationen zur Berechnung der dargestellten Werte"
            )}
            size="large"
            content={
              <>
                {/* Network Analysis Chart */}
                <div className="mb-8">
                  <p className="text-gray-600 mb-6">
                    {t("finalResult.networkAnalysisDescription")}
                  </p>

                  <div className="w-full h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={networkAnalysisData}
                        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="name"
                          interval={0}
                          angle={-45}
                          textAnchor="end"
                          height={100}
                          fontSize={12}
                        />
                        <YAxis>
                          <Label
                            value={t("finalResult.yAxisLabel")}
                            angle={-90}
                            position="insideLeft"
                            style={{
                              textAnchor: "middle",
                              fontSize: 16,
                              fill: "#374151",
                            }}
                          />
                        </YAxis>
                        <Tooltip content={<NetworkTooltip />} />
                        <Bar
                          dataKey="overallScore"
                          fill="#2786c1ff"
                          name={t("finalResult.overallScore")}
                        />
                        <Bar
                          dataKey="rankFrequency"
                          fill="#5ba3d1"
                          name={t("finalResult.rankFrequency")}
                        />
                        <Bar
                          dataKey="rankCentrality"
                          fill="#8fbbd8ff"
                          name={t("finalResult.rankCentrality")}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend */}
                  <div className="mt-6 flex flex-wrap justify-center gap-6">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: "#2786c1ff" }}
                      ></div>
                      <span className="text-sm">
                        {t("finalResult.overallScore")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: "#5ba3d1" }}
                      ></div>
                      <span className="text-sm">
                        {t("finalResult.rankFrequency")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: "#8fbbd8ff" }}
                      ></div>
                      <span className="text-sm">
                        {t("finalResult.rankCentrality")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Table Section */}
                <h3 className="text-lg font-semibold mb-4">
                  {t("finalResult.tableTitle")}
                </h3>
                <table
                  className="w-full border-collapse border border-gray-300"
                  style={{ tableLayout: "fixed", overflowWrap: "break-word" }}
                >
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-4 py-2">
                        {t("finalResult.reaction")}
                      </th>
                      <th className="border border-gray-300 px-4 py-2 relative group">
                        {t("finalResult.haeufigkeit")}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none w-[300px] z-10">
                          {t("finalResult.haeufigkeitTooltip")}
                        </div>
                      </th>
                      <th className="border border-gray-300 px-4 py-2 relative group">
                        {t("finalResult.centrality")}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none w-[300px] z-10">
                          {t("finalResult.centralityTooltip")}
                        </div>
                      </th>
                      <th className="border border-gray-300 px-4 py-2 relative group">
                        {t("finalResult.rankFrequency")}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none w-[300px] z-10">
                          {t("finalResult.rankFrequencyTooltip")}
                        </div>
                      </th>
                      <th className="border border-gray-300 px-4 py-2 relative group">
                        {t("finalResult.rankCentrality")}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none w-[300px] z-10">
                          {t("finalResult.rankCentralityTooltip")}
                        </div>
                      </th>
                      <th className="border border-gray-300 px-4 py-2 relative group">
                        {t("finalResult.overallScore")}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none w-[300px] z-10">
                          {t("finalResult.overallScoreTooltip")}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {networkAnalysisData.map((reaction, index) => (
                      <tr key={index} className="text-center">
                        <td className="border border-gray-300 px-4 py-2">
                          {reaction.fullName}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {reaction.frequency}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {reaction.centrality}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {reaction.rankFrequency}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {reaction.rankCentrality}
                        </td>
                        <td className="border border-gray-300 px-4 py-2">
                          {reaction.overallScore}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Calculation Info */}
                <div className="border-t pt-6 mt-8">
                  <h3 className="text-lg font-semibold mb-4">
                    {t("finalResult.calculationInfo", "Berechnungsdetails")}:
                  </h3>
                  <p className="mb-3">
                    {t(
                      "finalResult.infoContentPart1",
                      'Um zu entscheiden, welche Reaktion zuerst behandelt werden sollte, werden die Häufigkeit und die Bewertungen der abgehenden Verbindungen (die „Zentralität") jeder Reaktion gleichermaßen berücksichtigt.'
                    )}
                  </p>
                  <p className="mb-3">
                    {t(
                      "finalResult.infoContentPart2",
                      "Da es jedoch nur einen Häufigkeitswert jeder Reaktion (und dadurch eine Skala von 1 bis 10) und mehrere mögliche Bewertungen abgehender Verbindungen (und dadurch eine Skala von 0 bis 50) gibt, müssen beide Werte zunächst in ein vergleichbares Format gebracht werden (dieses Vorgehen nennt sich Standardisierung)."
                    )}
                  </p>
                  <p className="mb-3">
                    {t(
                      "finalResult.infoContentPart3",
                      "Dazu werden sie in Rangwerte umgewandelt, also in eine Reihenfolge gebracht: Reaktionen mit höheren Werten erhalten höhere Ränge."
                    )}
                  </p>
                  <p className="mb-3">
                    {t(
                      "finalResult.infoContentPart4",
                      "Dann wird ein Gesamtwert berechnet, der beide Aspekte kombiniert: Gesamtswert=((Rang Häufigkeit+Rang Zentralität))/2."
                    )}
                  </p>
                  <p>
                    {t(
                      "finalResult.infoContentPart5",
                      "Ein höherer Gesamtwert bedeutet, dass die Reaktion insgesamt wichtiger ist (also häufiger und/oder stärker vernetzt). Die drei Rangfolgen werden im Balkendiagramm dargestellt. Der Gesamtwert ist dabei am aussagekräftigsten, da er beide Einflussfaktoren berücksichtigt."
                    )}
                  </p>
                </div>
              </>
            }
            buttonLabel={t("finalResult.infoButton", "Info zur Berechnung")}
            className="px-8 py-3 text-lg"
            variant="secondary"
          />
          )}
        </div>
        {showExport && (
        <div className="flex gap-4">
          <Button
            onClick={handleExportCSV}
            className="px-8 py-3 text-lg"
            variant="primary"
          >
            {t("finalResult.exportCSV")}
          </Button>
          <Button
            onClick={exportData}
            className="px-8 py-3 text-lg"
            variant="primary"
          >
            {t("finalResult.exportJSON", "Export as JSON")}
          </Button>
        </div>
        )}
      </div>
      {showExport && (
      <div className="text-sm text-gray-600 mt-4 text-right">
        {t("finalResult.exportJSONInfo")}
      </div>
      )}
    </div>
  );
}
