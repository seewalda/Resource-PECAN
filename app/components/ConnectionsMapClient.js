"use client";

import React, { useState, useCallback, useEffect } from "react";
import PropTypes from "prop-types";
import {
  ReactFlow,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  ConnectionLineType,
  Handle,
  Position,
  useStore,
  BaseEdge,
} from "reactflow";
import { useTranslation } from "../i18n/i18n-client";
import Button from "./ui/Button";
import ConnectionIntensityControl from "./ui/ConnectionIntensityControl";
import ErrorBoundary from "./ui/ErrorBoundary";

import "reactflow/dist/style.css";
import "./billiard-ball.css";

const getCircleSize = (intensity) => {
  const baseSize = 60; // Minimum size for intensity 0
  const maxSize = 180; // Maximum size for intensity 10
  const size = baseSize + ((intensity || 0) / 10) * (maxSize - baseSize);
  return Math.round(size);
};

const getCircleColor = (nodeId) => {
  const snookerColorMap = {
    "selected-gedanken": "red",
    "selected-gefuehle": "blue",
    "selected-koerper": "pink",
  };

  // For behavioral reactions, use different colors
  if (nodeId.startsWith("selected-behavioral")) {
    const behavioralColors = ["yellow", "green", "brown"];
    const index = parseInt(nodeId.split("-")[2]) || 0;
    return behavioralColors[index % behavioralColors.length];
  }

  return snookerColorMap[nodeId] || "yellow";
};

const getStrokeColor = (intensity) => {
  // Higher intensity = darker (black), lower intensity = grayer
  if (intensity >= 9) return "#000000"; // Black
  if (intensity >= 7) return "#374151"; // gray-700
  if (intensity >= 5) return "#6b7280"; // gray-500
  if (intensity >= 3) return "#9ca3af"; // gray-400
  if (intensity >= 1) return "#d1d5db"; // gray-300
  return "#e5e7eb"; // gray-200 for very low intensity
};

const getStrokeWidth = (intensity) => {
  // Range: 1 (thin) to 8 (thick)
  if (intensity >= 9) return 8;
  if (intensity >= 7) return 6;
  if (intensity >= 5) return 4;
  if (intensity >= 3) return 2.5;
  if (intensity >= 1) return 1.5;
  return 1;
};

const getSpecialPath = ({ sourceX, sourceY, targetX, targetY }, offset) => {
  const centerX = (sourceX + targetX) / 2;
  const centerY = (sourceY + targetY) / 2;

  return `M ${sourceX} ${sourceY} Q ${
    centerX + offset
  } ${centerY} ${targetX} ${targetY}`;
};

const CustomEdge = ({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  data,
}) => {
  const isBiDirectionEdge = useStore((s) => {
    const edgeExists = s.edges.some(
      (e) =>
        (e.source === target && e.target === source && e.id !== id) ||
        (e.target === source && e.source === target && e.id !== id)
    );
    return edgeExists;
  });

  const edgePathParams = {
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  };

  let path = "";
  if (isBiDirectionEdge) {
    path = getSpecialPath(edgePathParams, sourceX < targetX ? 50 : -50);
  } else {
    // Use a straight line for non-bidirectional edges
    path = `M ${sourceX},${sourceY} L ${targetX},${targetY}`;
  }

  // Use a custom marker id based on edge color
  const color = style?.stroke || "#374151";
  const markerId = `custom-arrow-${color.replace("#", "")}`;
  const markerEnd = `url(#${markerId})`;

  return <BaseEdge path={path} markerEnd={markerEnd} style={style} />;
};

CustomEdge.propTypes = {
  id: PropTypes.string.isRequired,
  source: PropTypes.string.isRequired,
  target: PropTypes.string.isRequired,
  sourceX: PropTypes.number.isRequired,
  sourceY: PropTypes.number.isRequired,
  targetX: PropTypes.number.isRequired,
  targetY: PropTypes.number.isRequired,
  sourcePosition: PropTypes.string,
  targetPosition: PropTypes.string,
  style: PropTypes.object,
  data: PropTypes.object,
};

