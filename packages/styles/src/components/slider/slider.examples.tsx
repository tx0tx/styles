import { useState } from "react";
import { Slider } from "./slider.tsx";

const frame = { maxWidth: "22rem" } as const;

export function Basic() {
  return (
    <div style={frame}>
      <Slider label="Volume" showValue defaultValue={40} />
    </div>
  );
}

export function StepsAndFormat() {
  const [value, setValue] = useState(0.5);

  return (
    <div style={frame}>
      <Slider
        label="Opacity"
        showValue
        min={0}
        max={1}
        step={0.05}
        largeStep={0.25}
        format={{ style: "percent" }}
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
}

export function WithMarks() {
  return (
    <div style={frame}>
      <Slider
        label="Quality"
        defaultValue={50}
        step={25}
        marks={[
          { value: 0, label: "Draft" },
          { value: 50, label: "Good" },
          { value: 100, label: "Best" },
        ]}
      />
    </div>
  );
}

export function Vertical() {
  return <Slider orientation="vertical" aria-label="Brightness" defaultValue={70} />;
}

export function Disabled() {
  return (
    <div style={frame}>
      <Slider disabled aria-label="Locked level" defaultValue={25} />
    </div>
  );
}
