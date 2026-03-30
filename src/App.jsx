import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shuffle, Brain, FlaskConical, Target, RotateCcw,
  CheckCircle2, XCircle, Search, Star, BookOpen, Clock3,
} from 'lucide-react';
import './index.css';

// ---------------------------------------------------------------------------
// 簡易UIコンポーネント
// ---------------------------------------------------------------------------
const Card = ({ className, children }) => (
  <div className={`bg-white rounded-xl border border-slate-200 text-slate-950 shadow-sm ${className || ''}`}>
    {children}
  </div>
);
const CardHeader = ({ className, children }) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className || ''}`}>{children}</div>
);
const CardTitle = ({ className, children }) => (
  <h3 className={`font-semibold leading-none tracking-tight ${className || ''}`}>{children}</h3>
);
const CardDescription = ({ className, children }) => (
  <p className={`text-sm text-slate-500 ${className || ''}`}>{children}</p>
);
const CardContent = ({ className, children }) => (
  <div className={`p-6 pt-0 ${className || ''}`}>{children}</div>
);

const Button = React.forwardRef(({ className, variant, size, children, ...props }, ref) => {
  const base = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50';
  const variants = {
    default: 'bg-slate-900 text-slate-50 hover:bg-slate-900/90',
    outline: 'border border-slate-200 bg-white hover:bg-slate-100 hover:text-slate-900',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-100/80',
    ghost: 'hover:bg-slate-100 hover:text-slate-900',
  };
  const sizes = { default: 'h-9 px-4 py-2', sm: 'h-8 rounded-md px-3 text-xs', lg: 'h-10 rounded-md px-8', icon: 'h-9 w-9' };
  return (
    <button
      ref={ref}
      className={`${base} ${variants[variant || 'default']} ${sizes[size || 'default']} ${className || ''}`}
      {...props}
    >
      {children}
    </button>
  );
});
Button.displayName = 'Button';

const Input = React.forwardRef(({ className, type, ...props }, ref) => (
  <input
    type={type}
    className={`flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:cursor-not-allowed disabled:opacity-50 ${className || ''}`}
    ref={ref}
    {...props}
  />
));
Input.displayName = 'Input';

const Progress = React.forwardRef(({ className, value, ...props }, ref) => (
  <div
    ref={ref}
    className={`relative h-2 w-full overflow-hidden rounded-full bg-slate-900/20 ${className || ''}`}
    {...props}
  >
    <div
      className="h-full bg-slate-900 transition-all"
      style={{ width: `${value || 0}%` }}
    />
  </div>
));
Progress.displayName = 'Progress';

const Badge = ({ className, variant, ...props }) => {
  const base = 'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors';
  const variants = {
    default: 'border-transparent bg-slate-900 text-slate-50',
    secondary: 'border-transparent bg-slate-100 text-slate-900',
    outline: 'text-slate-950',
  };
  return <div className={`${base} ${variants[variant || 'default']} ${className || ''}`} {...props} />;
};

// Tabs
const TabsContext = React.createContext({});
const Tabs = ({ value, onValueChange, className, children }) => (
  <TabsContext.Provider value={{ value, onValueChange }}>
    <div className={className}>{children}</div>
  </TabsContext.Provider>
);
const TabsList = ({ className, children }) => (
  <div className={`inline-flex h-9 items-center justify-center rounded-lg bg-slate-100 p-1 text-slate-500 ${className || ''}`}>
    {children}
  </div>
);
const TabsTrigger = ({ value, className, children }) => {
  const ctx = React.useContext(TabsContext);
  const isActive = ctx.value === value;
  return (
    <button
      onClick={() => ctx.onValueChange(value)}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-all ${isActive ? 'bg-white text-slate-950 shadow' : ''} ${className || ''}`}
    >
      {children}
    </button>
  );
};
const TabsContent = ({ value, className, children }) => {
  const ctx = React.useContext(TabsContext);
  if (ctx.value !== value) return null;
  return <div className={`mt-2 ${className || ''}`}>{children}</div>;
};

