/* Inline SVG icon kit — zero emojis, consistent 24x24 optical stroke */
window.BA = window.BA || {};

(function () {
  const ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M6 10.5V20h12v-9.5"/><path d="M10 20v-5h4v5"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.8 3.5-6 7-6s6.2 2.2 7 6"/>',
    coin: '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.18"/><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.8 10.2c0-1 .9-1.7 2.2-1.7s2.2.7 2.2 1.7-1 1.4-2.2 1.8-2.2.8-2.2 1.8.9 1.7 2.2 1.7 2.2-.7 2.2-1.7"/>',
    volume: '<path d="M4.5 9.5H8l4.5-4v13L8 14.5H4.5z" fill="currentColor" fill-opacity="0.2"/><path d="M4.5 9.5H8l4.5-4v13L8 14.5H4.5z"/><path d="M16 9c1.2 1 1.2 5 0 6M18.6 6.8c2.6 2.5 2.6 7.9 0 10.4"/>',
    mute: '<path d="M4.5 9.5H8l4.5-4v13L8 14.5H4.5z" fill="currentColor" fill-opacity="0.2"/><path d="M4.5 9.5H8l4.5-4v13L8 14.5H4.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    axe: '<path d="M6 19 17 8"/><path d="M13 4.5c3.5.3 6.2 3 6.5 6.5-2.6.2-4.8-.7-6.3-2.5L13 4.5z" fill="currentColor" fill-opacity="0.22"/><path d="M13 4.5c3.5.3 6.2 3 6.5 6.5-2.6.2-4.8-.7-6.3-2.5L13 4.5z"/><path d="M4.5 17.5 6.5 19.5"/>',
    sword: '<path d="M14.5 17.5 4 7V4h3l10.5 10.5"/><path d="m13 19 6-6M16 16l4 4M19 21l2-2"/>',
    shield: '<path d="M12 3.5 5 6.5v5.3c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6.5l-7-3z" fill="currentColor" fill-opacity="0.18"/><path d="M12 3.5 5 6.5v5.3c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6.5l-7-3z"/><path d="M9.5 12l2 2 3.5-4"/>',
    book: '<path d="M4 6.5C4 5.4 4.9 4.5 6 4.5h5v15H6c-1.1 0-2 .9-2 2z"/><path d="M20 6.5c0-1.1-.9-2-2-2h-5v15h5c1.1 0 2 .9 2 2z"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>',
    speaker: '<path d="M5 9.5h3l4-3.5v12L8 14.5H5z" fill="currentColor" fill-opacity="0.18"/><path d="M5 9.5h3l4-3.5v12L8 14.5H5z"/><path d="M15.8 9.2c1.1 1.3 1.1 4.3 0 5.6M18.4 6.9c2.2 2.7 2.2 7.5 0 10.2"/>',
    spark: '<path d="M12 3.5l1.9 5.6L19.5 11l-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9L12 3.5z" fill="currentColor" fill-opacity="0.24"/><path d="M12 3.5l1.9 5.6L19.5 11l-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9L12 3.5z"/>',
    crown: '<path d="M3.5 17.5 5.5 7.5l4.2 4L12 6l2.3 5.5 4.2-4 2 10z" fill="currentColor" fill-opacity="0.2"/><path d="M3.5 17.5 5.5 7.5l4.2 4L12 6l2.3 5.5 4.2-4 2 10z"/><path d="M4.5 20h15"/>',
    soap: '<circle cx="9.5" cy="13.5" r="5" fill="currentColor" fill-opacity="0.16"/><circle cx="9.5" cy="13.5" r="5"/><circle cx="16.5" cy="8.5" r="3"/><circle cx="18" cy="15.5" r="2"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    play: '<path d="M7.5 5.5l11 6.5-11 6.5z" fill="currentColor" fill-opacity="0.28"/><path d="M7.5 5.5l11 6.5-11 6.5z"/>',
    repeat: '<path d="M17 4l3 3-3 3"/><path d="M20 7H9a5 5 0 0 0-5 5v1"/><path d="M7 20l-3-3 3-3"/><path d="M4 17h11a5 5 0 0 0 5-5v-1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4.5 7h15M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19.5 7"/>',
    glasses: '<rect x="3" y="9" width="7.5" height="5.5" rx="2" fill="currentColor" fill-opacity="0.25"/><rect x="13.5" y="9" width="7.5" height="5.5" rx="2" fill="currentColor" fill-opacity="0.25"/><path d="M3 9h7.5v5.5H3zM13.5 9H21v5.5h-7.5zM10.5 11.2h3"/>',
    beard: '<path d="M6 8c0 6 2 11 6 12 4-1 6-6 6-12-2 1.8-4 2.5-6 2.5S8 9.8 6 8z" fill="currentColor" fill-opacity="0.28"/><path d="M6 8c0 6 2 11 6 12 4-1 6-6 6-12-2 1.8-4 2.5-6 2.5S8 9.8 6 8z"/>',
    hat: '<path d="M4 17h16M7 17l1-10h8l1 10" fill="currentColor" fill-opacity="0.2"/><path d="M4 17h16M7 17l1-10h8l1 10M7.6 13.5h8.8"/>',
    hourglass: '<path d="M7 4h10M7 20h10M8 4c0 4 4 5.5 4 8s-4 4-4 8M16 4c0 4-4 5.5-4 8s4 4 4 8"/>',
    scissors: '<circle cx="6.5" cy="7" r="2.5"/><circle cx="6.5" cy="17" r="2.5"/><path d="M8.5 8.5L20 18M8.5 15.5L20 6"/>',
    flame: '<path d="M12 3.5c2 3.2 5.5 5 5.5 9.5a5.5 5.5 0 1 1-11 0c0-2.1 1-3.6 2-4.6.2 1.6 1.2 2.4 2.1 2.4C11.4 8.7 11.5 5.8 12 3.5z" fill="currentColor" fill-opacity="0.25"/><path d="M12 3.5c2 3.2 5.5 5 5.5 9.5a5.5 5.5 0 1 1-11 0c0-2.1 1-3.6 2-4.6.2 1.6 1.2 2.4 2.1 2.4C11.4 8.7 11.5 5.8 12 3.5z"/>'
  };

  function iconSvg(name, cls) {
    const body = ICONS[name] || ICONS.spark;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${cls ? ` class="${cls}"` : ''}>${body}</svg>`;
  }

  function hydrateIcons(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = iconSvg(el.getAttribute('data-icon'));
    });
  }

  window.BA.icons = { svg: iconSvg, hydrate: hydrateIcons };
})();
