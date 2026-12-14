// Decorative landscape. Only the adjacent milestone meter encodes progress.
export default function Summit() {
  return (
    <svg className="summit" aria-hidden="true" viewBox="0 0 780 240" preserveAspectRatio="xMaxYMid slice">
      <defs>
        <linearGradient id="sky" x2=".05" y2="1">
          <stop stopColor="#592144"/><stop offset=".39" stopColor="#bc4e58"/>
          <stop offset=".65" stopColor="#ff9661"/><stop offset="1" stopColor="#fecd8e"/>
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="#ffe3a8"/><stop offset=".4" stopColor="#ff985e" stopOpacity=".9"/>
          <stop offset="1" stopColor="#ff7043" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id="dusk" x2="1" y2="0">
          <stop stopColor="#45071e"/><stop offset=".31" stopColor="#480922" stopOpacity=".99"/>
          <stop offset=".49" stopColor="#500a29" stopOpacity=".81"/>
          <stop offset=".74" stopColor="#570a28" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id="slope" x2=".35" y2="1">
          <stop stopColor="#ab3d50"/><stop offset="1" stopColor="#41132f"/>
        </linearGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#fff2c9"/><stop offset="1" stopColor="#ffb169"/>
        </linearGradient>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/>
        </filter>
      </defs>
      <path fill="url(#sky)" d="M0 0H780V240H0z"/>
      <ellipse cx="595" cy="138" rx="226" ry="158" fill="url(#light)"/>
      <circle cx="600" cy="112" r="47" fill="url(#sun)"/>
      <g fill="#ffdaae" opacity=".4">
        <path d="m460 98 57-7 12 2 8-1 32 2zm191-21 48-4 21-4 35 3 25-2v4zM525 113l43-4 46 2-58 2zm153-51 64-4 15 2z"/>
        <path d="M421 70l51-6 20 2 4-1 35 4zM598 124l83-5 19 3z"/>
      </g>
      <path fill="#e87b60" d="m295 125 80-35 67 40 38-6 17 7 27-5 30 12 12-4 12 2 13-4 30 8 54-40 27 2 50-20 24 5 4-3v156H295Z"/>
      <path fill="#c05256" d="m251 132 77-39 61 15 22-4 33 10 16-3 20 10 11-3 16 6 9-2 24 10 19 4 23 14 27 4 69-27 18-3 18-13 15-5 13-7 17-3 21-15v159H251z"/>
      <path fill="#85334c" d="m244 107 62 6 36-8 54 22 8-2 21 7 15-4 22 4 35 16 18 2 43 14 30-7 45-19 65-6 25-2 22-9 18 3 17-5v121H244Z"/>
      <path fill="url(#slope)" d="m310 201 77-29 43 2 40-7 31 3 33-12 36-5 21-14 9 1 37-32 11-4 13-13 13-5 22-22 20 18 11 5 29 26 9 3 15 15v109H310Z"/>
      <path fill="#f98b61" d="m534 158 39-9 18-10 9 1 37-32 11-4 13-13 13-5 22-22-15 26-9 4-9 12-14 4-10 11-16 5-25 23-8-1-25 10-20 1-32 10Z"/>
      <path fill="#df6253" d="m617 136 28-18 14-4 15-20-7 18-18 10-17 17-33 15zm69-49-8 28-13 6-15 21 12-23 10-6Z"/>
      <path fill="#571e3c" d="m696 64 20 18 11 5 29 26 9 3 15 15v65l-35-39-8-17-20-23-10-21Z"/>
      <path fill="#6e2843" d="m698 77 22 24 8 4 14 23-28-24z"/>
      <path fill="#541832" d="m310 154 59-21 68 26 43 6 22 14 68 9 49-22 15-3 25-12 50-13 13 3 29-4 29-10v113H310Z"/>
      <path fill="#39142e" d="M325 240v-60l86 9 83 23 40-8 57-7 56-17 21-2 32-11 14-1 35-15 31-8v97Z"/>
      <path d="M780 165Q744 161 678 183T535 240H780Z" fill="#280f27"/>
      <path d="M414 232c43-31 143-16 181-38 33-19-76-12-25-28 35-11 80-4 84-18 3-12-38-7-4-22 24-11 37-20 46-58" stroke="#ffd8a5" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 6" fill="none"/>
      {[[533,209],[598,190],[580,163],[653,144],[666,118],[688,92]].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r="3.6" fill="#fff1ca" stroke="#f6905a" strokeWidth="1.5"/>)}
      <g stroke="#fff2ca" strokeWidth="2" strokeLinecap="round"><path d="M696 66V29"/></g>
      <path d="M697 29c11-8 20 6 32-2l-6 10 6 6c-13 8-21-5-32 2Z" fill="#ff572e"/>
      <path d="M697 29c11-8 20 6 32-2" stroke="#ffbea2" strokeWidth="1.5" fill="none"/>
      <g fill="#fff2cd">
        {[[424,25],[453,86],[538,42],[500,49],[616,25],[733,14],[759,55],[653,38],[570,18],[456,46],[708,56],[637,58],[518,22]].map(([x,y]) =>
          <circle key={x} cx={x} cy={y} r="1.05" opacity=".72"/>)}
        <path d="m561 48 1.6 6.4L569 56l-6.4 1.6L561 64l-1.6-6.4L553 56l6.4-1.6Zm104-32 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
      </g>
      <rect width="780" height="240" filter="url(#grain)" opacity=".1" style={{mixBlendMode:"overlay"}}/>
      <path fill="url(#dusk)" d="M0 0H780V240H0z"/>
    </svg>
  );
}