// Select（外クリックで閉じる）
const SelectContext = React.createContext({});
const Select = ({ value, onValueChange, children }) => {
  const [open, setOpen] = useState(false);
  const ref = React.useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <SelectContext.Provider value={{ value, onValueChange, open, setOpen }}>
      <div ref={ref} className="relative inline-block w-full">{children}</div>
    </SelectContext.Provider>
  );
};
const SelectTrigger = ({ className, children }) => {
  const { open, setOpen } = React.useContext(SelectContext);
  return (
    <button
      onClick={() => setOpen(!open)}
      className={`flex h-9 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm ${className || ''}`}
    >
      {children}
    </button>
  );
};
const SelectValue = ({ placeholder }) => {
  const { value } = React.useContext(SelectContext);
  // クイズモード用ラベル（グループ名はそのまま表示）
  const quizLabels = {
    'structure-to-name': '構造から名前を当てる',
    'name-to-structure': '名前から側鎖を当てる',
    'name-to-role': '名前から働きを当てる',
    'role-to-name': '働きから名前を当てる',
  };
  return <span>{quizLabels[value] || value || placeholder}</span>;
};
const SelectContent = ({ children }) => {
  const { open } = React.useContext(SelectContext);
  if (!open) return null;
  return (
    <div className="absolute z-50 min-w-[8rem] overflow-hidden rounded-md border border-slate-200 bg-white text-slate-950 shadow-md top-full mt-1 w-full p-1">
      {children}
    </div>
  );
};
const SelectItem = ({ value, children }) => {
  const { onValueChange, setOpen } = React.useContext(SelectContext);
  return (
    <div
      onClick={() => { onValueChange(value); setOpen(false); }}
      className="relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm hover:bg-slate-100"
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------------------
// アミノ酸データ
// ---------------------------------------------------------------------------
const AMINO_ACIDS = [
  { id: 'gly', jp: 'グリシン', en: 'Glycine', three: 'Gly', one: 'G', sideChain: 'H', formula: 'H₂N-CH₂-COOH', type: '非極性', type2: '最小', role: '最も小さい。コラーゲンに多く柔軟性を与える。神経伝達にも関与。', remember: '唯一キラル中心がない。R基がH。すべての出発点。', hint: '何も付いていない最小アミノ酸', structureKey: 'R基 = H', structureMnemonic: '何も持たないから最小。' },
  { id: 'ala', jp: 'アラニン', en: 'Alanine', three: 'Ala', one: 'A', sideChain: 'CH₃', formula: 'H₂N-CH(CH₃)-COOH', type: '非極性', type2: '小型', role: 'エネルギー代謝・糖新生に関与。扱いやすい小型疎水性残基。', remember: 'GlyにCH₃が1個付いた形。', hint: '最小の次にシンプル、メチル基1つ', structureKey: 'R基 = CH₃', structureMnemonic: 'GlyにCH₃を足す。' },
  { id: 'val', jp: 'バリン', en: 'Valine', three: 'Val', one: 'V', sideChain: 'CH(CH₃)₂', formula: 'H₂N-CH(CH(CH₃)₂)-COOH', type: '非極性', type2: '分岐鎖', role: '必須アミノ酸。BCAAの一つ。筋代謝・エネルギー源として重要。', remember: 'Y字に枝分かれする最初のBCAA。', hint: 'イソプロピル基を持つBCAA', structureKey: 'R基 = CH(CH₃)₂', structureMnemonic: 'Y字に分岐する小さめBCAA。' },
  { id: 'leu', jp: 'ロイシン', en: 'Leucine', three: 'Leu', one: 'L', sideChain: 'CH₂-CH(CH₃)₂', formula: 'H₂N-CH(CH₂-CH(CH₃)₂)-COOH', type: '非極性', type2: '分岐鎖', role: '必須アミノ酸。BCAAの一つ。mTOR活性化・筋タンパク質合成で有名。', remember: 'ValよりCH₂が1個長い。', hint: 'Valより長い分岐鎖BCAA', structureKey: 'R基 = CH₂-CH(CH₃)₂', structureMnemonic: 'Valを一段伸ばした形。' },
  { id: 'ile', jp: 'イソロイシン', en: 'Isoleucine', three: 'Ile', one: 'I', sideChain: 'CH(CH₃)-CH₂-CH₃', formula: 'H₂N-CH(CH(CH₃)-CH₂-CH₃)-COOH', type: '非極性', type2: '分岐鎖', role: '必須アミノ酸。BCAAの一つ。筋代謝や血糖調節に関与。', remember: 'Leuの分岐位置違い。β炭素で分岐。', hint: 'Leuと異性体関係のBCAA', structureKey: 'R基 = CH(CH₃)-CH₂-CH₃', structureMnemonic: '分岐位置が手前。' },
  { id: 'pro', jp: 'プロリン', en: 'Proline', three: 'Pro', one: 'P', sideChain: '-(CH₂)₃- でN環形成', formula: 'ピロリジン環（二級アミン）', type: '非極性', type2: '環状', role: 'コラーゲンに多い。主鎖を硬くし、タンパク質に折れ曲がりを作る。', remember: '唯一、側鎖が自分のNに戻って環を作る。', hint: 'アミノ基とつながって環になる特殊型', structureKey: '側鎖がNと結合してピロリジン環', structureMnemonic: 'プロは輪っかで硬い。' },
  { id: 'met', jp: 'メチオニン', en: 'Methionine', three: 'Met', one: 'M', sideChain: 'CH₂-CH₂-S-CH₃', formula: 'H₂N-CH(CH₂-CH₂-S-CH₃)-COOH', type: '非極性', type2: '含硫', role: '必須アミノ酸。開始コドンAUGに対応。メチル基供与系にも深く関与。', remember: '硫黄を含むが中性。Cysより長くてメチル化。', hint: '開始コドン、長めの含硫側鎖', structureKey: 'R基 = CH₂-CH₂-S-CH₃', structureMnemonic: '長い鎖の途中にS。' },
  { id: 'phe', jp: 'フェニルアラニン', en: 'Phenylalanine', three: 'Phe', one: 'F', sideChain: 'CH₂-C₆H₅', formula: 'H₂N-CH(CH₂-C₆H₅)-COOH', type: '芳香族', type2: '非極性', role: '必須アミノ酸。芳香族の疎水性残基。チロシンの前駆体。', remember: 'Alaにベンゼン環を足した感じ。', hint: 'ベンゼン環だけの疎水性芳香族', structureKey: 'R基 = CH₂-フェニル', structureMnemonic: 'フェニルがそのまま付く。' },
  { id: 'trp', jp: 'トリプトファン', en: 'Tryptophan', three: 'Trp', one: 'W', sideChain: 'CH₂-インドール環', formula: 'H₂N-CH(CH₂-indole)-COOH', type: '芳香族', type2: '大型', role: '必須アミノ酸。セロトニン・メラトニン・ナイアシンの前駆体。', remember: '最大級の芳香族。二環系でNを含む。', hint: 'インドール環を持つ巨大芳香族', structureKey: 'R基 = CH₂-インドール', structureMnemonic: '芳香環が二重で一番ゴツい。' },
  { id: 'ser', jp: 'セリン', en: 'Serine', three: 'Ser', one: 'S', sideChain: 'CH₂OH', formula: 'H₂N-CH(CH₂OH)-COOH', type: '極性', type2: '水酸基', role: 'リン酸化部位として重要。酵素活性中心にもよく現れる。', remember: 'AlaのメチルがCH₂OHになった。', hint: '最もシンプルなOH持ち', structureKey: 'R基 = CH₂OH', structureMnemonic: '小さくてOH。' },
  { id: 'thr', jp: 'スレオニン', en: 'Threonine', three: 'Thr', one: 'T', sideChain: 'CH(OH)-CH₃', formula: 'H₂N-CH(CH(OH)-CH₃)-COOH', type: '極性', type2: '水酸基', role: '必須アミノ酸。リン酸化部位。Serより1炭素多く、もう1つキラル中心がある。', remember: 'Valの一部がOH化された感じ。', hint: 'OH付きで分岐する', structureKey: 'R基 = CH(OH)-CH₃', structureMnemonic: 'Serより太いOH持ち。' },
  { id: 'cys', jp: 'システイン', en: 'Cysteine', three: 'Cys', one: 'C', sideChain: 'CH₂SH', formula: 'H₂N-CH(CH₂SH)-COOH', type: '極性', type2: '含硫', role: 'ジスルフィド結合形成。酸化還元や構造安定化に重要。', remember: 'SerのOHがSHになった。', hint: 'SHを持って橋を作る', structureKey: 'R基 = CH₂SH', structureMnemonic: 'SerのOをSに置換。' },
  { id: 'tyr', jp: 'チロシン', en: 'Tyrosine', three: 'Tyr', one: 'Y', sideChain: 'CH₂-C₆H₄-OH', formula: 'H₂N-CH(CH₂-C₆H₄-OH)-COOH', type: '芳香族', type2: '極性', role: 'リン酸化部位。カテコールアミンや甲状腺ホルモンの前駆体。', remember: 'PheのベンゼンにOHが付いた形。', hint: 'PheにOHが1個追加', structureKey: 'R基 = CH₂-フェノール', structureMnemonic: 'Pheを少し極性化。' },
  { id: 'asn', jp: 'アスパラギン', en: 'Asparagine', three: 'Asn', one: 'N', sideChain: 'CH₂-CONH₂', formula: 'H₂N-CH(CH₂-CONH₂)-COOH', type: '極性', type2: 'アミド', role: 'N結合型糖鎖付加の受容部位。水素結合に富む。', remember: 'Aspの酸がアミド化。短いアミド。', hint: 'Aspを中和してアミドにした形', structureKey: 'R基 = CH₂-CONH₂', structureMnemonic: 'Aspの酸→アミド。' },
  { id: 'gln', jp: 'グルタミン', en: 'Glutamine', three: 'Gln', one: 'Q', sideChain: 'CH₂-CH₂-CONH₂', formula: 'H₂N-CH(CH₂-CH₂-CONH₂)-COOH', type: '極性', type2: 'アミド', role: '窒素運搬に重要。増殖細胞の燃料としても重要。', remember: 'AsnよりCH₂が1つ長い。', hint: '長いアミド。細胞が好む燃料', structureKey: 'R基 = CH₂-CH₂-CONH₂', structureMnemonic: 'Asnを一段伸ばす。' },
  { id: 'asp', jp: 'アスパラギン酸', en: 'Aspartic acid', three: 'Asp', one: 'D', sideChain: 'CH₂-COOH', formula: 'H₂N-CH(CH₂-COOH)-COOH', type: '酸性', type2: '負電荷', role: '生理的pHで負電荷。TCA回路・尿素回路など多くの代謝に関与。', remember: '短い酸性側鎖。', hint: '1つ短い酸性アミノ酸', structureKey: 'R基 = CH₂-COOH', structureMnemonic: 'まず短い酸を覚える。' },
  { id: 'glu', jp: 'グルタミン酸', en: 'Glutamic acid', three: 'Glu', one: 'E', sideChain: 'CH₂-CH₂-COOH', formula: 'H₂N-CH(CH₂-CH₂-COOH)-COOH', type: '酸性', type2: '負電荷', role: '生理的pHで負電荷。主要な興奮性神経伝達物質。', remember: 'AspよりCH₂が1つ長い。', hint: '長い酸性アミノ酸', structureKey: 'R基 = CH₂-CH₂-COOH', structureMnemonic: 'Aspを一段伸ばす。' },
  { id: 'lys', jp: 'リシン', en: 'Lysine', three: 'Lys', one: 'K', sideChain: '(CH₂)₄-NH₂', formula: 'H₂N-CH((CH₂)₄-NH₂)-COOH', type: '塩基性', type2: '正電荷', role: '必須アミノ酸。ヒストン修飾の主要部位。長く柔らかい正電荷側鎖。', remember: '長いアルキル鎖の先にアミノ基。', hint: 'まっすぐ長い正電荷', structureKey: 'R基 = (CH₂)₄-NH₂', structureMnemonic: '長い棒の先がNH₂。' },
  { id: 'arg', jp: 'アルギニン', en: 'Arginine', three: 'Arg', one: 'R', sideChain: '(CH₂)₃-NH-C(=NH)-NH₂', formula: 'H₂N-CH((CH₂)₃-NH-C(=NH)-NH₂)-COOH', type: '塩基性', type2: 'グアニジノ基', role: '強い塩基性。NO産生の前駆体。核酸結合にもよく使われる。', remember: '末端がグアニジノ基で最も強く正に帯電しやすい。', hint: '複雑な末端を持つ強塩基', structureKey: 'R基 = (CH₂)₃-グアニジノ', structureMnemonic: '最後がゴツい塩基。' },
  { id: 'his', jp: 'ヒスチジン', en: 'Histidine', three: 'His', one: 'H', sideChain: 'CH₂-イミダゾール', formula: 'H₂N-CH(CH₂-imidazole)-COOH', type: '塩基性', type2: '芳香族環', role: 'pKaが生理的pH近く、酵素触媒でプロトン授受に便利。', remember: '小さな芳香族塩基。酵素活性中心の定番。', hint: 'イミダゾール環を持つ', structureKey: 'R基 = CH₂-イミダゾール', structureMnemonic: '小さな環で器用に働く。' },
];

const STORAGE_KEY = 'amino-master-v1';
const GROUPS = ['すべて', '非極性', '極性', '酸性', '塩基性', '芳香族', '分岐鎖', '含硫', 'アミド', '水酸基', '環状'];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ---------------------------------------------------------------------------
// SVG構造式コンポーネント
//   viewBox="0 0 520 300"  を基準に統一
//   共通骨格：左上にH₂N、α炭素(cx=160,cy=130)、右にC=O/OH、下に側鎖
// ---------------------------------------------------------------------------
function AminoStructure({ acid, compact = false }) {
  // 共通パラメータ
  const CX = 160; // α炭素 x
  const CY = 130; // α炭素 y

  // 共通骨格を描く
  // H₂N -(bond)- Cα -(bond)- C=O
  //                |               |
  //                H              OH
  //                |
  //              側鎖

  const strokeColor = '#334155'; // slate-700

  // 線を引くヘルパー
  const line = (x1, y1, x2, y2, opts = {}) => (
    <line
      x1={x1} y1={y1} x2={x2} y2={y2}
      stroke={opts.stroke || strokeColor}
      strokeWidth={opts.sw || 2.2}
      strokeLinecap="round"
      {...(opts.dash ? { strokeDasharray: opts.dash } : {})}
    />
  );

  // 二重結合（平行2本線）
  const dblLine = (x1, y1, x2, y2) => {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const ox = (-dy / len) * 3.5, oy = (dx / len) * 3.5;
    return (
      <>
        {line(x1 - ox, y1 - oy, x2 - ox, y2 - oy)}
        {line(x1 + ox, y1 + oy, x2 + ox, y2 + oy, { sw: 1.4 })}
      </>
    );
  };

  // テキストラベル
  const txt = (x, y, label, opts = {}) => (
    <text
      x={x} y={y}
      fontSize={opts.fs || 14}
      fontFamily="monospace"
      textAnchor={opts.anchor || 'middle'}
      dominantBaseline="central"
      fill={opts.fill || strokeColor}
    >
      {label}
    </text>
  );

  // ベンゼン環（cx,cy中心, 半径r）: 6頂点ポリゴン + 内接円
  const benzene = (cx, cy, r = 28) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 - 30) * Math.PI / 180;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });
    const pointsStr = pts.map(p => p.join(',')).join(' ');
    return (
      <>
        <polygon points={pointsStr} fill="white" stroke={strokeColor} strokeWidth="2" />
        <circle cx={cx} cy={cy} r={r * 0.55} fill="none" stroke={strokeColor} strokeWidth="1.2" />
      </>
    );
  };

  // イミダゾール環（五員環、N含む）
  // pts: 5頂点
  const pentagon = (cx, cy, r = 22, rot = -90) => {
    return Array.from({ length: 5 }, (_, i) => {
      const a = (rot + i * 72) * Math.PI / 180;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });
  };

  // 側鎖SVG（Cαから下方向へ）
  // 側鎖開始点：Cα = (CX, CY)、下方向 (CX, CY+20) から描き始める
  const SY = CY + 20; // 側鎖開始Y（Cαのすぐ下から）

  const sideChain = () => {
    switch (acid.id) {
      // ------ H（グリシン）------
      case 'gly':
        return (
          <>
            {line(CX, SY, CX, SY + 50)}
            {txt(CX, SY + 64, 'H')}
          </>
        );

      // ------ CH₃（アラニン）------
      case 'ala':
        return (
          <>
            {line(CX, SY, CX, SY + 50)}
            {txt(CX, SY + 66, 'CH₃')}
          </>
        );

      // ------ Val: CH(CH₃)₂ ------
      case 'val': {
        const bx = CX, by = SY + 55;
        return (
          <>
            {line(CX, SY, bx, by - 10)}
            {txt(bx, by, 'CH')}
            {line(bx - 8, by + 8, bx - 45, by + 40)}
            {line(bx + 8, by + 8, bx + 45, by + 40)}
            {txt(bx - 55, by + 52, 'CH₃')}
            {txt(bx + 55, by + 52, 'CH₃')}
          </>
        );
      }

      // ------ Leu: CH₂-CH(CH₃)₂ ------
      case 'leu': {
        const m1y = SY + 45;
        const bx = CX, by = m1y + 50;
        return (
          <>
            {line(CX, SY, CX, m1y - 8)}
            {txt(CX, m1y, 'CH₂')}
            {line(CX, m1y + 10, bx, by - 10)}
            {txt(bx, by, 'CH')}
            {line(bx - 8, by + 8, bx - 45, by + 40)}
            {line(bx + 8, by + 8, bx + 45, by + 40)}
            {txt(bx - 55, by + 52, 'CH₃')}
            {txt(bx + 55, by + 52, 'CH₃')}
          </>
        );
      }

      // ------ Ile: CH(CH₃)-CH₂-CH₃ ------
      case 'ile': {
        const bx = CX, by = SY + 50;
        return (
          <>
            {line(CX, SY, bx, by - 10)}
            {txt(bx, by, 'CH')}
            {/* CH₃ 左上 */}
            {line(bx - 8, by - 8, bx - 48, by - 40)}
            {txt(bx - 60, by - 50, 'CH₃')}
            {/* CH₂-CH₃ 下 */}
            {line(bx, by + 10, bx, by + 50)}
            {txt(bx, by + 62, 'CH₂')}
            {line(bx, by + 72, bx, by + 110)}
            {txt(bx, by + 122, 'CH₃')}
          </>
        );
      }

      // ------ Pro: ピロリジン環 ------
      // Cα(160,130)に側鎖が環を形成してNに戻る
      case 'pro': {
        // 環頂点を手書きで配置
        // Cα=(160,130), N=(100,130)
        // 環: Cα -> Cβ(160,190) -> Cγ(120,220) -> Cδ(80,200) -> N(100,130)
        return (
          <>
            {/* Cβ */}
            {line(CX, CY + 10, CX, 195)}
            {txt(CX, 207, 'CH₂')}
            {/* Cγ */}
            {line(CX - 5, 218, 120, 240)}
            {txt(112, 252, 'CH₂')}
            {/* Cδ */}
            {line(104, 242, 78, 210)}
            {txt(68, 200, 'CH₂')}
            {/* Cδ -> N */}
            {line(72, 192, 98, 138)}
            {/* N already drawn as part of backbone, just show the connection */}
            <circle cx={100} cy={130} r={3} fill={strokeColor} />
          </>
        );
      }

      // ------ Met: CH₂-CH₂-S-CH₃ ------
      case 'met': {
        const nodes = [
          { x: CX + 40, y: SY + 35, label: 'CH₂' },
          { x: CX + 90, y: SY + 35, label: 'CH₂' },
          { x: CX + 140, y: SY + 35, label: 'S' },
          { x: CX + 190, y: SY + 35, label: 'CH₃' },
        ];
        return (
          <>
            {line(CX, SY, nodes[0].x - 12, nodes[0].y)}
            {nodes.map((n, i) => (
              <React.Fragment key={i}>
                {txt(n.x, n.y, n.label)}
                {i < nodes.length - 1 && line(n.x + 16, n.y, nodes[i + 1].x - 12, nodes[i + 1].y)}
              </React.Fragment>
            ))}
          </>
        );
      }

      // ------ Phe: CH₂-ベンゼン環 ------
      case 'phe': {
        const bcy = SY + 95;
        return (
          <>
            {line(CX, SY, CX, SY + 40)}
            {txt(CX, SY + 52, 'CH₂')}
            {line(CX, SY + 64, CX, bcy - 28)}
            {benzene(CX, bcy)}
          </>
        );
      }

      // ------ Tyr: CH₂-フェノール（OH付きベンゼン） ------
      case 'tyr': {
        const bcy = SY + 100;
        const topPt = [CX, bcy - 28]; // ベンゼン上頂点（環からのbond接続点）
        const ohPt = [CX + 28 * Math.cos(30 * Math.PI / 180), bcy - 28 * Math.sin(30 * Math.PI / 180)];
        // para位（下頂点）にOH
        const paraX = CX, paraY = bcy + 28;
        return (
          <>
            {line(CX, SY, CX, SY + 40)}
            {txt(CX, SY + 52, 'CH₂')}
            {line(CX, SY + 64, topPt[0], topPt[1])}
            {benzene(CX, bcy)}
            {line(paraX, paraY, paraX, paraY + 22)}
            {txt(paraX, paraY + 34, 'OH')}
          </>
        );
      }

      // ------ Trp: CH₂-インドール環（6員環+5員環融合） ------
      case 'trp': {
        // インドール = ベンゼン(6員)とピロール(5員)が融合
        // 5員環頂点（共有辺 = ベンゼンの右辺の2点）
        const hexCX = CX + 30, hexCY = SY + 110;
        const hexR = 28;
        // 6員環頂点
        const hexPts = Array.from({ length: 6 }, (_, i) => {
          const a = (i * 60 - 30) * Math.PI / 180;
          return [hexCX + hexR * Math.cos(a), hexCY + hexR * Math.sin(a)];
        });
        // 5員環は hexPts[0]とhexPts[1]を共有辺とし、外側に展開
        const p0 = hexPts[0], p1 = hexPts[1];
        const midX = (p0[0] + p1[0]) / 2, midY = (p0[1] + p1[1]) / 2;
        const edgeLen = Math.sqrt((p1[0] - p0[0]) ** 2 + (p1[1] - p0[1]) ** 2);
        const outDist = edgeLen * 1.2;
        const nx = (midX - hexCX) / hexR, ny = (midY - hexCY) / hexR;
        const pentTip = [midX + nx * outDist, midY + ny * outDist];
        const pentN = [
          (p0[0] + pentTip[0]) / 2,
          (p0[1] + pentTip[1]) / 2,
        ];
        const pentC = [
          (p1[0] + pentTip[0]) / 2,
          (p1[1] + pentTip[1]) / 2,
        ];
        const hexStr = hexPts.map(p => p.join(',')).join(' ');
        return (
          <>
            {line(CX, SY, CX, SY + 40)}
            {txt(CX, SY + 52, 'CH₂')}
            {line(CX, SY + 64, hexPts[3][0], hexPts[3][1])}
            <polygon points={hexStr} fill="white" stroke={strokeColor} strokeWidth="2" />
            {/* 5員環 */}
            {line(p0[0], p0[1], pentN[0], pentN[1])}
            {line(pentN[0], pentN[1], pentTip[0], pentTip[1])}
            {line(pentTip[0], pentTip[1], pentC[0], pentC[1])}
            {line(pentC[0], pentC[1], p1[0], p1[1])}
            {/* N表示（pentNの位置） */}
            <circle cx={pentN[0]} cy={pentN[1]} r={9} fill="white" />
            {txt(pentN[0], pentN[1], 'N', { fs: 12 })}
            {txt(pentN[0] + 12, pentN[1] + 10, 'H', { fs: 10 })}
          </>
        );
      }

      // ------ Ser: CH₂OH ------
      case 'ser': {
        return (
          <>
            {line(CX, SY, CX + 40, SY + 40)}
            {txt(CX + 52, SY + 44, 'CH₂')}
            {line(CX + 66, SY + 44, CX + 106, SY + 44)}
            {txt(CX + 120, SY + 44, 'OH')}
          </>
        );
      }

      // ------ Thr: CH(OH)-CH₃ ------
      case 'thr': {
        return (
          <>
            {line(CX, SY, CX + 36, SY + 40)}
            {txt(CX + 50, SY + 48, 'CH')}
            {line(CX + 64, SY + 40, CX + 100, SY + 14)}
            {txt(CX + 114, SY + 10, 'OH')}
            {line(CX + 64, SY + 54, CX + 100, SY + 76)}
            {txt(CX + 116, SY + 82, 'CH₃')}
          </>
        );
      }

      // ------ Cys: CH₂SH ------
      case 'cys': {
        return (
          <>
            {line(CX, SY, CX + 40, SY + 40)}
            {txt(CX + 52, SY + 44, 'CH₂')}
            {line(CX + 66, SY + 44, CX + 106, SY + 44)}
            {txt(CX + 122, SY + 44, 'SH')}
          </>
        );
      }

      // ------ Asn: CH₂-C(=O)-NH₂ ------
      case 'asn': {
        const cx2 = CX + 80, cy2 = SY + 44;
        return (
          <>
            {line(CX, SY, CX + 36, SY + 40)}
            {txt(CX + 50, SY + 44, 'CH₂')}
            {line(CX + 64, SY + 44, cx2 - 10, cy2)}
            {txt(cx2, cy2, 'C')}
            {dblLine(cx2, cy2 - 10, cx2, cy2 - 46)}
            {txt(cx2, cy2 - 56, 'O')}
            {line(cx2 + 8, cy2, cx2 + 46, cy2)}
            {txt(cx2 + 60, cy2, 'NH₂')}
          </>
        );
      }

      // ------ Gln: CH₂-CH₂-C(=O)-NH₂ ------
      case 'gln': {
        const cx2 = CX + 120, cy2 = SY + 44;
        return (
          <>
            {line(CX, SY, CX + 36, SY + 40)}
            {txt(CX + 50, SY + 44, 'CH₂')}
            {line(CX + 66, SY + 44, CX + 80, SY + 44)}
            {txt(CX + 94, SY + 44, 'CH₂')}
            {line(CX + 108, SY + 44, cx2 - 10, cy2)}
            {txt(cx2, cy2, 'C')}
            {dblLine(cx2, cy2 - 10, cx2, cy2 - 46)}
            {txt(cx2, cy2 - 56, 'O')}
            {line(cx2 + 8, cy2, cx2 + 46, cy2)}
            {txt(cx2 + 60, cy2, 'NH₂')}
          </>
        );
      }

      // ------ Asp: CH₂-COOH ------
      case 'asp': {
        const cx2 = CX + 80, cy2 = SY + 44;
        return (
          <>
            {line(CX, SY, CX + 36, SY + 40)}
            {txt(CX + 50, SY + 44, 'CH₂')}
            {line(CX + 64, SY + 44, cx2 - 10, cy2)}
            {txt(cx2, cy2, 'C')}
            {dblLine(cx2, cy2 - 10, cx2, cy2 - 46)}
            {txt(cx2, cy2 - 56, 'O')}
            {line(cx2 + 8, cy2, cx2 + 46, cy2)}
            {txt(cx2 + 60, cy2, 'OH', { fill: '#dc2626' })}
          </>
        );
      }

      // ------ Glu: CH₂-CH₂-COOH ------
      case 'glu': {
        const cx2 = CX + 120, cy2 = SY + 44;
        return (
          <>
            {line(CX, SY, CX + 36, SY + 40)}
            {txt(CX + 50, SY + 44, 'CH₂')}
            {line(CX + 66, SY + 44, CX + 80, SY + 44)}
            {txt(CX + 94, SY + 44, 'CH₂')}
            {line(CX + 108, SY + 44, cx2 - 10, cy2)}
            {txt(cx2, cy2, 'C')}
            {dblLine(cx2, cy2 - 10, cx2, cy2 - 46)}
            {txt(cx2, cy2 - 56, 'O')}
            {line(cx2 + 8, cy2, cx2 + 46, cy2)}
            {txt(cx2 + 60, cy2, 'OH', { fill: '#dc2626' })}
          </>
        );
      }

      // ------ Lys: (CH₂)₄-NH₂ ------
      case 'lys': {
        const nodes = [
          { x: CX + 40, y: SY + 36, label: 'CH₂' },
          { x: CX + 90, y: SY + 36, label: 'CH₂' },
          { x: CX + 140, y: SY + 36, label: 'CH₂' },
          { x: CX + 190, y: SY + 36, label: 'CH₂' },
          { x: CX + 240, y: SY + 36, label: 'NH₂', fill: '#1d4ed8' },
        ];
        return (
          <>
            {line(CX, SY, nodes[0].x - 14, nodes[0].y)}
            {nodes.map((n, i) => (
              <React.Fragment key={i}>
                {txt(n.x, n.y, n.label, { fill: n.fill })}
                {i < nodes.length - 1 && line(n.x + 16, n.y, nodes[i + 1].x - 16, nodes[i + 1].y)}
              </React.Fragment>
            ))}
          </>
        );
      }

      // ------ Arg: (CH₂)₃-NH-C(=NH)-NH₂ ------
      case 'arg': {
        const baseY = SY + 36;
        const cx2 = CX + 200, cy2 = baseY;
        return (
          <>
            {line(CX, SY, CX + 36, baseY)}
            {txt(CX + 50, baseY, 'CH₂')}
            {line(CX + 66, baseY, CX + 80, baseY)}
            {txt(CX + 94, baseY, 'CH₂')}
            {line(CX + 108, baseY, CX + 122, baseY)}
            {txt(CX + 136, baseY, 'CH₂')}
            {line(CX + 152, baseY, CX + 166, baseY)}
            {txt(CX + 178, baseY, 'NH')}
            {line(CX + 192, baseY, cx2 - 10, cy2)}
            {txt(cx2, cy2, 'C')}
            {/* C=NH 上 */}
            {dblLine(cx2, cy2 - 10, cx2, cy2 - 44)}
            {txt(cx2, cy2 - 56, 'NH', { fill: '#1d4ed8' })}
            {/* NH₂ 右 */}
            {line(cx2 + 8, cy2, cx2 + 44, cy2)}
            {txt(cx2 + 60, cy2, 'NH₂', { fill: '#1d4ed8' })}
          </>
        );
      }

      // ------ His: CH₂-イミダゾール環 ------
      case 'his': {
        const icx = CX + 90, icy = SY + 95;
        const pts = pentagon(icx, icy, 28, -90);
        // pts[0]=上, [1]=右上, [2]=右下, [3]=左下, [4]=左上
        const ptStr = pts.map(p => p.join(',')).join(' ');
        // N原子 = pts[0]（上） と pts[4]（左上）
        return (
          <>
            {line(CX, SY, CX + 36, SY + 40)}
            {txt(CX + 50, SY + 44, 'CH₂')}
            {line(CX + 64, SY + 44, pts[3][0], pts[3][1])}
            <polygon points={ptStr} fill="white" stroke={strokeColor} strokeWidth="2" />
            {/* N at pts[4] and pts[0] */}
            <circle cx={pts[4][0]} cy={pts[4][1]} r={10} fill="white" />
            {txt(pts[4][0], pts[4][1], 'N', { fs: 12 })}
            <circle cx={pts[0][0]} cy={pts[0][1]} r={10} fill="white" />
            {txt(pts[0][0], pts[0][1], 'N', { fs: 12 })}
            {txt(pts[0][0], pts[0][1] - 14, 'H', { fs: 10 })}
          </>
        );
      }

      default: return null;
    }
  };

  // 共通骨格の座標
  const NX = 60, NY = CY;          // H₂N
  const HX = CX, HY = CY - 52;    // H（上）
  const CC = CX + 80, CCY = CY;   // カルボキシル炭素
  const O1Y = CY - 52;             // =O（上）
  const OHX = CC + 52, OHY = CY;  // OH（右）

  // プロリンは骨格Nが2級なので表記変更
  const nLabel = acid.id === 'pro' ? 'N' : 'H₂N';

  return (
    <div className={`rounded-2xl border bg-white ${compact ? 'p-2' : 'p-4'} shadow-sm`}>
      {!compact && (
        <div className="mb-2 flex items-center justify-between gap-3 text-xs text-slate-400">
          <span>構造式（線形表記）</span>
          <span>共通骨格 + 側鎖</span>
        </div>
      )}
      <div className="flex items-center justify-center overflow-x-auto">
        <svg
          viewBox="0 0 520 300"
          className={`w-full ${compact ? 'max-w-[460px]' : 'max-w-[500px]'}`}
          fill="none"
        >
          {/* 骨格：H₂N - Cα */}
          {line(NX + 24, NY, CX - 6, CY)}
          {/* 骨格：Cα - カルボキシル炭素 */}
          {line(CX + 6, CY, CC - 6, CCY)}
          {/* Cα - H（上） */}
          {line(CX, CY - 6, HX, HY + 14)}
          {/* カルボキシル：C=O（上） */}
          {dblLine(CC, CCY - 8, CC, O1Y + 12)}
          {/* カルボキシル：C-OH（右） */}
          {line(CC + 8, CCY, OHX - 14, OHY)}

          {/* ラベル */}
          {txt(NX, NY, nLabel, { fs: 15, fill: '#1d4ed8' })}
          {txt(HX, HY, 'H', { fs: 13 })}
          {txt(CC, CCY, 'C', { fs: 14 })}
          {txt(CC, O1Y, 'O', { fs: 14, fill: '#dc2626' })}
          {txt(OHX, OHY, 'OH', { fs: 13, fill: '#dc2626' })}

          {/* α炭素マーク */}
          <circle cx={CX} cy={CY} r={4} fill={strokeColor} />
          {txt(CX + 12, CY - 14, 'α', { fs: 11, fill: '#64748b', anchor: 'start' })}

          {/* 側鎖（Cα から下） */}
          {sideChain()}
        </svg>
      </div>

      {!compact && (
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs text-slate-500">縮合表記</div>
            <div className="mt-1 break-all font-mono text-sm">{acid.formula}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs text-slate-500">見分けるポイント</div>
            <div className="mt-1 text-sm">{acid.structureKey}</div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 統計チップ
// ---------------------------------------------------------------------------
function StatChip({ label, value }) {
  return (
    <div className="rounded-2xl border bg-white px-4 py-3 shadow-sm">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-xl font-semibold mt-1">{value}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// メインアプリ
// ---------------------------------------------------------------------------
export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('すべて');
  const [selectedId, setSelectedId] = useState('gly');
  const [showAnswer, setShowAnswer] = useState(false);

  const [quizMode, setQuizMode] = useState('structure-to-name');
  const [quiz, setQuiz] = useState(null);
  const [picked, setPicked] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [mastery, setMastery] = useState({});
  const [starred, setStarred] = useState([]);
  const [reviewQueue, setReviewQueue] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setMastery(parsed.mastery || {});
        setStarred(parsed.starred || []);
      }
    } catch (e) {
      console.error('Failed to load storage', e);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mastery, starred }));
  }, [mastery, starred]);

  const acids = useMemo(() => {
    return AMINO_ACIDS.filter((a) => {
      const q = search.trim().toLowerCase();
      const hitSearch = !q || [a.jp, a.en, a.three, a.one, a.sideChain, a.role, a.hint, a.type, a.type2]
        .join(' ').toLowerCase().includes(q);
      const hitGroup =
        group === 'すべて' || a.type === group || a.type2 === group;
      return hitSearch && hitGroup;
    });
  }, [search, group]);

  const selected = AMINO_ACIDS.find((a) => a.id === selectedId) || AMINO_ACIDS[0];

  const masteryPercent = useMemo(() => {
    const total = AMINO_ACIDS.length * 5;
    const sum = AMINO_ACIDS.reduce((acc, a) => acc + Math.max(0, Math.min(5, mastery[a.id] || 0)), 0);
    return Math.round((sum / total) * 100);
  }, [mastery]);

  const learnedCount = useMemo(() => AMINO_ACIDS.filter((a) => (mastery[a.id] || 0) >= 4).length, [mastery]);
  const weakCount = useMemo(() => AMINO_ACIDS.filter((a) => (mastery[a.id] || 0) <= 2).length, [mastery]);

  function toggleStar(id) {
    setStarred((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  function updateMastery(id, delta) {
    setMastery((prev) => ({ ...prev, [id]: Math.max(0, Math.min(5, (prev[id] || 0) + delta)) }));
  }

  function resetProgress() {
    if (window.confirm('学習データをすべてリセットします。よろしいですか？')) {
      setMastery({});
      setStarred([]);
      setReviewQueue([]);
      setFeedback(null);
      setQuiz(null);
      setPicked('');
    }
  }

  const makeQuiz = React.useCallback((mode) => {
    const currentMode = mode ?? quizMode;
    const pool = reviewQueue.length > 0
      ? AMINO_ACIDS.filter((a) => reviewQueue.includes(a.id))
      : AMINO_ACIDS;
    const answer = randomItem(pool.length > 0 ? pool : AMINO_ACIDS);

    let prompt = '';
    if (currentMode === 'structure-to-name') {
      prompt = `${answer.formula} / ${answer.structureKey}`;
    } else if (currentMode === 'name-to-role') {
      prompt = `${answer.jp}（${answer.en}）の主な働きは？`;
    } else if (currentMode === 'name-to-structure') {
      prompt = `${answer.jp}（${answer.three}, ${answer.one}）の側鎖・構造的特徴は？`;
    } else {
      prompt = answer.role;
    }

    const others = shuffle(AMINO_ACIDS.filter((a) => a.id !== answer.id)).slice(0, 3);
    const options = shuffle([answer, ...others]).map((a) => {
      if (currentMode === 'structure-to-name' || currentMode === 'role-to-name')
        return { value: a.id, label: `${a.jp} / ${a.en}` };
      if (currentMode === 'name-to-role')
        return { value: a.id, label: a.role };
      return { value: a.id, label: `${a.sideChain} / ${a.formula}` };
    });

    setPicked('');
    setFeedback(null);
    setQuiz({ answerId: answer.id, prompt, mode: currentMode, options, acid: answer });
  }, [quizMode, reviewQueue]);

  // 初回マウント時にクイズを生成
  useEffect(() => {
    makeQuiz('structure-to-name');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submitQuiz() {
    if (!picked || !quiz) return;
    const isCorrect = picked === quiz.answerId;
    const id = quiz.answerId;
    updateMastery(id, isCorrect ? 1 : -1);
    if (!isCorrect) {
      setReviewQueue((prev) => Array.from(new Set([...prev, id])));
    } else {
      setReviewQueue((prev) => prev.filter((x) => x !== id));
    }
    setFeedback({ isCorrect, acid: AMINO_ACIDS.find((a) => a.id === id) });
  }

  const day1Blocks = [
    '0–30分: 非極性 7種（Gly, Ala, Val, Leu, Ile, Pro, Met）を構造で固める',
    '30–60分: 芳香族 3種（Phe, Tyr, Trp）を見分ける',
    '60–90分: 極性中性 6種（Ser, Thr, Cys, Asn, Gln, Tyr再確認）',
    '90–120分: 酸性・塩基性 6種（Asp, Glu, Lys, Arg, His）',
    '夜: 構造→名前クイズを20問、弱点だけ再学習',
  ];
  const day2Blocks = [
    '朝: 全20種をカードで高速周回（1枚10秒以内）',
    '昼: 働きクイズ・側鎖クイズをそれぞれ20問',
    '夕方: BCAA, 酸/アミド, Phe/Tyr/Trp, Ser/Thr/Cysを対比で覚える',
    '夜: 苦手だけ10種に絞って最終確認',
    '就寝前: 1文字表記・3文字表記を一気に暗唱',
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      <div className="mx-auto max-w-7xl p-4 md:p-8">

        {/* ヘッダー */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-6 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <Card className="rounded-3xl border-none shadow-lg overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <FlaskConical className="w-48 h-48" />
            </div>
            <CardHeader className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-2xl md:text-3xl font-black tracking-tight text-slate-900">Amino Acid Sprint</CardTitle>
                  <CardDescription className="mt-2 text-sm md:text-base max-w-xl">
                    2日で20種類のアミノ酸を、構造式・名前・1文字/3文字表記・働きまで一気に固定する暗記アプリ。
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="rounded-full px-3 py-1 text-sm bg-indigo-600 hover:bg-indigo-700">20 amino acids</Badge>
                  <Badge variant="secondary" className="rounded-full px-3 py-1 text-sm">2-day cram mode</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="grid gap-3 md:grid-cols-4">
                <StatChip label="総合習熟度" value={`${masteryPercent}%`} />
                <StatChip label="かなり覚えた" value={`${learnedCount} / 20`} />
                <StatChip label="要復習キュー" value={`${reviewQueue.length} 個`} />
                <StatChip label="スター登録" value={`${starred.length} 個`} />
              </div>
              <div className="mt-5">
                <Progress value={masteryPercent} className="h-4 bg-slate-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><Clock3 className="h-5 w-5 text-blue-500" /> 2日プラン</CardTitle>
              <CardDescription>最短で覚え切るための推奨フロー</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-2xl bg-blue-50/50 border border-blue-100 p-3">
                <div className="font-bold text-blue-800 mb-2">Day 1 : 構造理解</div>
                <ul className="space-y-1.5 list-disc pl-5 text-slate-700">
                  {day1Blocks.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl bg-indigo-50/50 border border-indigo-100 p-3">
                <div className="font-bold text-indigo-800 mb-2">Day 2 : 知識定着</div>
                <ul className="space-y-1.5 list-disc pl-5 text-slate-700">
                  {day2Blocks.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* タブ */}
        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 rounded-2xl bg-white p-1.5 shadow-sm border h-14">
            <TabsTrigger value="dashboard" className="rounded-xl h-full text-base">一覧学習</TabsTrigger>
            <TabsTrigger value="cards" className="rounded-xl h-full text-base">カード</TabsTrigger>
            <TabsTrigger value="quiz" className="rounded-xl h-full text-base">クイズ</TabsTrigger>
            <TabsTrigger value="plan" className="rounded-xl h-full text-base">攻略法</TabsTrigger>
          </TabsList>

          {/* ===== 一覧学習 ===== */}
          <TabsContent value="dashboard" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
              <Card className="rounded-3xl border-none shadow-md bg-white/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl"><Search className="h-5 w-5" /> 20種類を整理して眺める</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 md:grid-cols-[1fr_180px]">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="名前・略号・働き・側鎖で検索" className="pl-9 rounded-xl bg-white" />
                    </div>
                    <Select value={group} onValueChange={setGroup}>
                      <SelectTrigger className="rounded-xl bg-white"><SelectValue placeholder="グループで絞り込み" /></SelectTrigger>
                      <SelectContent>
                        {GROUPS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="mt-4 grid h-[520px] gap-3 overflow-y-auto pr-2 custom-scrollbar">
                    {acids.map((acid) => (
                      <div
                        key={acid.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedId(acid.id)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedId(acid.id); }}
                        className={`cursor-pointer rounded-2xl border p-4 text-left transition ${selectedId === acid.id ? 'border-slate-900 bg-slate-900 text-white shadow-md' : 'bg-white hover:bg-slate-50'}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-semibold text-lg">{acid.jp} <span className="text-sm font-normal opacity-70">/ {acid.en}</span></div>
                            <div className="mt-1 text-sm opacity-80">{acid.three} / {acid.one} ・ {acid.type} ・ {acid.type2}</div>
                            <div className="mt-2 text-xs font-mono opacity-80 break-all">{acid.formula}</div>
                          </div>
                          <div className="flex flex-col items-end gap-3">
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleStar(acid.id); }}
                              className="rounded-full p-1 transition-transform hover:scale-110 focus:outline-none"
                              aria-label="スターを付ける"
                            >
                              <Star className={`h-5 w-5 ${starred.includes(acid.id) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} />
                            </button>
                            <Badge variant={selectedId === acid.id ? 'secondary' : 'outline'} className="bg-white/10">{mastery[acid.id] || 0}/5</Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                    {acids.length === 0 && (
                      <div className="flex items-center justify-center h-full text-slate-400">見つかりませんでした</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-none shadow-md">
                <CardHeader className="border-b bg-slate-50/50 rounded-t-3xl pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-3xl font-bold text-slate-900">{selected.jp}</CardTitle>
                      <CardDescription className="mt-2 text-base">{selected.en} / {selected.three} / {selected.one}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50" onClick={() => updateMastery(selected.id, -1)}>まだ曖昧</Button>
                      <Button className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => updateMastery(selected.id, 1)}>覚えた</Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5 pt-6">
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-indigo-100 text-indigo-800 hover:bg-indigo-200">{selected.type}</Badge>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200">{selected.type2}</Badge>
                    <Badge variant="outline" className="border-slate-300">側鎖: {selected.sideChain}</Badge>
                  </div>

                  <AminoStructure acid={selected} />

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
                      <div className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3"><Target className="w-4 h-4 text-indigo-500" />主な働き</div>
                      <p className="text-sm leading-relaxed text-slate-600">{selected.role}</p>
                    </div>
                    <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
                      <div className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3"><Brain className="w-4 h-4 text-emerald-500" />暗記フック</div>
                      <p className="text-sm leading-relaxed text-slate-600">{selected.remember}</p>
                      <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-sm text-emerald-800 font-medium">{selected.structureMnemonic}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ===== カード ===== */}
          <TabsContent value="cards" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <Card className="rounded-3xl border-none shadow-md overflow-hidden">
                <CardHeader className="bg-slate-50 border-b">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-xl"><BookOpen className="h-5 w-5 text-indigo-500" /> フラッシュカード</CardTitle>
                      <CardDescription>答えを隠して高速周回。1枚10秒以内が目標。</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="rounded-xl shadow-sm bg-white" onClick={() => { setSelectedId(randomItem(AMINO_ACIDS).id); setShowAnswer(false); }}>
                        <Shuffle className="mr-2 h-4 w-4" /> ランダム
                      </Button>
                      <Button className="rounded-xl shadow-sm" onClick={() => setShowAnswer((s) => !s)}>
                        {showAnswer ? '答えを隠す' : '答えを見る'}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 md:p-8 bg-slate-100">
                  <motion.div layout className="rounded-[32px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-[0.03] rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-400 font-bold">Flash Card</div>
                    <div className="mt-4 text-sm text-slate-300 font-medium">Q. この構造式は？</div>
                    <div className="mt-6 bg-white/5 rounded-2xl p-4 backdrop-blur-sm border border-white/10">
                      <AminoStructure acid={selected} compact />
                    </div>
                    <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-200">
                      <span className="rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-500/30 px-4 py-1.5 font-mono shadow-inner">{selected.formula}</span>
                      <span className="bg-white/10 px-4 py-1.5 rounded-full">{selected.structureKey}</span>
                    </div>
                    <div className="mt-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 text-sm text-amber-100 font-medium flex items-start gap-3">
                      <span className="text-amber-400">💡</span> ヒント: {selected.hint}
                    </div>
                    {showAnswer && (
                      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 grid gap-4 rounded-2xl bg-white text-slate-900 p-6 md:grid-cols-2 shadow-inner">
                        <div>
                          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Answer</div>
                          <div className="mt-2 text-3xl font-black text-slate-900">{selected.jp}</div>
                          <div className="text-slate-500 font-medium mt-1">{selected.en}</div>
                          <div className="mt-4 inline-flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-1.5">
                            <span className="font-bold text-slate-700">{selected.three}</span>
                            <span className="text-slate-300">/</span>
                            <span className="font-bold text-indigo-600">{selected.one}</span>
                          </div>
                        </div>
                        <div className="border-l pl-4 md:border-t-0 md:pt-0 border-t pt-4">
                          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Role</div>
                          <div className="mt-2 text-sm leading-relaxed text-slate-700">{selected.role}</div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>

                  <div className="mt-8 flex flex-wrap gap-3 justify-center">
                    <Button variant="outline" className="rounded-xl h-12 px-6 border-rose-200 text-rose-700 hover:bg-rose-50 font-bold" onClick={() => { updateMastery(selected.id, -1); setSelectedId(randomItem(AMINO_ACIDS).id); setShowAnswer(false); }}>
                      <XCircle className="w-5 h-5 mr-2" /> 苦手として記録
                    </Button>
                    <Button className="rounded-xl h-12 px-6 bg-emerald-600 hover:bg-emerald-700 font-bold text-white shadow-lg shadow-emerald-600/20" onClick={() => { updateMastery(selected.id, 1); setSelectedId(randomItem(AMINO_ACIDS).id); setShowAnswer(false); }}>
                      <CheckCircle2 className="w-5 h-5 mr-2" /> 覚えた！次へ
                    </Button>
                    <Button variant="secondary" className="rounded-xl h-12 px-6" onClick={() => toggleStar(selected.id)}>
                      <Star className={`w-5 h-5 mr-2 ${starred.includes(selected.id) ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                      {starred.includes(selected.id) ? 'スター解除' : 'スターを付ける'}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-none shadow-md h-fit">
                <CardHeader>
                  <CardTitle className="text-xl">高速で区別したいセット</CardTitle>
                  <CardDescription>混乱しやすいものを対比で固定する</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="rounded-2xl bg-orange-50 border border-orange-100 p-4">
                    <div className="font-bold text-orange-800 text-base mb-2">BCAA（分岐鎖アミノ酸）</div>
                    <div className="space-y-1 text-slate-700 font-mono text-xs md:text-sm">
                      <div>Val = CH(CH₃)₂</div>
                      <div>Leu = CH₂-CH(CH₃)₂</div>
                      <div>Ile = CH(CH₃)-CH₂-CH₃</div>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4">
                    <div className="font-bold text-blue-800 text-base mb-2">酸とアミド</div>
                    <div className="text-slate-700 leading-relaxed">Asp ↔ Asn、Glu ↔ Gln は<br />「COOH(酸) か CONH₂(アミド) か」と<br />「長さ(CH₂の数)」で対比。</div>
                  </div>
                  <div className="rounded-2xl bg-purple-50 border border-purple-100 p-4">
                    <div className="font-bold text-purple-800 text-base mb-2">芳香族</div>
                    <ul className="list-disc pl-5 text-slate-700 space-y-1">
                      <li>Phe = ベンゼン環のみ</li>
                      <li>Tyr = ベンゼン環 + OH</li>
                      <li>Trp = インドール環(二環)</li>
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4">
                    <div className="font-bold text-emerald-800 text-base mb-2">小型極性</div>
                    <ul className="list-disc pl-5 text-slate-700 space-y-1 font-mono text-xs md:text-sm">
                      <li>Ser = CH₂OH</li>
                      <li>Thr = CH(OH)CH₃</li>
                      <li>Cys = CH₂SH</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ===== クイズ ===== */}
          <TabsContent value="quiz" className="space-y-4">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <Card className="rounded-3xl border-none shadow-md">
                <CardHeader className="bg-slate-50 border-b rounded-t-3xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-2xl font-bold"><Brain className="h-6 w-6 text-indigo-500" /> アミノ酸クイズ</CardTitle>
                      <CardDescription className="mt-1">間違えたものは自動で右の復習キューへ追加されます</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 md:p-8 bg-slate-100/50">
                  <div className="mb-6">
                    <Select value={quizMode} onValueChange={(v) => { setQuizMode(v); makeQuiz(v); }}>
                      <SelectTrigger className="rounded-xl h-12 bg-white text-base shadow-sm border-slate-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="structure-to-name">構造から名前を当てる</SelectItem>
                        <SelectItem value="name-to-structure">名前から側鎖を当てる</SelectItem>
                        <SelectItem value="name-to-role">名前から働きを当てる</SelectItem>
                        <SelectItem value="role-to-name">働きから名前を当てる</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {quiz && (
                    <motion.div key={quiz.answerId + quiz.mode} initial={{ opacity: 0, scale: 0.98, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="rounded-[24px] bg-white p-6 md:p-8 shadow-sm border border-slate-200">
                      <div className="text-center font-medium text-lg mb-8">
                        {quiz.mode === 'structure-to-name' && (
                          <>
                            <div className="flex justify-center mb-6">
                              <AminoStructure acid={quiz.acid} compact />
                            </div>
                            <div className="text-xl font-bold text-slate-800">このアミノ酸は？</div>
                          </>
                        )}
                        {quiz.mode !== 'structure-to-name' && (
                          <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl whitespace-pre-wrap text-left text-slate-800 font-medium text-lg leading-relaxed shadow-inner">
                            Q. {quiz.prompt}
                          </div>
                        )}
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        {quiz.options.map((opt) => (
                          <Button
                            key={opt.value}
                            variant={picked === opt.value ? 'default' : 'outline'}
                            className={`h-auto min-h-[4rem] py-4 rounded-xl whitespace-normal text-left justify-start px-5 text-base transition-all ${feedback && opt.value === quiz.answerId ? 'ring-2 ring-emerald-500 bg-emerald-50 border-emerald-200 text-emerald-900 shadow-md' : ''} ${feedback && picked === opt.value && picked !== quiz.answerId ? 'ring-2 ring-rose-500 bg-rose-50 border-rose-200 text-rose-900 opacity-80' : ''} ${!feedback && picked === opt.value ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'hover:border-indigo-300'}`}
                            onClick={() => !feedback && setPicked(opt.value)}
                            disabled={!!feedback}
                          >
                            <span className="leading-snug">{opt.label}</span>
                          </Button>
                        ))}
                      </div>

                      <motion.div layout>
                        {feedback ? (
                          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-center pt-6 border-t border-slate-100">
                            <div className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xl font-bold shadow-sm ${feedback.isCorrect ? 'text-emerald-700 bg-emerald-100 border border-emerald-200' : 'text-rose-700 bg-rose-100 border border-rose-200'}`}>
                              {feedback.isCorrect ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
                              {feedback.isCorrect ? '正解！' : '不正解...'}
                            </div>
                            {!feedback.isCorrect && (
                              <div className="mt-6 p-5 bg-slate-50 border border-slate-200 rounded-2xl text-left shadow-inner">
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Correct Answer</div>
                                <div className="font-bold text-slate-900 text-xl">{feedback.acid.jp} <span className="text-sm font-normal text-slate-500">({feedback.acid.three})</span></div>
                                <div className="text-slate-700 mt-3 text-sm leading-relaxed">{feedback.acid.role}</div>
                              </div>
                            )}
                            <Button className="mt-8 w-full rounded-xl h-14 text-lg font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20" onClick={() => makeQuiz()}>
                              次の問題へ <RotateCcw className="ml-2 h-5 w-5" />
                            </Button>
                          </motion.div>
                        ) : (
                          <Button className="mt-8 w-full rounded-xl h-14 text-lg font-bold transition-all shadow-md" disabled={!picked} onClick={submitQuiz}>
                            回答を確定する
                          </Button>
                        )}
                      </motion.div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-none shadow-md h-fit sticky top-4">
                <CardHeader className="bg-slate-800 text-white rounded-t-3xl border-b border-slate-700">
                  <CardTitle className="flex items-center gap-2 text-xl"><Target className="h-5 w-5 text-rose-400" /> 復習キュー</CardTitle>
                  <CardDescription className="text-slate-400">間違えた問題がここに溜まります</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  {reviewQueue.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <CheckCircle2 className="h-12 w-12 mb-3 text-emerald-300" />
                      <div className="font-medium text-slate-500">復習キューは空です！完璧！</div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap gap-2 p-4 bg-rose-50 border border-rose-100 rounded-2xl">
                        {reviewQueue.map(id => {
                          const a = AMINO_ACIDS.find(x => x.id === id);
                          return <Badge key={id} variant="secondary" className="px-3 py-1.5 text-sm bg-white border border-rose-200 text-rose-800 shadow-sm">{a?.jp}</Badge>;
                        })}
                      </div>
                      <Button variant="outline" className="w-full rounded-xl text-slate-500 hover:text-slate-900 border-slate-200" onClick={() => setReviewQueue([])}>キューをクリア</Button>
                    </div>
                  )}

                  <div className="mt-8 pt-6 border-t border-slate-100">
                    <div className="text-sm font-bold text-slate-800 mb-4">現在のステータス</div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm gap-4">
                        <span className="text-slate-600 font-medium shrink-0">学習済み ({learnedCount}/20)</span>
                        <div className="w-full">
                          <Progress value={(learnedCount / 20) * 100} className="h-2.5 bg-slate-100 [&>div]:bg-emerald-500" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm gap-4">
                        <span className="text-slate-600 font-medium shrink-0">要復習 ({weakCount}/20)</span>
                        <div className="w-full">
                          <Progress value={(weakCount / 20) * 100} className="h-2.5 bg-slate-100 [&>div]:bg-rose-500" />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ===== 攻略法 ===== */}
          <TabsContent value="plan" className="space-y-4">
            <Card className="rounded-3xl border-none shadow-md overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 border-b">
                <CardTitle className="flex items-center gap-2 text-2xl"><FlaskConical className="h-6 w-6 text-indigo-600" /> アミノ酸の覚え方ガイド</CardTitle>
                <CardDescription>暗記を劇的にラクにするための構造的アプローチ</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8 p-6 md:p-8 text-slate-800 leading-relaxed text-base">
                {[
                  {
                    n: 1,
                    title: 'まずは「最小・基本」を固める',
                    body: <>最もシンプルな <strong>グリシン (Gly, H)</strong> と <strong>アラニン (Ala, CH₃)</strong> を基準にします。すべてのアミノ酸は「グリシンのHが何かに置き換わったもの」として捉えることができます。ここがすべての出発点です。</>,
                  },
                  {
                    n: 2,
                    title: 'BCAA（分岐鎖）は「V・L・I」の3兄弟',
                    body: <><strong>バリン (Val)</strong>、<strong>ロイシン (Leu)</strong>、<strong>イソロイシン (Ile)</strong> は枝分かれ構造です。Valが基本のY字、Leuはそれを1つ伸ばしたY字、Ileは分岐位置が手前にずれた形です。筋トレでお馴染みのBCAAとしてセットで記憶しましょう。</>,
                  },
                  {
                    n: 3,
                    title: '酸とアミドはペアで攻略',
                    body: <><strong>アスパラギン酸 (Asp)</strong> と <strong>グルタミン酸 (Glu)</strong> はそれぞれ末端がCOOH（酸）。<br />それらが中和されてCONH₂（アミド）になったのが <strong>アスパラギン (Asn)</strong> と <strong>グルタミン (Gln)</strong> です。<br />「アスパラ(Asp/Asn)」は短く、「グルタミ(Glu/Gln)」は長いと視覚的に対比させます。</>,
                  },
                  {
                    n: 4,
                    title: '芳香族は「形」のインパクトで覚える',
                    body: <><strong>フェニルアラニン (Phe)</strong> はベンゼン環だけ。<strong>チロシン (Tyr)</strong> はそれにOHが付いただけ。<strong>トリプトファン (Trp)</strong> は巨大なインドール環（二環）です。構造式の見た目のゴツさで一発で判別できるようになります。</>,
                  },
                ].map(({ n, title, body }) => (
                  <div key={n} className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">{n}</div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
                      <p className="text-slate-600">{body}</p>
                    </div>
                  </div>
                ))}

                <div className="mt-8 bg-amber-50 border border-amber-200 p-6 rounded-2xl shadow-sm">
                  <h3 className="text-lg font-bold text-amber-900 flex items-center gap-2 mb-3">💡 必須アミノ酸（9種）の語呂合わせ</h3>
                  <p className="text-amber-800 font-medium text-lg leading-loose text-center py-4 bg-white/60 rounded-xl">「風呂場イス、独り占め」</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-4 text-sm text-amber-900 font-medium bg-amber-100/50 p-4 rounded-xl">
                    {[['フ', 'Phe'], ['ロ', 'Leu'], ['バ', 'Val'], ['イ', 'Ile'], ['ス', 'Thr'], ['ヒ', 'His'], ['トリ', 'Trp'], ['ジ', 'Lys(リジン)'], ['メ', 'Met']].map(([k, v]) => (
                      <div key={k}><span className="text-rose-600">{k}</span> : {v}</div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-16 text-center text-slate-400 text-sm">
          <Button variant="ghost" onClick={resetProgress} className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl px-6 py-2">
            学習データをすべてリセット
          </Button>
        </div>
      </div>
    </div>
  );
}
