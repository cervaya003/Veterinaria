import van from "vanjs-core";
import { href } from "../core/router.js";
import { formatPrice } from "../core/format.js";
import { SERVICES, lowestPrice } from "../data/services.js";
import ServiceArt from "../ui/ServiceArt.js";

const { ul, li, a, span } = van.tags;

/** Los seis servicios. Al señalar uno, Canela reacciona (`mood`). */
export default function ServiceGrid({ mood, onTouch }) {
  const point = (id) => () => {
    onTouch?.();
    mood.val = id;
  };
  const leave = () => (mood.val = "idle");
  return ul(
    { class: "tiles", style: `--count:${Math.max(4, SERVICES.length)}` },
    SERVICES.map((service) => {
      const { id, name } = service;
      const price = lowestPrice(service);
      return li(
        a(
          {
            href: href(`/pedir/${id}/1`),
            class: () => `tile ${mood.val === id ? "is-active" : ""}`,
            onpointerenter: point(id),
            onpointerleave: (event) => event.pointerType === "mouse" && leave(),
            onfocus: point(id),
            onblur: leave,
          },
          ServiceArt(id),
          span({ class: "tile-text" }, span(name), span({ class: "tile-price" }, price === null ? "Te cotizamos" : `Desde ${formatPrice(price)}`)),
        ),
      );
    }),
  );
}
