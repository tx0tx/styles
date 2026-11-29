import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { type FileRejection, FileUpload } from "./file-upload.tsx";

const KILOBYTE = 1024;

function file(name: string, type: string, size = 10): File {
  return new File([new Uint8Array(size)], name, { type });
}

function drop(group: HTMLElement, files: File[]) {
  fireEvent.drop(group, { dataTransfer: { files } });
}

describe("FileUpload", () => {
  it("adds dropped files to the list", () => {
    const onValueChange = vi.fn();
    render(<FileUpload aria-label="Docs" onValueChange={onValueChange} />);
    const pdf = file("a.pdf", "application/pdf");
    drop(screen.getByRole("group", { name: "Docs" }), [pdf]);
    expect(onValueChange).toHaveBeenCalledWith([pdf]);
    expect(screen.getByText("a.pdf")).toBeInTheDocument();
  });

  it("adds files chosen with the browse button", async () => {
    const onValueChange = vi.fn();
    const { container } = render(<FileUpload aria-label="Docs" onValueChange={onValueChange} />);
    const pdf = file("b.pdf", "application/pdf");
    await userEvent.upload(container.querySelector("input[type=file]") as HTMLInputElement, pdf);
    expect(onValueChange).toHaveBeenCalledWith([pdf]);
  });

  it("rejects a type that is not accepted, whatever the name says", () => {
    const onReject = vi.fn();
    render(<FileUpload aria-label="Docs" accept={["application/pdf"]} onReject={onReject} />);
    const disguised = file("invoice.pdf", "text/html");
    drop(screen.getByRole("group", { name: "Docs" }), [disguised]);
    expect(onReject).toHaveBeenCalledWith([
      { file: disguised, reason: "invalid-type" },
    ] satisfies FileRejection[]);
    expect(screen.getByText(/invoice\.pdf is not an accepted file type/)).toBeInTheDocument();
  });

  it("accepts a wildcard MIME pattern", () => {
    const onReject = vi.fn();
    render(<FileUpload aria-label="Docs" accept={["image/*"]} onReject={onReject} />);
    drop(screen.getByRole("group", { name: "Docs" }), [file("x.webp", "image/webp")]);
    expect(onReject).not.toHaveBeenCalled();
  });

  it("rejects a file over the size limit", () => {
    const onReject = vi.fn();
    render(<FileUpload aria-label="Docs" maxSize={KILOBYTE} onReject={onReject} />);
    const big = file("big.bin", "application/octet-stream", 2 * KILOBYTE);
    drop(screen.getByRole("group", { name: "Docs" }), [big]);
    expect(onReject).toHaveBeenCalledWith([{ file: big, reason: "too-large" }]);
    expect(screen.getByText(/big\.bin is larger than/)).toBeInTheDocument();
  });

  it("rejects files beyond the maximum count", () => {
    const onReject = vi.fn();
    const onValueChange = vi.fn();
    render(
      <FileUpload
        aria-label="Docs"
        maxFiles={1}
        onReject={onReject}
        onValueChange={onValueChange}
      />,
    );
    const first = file("1.txt", "text/plain");
    const second = file("2.txt", "text/plain");
    drop(screen.getByRole("group", { name: "Docs" }), [first, second]);
    expect(onValueChange).toHaveBeenCalledWith([first]);
    expect(onReject).toHaveBeenCalledWith([{ file: second, reason: "too-many" }]);
  });

  it("uses a custom rejection message", () => {
    render(
      <FileUpload
        aria-label="Docs"
        maxSize={1}
        rejectionMessage={({ file: rejected, reason }) => `${reason}: ${rejected.name}`}
      />,
    );
    drop(screen.getByRole("group", { name: "Docs" }), [file("c.txt", "text/plain", 5)]);
    expect(screen.getByText("too-large: c.txt")).toBeInTheDocument();
  });

  it("removes a file with its translated remove button", async () => {
    const onValueChange = vi.fn();
    render(
      <FileUpload
        aria-label="Docs"
        defaultValue={[file("d.txt", "text/plain")]}
        removeLabel={(name) => `Quitar ${name}`}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Quitar d.txt" }));
    expect(onValueChange).toHaveBeenCalledWith([]);
    expect(screen.queryByText("d.txt")).not.toBeInTheDocument();
  });

  it("ignores drops while disabled", () => {
    const onValueChange = vi.fn();
    render(<FileUpload aria-label="Docs" disabled onValueChange={onValueChange} />);
    drop(screen.getByRole("group", { name: "Docs" }), [file("e.txt", "text/plain")]);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
