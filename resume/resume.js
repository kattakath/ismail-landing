// Draws the resume from its one source, the public Gist, with the theme in theme/.
import { render } from "./theme/index.js";

// No revision in the address: it always answers with the newest one, cached for five minutes.
const GIST =
  "https://gist.githubusercontent.com/ismailkattakath/5fc44006a632f8466f09b61749129a88/raw/resume.json";

const read = async () => {
  const answer = await fetch(GIST, { signal: AbortSignal.timeout(10_000) });
  if (!answer.ok) throw new Error(`The Gist answered ${answer.status}`);
  const resume = await answer.json();
  if (!resume?.basics?.name) throw new Error("The Gist holds no resume");
  return resume;
};

try {
  const page = new DOMParser().parseFromString(render(await read()), "text/html");
  document.title = page.title;
  document.documentElement.lang = page.documentElement.lang;
  document.querySelector("style").replaceWith(page.querySelector("style"));
  document.body.replaceChildren(...page.body.childNodes);
} catch (error) {
  console.error(error);
  document.getElementById("fallback").hidden = false;
}
