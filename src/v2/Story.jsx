import { Fragment, useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/context";
import { lockScroll } from "../lib/scrollLock";
import Hero from "../components/Hero";
import Footer from "../components/Footer";
import ChapterDots from "../components/ChapterDots";
import CardEffects from "../components/CardEffects";
import MediaReveal from "../components/MediaReveal";
import PageSkeleton from "../components/PageSkeleton";
import { SECTIONS } from "../sections";
import { set, useUI } from "./store";
import useSmooth from "./useSmooth";

/* "Everything": a sheet that rises over the wall with every section of the classic
   site, in the order and with the sections chosen in the admin, so no feature is lost.
   It mounts once the wall is in (quietly, off screen) and then stays, so links like
   "See what's new" can find their section. */
export default function Story({ s, heroS, order, booting }) {
  const { lang } = useLang();
  const hi = lang === "hi";
  const open = useUI((x) => x.story);
  const target = useUI((x) => x.storyTarget);
  const ready = useUI((x) => x.ready);
  const [mounted, setMounted] = useState(false);
  const box = useRef(null);
  const bar = useRef(null);
  const inner = useRef(null);
  useSmooth(box, inner, open && mounted);
  // reading progress along the top, like the classic look
  const onScroll = () => {
    const el = box.current;
    if (!el || !bar.current) return;
    const max = el.scrollHeight - el.clientHeight;
    bar.current.style.transform = `scaleX(${max > 0 ? el.scrollTop / max : 0})`;
  };

  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (!ready || mounted) return;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
    const cancel = window.cancelIdleCallback || clearTimeout;
    const id = idle(() => setMounted(true), { timeout: 4000 });
    return () => cancel(id);
  }, [ready, mounted]);

  // jump to the section that was asked for
  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const t = setTimeout(() => {
      if (target)
        document
          .getElementById(target)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 450);
    return () => {
      clearTimeout(t);
      unlock();
    };
  }, [open, target]);

  // a link anywhere on the page to a section (#contact, "See what's new") opens the sheet first
  useEffect(() => {
    const click = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (a && !a.closest(".v2-story")) {
        const id = a.getAttribute("href").slice(1);
        if (id && !id.startsWith("/") && document.getElementById(id)) {
          e.preventDefault();
          set({
            story: true,
            storyTarget: id,
            work: false,
            about: false,
            viewer: null,
          });
        }
        return;
      }
      if (e.target.closest?.(".wn-btn"))
        set({ story: true, storyTarget: "", work: false, about: false });
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);

  return (
    <div
      ref={box}
      className={`v2-story ${open ? "open" : ""}`}
      aria-hidden={!open}
      onScroll={onScroll}
    >
      <div ref={inner}>
        <div className="v2-story-bar">
          <i ref={bar} className="v2-story-progress" aria-hidden="true" />
          <span className="v2-mono">
            {hi ? "सब कुछ, एक जगह" : "Everything, in one place"}
          </span>
          <button className="v2-pill" onClick={() => set({ story: false })}>
            {hi ? "दीवार पर लौटें" : "Back to the wall"} ↓
          </button>
        </div>
        {mounted && (
          <>
            <main className="v2-story-main">
              <Hero s={heroS} />
              {booting && <PageSkeleton />}
              {order.map((key) => (
                <Fragment key={key}>{SECTIONS[key](s)}</Fragment>
              ))}
            </main>
            <Footer s={s} />
            {open && <ChapterDots s={s} />}
            {open && <CardEffects />}
            {open && <MediaReveal />}
          </>
        )}
      </div>
    </div>
  );
}
