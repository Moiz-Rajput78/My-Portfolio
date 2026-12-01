"use client";

import { useCallback, useEffect, useState } from "react";
import ClassicHome from "./classic/ClassicHome";
import RoomExperience from "./room/RoomExperience";
import ViewSwitch from "./ViewSwitch";

type View = "3d" | "classic";

/**
 * Default view is the 3D room (like the reference); `?view=classic`, the saved choice or a device without
 * WebGL select the classic page. The server always renders the classic page, so crawlers get real content.
 */
export default function HomeView() {
  const [view, setView] = useState<View | null>(null);

  // The inline boot script already decided the view before paint (data-view on <html>); mirror it here.
  useEffect(() => {
    const v = document.documentElement.getAttribute("data-view");
    setView(v === "3d" ? "3d" : "classic");
  }, []);

  useEffect(() => {
    if (!view) return;
    const root = document.documentElement;
    root.classList.toggle("in-room", view === "3d");
    root.setAttribute("data-view", view);
    document.body.style.overflow = view === "3d" ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [view]);

  const change = useCallback((v: View, hash?: string) => {
    try {
      localStorage.setItem("home_view", v);
    } catch {
      /* ignore */
    }
    setView(v);
    if (v === "classic") {
      // let the classic page mount, then jump and let ScrollTrigger re-measure
      window.setTimeout(() => {
        if (hash) document.getElementById(hash)?.scrollIntoView();
        else window.scrollTo(0, 0);
        window.dispatchEvent(new Event("resize"));
      }, 80);
    }
  }, []);

  return (
    <>
      {view === null && <div className="home_cover" aria-hidden="true" />}
      {view !== "3d" && <ClassicHome />}
      {view === "3d" && <RoomExperience onSwitch={change} />}
      {view && <ViewSwitch view={view} onChange={change} />}
    </>
  );
}
