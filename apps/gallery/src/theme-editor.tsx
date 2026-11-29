import {
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Select,
} from "@jplimack/styles";
import {
  DEFAULT_EDITOR_STATE,
  type EditorState,
  type FONT_STACKS,
  useThemeEditor,
} from "./theme-state.tsx";
import { CodeBlock } from "./ui.tsx";

interface SliderSpec {
  key: Exclude<keyof EditorState, "font">;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}

const SLIDERS: SliderSpec[] = [
  { key: "accentHue", label: "Accent hue", min: 0, max: 360, step: 1, unit: "°" },
  { key: "accentChroma", label: "Accent intensity", min: 0, max: 1.3, step: 0.05, unit: "×" },
  { key: "neutralHue", label: "Neutral hue", min: 0, max: 360, step: 1, unit: "°" },
  { key: "neutralChroma", label: "Neutral tint", min: 0, max: 3, step: 0.1, unit: "×" },
  { key: "radiusRem", label: "Corner radius", min: 0, max: 1.25, step: 0.125, unit: "rem" },
  { key: "density", label: "Density", min: 0.7, max: 1.3, step: 0.05, unit: "×" },
];

const FONT_OPTIONS = [
  { value: "interTight", label: "Inter Tight" },
  { value: "inter", label: "Inter" },
  { value: "system", label: "System UI" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Monospace" },
];

export function ThemeEditor() {
  const { state, setState, options, theme, isDefault } = useThemeEditor();
  const createThemeCode = `import { createTheme } from "@jplimack/styles";

export const theme = createTheme(${JSON.stringify({ ...options, name: "brand" }, null, 2)});

// <html className={theme.className}> and add theme.css to your stylesheet.
`;
  const cssCode = isDefault
    ? "/* No overrides yet: move a control to generate CSS. */\n"
    : `:root {\n${Object.entries(theme.style)
        .map(([name, value]) => `  ${name}: ${value};`)
        .join("\n")}\n}\n`;

  return (
    <aside className="g-editor" aria-label="Theme editor">
      <div className="g-editor__head">
        <h2>Theme editor</h2>
        <Button
          size="sm"
          variant="ghost"
          tone="neutral"
          disabled={isDefault}
          onClick={() => setState(DEFAULT_EDITOR_STATE)}
        >
          Reset
        </Button>
      </div>
      <p className="g-meta">Changes apply to the whole gallery, the way a consumer theme would.</p>
      {SLIDERS.map((slider) => (
        <div key={slider.key} className="g-slider">
          <label htmlFor={`editor-${slider.key}`}>
            {slider.label}
            <output htmlFor={`editor-${slider.key}`}>
              {state[slider.key]}
              {slider.unit}
            </output>
          </label>
          <input
            id={`editor-${slider.key}`}
            type="range"
            min={slider.min}
            max={slider.max}
            step={slider.step}
            value={state[slider.key]}
            data-hue={slider.key.endsWith("Hue") ? "" : undefined}
            onChange={(event) => setState({ ...state, [slider.key]: Number(event.target.value) })}
          />
        </div>
      ))}
      <div className="g-slider">
        <label htmlFor="editor-font">Typeface</label>
        <Select
          id="editor-font"
          size="sm"
          items={FONT_OPTIONS}
          value={state.font}
          onValueChange={(font) =>
            setState({ ...state, font: (font ?? "interTight") as keyof typeof FONT_STACKS })
          }
        />
      </div>
      <div className="g-editor__status" role="status">
        {theme.contrastIssues.length === 0 ? (
          <Badge tone="success" dot>
            Contrast passes AA
          </Badge>
        ) : (
          <Badge tone="danger" dot>
            {theme.contrastIssues.length} contrast issues
          </Badge>
        )}
      </div>
      <Dialog>
        <DialogTrigger render={<Button fullWidth />}>Export theme</DialogTrigger>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>Export theme</DialogTitle>
            <DialogDescription>
              Use either form in the app that consumes the library.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <CodeBlock code={createThemeCode} label="theme.ts" />
            <CodeBlock code={cssCode} label="theme.css" />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
