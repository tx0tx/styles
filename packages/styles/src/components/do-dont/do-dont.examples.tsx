import { Logo } from "../logo/logo.tsx";
import { DoDont } from "./do-dont.tsx";

const pair = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "var(--jp-space-4)",
} as const;

export function Pair() {
  return (
    <div style={pair}>
      <DoDont kind="do">Your export is ready. It has 1,204 rows.</DoDont>
      <DoDont kind="dont">
        We're pleased to let you know that the export process you started has now finished.
      </DoDont>
    </div>
  );
}

export function WithExample() {
  return (
    <DoDont
      kind="dont"
      example={
        <Logo
          variant="mark"
          height="2.5rem"
          style={{ transform: "skewX(-12deg)" }}
          label="Skewed logo"
        />
      }
    >
      Don't stretch, rotate or skew the logo.
    </DoDont>
  );
}

export function TranslatedLabels() {
  return (
    <div style={pair} lang="fr">
      <DoDont kind="do" label="À faire">
        Votre export est prêt. Il contient 1 204 lignes.
      </DoDont>
      <DoDont kind="dont" label="À éviter">
        Nous avons le plaisir de vous informer que l'export que vous avez lancé est terminé.
      </DoDont>
    </div>
  );
}

export function Vocabulary() {
  return (
    <div style={pair}>
      <DoDont kind="do">sign in · delete · set up</DoDont>
      <DoDont kind="dont">login · terminate · leverage</DoDont>
    </div>
  );
}