const getDashPattern = (intensity) => {
  // Higher intensity = solid line, lower intensity = more dashed
  if (intensity >= 7) return "0"; // Solid line
  if (intensity >= 5) return "0"; // Long dashes
  if (intensity >= 3) return "10 5"; // Medium dashes
  if (intensity >= 1) return "5 10"; // Short dashes with long gaps
  return "3 12"; // Very short dashes with very long gaps
};

const ResultNode = ({ data, id }) => {
  // Only one handle per node: bottom for source nodes, top for others
  const isSourceNode = [
    "selected-gedanken",
    "selected-gefuehle",
    "selected-koerper",
  ].includes(id);
  const intensity = data?.intensity || 1;
  const circleSize = getCircleSize(intensity);
  const snookerColor = getCircleColor(id);
  const handlePosition = isSourceNode ? Position.Bottom : Position.Top;
  const handleStyle = {
    background: "#000000",
    width: "16px",
    height: "16px",
    border: "3px solid white",
    boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
    borderRadius: "50%",
    left: "50%",
    transform: "translateX(-50%)",
  };
  return (
    <div className="flex flex-col items-center">
      {isSourceNode && (
        <div
          className="mb-2 text-sm font-semibold text-gray-800 text-center px-2 py-1 bg-white/90 rounded-lg shadow-sm border border-gray-200"
          style={{ maxWidth: `${circleSize + 20}px`, minWidth: "80px" }}
        >
          <div
            className="leading-tight"
            style={{
              wordBreak: "break-word",
              hyphens: "auto",
              overflowWrap: "break-word",
              WebkitHyphens: "auto",
              msHyphens: "auto",
            }}
          >
            {data?.text || ""}
          </div>
        </div>
      )}
      <div className="relative">
        <Handle
          type="source"
          position={handlePosition}
          id={`handle-${id}`}
          style={{ ...handleStyle, zIndex: 10 }}
          isConnectable={true}
        />
        <div
          className="billiard-ball"
          data-snooker={snookerColor}
          style={{
            width: `${circleSize}px`,
            height: `${circleSize}px`,
            minWidth: "unset",
            transform: "translateY(-2px)",
            transition: "all 0.3s ease",
          }}
        >
          <div
            className="number-circle"
            style={{ fontSize: `${Math.max(20, circleSize / 5)}px` }}
          >
            {intensity}
          </div>
        </div>
      </div>
      {!isSourceNode && (
        <div
          className="mt-2 text-sm font-semibold text-gray-800 text-center px-2 py-1 bg-white/90 rounded-lg shadow-sm border border-gray-200"
          style={{ maxWidth: `${circleSize + 20}px`, minWidth: "80px" }}
        >
          <div
            className="leading-tight"
            style={{
              wordBreak: "break-word",
              hyphens: "auto",
              overflowWrap: "break-word",
              WebkitHyphens: "auto",
              msHyphens: "auto",
            }}
          >
            {data?.text || ""}
          </div>
        </div>
      )}
    </div>
  );
};

ResultNode.propTypes = {
  data: PropTypes.shape({
    text: PropTypes.string,
    intensity: PropTypes.number,
    category: PropTypes.string,
  }),
  id: PropTypes.string.isRequired,
};

const nodeTypes = {
  resultNode: (props) => <ResultNode {...props} />,
};

const edgeTypes = {
  custom: CustomEdge,
};

