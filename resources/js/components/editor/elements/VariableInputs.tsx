import { useMemo, useEffect, useState } from "react";
import { extractVariables } from "@/utils/elementsHandlers";
import { Input } from "@/components/ui/input";

interface VariableInputsProps {
  content: string;
  existingVariables: Record<string, string>;
  onChange: (values: Record<string, string>) => void;
}

export function VariableInputs({
  content,
  existingVariables,
  onChange,
}: VariableInputsProps) {
  const detected = useMemo(() => extractVariables(content), [content]);

  const [values, setValues] = useState<Record<string, string>>(
    existingVariables || {}
  );

  useEffect(() => {
    const updated: Record<string, string> = {};

    detected.forEach((v) => {
      updated[v] = existingVariables?.[v] ?? values[v] ?? "";
    });

    setValues(updated);
  }, [detected, existingVariables]);

  const handleInput = (variable: string, value: string) => {
    const newValues = { ...values, [variable]: value };
    setValues(newValues);
    onChange(newValues);
  };

  if (detected.length === 0) return null;

  return (
    <div className="property-section mt-10">
      <h3 className="property-label">Template Variables</h3>

      {detected.map((variable) => (
        <div key={variable} className="mb-2">
          <label className="text-xs text-editor-text-muted">
            {variable}
          </label>

          <Input
            required
            className="property-input"
            value={values[variable] || ""}
            onChange={(e) =>
              handleInput(variable, e.target.value)
            }
            placeholder={`Value for ${variable}`}
          />
        </div>
      ))}
    </div>
  );
}
