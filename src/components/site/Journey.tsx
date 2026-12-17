
import { useEffect, useRef } from "react";

export function Journey() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;

    if (!section || !video) return;

    let animationFrame: number | null = null;
    let metadataReady = video.readyState >= 1;

    const syncVideoToScroll = () => {
      animationFrame = null;

      if (
        !metadataReady ||
        !Number.isFinite(video.duration) ||
        video.duration <= 0
      ) {
        return;
      }

      const sectionTop =
        section.getBoundingClientRect().top + window.scrollY;

      const scrollDistance = section.offsetHeight - window.innerHeight;

      const progress =
        scrollDistance > 0
          ? Math.min(
              1,
              Math.max(
                0,
                (window.scrollY - sectionTop) / scrollDistance
              )
            )
          : 0;

      const targetTime = progress * video.duration;

      if (Math.abs(video.currentTime - targetTime) > 0.025) {
        try {
          video.currentTime = targetTime;
        } catch {
          // Wait for the browser to make the video seekable.
        }
      }
    };

    const scheduleSync = () => {
      if (animationFrame !== null) return;

      animationFrame = requestAnimationFrame(syncVideoToScroll);
    };

    const handleMetadata = () => {
      metadataReady = true;
      scheduleSync();
    };

    video.addEventListener("loadedmetadata", handleMetadata);
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);

    scheduleSync();

    return () => {
      video.removeEventListener("loadedmetadata", handleMetadata);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);

      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative h-[350svh] bg-black"
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden bg-black">
        <video
          ref={videoRef}
          src="/videos/aurelle-food-scroll.mp4"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          className="block h-full w-full object-contain"
          aria-label="AURELLE food experience film"
        />
      </div>
    </section>
  );
}
