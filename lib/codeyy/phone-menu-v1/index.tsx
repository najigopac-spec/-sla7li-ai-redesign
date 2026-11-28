/* codeyy phone-menu v1 b0bbfa356f22441c7b8a362069a27459cd2abb5a920b89098643c2fbc21ffa6f */
"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type RefObject } from "react";
import { flushSync } from "react-dom";
import { usePathname, useSearchParams } from "next/navigation";
import "./scroll.css";

// This observer only mounts after a click, so static pages never read search
// params during prerendering. Next supplies the same signal for native History
// API updates and router navigation. Rendering the observer adds no DOM nodes.
function MenuNavigation({ dismiss }: { dismiss: () => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const search = params?.toString();
  const initial = useRef({ pathname, search, url: window.location.href });
  useLayoutEffect(() => {
    if (window.location.href !== initial.current.url || pathname !== initial.current.pathname || search !== initial.current.search) dismiss();
  }, [pathname, params, search, dismiss]);
  return null;
}

// Put these props on an independently scrolling page element (e.g. <main>).
// A portalled or in-flow menu can still scroll inside that element.
export const pageScrollProps = { "data-codeyy-page-scroll": "" } as const;

// Focus can move outside both the trigger and the panel (including touch
// activation). The most recently opened menu then owns Escape.
const openMenus: string[] = [];

// `modal` is the designer's explicit choice for this menu. true: the open menu
// stays over the page (fixed or sticky header panel, drawer, sheet, full
// screen), so the page behind it must not scroll. false: an inline list that
// pushes the page content down; the page keeps scrolling normally.
export function usePhoneMenu({ modal, dir, media }: { modal: boolean; dir?: "rtl" | "ltr"; media?: string }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const responsiveRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const tabbing = useRef(false);
  const [lock, setLock] = useState<"page" | "body" | "page-and-body" | "none" | null>(null);
  const open = lock !== null;
  const onNavigate = useCallback(() => setLock(null), []);

  function close() {
    flushSync(onNavigate);
    trigger.current?.focus({ preventScroll: true });
  }

  function toggle() {
    if (open) return close();
    if (!modal) return setLock("none");
    const overflow = getComputedStyle(document.body).overflowY;
    const root = getComputedStyle(document.documentElement);
    // With visible root overflow the browser propagates body overflow to the
    // viewport. Changing the root would turn a scrolled body into a new scroller.
    const delegated = root.overflowX === "visible" && root.overflowY === "visible"
      && root.contain === "none" && getComputedStyle(document.body).contain === "none";
    setLock(delegated ? "body" : overflow === "visible" || overflow === "clip" ? "page" : "page-and-body");
  }

  function onKeyDown(event: KeyboardEvent) {
    tabbing.current = event.key === "Tab";
    if (open && event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }

  function onBlur(event: FocusEvent) {
    if (!open || !modal || !tabbing.current) return;
    tabbing.current = false;
    const next = event.relatedTarget;
    if (next === trigger.current || (next instanceof Node && document.getElementById(id)?.contains(next))) return;
    // Commit before native focus scrolls the destination into view. Tab keeps
    // its normal destination, including when the panel lives in a portal.
    flushSync(onNavigate);
  }

  useEffect(() => {
    if (!open) return;
    openMenus.push(id);
    const onOutsideKey = (event: globalThis.KeyboardEvent) => {
      if (!event.defaultPrevented && event.key === "Escape" && openMenus[openMenus.length - 1] === id) {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onOutsideKey);
    const openedUrl = window.location.href;
    const onHistory = () => { if (window.location.href !== openedUrl) onNavigate(); };
    const query = media ? window.matchMedia(media) : null;
    const wrapper = responsiveRef.current;
    const checkLayout = () => {
      if (query ? !query.matches : wrapper && !wrapper.getClientRects().length) onNavigate();
    };
    // Project CSS may hide a wrapper without supplying a media query.
    const resize = !query && wrapper ? new ResizeObserver(checkLayout) : null;
    if (wrapper) resize?.observe(wrapper);
    const endTab = () => { tabbing.current = false; };
    document.addEventListener("keyup", endTab, true);
    document.addEventListener("pointerdown", endTab, true);
    checkLayout();
    query?.addEventListener("change", checkLayout);
    window.addEventListener("popstate", onHistory);
    window.addEventListener("hashchange", onHistory);
    return () => {
      resize?.disconnect();
      endTab();
      document.removeEventListener("keyup", endTab, true);
      document.removeEventListener("pointerdown", endTab, true);
      openMenus.splice(openMenus.indexOf(id), 1);
      document.removeEventListener("keydown", onOutsideKey);
      query?.removeEventListener("change", checkLayout);
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("hashchange", onHistory);
    };
  }, [open, media, onNavigate, id]);

  return {
    open, close, onNavigate, responsiveRef,
    navigationObserver: open ? <MenuNavigation dismiss={onNavigate} /> : null,
    triggerProps: { ref: trigger, type: "button" as const, "aria-expanded": open, "aria-controls": id, onBlur, onKeyDown, onClick: toggle },
    panelProps: { id, dir, onBlur, onKeyDown, "data-codeyy-phone-menu-open": lock === "none" ? undefined : lock ?? undefined },
  };
}

// Only the two supplied, in-flow consumers opt into fitting their link list,
// and only when the project chose a modal menu (pass `open && modal`).
export function useMenuViewport(open: boolean, trigger: RefObject<HTMLButtonElement | null>) {
  const panel = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const node = panel.current;
    const button = trigger.current;
    if (!open || !node || !button) return;
    const fit = () => {
      // Measure the designer's in-flow panel before lifting it above the opener.
      // A manual popover keeps the same DOM ancestry, direction and link order,
      // but its paint is independent of clipped or transformed header ancestors.
      const scroll = node.scrollTop;
      node.removeAttribute("popover");
      node.removeAttribute("data-codeyy-menu-inflow");
      node.style.removeProperty("--codeyy-menu-space");
      const bounds = node.getBoundingClientRect();
      const above = Math.max(0, Math.min(innerHeight, button.getBoundingClientRect().top));
      const below = Math.max(0, innerHeight - Math.max(0, bounds.top));
      const flip = node.scrollHeight > below && above > below;
      if (flip && typeof node.showPopover !== "function") {
        // Without the top layer a fixed panel can be clipped or displaced by a
        // transformed header. Keep the base in-flow list and base page scroll.
        node.setAttribute("data-codeyy-menu-inflow", "");
        node.scrollTop = scroll;
        return;
      }
      node.style.setProperty("--codeyy-menu-space", (flip ? above : below) + "px");
      if (flip) {
        node.style.setProperty("--codeyy-menu-left", bounds.left + "px");
        node.style.setProperty("--codeyy-menu-width", bounds.width + "px");
        node.style.setProperty("--codeyy-menu-bottom", (innerHeight - above) + "px");
        node.setAttribute("popover", "manual");
        node.showPopover();
      }
      node.scrollTop = scroll;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      node.style.removeProperty("--codeyy-menu-space");
      node.removeAttribute("popover");
      node.removeAttribute("data-codeyy-menu-inflow");
      for (const property of ["left", "width", "bottom"]) node.style.removeProperty("--codeyy-menu-" + property);
    };
  }, [open, trigger]);
  return panel;
}
