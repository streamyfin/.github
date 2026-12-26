// The winter hat, drawn for Streamyfin. Local space: origin at the middle of the brim,
// x along the brim, y down. HAT_ON_MARK places it on the top left corner of the mark.
export const HAT = `<path fill="#D9263A" d="M-82 -6C-84 -62 -58 -118 -8 -142C38 -164 96 -148 122 -96C130 -80 133 -64 132 -50L104 -48C98 -66 84 -76 66 -74C74 -52 80 -30 82 -6Z"/>
<path fill="#A81730" d="M66 -74C84 -76 98 -66 104 -48L132 -50C133 -64 130 -80 122 -96C108 -100 84 -94 66 -74Z"/>
<path fill="none" stroke="#A81730" stroke-width="7" stroke-linecap="round" d="M-30 -36C-28 -62 -14 -86 10 -98"/>
<circle cx="119" cy="-34" r="27" fill="#FFFFFF"/>
<path fill="#D9D2EA" d="M143 -46A27 27 0 0 1 97 -18A31 31 0 0 0 143 -46Z"/>
<rect x="-104" y="-24" width="208" height="48" rx="24" fill="#FFFFFF"/>
<path fill="#D9D2EA" d="M-103 5A24 24 0 0 0 -80 24L80 24A24 24 0 0 0 103 5A30 30 0 0 1 78 12L-78 12A30 30 0 0 1 -103 5Z"/>`;
export const HAT_ON_MARK = `<g transform="translate(66 38) rotate(-30)">${HAT}</g>`;
