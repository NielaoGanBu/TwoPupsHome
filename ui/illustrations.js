// Tiny painted objects from this house. The paths are in CSS-independent
// view boxes so a thumb, a heading and a high-DPI Windows window share art.
function pupPortrait(gold=false){
  const head=gold
    ? '<path fill="#f8c879" d="M7 23C3 15 8 5 18 5S34 15 30 24c-4 8-20 8-23-1Z"/><path fill="#eaa457" d="M11 7C5 7 1 14 2 20c0 3 3 4 5 1q4-7 4-14Zm15 0q6 1 8 10c1 7-3 9-6 3q-3-7-2-13Z"/><path stroke="#b64331" d="M10 28q9 4 16-1" stroke-width="2.7"/>'
    : '<path fill="#fffdf4" d="M6 12C2 5 9-1 14 6q5-1 9 0c5-7 12-1 8 6 5 8 1 17-12 17S1 21 6 12Z"/><path d="M5 11q1 2 3 2m23-2q-1 2-3 2" fill="none"/>';
  return head+'<g fill="#543430" stroke="none"><ellipse cx="13" cy="17" rx="1.35" ry="1.65"/><ellipse cx="24" cy="17" rx="1.35" ry="1.65"/><ellipse cx="18.5" cy="18.5" rx="2" ry="1.36"/><ellipse fill="#ffab92" cx="10.8" cy="20.8" rx="2.9" ry="1.35"/><ellipse fill="#ffab92" cx="26" cy="20.8" rx="2.9" ry="1.35"/></g><path d="M14.8 20.5q2.1 2.8 3.7-1.2 1.4 4 3.8 1.2" fill="none" stroke-width="1.6"/>';
}
function homeArt(name){
  const daisy='<g fill="#fff8e6" stroke="none"><ellipse rx="2.6" ry="6"/><ellipse rx="6" ry="2.6" transform="rotate(-31)"/><ellipse rx="6" ry="2.6" transform="rotate(31)"/><circle r="2" fill="#ffc34e"/></g>';
  const ball='<circle cx="19" cy="25" r="13.7" fill="#f47751"/><path d="M9 17q12 11 22 2m-18 18q2-11 11-24" stroke="#fff0b0" stroke-width="1.9" fill="none"/><path d="M11 21q0-3 4-4" fill="none" stroke="white" stroke-width="2.3"/><g transform="translate(19 22) scale(.8)">'+daisy+'</g>';
  const bits={
    toys:'<g transform="rotate(15 39 20)"><path fill="#fffbee" d="M31 10c-5 3-11-5-4-6q4-7 9 0l13 10q9-1 7 6 0 6-8 4Z"/><path fill="#74b4a8" d="m38 6 9 6-6 7-9-7Z"/></g><circle cx="46" cy="25" r="11" fill="#8db9c5"/>'+ball+
      '<path d="M8 27h49l-4 18q-1 5-6 5H18q-5 0-6-5Z" fill="#eeac5d"/><path d="M10 32q23 3 45 0v4q-23 4-44 0" fill="#c57741" stroke="none"/><rect x="6" y="25" width="53" height="8" rx="4" fill="#ffd889"/><path d="m16 39 1 5m6-5 1 6m18-6-1 6m8-6-1 5" fill="none" stroke="#b57344"/><circle cx="32" cy="39" r="7" fill="#578f84"/><g transform="translate(32 39) scale(.84)">'+daisy+'</g>',
    arrange:'<g transform="translate(26 10) rotate(7 18 17)">'+pupPortrait(true)+'</g><g transform="translate(1 14) rotate(-9 18 17)">'+pupPortrait()+'</g><path d="M27 9C17 4 25-2 28 4q6-5 7 0 0 4-8 7Z" stroke="#8f4634" fill="#ed7455" stroke-width="1.8"/><path fill="#fffdf4" d="M11 44q1-7 7-6t5 7q0 4-7 4t-5-5Z"/><path fill="#f7c57e" d="M41 43q1-6 7-5t5 7q0 4-7 4t-5-6Z"/>',
    studio:'<g transform="rotate(-16 28 24)"><path fill="#ffefc7" d="M14 7h8v29h-8Z"/><path fill="#f27554" d="m14 7 4-6 4 6v25h-8Z"/><path stroke="white" d="M16 12h4"/></g><g transform="rotate(8 27 31)"><path fill="#83c3ad" d="M24 9q0-3 4-3t4 3v27h-8Z"/><path stroke="#e2f6cb" d="M26 14h4"/></g><g transform="rotate(23 37 31)"><path d="M34 14h7v26h-7Z" fill="#e4a54f"/><path fill="#ef8763" d="M30 10q0-7 7-10-1 5 4 7 5 3 1 10H33Z"/><path fill="#87b9bf" d="M32 15h11v6H32Z"/></g>'+
      '<path fill="#86b6c2" d="M8 24h36l-4 21q-1 5-6 5H20q-5 0-7-5Z"/><rect x="7" y="21" width="38" height="6" rx="3" fill="#b1d8d8"/><path d="M42 27c-12 2-14 18-6 21 6 3 8-3 12-1 10 4 15-4 11-12q-5-10-17-8Z" fill="#f9d590"/><g stroke="none"><circle cx="37" cy="40" r="3" fill="#64978e"/><circle cx="41" cy="33" r="3" fill="#e96a4d"/><circle cx="50" cy="33" r="3" fill="#d59539"/></g><circle cx="52" cy="41" r="2.8" fill="#fff7e4" stroke-width="1.6"/><g transform="translate(22 37)">'+daisy+'</g>',
    mail:'<g transform="rotate(-10 29 23)"><path fill="#f29a77" d="M13 8h36v39H13Z"/><path d="M15 10h32m0 32H15" stroke="#fff6d2" stroke-dasharray="3 4"/></g><g transform="rotate(9 38 20)"><path d="M21 5h31v36H21Z" fill="#ffe69f"/><path d="M24 10h25" stroke="#bc8852" stroke-dasharray="2 3"/><g transform="translate(36 21)">'+daisy+'</g></g><path d="M7 23h50v22q0 5-5 5H12q-5 0-5-5Z" fill="#f8c476"/><path fill="#fff0cd" d="M8 24 32 39 56 24m0 23L39 33H25L8 47"/><path fill="#ec7657" d="M32 43Q20 35 25 31q4-3 7 1 3-4 7-1 5 4-7 12Z"/><path stroke="#c5823e" d="M55 6v10m-5-5h10"/>',
    wardrobe:'<g transform="rotate(-6 32 27)"><path fill="none" d="M28 7a4.8 4.8 0 1 1 7 4l-3 2v4L9 27h46L32 17"/><path fill="#7cbbab" d="m22 14-11 4-7 10 9 6 5-6v20q14 4 29 0V28l5 6 9-6-7-10-12-4q-11 11-20 0Z"/><path d="M18 34h29v6H18Z" fill="#fff2cf" stroke="none"/><path d="M18 44q13 3 29 0M7 25l8 6m34 0 9-6" fill="none" stroke="#49756a"/><path d="m21 14 5-2q6 6 12 0l5 2q-9 16-22 0Z" fill="#fffaf1"/><path d="m32 20-5 3 5 5 5-5Z" fill="#f38b6d"/><g transform="translate(40 35) scale(.77)">'+daisy+'</g></g>',
    residence:'<path fill="#ffdf9e" d="M10 24 31 8 53 24v21q0 4-4 4H14q-4 0-4-4Z"/><path fill="#86b8ae" d="M42 18V7h8v16"/><path fill="#e77854" d="M5 22 28 5q3-2 6 0l23 17q3 3-1 6-2 2-5-1L31 13 10 28q-3 2-6-1-1-3 1-5Z"/><path fill="#86b9a7" d="M18 49V36a7 7 0 0 1 14 0v13Z"/><path d="M27 40h1"/><rect x="37" y="28" rx="2" width="10" height="10" fill="#fff8dc"/><path d="M42 28v10m-5-5h10" stroke-width="1.6"/><path d="M39 48q-4-7 4-8 0-9 10-7 7 1 6 8 5 8-7 8H40Z" fill="#90b467"/><g transform="translate(51 41) scale(.78)">'+daisy+'</g>',
    clay:'<ellipse cx="32" cy="46" rx="27" ry="7" fill="#c98c56"/><ellipse cx="32" cy="42" rx="27" ry="7" fill="#ffda9e"/><path fill="#e89972" d="M14 20C6 10 12 2 22 10Q33 6 42 10C55 1 58 13 51 20q9 18-7 22-10 3-23 0-14-4-7-22Z"/><g fill="#513227" stroke="none"><circle cx="25" cy="25" r="2"/><circle cx="40" cy="25" r="2"/><ellipse cx="33" cy="27" rx="2.5" ry="1.9"/></g><path d="M28 31q4 3 5-3 2 6 5 3M16 19l2-2" stroke-width="1.9"/><g transform="translate(44 12)">'+daisy+'</g>',
    ball:'<g transform="translate(6 -4) scale(1.36)">'+ball+'</g>',
    foam:'<g transform="rotate(32 30 28)"><rect x="25" y="24" width="7" height="27" rx="3" fill="#79af9b"/><circle cx="28" cy="17" r="12" fill="#f5ac66"/><circle cx="28" cy="17" r="7" fill="#f9ebbf"/></g><g fill="#b3dfe7" stroke="#57858b" stroke-width="1.7"><circle cx="48" cy="32" r="9"/><circle cx="50" cy="10" r="5"/><circle cx="10" cy="15" r="6"/></g><path d="M43 31q0-4 4-4M47 10l1-1M7 15l2-2" stroke="white"/>',
    glider:'<path d="M3 22 60 6 43 48 27 36l-10 6 2-13Z" fill="#fff8dc"/><path d="m17 42 2-13L60 6 27 36Z" fill="#8fbdbe"/><path d="m27 36-4-3L60 6" fill="#ffe1a2"/><path d="m19 29 2-4 18-8-6 5Z" fill="#ef8960" stroke="none"/><circle cx="41" cy="33" r="4" fill="#ed8860" stroke="none"/>',
    tug:'<g transform="rotate(-27 32 28)"><path d="M12 28h39" stroke-width="12"/><path d="M11 28h41" stroke="#f7ca70" stroke-width="7"/><path d="m13 25 5 6m21-6 5 6m-22-6 5 6" stroke-width="4" stroke="#78a99c"/><circle cx="11" cy="28" r="8" fill="#74b4a6"/><circle cx="52" cy="28" r="8" fill="#e98264"/><path fill="#f6d081" d="M24 33q-5-14 6-15 13 0 11 12-2 12-14 7Z"/><path fill="none" d="M24 23q6 2 10 14m-3-18q6 4 9 12"/></g>',
    bai:'<g transform="translate(3 1) scale(1.57)">'+pupPortrait()+'</g>',
    jin:'<g transform="translate(3 0) scale(1.57)">'+pupPortrait(true)+'</g>'
  };
  return '<svg class="house-art" viewBox="0 0 64 56" aria-hidden="true" stroke="#573b32" fill="none" stroke-width="2.55" stroke-linecap="round" stroke-linejoin="round">'+bits[name]+'</svg>';
}
const deskSymbols={
  glass:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6M7 10q0-3 3-3"/>',
  settings:'<path d="M3 6h4m5 0h9M3 12h10m5 0h3M3 18h3m5 0h10"/><circle cx="9.5" cy="6" r="2.4"/><circle cx="15.5" cy="12" r="2.4"/><circle cx="8.5" cy="18" r="2.4"/>',
  cases:'<path d="M8 8V5q0-2 2-2h4q2 0 2 2v3M7 8v12M17 8v12"/><rect x="2" y="7" width="20" height="13" rx="3"/><path d="M11 11h2"/>',
  quiet:'<path d="M2 11q10 12 20 0M5 14l-2 3m6 0-1 3m7-3 1 3m3-6 2 3M12 3v5m-2.5-2.5h5"/>',
  story:'<path d="M3 6q4-3 9 .5Q17 3 21 6v14q-4-2-9 .5Q7 18 3 20Zm9 1v13"/><path d="M6 10q2-2 3 0m6 4 3-2M15 9l3-1"/>',
  cinema:'<rect x="2" y="5" width="20" height="15" rx="3"/><path d="M6 5v15m12-15v15M2 10h4m-4 5h4m12-5h4m-4 5h4M10 9l5 3-5 3Z"/>',
  lens:'<path d="M9 3H5q-2 0-2 2v4m18 0V5q0-2-2-2h-4M3 15v4q0 2 2 2h4m6 0h4q2 0 2-2v-4"/><circle cx="12" cy="12" r="5.5"/><path d="M10 11q0-2 2-2"/>',
  stack:'<rect x="7" y="3" width="13" height="17" rx="2" transform="rotate(8 13 11)"/><path d="M5 6 3 18q0 2 2 2l8 2m1-15q.5 4 4 5-4 .5-5 4-.5-4-4-5 4-.5 5-4Z"/>',
  zoomIn:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  zoomOut:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6"/>',
  clockNext:'<path d="M4 8a9 9 0 1 1 0 8M2 4v5h5M12 7v6l4 2"/>',
  cabinet:'<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M12 9v8m-4-4h8M8 2v4m8-4v4"/>',
  doorOut:'<path d="M12 3H5q-2 0-2 2v14q0 2 2 2h7M9 12h13m-5-5 5 5-5 5"/>',
  watch:'<path d="M3 12C8 2 17 2 21 12c-5 10-14 10-18 0Z"/><circle cx="12" cy="12" r="3"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3"/>',
  up:'<path d="m5 16 7-8 7 8"/>',
  restore:'<path d="M20 4v6h-6m5.5 0a8 8 0 1 0 .2 5"/>'
};
