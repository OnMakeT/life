// 六十四卦查询表
// 八卦定义: 三爻从下往上, true=阳 false=阴

const TRIGRAM_DEFS = [
  { name: '乾', symbol: '☰', lines: [true, true, true] },
  { name: '兑', symbol: '☱', lines: [true, true, false] },
  { name: '离', symbol: '☲', lines: [true, false, true] },
  { name: '震', symbol: '☳', lines: [true, false, false] },
  { name: '巽', symbol: '☴', lines: [false, true, true] },
  { name: '坎', symbol: '☵', lines: [false, true, false] },
  { name: '艮', symbol: '☶', lines: [false, false, true] },
  { name: '坤', symbol: '☷', lines: [false, false, false] },
];

const TRIGRAM_NAMES = TRIGRAM_DEFS.map(d => d.name);
const TRIGRAM_SYMBOLS = TRIGRAM_DEFS.map(d => d.symbol);

// 从三爻(下→上)匹配八卦, 返回 TRIGRAM_NAMES 中的索引
function linesToTrigram(l0, l1, l2) {
  for (let i = 0; i < TRIGRAM_DEFS.length; i++) {
    const d = TRIGRAM_DEFS[i];
    if (d.lines[0] === l0 && d.lines[1] === l1 && d.lines[2] === l2) return i;
  }
  return 7; // fallback 坤
}

// 六十四卦表, 按 TRIGRAM_NAMES 顺序索引 [下卦行][上卦列]
// 数据来自参考表: 行=下卦, 列=上卦 (顺序: 乾兑离震巽坎艮坤)
const HEXAGRAM_TABLE = [
  // 下卦=乾
  ['乾卦刚健中正','央卦决而能和','大有卦顺天依时','大壮卦壮勿妄动','小畜卦蓄养待进','需卦守正待机','大畜卦止而不止','泰卦应时而变'],
  // 下卦=兑
  ['履卦脚踏实地','兑卦刚内柔外','睽卦异中求同','归妹卦立家兴业','中孚卦诚信立身','节卦万物有节','损卦损益制衡','临卦教民保民'],
  // 下卦=离
  ['同人卦上下和同','革卦顺天应人','离卦附和依托','丰卦日中则斜','家人卦诚威治业','既济卦盛极将衰','贲卦饰外扬质','明夷卦晦而转明'],
  // 下卦=震
  ['无妄卦无妄而得','随卦随时变通','噬嗑卦刚柔相济','震卦临危不乱','益卦损上益下','屯卦起始维艰','颐卦纯正以养','复卦寓动于顺'],
  // 下卦=巽
  ['姤卦天下有风','大过卦非常行动','鼎卦稳重图变','恒卦恒心有成','巽卦谦逊受益','井卦求贤若渴','蛊卦振疲起衰','升卦柔顺谦虚'],
  // 下卦=坎
  ['讼卦慎争戒讼','困卦困境求通','未济卦事业未竟','解卦柔道致治','涣卦拯救涣散','坎卦行险用险','蒙卦启蒙奋发','师卦行险而顺'],
  // 下卦=艮
  ['遁卦遁世救世','咸卦相互感应','旅卦依义顺时','小过卦行动有度','渐卦渐进蓄德','蹇卦险阻在前','艮卦动静适时','谦卦内高外低'],
  // 下卦=坤
  ['否卦不交不通','萃卦荟萃聚集','晋卦求进发展','豫卦顺时依势','观卦观下瞻上','比卦诚信团结','剥卦顺势而止','坤卦柔顺伸展'],
];

function getHexagramName(lowerIdx, upperIdx) {
  return HEXAGRAM_TABLE[lowerIdx][upperIdx];
}

function getTrigramName(idx) {
  return TRIGRAM_NAMES[idx];
}

function getTrigramSymbol(idx) {
  return TRIGRAM_SYMBOLS[idx];
}
