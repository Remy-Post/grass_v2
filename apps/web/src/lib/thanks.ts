/** The form leaves the visitor's first name here for the thank-you page. It never leaves the browser. */
const NAME = 'lawnguy-thanks';

export function rememberName(name: string) {
  try {
    sessionStorage.setItem(NAME, name);
  } catch {
    // Without storage the thank-you page does not use a name.
  }
}

/**
 * Written into the thank-you page right after its heading, so the name is there before the first paint.
 * `named` is the heading with {name} in it.
 */
export const thanksScript = (headingId: string, named: string) =>
  `try{var n=sessionStorage.getItem('${NAME}');if(n)document.getElementById('${headingId}').textContent=${JSON.stringify(
    named,
  ).replace(/</g, '\\u003c')}.split('{name}').join(n)}catch(e){}`;
