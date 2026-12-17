import { useState } from "react";
import Button from "./Button";
import { useTranslation } from "../../i18n/i18n-client";

export default function Overlay({
  title,
  content,
  buttonLabel,
  className,
  variant = "primary",
  size = "small",
}) {
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useTranslation();

  const toggleOverlay = () => {
    setIsVisible(!isVisible);
  };

  const getSizeClasses = () => {
    switch (size) {
      case "large":
        return "max-w-7xl w-full max-h-[90vh] overflow-y-auto";
      case "medium":
        return "max-w-3xl w-full max-h-[90vh] overflow-y-auto";
      case "small":
      default:
        return "max-w-lg w-full";
    }
  };

  return (
    <>
      <Button onClick={toggleOverlay} className={className} variant={variant}>
        {buttonLabel || "Info"}
      </Button>

      {isVisible && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.3)" }}
        >
          <div
            className={`bg-white p-6 rounded-lg shadow-lg text-left ${getSizeClasses()}`}
          >
            <h2 className="text-xl font-bold mb-4">{title}</h2>
            <div className="space-y-4">{content}</div>
            <Button
              onClick={toggleOverlay}
              className="px-4 py-2 text-sm mt-4"
              variant="primary"
            >
              {t("common.close")}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
