/**
 * The editing area's layout (loaded once by the Home plugin's layout, plugins/home.tsx), the same as the BHCA and
 * New Iron Studios'. Sanity keeps every form in a 640 px column with wide gaps; this uses the width the editor has:
 *   - a form with an Article (body) field: the writing on the left, the PDF box in a column on the right that stays
 *     in view while scrolling
 *   - a form of shorter fields (Details, Search & sharing, FAQs…): two even columns for the short fields; grouped
 *     sections and long text boxes keep the full width
 *   - tabs as plain text, the current one underlined in HCRM navy; field names a step larger (never the article's
 *     own text, which a broader rule in the earlier Studios also caught)
 * When the editing area itself is narrower than 900 px the form is one column again.
 *
 * Built on Sanity's test ids (data-testid). If a Sanity upgrade renames one, the form falls back to Sanity's own
 * single column: nothing breaks.
 */
import { INK, NAVY } from './theme';

const FORM = 'form[data-testid="form-view"]';
const FIELDS = `${FORM} > [data-ui="Stack"]`;
const SIDE = '*:has([data-testid="field-actions-menu-pdf"])';
const SHORT = `${FORM}:not(:has([data-testid="field-body"])) > [data-ui="Stack"]`;
const WIDE = '*:has([data-testid^="fieldset-"], textarea, [data-testid="field-seo"], [data-testid="field-rows"])';

export const EDITOR_CSS = `
[data-testid="document-panel-scroller"] { container-type: inline-size; }
@container (min-width: 900px) {
  [data-testid="document-panel-scroller"] div:has(> div > div > ${FORM}) { max-width: 1200px !important; padding-left: 40px !important; padding-right: 40px !important; }
  ${FIELDS} { display: grid !important; grid-template-columns: minmax(0, 1fr) 340px; align-items: start; column-gap: 48px !important; row-gap: 32px !important; }
  ${FIELDS} > * { grid-column: 1; min-width: 0; }
  ${FIELDS} > *:first-child { grid-column: 1 / -1; }
  ${FIELDS} > ${SIDE} { grid-column: 2; grid-row: 2 / span 4; position: sticky; top: 16px; }
  ${SHORT} { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  ${SHORT} > *:not(:first-child) { grid-column: auto; grid-row: auto; position: static; }
  ${SHORT} > ${WIDE}:not(:first-child) { grid-column: 1 / -1; }
}
[data-testid="field-group-tabs"] { gap: 20px !important; }
[data-testid="field-group-tabs"] button[data-ui="Tab"] { background: transparent !important; box-shadow: none !important; border-radius: 0 !important; padding: 8px 2px 10px !important; }
[data-testid="field-group-tabs"] button[data-ui="Tab"] * { font-size: 15px !important; }
[data-testid="field-group-tabs"] button[data-ui="Tab"][aria-selected="true"] { box-shadow: inset 0 -2px 0 ${NAVY} !important; }
[data-testid="field-group-tabs"] button[data-ui="Tab"][aria-selected="true"] * { color: ${INK} !important; font-weight: 600 !important; }
${FORM} [data-testid^="field-"] > div > div:first-child [data-ui="Text"]:first-child:not([data-slate-editor] *) { font-size: 15px !important; font-weight: 600 !important; color: ${INK} !important; }
`;
