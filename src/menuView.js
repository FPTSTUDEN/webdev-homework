import { el } from "./dom.js";

function appendCourse(container, { name, price, diets }) {
  container.append(el("p", { textContent: `${name} - ${price} - ${diets}` }));
}

export function renderMenu(menu, menuType, container) {
  container.replaceChildren();

  if (menuType === "weekly") {
    if (!Array.isArray(menu?.days)) throw new Error("Invalid weekly menu response");
    for (const day of menu.days) {
      if (!Array.isArray(day.courses))
        throw new Error("Invalid weekly menu day response");
      container.append(el("h3", { textContent: day.date }));
      day.courses.forEach(course => appendCourse(container, course));
    }
    return;
  }

  if (!Array.isArray(menu?.courses)) throw new Error("Invalid daily menu response");
  menu.courses.forEach(course => appendCourse(container, course));
}