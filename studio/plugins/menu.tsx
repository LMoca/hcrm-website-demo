/**
 * The Content and Settings menus: sections that fold open and shut (remembered per browser), each item with an
 * icon, a one-line hint and, for lists, how many are published. Built as a component pane because the Studio's own
 * list can't fold; every item opens the same pane, at the same address, as before (`child` below).
 * The same menu as the BHCA and New Iron Studios (their plugins/menu.tsx), in HCRM's colors.
 */
import { useEffect, useState, type ComponentType } from 'react';
import { useClient } from 'sanity';
import { usePaneRouter, type StructureBuilder } from 'sanity/structure';
import { FONT_TEXT } from '../theme';

export type MenuItem = {
  /** the pane's id, which is also its address (…/structure/<id>) */
  id: string;
  title: string;
  hint: string;
  icon: ComponentType;
  /** count the published documents of this type next to the title */
  count?: string;
  child: (S: StructureBuilder) => unknown;
};
export type MenuGroup = { title: string; items: MenuItem[] };

const CSS = `
.bm{min-height:100%;background:#fdfcf9;font-family:${FONT_TEXT};color:#0b1b2b;padding:6px 10px 32px}
.bm *{box-sizing:border-box}
.bm-sec+.bm-sec{margin-top:6px;border-top:1px solid rgb(11 27 43/.08);padding-top:4px}
.bm-h{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;padding:12px 8px 8px;cursor:pointer;border-radius:6px;font-size:11.5px;letter-spacing:.09em;text-transform:uppercase;font-weight:700;color:#6a7787}
.bm-h:hover{color:#0b4a8b}
.bm-h:focus-visible{outline:2px solid #00a4e4;outline-offset:1px}
.bm-chev{width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .15s;margin:0 3px 0 1px;flex:none}
.bm-h[aria-expanded="true"] .bm-chev{transform:rotate(45deg) translate(-1px,-1px)}
.bm-h-n{margin-left:auto;font-weight:600;letter-spacing:0;color:#8a939d;font-variant-numeric:tabular-nums}
.bm ul{list-style:none;margin:0 0 4px;padding:0;display:grid;gap:2px}
.bm-item>a{display:flex;align-items:center;gap:12px;padding:8px 8px;border-radius:8px;color:inherit;text-decoration:none;transition:background .12s}
.bm-item>a:hover{background:rgb(11 74 139/.06)}
.bm-item>a:focus-visible{outline:2px solid #00a4e4;outline-offset:1px}
.bm-ico{flex:none;width:34px;height:34px;border-radius:8px;display:grid;place-items:center;background:#ddf2fb;color:#0b4a8b;font-size:21px}
.bm-ico svg{display:block}
.bm-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.bm-t{font-size:14.5px;font-weight:600;line-height:1.3}
.bm-d{font-size:12.5px;line-height:1.35;color:#6a7787;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bm-n{flex:none;font-size:12.5px;font-weight:600;color:#6a7787;background:rgb(11 27 43/.06);border-radius:999px;padding:2px 8px;font-variant-numeric:tabular-nums}
.bm-item.on>a{background:#06274a;color:#fff;box-shadow:inset 3px 0 0 #00a4e4}
.bm-item.on .bm-ico{background:rgb(255 255 255/.14);color:#fff}
.bm-item.on .bm-d{color:rgb(255 255 255/.72)}
.bm-item.on .bm-n{background:rgb(255 255 255/.16);color:#fff}
`;

const stored = (key: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
};

function makeMenu(key: string, groups: MenuGroup[]): ComponentType {
  const types = [...new Set(groups.flatMap((g) => g.items.map((i) => i.count).filter(Boolean)))] as string[];
  const Menu = () => {
    const { ChildLink, routerPanesState, groupIndex } = usePaneRouter();
    const open = routerPanesState[groupIndex + 1]?.[0]?.id;
    const client = useClient({ apiVersion: '2024-06-01' });
    const [shut, setShut] = useState<string[]>(() => stored(`hcrm-menu-${key}`));
    const [counts, setCounts] = useState<Record<string, number>>({});
    useEffect(() => {
      if (!types.length) return;
      client
        .fetch<Record<string, number>>(`{${types.map((t) => `"${t}": count(*[_type == "${t}" && !(_id in path("drafts.**"))])`).join(',')}}`)
        .then(setCounts)
        .catch(() => {});
    }, [client]);
    const toggle = (t: string) => {
      const next = shut.includes(t) ? shut.filter((x) => x !== t) : [...shut, t];
      setShut(next);
      try {
        localStorage.setItem(`hcrm-menu-${key}`, JSON.stringify(next));
      } catch {
        /* private browsing: fine for this visit */
      }
    };
    return (
      <nav className="bm" aria-label={key === 'content' ? 'Content' : 'Settings'}>
        <style>{CSS}</style>
        {groups.map((g) => {
          // a folded section still opens when the item on screen is in it
          const expanded = !shut.includes(g.title) || g.items.some((i) => i.id === open);
          const listId = `bm-${key}-${g.title.replace(/\W+/g, '-').toLowerCase()}`;
          return (
            <section className="bm-sec" key={g.title}>
              <button type="button" className="bm-h" aria-expanded={expanded} aria-controls={listId} onClick={() => toggle(g.title)}>
                <span className="bm-chev" aria-hidden="true" />
                {g.title}
                {!expanded && <span className="bm-h-n">{g.items.length}</span>}
              </button>
              {expanded && (
                <ul id={listId}>
                  {g.items.map((i) => (
                    <li key={i.id} className={`bm-item${i.id === open ? ' on' : ''}`}>
                      <ChildLink childId={i.id}>
                        <span className="bm-ico" aria-hidden="true">
                          <i.icon />
                        </span>
                        <span className="bm-txt">
                          <span className="bm-t">{i.title}</span>
                          <span className="bm-d">{i.hint}</span>
                        </span>
                        {i.count && counts[i.count] !== undefined && (
                          <span className="bm-n" title={`${counts[i.count]} published`}>
                            {counts[i.count]}
                          </span>
                        )}
                      </ChildLink>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </nav>
    );
  };
  return Menu;
}

/** A folding menu pane; `key` names it (and its remembered folds). */
export function menuPane(S: StructureBuilder, key: string, title: string, groups: MenuGroup[], component: ComponentType) {
  const byId = new Map(groups.flatMap((g) => g.items).map((i) => [i.id, i]));
  return S.component(component as never)
    .id(key)
    .title(title)
    .minWidth(300)
    .maxWidth(360)
    .child((id: string) => byId.get(id)?.child(S) as never);
}

/** Made once per menu, so the pane keeps its state between visits. */
export const menuComponent = makeMenu;