export default function ConnectionsMapClient({
  formData,
  connections,
  updateConnections,
  exportData,
  prevStep,
  nextStep,
  readOnly = false,
}) {
  const { t } = useTranslation();

  // Initialize nodes based on form data
  const initializeNodes = () => {
    const nodeData = [];

    // Only show selected reactions from Step 6
    if (formData.selectedReactionsForResults) {
      const selected = formData.selectedReactionsForResults;

      // Add selected gedanken reaction
      if (selected.gedanken) {
        const intensity =
          formData.gedankenReactionsIntensities?.[selected.gedanken] || 1;
        nodeData.push({
          id: "selected-gedanken",
          text: selected.gedanken,
          intensity: intensity,
          category: t("summary.gedanken"),
        });
      }

      // Add selected gefuehle reaction
      if (selected.gefuehle) {
        const intensity =
          formData.gefuehleReactionsIntensities?.[selected.gefuehle] || 1;
        nodeData.push({
          id: "selected-gefuehle",
          text: selected.gefuehle,
          intensity: intensity,
          category: t("summary.gefuehle"),
        });
      }

      // Add selected koerper reaction
      if (selected.koerper) {
        const intensity =
          formData.koerperReactionsIntensities?.[selected.koerper] || 1;
        nodeData.push({
          id: "selected-koerper",
          text: selected.koerper,
          intensity: intensity,
          category: t("summary.koerper"),
        });
      }

      // Add selected behavioral reactions (up to 3)
      if (selected.behavioral && selected.behavioral.length > 0) {
        selected.behavioral.forEach((reaction, index) => {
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

          nodeData.push({
            id: `selected-behavioral-${index}`,
            text: reaction,
            intensity: intensity,
            category: t("summary.behavioralReactions", "Behavioral Reactions"),
          });
        });
      }
    }

    // Arrange nodes in a circular layout with specific order:
    // Top row (around top of circle): gedanken (top-left), gefuehle (top-center), koerper (top-right)
    // Bottom row (around bottom of circle): behavioral reactions (bottom-left, bottom-center, bottom-right)
    const centerX = 500;
    const centerY = 300;
    const radius = 260; // Increased radius for more spacing between nodes

    return nodeData.map((data, index) => {
      let angle;

      // Determine angle based on node type to create the desired layout
      // Note: In computer graphics, Y increases downward, so we need to invert angles
      if (data.id === "selected-gedanken") {
        // Top-left position (around 225 degrees, which puts it in upper left)
        angle = (5 * Math.PI) / 4;
      } else if (data.id === "selected-gefuehle") {
        // Top-center position (270 degrees, which puts it at the top)
        angle = (3 * Math.PI) / 2;
      } else if (data.id === "selected-koerper") {
        // Top-right position (around 315 degrees, which puts it in upper right)
        angle = (7 * Math.PI) / 4;
      } else if (data.id.startsWith("selected-behavioral")) {
        // Behavioral reactions: bottom positions
        const behavioralIndex = parseInt(data.id.split("-")[2]) || 0;
        if (behavioralIndex === 0) {
          // Bottom-left position (around 135 degrees, which puts it in lower left)
          angle = (3 * Math.PI) / 4;
        } else if (behavioralIndex === 1) {
          // Bottom-center position (90 degrees, which puts it at the bottom)
          angle = Math.PI / 2;
        } else {
          // Bottom-right position (around 45 degrees, which puts it in lower right)
          angle = Math.PI / 4;
        }
      } else {
        // Fallback: center position for unexpected node types
        angle = 0;
      }

      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);

      // Calculate node size to center it properly
      const nodeSize = getCircleSize(data.intensity);
      // Offset position by half the node size to center it at the calculated coordinates
      const centeredX = x - nodeSize / 2;
      const centeredY = y - nodeSize / 2;

      return {
        id: data.id,
        type: "resultNode",
        position: { x: centeredX, y: centeredY },
        data,
        connectable: !readOnly,
        selectable: !readOnly,
        deletable: false,
        draggable: !readOnly,
      };
    });
  };

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedEdge, setSelectedEdge] = useState(null);

  // Initialize nodes when formData changes
  useEffect(() => {
    try {
      const initializedNodes = initializeNodes();
      setNodes(initializedNodes);
    } catch (error) {
      console.error("Error initializing nodes:", error);
      setNodes([]); // Fallback to empty nodes to prevent crash
    }
  }, [
    formData.selectedReactionsForResults,
    formData.gedankenReactionsIntensities,
    formData.gefuehleReactionsIntensities,
    formData.koerperReactionsIntensities,
    formData.behaviorReactionsIntensities,
    formData.thoughtManagementReactionsIntensities,
    formData.feelingManagementReactionsIntensities,
    formData.socialBehaviorReactionsIntensities,
  ]);

  // Sync edges with connections state with validation
  useEffect(() => {
    try {
      // Validate connections before setting
      if (!connections || !Array.isArray(connections)) {
        console.warn("Invalid connections data, clearing edges");
        setEdges([]);
        return;
      }

      // Get current node IDs for validation
      const currentNodeIds = new Set(nodes.map((node) => node.id));

      // Filter out connections with invalid node references
      const validConnections = connections.filter((connection) => {
        if (!connection?.source || !connection?.target) {
          console.warn(
            "Removing connection with missing source/target:",
            connection
          );
          return false;
        }

        const hasValidSource = currentNodeIds.has(connection.source);
        const hasValidTarget = currentNodeIds.has(connection.target);

        if (!hasValidSource || !hasValidTarget) {
          console.warn(
            `Removing connection with invalid nodes: ${connection.source} -> ${connection.target}`
          );
          return false;
        }

        return true;
      });

      setEdges(validConnections);
    } catch (error) {
      console.error("Error syncing connections:", error);
      setEdges([]); // Clear edges on error to prevent blank screen
    }
  }, [connections, nodes, setEdges]);

  const onConnect = useCallback(
    (params) => {
      console.log("Connection attempt:", params); // Debug log
      const defaultIntensity = 5; // Start with medium intensity

      // Check if there's already a connection in this direction
      const existingConnection = edges.find(
        (edge) => edge.source === params.source && edge.target === params.target
      );
      if (existingConnection) {
        // If exact connection already exists, don't create a duplicate
        console.log("Connection already exists in this direction");
        return;
      }
      const sourceId = params.source;
      const targetId = params.target;
      const edgeId = `${sourceId}-${targetId}-${Date.now()}`;
      const strokeColor = getStrokeColor(defaultIntensity);
      const newEdge = {
        ...params,
        id: edgeId,
        type: "custom",
        animated: false,
        style: {
          strokeWidth: getStrokeWidth(defaultIntensity),
          stroke: strokeColor,
          strokeDasharray: getDashPattern(defaultIntensity),
        },
        // markerEnd is now handled by the custom marker in CustomEdge
        data: {
          intensity: defaultIntensity,
          sourceHandle: params.sourceHandle,
          targetHandle: params.targetHandle,
        },
      };
      const updatedEdges = addEdge(newEdge, edges);
      setEdges(updatedEdges);
      updateConnections(updatedEdges);
      // Automatically select the new edge to show intensity slider
      setSelectedEdge(edgeId);
    },
    [edges, setEdges, updateConnections]
  );

  const onEdgeClick = useCallback(
    (event, edge) => {
      setSelectedEdge(edge.id === selectedEdge ? null : edge.id);
    },
    [selectedEdge]
  );

  // Update edge styles based on intensity
  useEffect(() => {
    const updatedEdges = edges.map((edge) => {
      const intensity = edge.data?.intensity || 5;
      const strokeColor = getStrokeColor(intensity); // always black
      return {
        ...edge,
        type: "custom",
        animated: false,
        style: {
          strokeWidth: getStrokeWidth(intensity),
          stroke: strokeColor,
          strokeDasharray: getDashPattern(intensity),
        },
        // markerEnd is now handled by the custom marker in CustomEdge
      };
    });

    if (JSON.stringify(updatedEdges) !== JSON.stringify(edges)) {
      setEdges(updatedEdges);
    }
  }, [connections, edges, setEdges]);

  const onEdgeUpdate = useCallback(
    (oldEdge, newConnection) => {
      const updatedEdges = edges.map((edge) =>
        edge.id === oldEdge.id ? { ...edge, ...newConnection } : edge
      );
      setEdges(updatedEdges);
      updateConnections(updatedEdges);
    },
    [edges, setEdges, updateConnections]
  );

  const deleteSelectedEdge = useCallback(() => {
    if (selectedEdge) {
      const updatedEdges = edges.filter((edge) => edge.id !== selectedEdge);
      setEdges(updatedEdges);
      updateConnections(updatedEdges);
      setSelectedEdge(null);
    }
  }, [selectedEdge, edges, setEdges, updateConnections]);

  const clearAllConnections = useCallback(() => {
    setEdges([]);
    updateConnections([]);
    setSelectedEdge(null);
  }, [setEdges, updateConnections]);

  return (
    <div className={`${readOnly ? "h-96" : "h-screen"} flex flex-col`}>
      <svg width="0" height="0">
        <defs>
          <marker
            id="custom-arrow-000000"
            markerWidth="32"
            markerHeight="32"
            refX="28"
            refY="16"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M4,4 L28,16 L4,28 L12,16 Z" fill="#000000" />
          </marker>
          <marker
            id="custom-arrow-374151"
            markerWidth="32"
            markerHeight="32"
            refX="28"
            refY="16"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M4,4 L28,16 L4,28 L12,16 Z" fill="#374151" />
          </marker>
          <marker
            id="custom-arrow-6b7280"
            markerWidth="32"
            markerHeight="32"
            refX="28"
            refY="16"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M4,4 L28,16 L4,28 L12,16 Z" fill="#6b7280" />
          </marker>
          <marker
            id="custom-arrow-9ca3af"
            markerWidth="32"
            markerHeight="32"
            refX="28"
            refY="16"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M4,4 L28,16 L4,28 L12,16 Z" fill="#9ca3af" />
          </marker>
          <marker
            id="custom-arrow-d1d5db"
            markerWidth="32"
            markerHeight="32"
            refX="28"
            refY="16"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M4,4 L28,16 L4,28 L12,16 Z" fill="#d1d5db" />
          </marker>
          <marker
            id="custom-arrow-e5e7eb"
            markerWidth="32"
            markerHeight="32"
            refX="28"
            refY="16"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M4,4 L28,16 L4,28 L12,16 Z" fill="#e5e7eb" />
          </marker>
        </defs>
      </svg>
      {!readOnly && (
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            {t("connections.title", "Network Connections")}
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            {t(
              "connections.description",
              "Draw connections between elements to visualize relationships. Click on connections to adjust their intensity."
            )}
          </p>
          <div className="bg-sky-50 p-3 rounded-lg border border-sky-200 mb-4">
            <p className="text-sm mb-2" style={{ color: "#3b8bbe" }}>
              💡{" "}
              <strong>
                {t(
                  "connections.connectionInstructions",
                  "How to connect: Click on a blue circle, then click on another circle to create a connection. You can also drag from one circle to another."
                )}
              </strong>
            </p>
            <div
              className="flex items-center gap-4 text-xs"
              style={{ color: "#2e6b95" }}
            >
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-black rounded-full border border-white"></div>
                <span>
                  {t(
                    "connections.connectionPoint",
                    "Connection point (click or drag from/to here)"
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mb-4">
            <div className="flex gap-3">
              <Button
                onClick={prevStep}
                className="px-4 py-2"
                variant="secondary"
              >
                {t("common.back", "Back to Review")}
              </Button>
              <Button
                onClick={clearAllConnections}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white"
              >
                {t("connections.clearAll", "Clear All Connections")}
              </Button>
              {selectedEdge && (
                <Button
                  onClick={deleteSelectedEdge}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white"
                >
                  {t(
                    "connections.deleteSelected",
                    "Delete Selected Connection"
                  )}
                </Button>
              )}
            </div>
            <div className="flex gap-4">
              <Button
                onClick={nextStep}
                className="px-6 py-2"
                variant="primary"
              >
                📊 {t("connections.viewResults", "View Results")}
              </Button>
            </div>
          </div>

          {/* Intensity adjustment panel for selected edge - moved above chart */}
          {selectedEdge && (
            <div className="mt-4 mb-4 p-4 bg-white rounded-lg border border-gray-200">
              <ConnectionIntensityControl
                edge={edges.find((e) => e.id === selectedEdge)}
                onIntensityChange={(intensity) => {
                  const updatedEdges = edges.map((edge) =>
                    edge.id === selectedEdge
                      ? { ...edge, data: { ...edge.data, intensity } }
                      : edge
                  );
                  setEdges(updatedEdges);
                  updateConnections(updatedEdges);
                }}
              />
            </div>
          )}
        </div>
      )}

      <div
        className="flex-1 border border-gray-200 rounded-lg bg-white"
        style={{ minHeight: readOnly ? "300px" : "700px" }}
      >
        <ErrorBoundary onRetry={() => window.location.reload()}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={readOnly ? undefined : onConnect}
            onEdgeClick={readOnly ? undefined : onEdgeClick}
            onEdgeUpdate={readOnly ? undefined : onEdgeUpdate}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            connectionLineType={ConnectionLineType.Bezier}
            fitView
            fitViewOptions={{ padding: 0.3 }}
            attributionPosition="bottom-left"
            connectOnClick={!readOnly}
            nodesDraggable={!readOnly}
            nodesConnectable={!readOnly}
            elementsSelectable={!readOnly}
            panOnDrag={true}
            zoomOnScroll={true}
            zoomOnPinch={true}
            connectionMode="loose"
            defaultEdgeOptions={{
              type: "custom",
              animated: false,
              style: { strokeWidth: 2 },
            }}
            isValidConnection={
              readOnly
                ? () => false
                : (connection) => {
                    // Only prevent self-connections, let onConnect handle bidirectional logic
                    return connection.source !== connection.target;
                  }
            }
          >
            <Controls />
            <MiniMap />
          </ReactFlow>
        </ErrorBoundary>
      </div>
    </div>
  );
}

ConnectionsMapClient.propTypes = {
  formData: PropTypes.shape({
    situation: PropTypes.string,
    gedankenReactions: PropTypes.array,
    gedankenReactionsIntensities: PropTypes.object,
    gefuehleReactions: PropTypes.array,
    gefuehleReactionsIntensities: PropTypes.object,
    koerperReactions: PropTypes.array,
    koerperReactionsIntensities: PropTypes.object,
    behaviorReactions: PropTypes.array,
    behaviorReactionsIntensities: PropTypes.object,
    thoughtManagementReactions: PropTypes.array,
    thoughtManagementReactionsIntensities: PropTypes.object,
    feelingManagementReactions: PropTypes.array,
    feelingManagementReactionsIntensities: PropTypes.object,
    socialBehaviorReactions: PropTypes.array,
    socialBehaviorReactionsIntensities: PropTypes.object,
    selectedReactionsForResults: PropTypes.shape({
      gedanken: PropTypes.string,
      gefuehle: PropTypes.string,
      koerper: PropTypes.string,
      behavioral: PropTypes.array,
    }),
  }).isRequired,
  connections: PropTypes.array.isRequired,
  updateConnections: PropTypes.func.isRequired,
  exportData: PropTypes.func.isRequired,
  prevStep: PropTypes.func.isRequired,
  nextStep: PropTypes.func.isRequired,
  readOnly: PropTypes.bool,
};
