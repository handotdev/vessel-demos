import type { Product } from './catalog'
const forms = {
  bowl: 'M45 108 Q45 192 131 202 L132 211 H228 L229 202 Q315 192 315 108Z',
  bottle:
    'M155 32 H205 L203 76 C205 100 248 118 248 157 Q248 221 217 222 H143 Q112 221 112 157 C112 118 155 100 157 76Z',
  cup: 'M112 83 Q117 208 141 213 H219 Q243 208 248 83Z',
  mug: 'M85 74 Q85 212 116 212 H217 Q246 212 246 74Z',
  jug: 'M116 33 H222 Q225 103 236 128 Q247 177 230 216 H116 Q96 166 115 109 L117 55 L92 31 Z',
}
export function Pottery({ item }: { item: Product }) {
  const key = item.id,
    shape = item.shape
  const rim =
    shape === 'bowl'
      ? [180, 108, 135]
      : shape === 'bottle'
        ? [180, 32, 25]
        : shape === 'cup'
          ? [180, 83, 68]
          : shape === 'mug'
            ? [165, 74, 80]
            : [168, 33, 54]
  return (
    <svg
      viewBox="0 0 360 265"
      aria-hidden="true"
      style={{ background: item.ground }}
      className="art"
    >
      <defs>
        <linearGradient id={'shade-' + key}>
          <stop stopColor="#280e00" stopOpacity=".25" />
          <stop offset=".24" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".65" stopColor="#fff" stopOpacity=".01" />
          <stop offset="1" stopColor="#381900" stopOpacity=".3" />
        </linearGradient>
        <pattern id={'speck-' + key} width="23" height="41" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="9" r=".8" />
          <circle cx="14" cy="21" r=".6" />
          <circle cx="19" cy="4" r=".8" />
          <circle cx="8" cy="29" r=".45" />
        </pattern>
      </defs>
      <ellipse
        cx="174"
        cy={shape === 'bottle' ? 223 : 214}
        rx={shape === 'bowl' ? 122 : 98}
        ry="8"
        fill="#3f210e"
        opacity=".14"
      />
      {(shape === 'mug' || shape === 'jug') && (
        <path
          fill="none"
          stroke={item.color}
          strokeWidth="18"
          d="M220 95 C324 55 306 190 221 184"
        />
      )}
      <path d={forms[shape]} fill={item.color} />
      <path d={forms[shape]} fill={'url(#shade-' + key + ')'} />
      <path d={forms[shape]} fill={'url(#speck-' + key + ')'} opacity=".25" />
      <ellipse
        cx={rim[0]}
        cy={rim[1]}
        rx={rim[2]}
        ry="8"
        fill="#513220"
        stroke={item.color}
        strokeWidth="4"
      />
      <ellipse cx={rim[0]} cy={rim[1]} rx={rim[2] - 2} ry="7" fill={item.color} opacity=".55" />
    </svg>
  )
}
