/** Một nét vẽ. Có `edge` thì lót thêm nét đen dày hơn ở dưới để thành viền. */
function Line({ d, color = '#0A0A0B', width, edge }) {
  const line = { d, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <>
      {edge && <path {...line} stroke="#0A0A0B" strokeWidth={width + 8} />}
      <path {...line} stroke={color} strokeWidth={width} />
    </>
  );
}

const SILVER = '#E9ECF2';

function Eyes({ mood }) {
  if (mood === 'happy') {
    return <><Line d="M80 97 Q92 80 104 97" color="#0058CC" width={7} /><Line d="M136 97 Q148 80 160 97" color="#0058CC" width={7} /></>;
  }
  const [dx, dy] = mood === 'think' ? [6, -7] : [0, 0]; // đang nghĩ thì liếc lên góc
  return [92, 148].map((x) => (
    <g key={x} className="ant-eye">
      <ellipse cx={x + dx} cy={92 + dy} rx="10.5" ry="12.5" fill="#0058CC" />
      <circle cx={x + dx + 4} cy={87 + dy} r="3.8" fill="#fff" />
    </g>
  ));
}

function Mouth({ mood }) {
  if (mood === 'talk') return <ellipse className="ant-talk" cx="120" cy="127" rx="8" ry="7" />;
  if (mood === 'happy') return <path d="M108 122 H132 Q130 136 120 136 Q110 136 108 122Z" />;
  if (mood === 'think') return <Line d="M114 128 H126" width={4} />;
  return <Line d="M111 125 Q120 133 129 125" width={4} />;
}

/**
 * Linh vật Kiến Không Ngủ. mood: idle bình thường, think đang nghĩ, talk trả lời, happy vui.
 * still: đứng yên, dùng cho các câu trả lời cũ. Cử động nằm ở site.css.
 */
export default function Ant({ mood = 'idle', still = false }) {
  return (
    <svg className={`ant ${mood}${still ? ' still' : ''}`} viewBox="38 6 164 156" aria-hidden="true">
      <g className="ant-head">
        <g className="ant-feeler left">
          <Line d="M98 46 Q94 16 80 10 Q66 6 48 20" color={SILVER} width={5.8} edge />
          <circle cx="48" cy="20" r="8" fill="#5AA9FF" stroke="#0A0A0B" strokeWidth="4" />
        </g>
        <g className="ant-feeler right">
          <Line d="M142 46 Q146 16 160 10 Q174 6 192 20" color={SILVER} width={5.8} edge />
          <circle cx="192" cy="20" r="8" fill="#5AA9FF" stroke="#0A0A0B" strokeWidth="4" />
        </g>
        {/* Cặp hàm dưới cằm */}
        <Line d="M104 139 Q104 150 114 149" color={SILVER} width={4.8} edge />
        <Line d="M136 139 Q136 150 126 149" color={SILVER} width={4.8} edge />
        <path d="M120 40 C168 34 194 58 184 92 C176 120 150 144 120 144 C90 144 64 120 56 92 C46 58 72 34 120 40Z" fill={SILVER} stroke="#0A0A0B" strokeWidth="5" strokeLinejoin="round" />
        {/* Kính: hai càng, hai tròng, cầu kính */}
        <Line d="M67 88 L56 84" width={7.5} />
        <Line d="M173 88 L184 84" width={7.5} />
        <circle cx="92" cy="92" r="26" fill="#fff" stroke="#0A0A0B" strokeWidth="7.5" />
        <circle cx="148" cy="92" r="26" fill="#fff" stroke="#0A0A0B" strokeWidth="7.5" />
        <Line d="M116 88 Q120 84 124 88" width={7.5} />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
      </g>
    </svg>
  );
}
