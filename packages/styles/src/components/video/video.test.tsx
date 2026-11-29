import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Video } from "./video.tsx";

describe("Video", () => {
  it("shows a named play button and no native controls before playback", () => {
    const { container } = render(<Video playLabel="Play tour" />);
    expect(screen.getByRole("button", { name: "Play tour" })).toBeTruthy();
    expect(container.querySelector("video")?.hasAttribute("controls")).toBe(false);
  });

  it("hands off to native controls, focuses the video and plays", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const { container } = render(<Video />);
    await userEvent.click(screen.getByRole("button", { name: "Play video" }));
    const video = container.querySelector("video") as HTMLVideoElement;
    expect(screen.queryByRole("button", { name: "Play video" })).toBeNull();
    expect(video.hasAttribute("controls")).toBe(true);
    expect(document.activeElement).toBe(video);
    expect(play).toHaveBeenCalledOnce();
  });

  it("uses native controls straight away without the overlay", () => {
    const { container } = render(<Video overlay={false} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("video")?.hasAttribute("controls")).toBe(true);
  });

  it("renders caption tracks", () => {
    const { container } = render(
      <Video
        tracks={[
          { src: "/en.vtt", kind: "captions", srcLang: "en", label: "English", default: true },
        ]}
      />,
    );
    const track = container.querySelector("track");
    expect(track?.getAttribute("kind")).toBe("captions");
    expect(track?.getAttribute("srclang")).toBe("en");
  });
});
