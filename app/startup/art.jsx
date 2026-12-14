// One continuous landscape, with a changing focal point for each stage of the business.
export default function JourneyArt({phase}) {
  return <svg className="journey-art" viewBox="0 0 460 302" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
    <defs>
      <linearGradient id="sunset" x1=".3" x2=".6" y2="1">
        <stop stopColor="#ff985a"/><stop offset="1" stopColor="#ffd99a"/>
      </linearGradient>
      <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
        <path d="M0 0V6" stroke="#4a203c" opacity=".3" strokeWidth="1.4"/>
      </pattern>
      <pattern id="halftone" width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r=".9" fill="#9d3b34" opacity=".38"/>
      </pattern>
    </defs>
    <circle cx="262" cy="146" r="113" fill="url(#sunset)"/>
    <circle cx="262" cy="146" r="113" fill="url(#halftone)" opacity=".7"/>
    <g stroke="#62213c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M77 76h98q-1-10-16-9c-3-22-32-19-37-4q-12-5-19 6-22-1-26 7ZM330 116h105q-8-8-27-8c-10-26-38-18-42-3-10-4-17-1-20 4q-9-1-16 7Z" fill="#fff9ed"/>
      <path d="M60 239Q144 183 222 217T399 218L417 253H59Z" stroke="none" fill="#ffc6a7"/>
      <path d="M29 254Q158 213 251 239T429 248" stroke="#d47357"/>
      <path d="M120 256Q277 245 339 214T447 204L403 256Z" fill="#ff9467" stroke="none"/>
      <path d="M79 256Q241 219 342 242Q393 252 430 250" fill="#f4aa87" stroke="none"/>
      <path d="M80 256h336M45 256h17M228 270h119M161 270h40M127 280h36" strokeWidth="1.5"/>
      <path d="M53 132q10-10 17 0 5-10 16-11M390 78q7-9 15-2 2-8 12-10M341 45q6-8 14 0 5-9 12-8"/>
      <g fill="#fff8e4"><path d="m152 114 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM385 167l2 8 8 2-8 2-2 8-2-8-8-2 8-2Z"/></g>
      {phase===0 ? <>
        <path d="M24 216c86-9 85-82 44-57-38 23 12 106 108 42l48-34" strokeDasharray="6 7"/>
        <g transform="rotate(-10 256 147)" strokeWidth="2.9">
          <path fill="#67203e" d="m215 154 9 72 53-50 87-107Z"/>
          <path d="M114 117 364 69 215 154Z" fill="#fffdf6"/>
          <path d="m215 154 9 72 19-55 121-102Z" fill="#ff6c37"/>
          <path d="m215 154 9 72 19-55 121-102Z" fill="url(#hatch)" strokeWidth="1.4"/>
          <path d="M243 171 364 69 301 218Z" fill="#fffcf2"/>
          <path d="m268 160 64-57m-78 57 29-24" strokeWidth="1.4"/>
        </g>
        <path d="m135 190 31-21m-57 25 23-15M357 137l-9 15"/>
      </> : phase===1 ? <>
        <path d="M125 256v-72l76-32 69 32v72Z" fill="#fff8eb"/>
        <path d="M125 184l70 32 75-32m-75 32v40" fill="#ff974d"/>
        <path d="M271 256v-88l70-27 58 33v82Z" fill="#fb743a"/>
        <path d="M271 168l60 31 68-25m-68 25v57"/>
        <path d="m191 109 69-29 62 29v62l-69 31-62-32Z" fill="#fff8ec" strokeWidth="3"/>
        <path d="m191 109 62 30 69-30m-69 30v63"/>
        <path d="m253 139 69-30v62l-69 31Z" fill="url(#hatch)"/>
        <path d="M261 80V27q45 16 67 9l-8 14 7 13q-42 3-66-10Z" fill="#ff602d"/>
      </> : <>
        <path d="M109 256v-55h71v55ZM200 256V165h71v91ZM291 256V115h71v141Z" fill="#fff5dd" strokeWidth="3"/>
        <path d="M165 256v-55h15v55ZM255 256V165h16v91ZM346 256V115h16v141Z" fill="url(#hatch)"/>
        <path d="M79 172q127-2 226-120l-22-10 63-8-15 61-10-25Q215 195 79 172Z" fill="#ff662b" strokeWidth="3"/>
      </>}
    </g>
  </svg>;
}
