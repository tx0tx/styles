import { defineComponent } from "../../internal/define.ts";

export default defineComponent({
  name: "FileUpload",
  category: "forms",
  description:
    "A dropzone with a browse button that validates files by type, size and count, reports why a file was rejected, and lists the accepted files with a remove button each.",
  parts: ["FileUpload"],
  a11y: [
    "The dropzone is a labelled group: pass `aria-label` or `aria-labelledby`. Dropping is a mouse shortcut; the browse button is a real button, so the whole flow works from the keyboard.",
    "Rejection messages sit in a polite live region, so screen readers hear why a file was refused. Translate them with `rejectionMessage`.",
    "Every string the component supplies is a prop: `dropLabel`, `browseLabel` and `removeLabel`.",
    "`hint` is linked to the group with aria-describedby; put the accepted formats and limits there.",
    "Validation reads `File.type` and `File.size`, never the file name. This is a convenience for the user, not security: validate again on the server.",
  ],
  cssVars: {
    "--jp-file-upload-radius": "Corner radius of the dropzone. Defaults to --jp-radius-lg.",
  },
  usage: {
    do: [
      "State the limits in `hint` so people know them before they pick a file.",
      "Handle `onReject` or show the built-in messages; never fail silently.",
    ],
    dont: [
      "Don't treat client-side validation as a security check.",
      "Don't use `accept` with file extensions; list MIME types.",
    ],
  },
  related: ["Button", "Input"],
});
