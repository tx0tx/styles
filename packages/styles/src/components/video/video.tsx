"use client";

import {
  type ComponentPropsWithoutRef,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cx } from "../../internal/cx.ts";
import { PlayIcon } from "../../internal/icons.tsx";
import { withCustomProperties } from "../../internal/layout-style.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";

export interface VideoTrack {
  /** Address of the WebVTT file. */
  src: string;
  /** What the track contains. Provide `captions` for spoken content. */
  kind: "captions" | "subtitles" | "descriptions" | "chapters" | "metadata";
  /** Language of the track as a BCP 47 tag, e.g. `en`. */
  srcLang: string;
  /** Name shown in the browser's track menu. */
  label: string;
  /** Selects this track when the viewer has not chosen one. */
  default?: boolean;
}

export interface VideoProps extends Omit<ComponentPropsWithoutRef<"video">, "controls"> {
  /** Image shown before playback. Also the face of the play overlay. */
  poster?: string;
  /** Caption, subtitle and description tracks. */
  tracks?: VideoTrack[];
  /**
   * Width divided by height of the player.
   * @default 16 / 9
   */
  ratio?: number;
  /**
   * Accessible name of the play overlay button. Translate it with the rest of the UI; name the video it starts.
   * @default "Play video"
   */
  playLabel?: string;
  /**
   * Shows the styled play overlay until the first play. After it, the browser's native controls take over.
   * @default true
   */
  overlay?: boolean;
}

/** A native `video` with a poster, caption tracks and a styled play button that hands off to native controls. */
export const Video = forwardRef<HTMLVideoElement, VideoProps>(function Video(props, ref) {
  const {
    poster,
    tracks,
    ratio = 16 / 9,
    playLabel = "Play video",
    overlay = true,
    className,
    style,
    children,
    onPlay,
    ...rest
  } = useDefaults("Video", props);
  const videoRef = useRef<HTMLVideoElement>(null);
  useImperativeHandle(ref, () => videoRef.current as HTMLVideoElement);
  const [started, setStarted] = useState(false);
  const showOverlay = overlay && !started;

  const start = () => {
    const video = videoRef.current;
    if (!video) return;
    setStarted(true);
    // The overlay unmounts with this click, so focus moves to the player (tabIndex -1 makes it
    // focusable before its controls exist) rather than falling back to the page.
    video.focus();
    // A rejected play() (blocked or no source) leaves the native controls to try again.
    Promise.resolve(video.play()).catch(() => {});
  };

  return (
    <div
      className={cx("jp-video", className)}
      style={withCustomProperties({ "--jp-video-ratio": ratio }, style)}
    >
      <video
        ref={videoRef}
        className="jp-video__element"
        poster={poster}
        controls={!showOverlay}
        tabIndex={-1}
        playsInline
        preload="metadata"
        onPlay={(event) => {
          setStarted(true);
          onPlay?.(event);
        }}
        {...rest}
      >
        {children}
        {tracks?.map((track) => (
          <track
            key={`${track.kind}-${track.srcLang}-${track.src}`}
            src={track.src}
            kind={track.kind}
            srcLang={track.srcLang}
            label={track.label}
            default={track.default}
          />
        ))}
      </video>
      {showOverlay ? (
        <button type="button" className="jp-video__play" aria-label={playLabel} onClick={start}>
          <span className="jp-video__play-icon">
            <PlayIcon />
          </span>
        </button>
      ) : null}
    </div>
  );
});
