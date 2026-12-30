import van from "vanjs-core";

const { svg, path } = van.tags("http://www.w3.org/2000/svg");

const PATHS = {
  chat: "M4 5h16v11H10l-5 4v-4H4zM8 10.500h.01M12 10.500h.01M16 10.500h.01",
  phone: "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z",
  home: "M4 11l8-7 8 7M6 9.500V20h12V9.500",
  list: "M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6",
  pin: "M12 21s-7-6.200-7-11a7 7 0 1 1 14 0c0 4.800-7 11-7 11Zm0-8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  back: "M19 12H5M11 6l-6 6 6 6",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6",
  check: "M5 12.500l4.500 4.500L19 7",
  close: "M6 6l12 12M18 6L6 18",
  edit: "M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19 4 20ZM13.500 7l3.500 3.500",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  plus: "M12 5v14M5 12h14",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  download: "M12 4v12M7 11l5 5 5-5M5 20h14",
  share: "M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2",
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
};

export default function Icon(name, className = "size-6") {
  return svg(
    { class: className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" },
    path({ d: PATHS[name] }),
  );
}
