/* 中文点读 V2.0 · 只需静态托管。页面内只使用原项目的公开 anon key。
 * 作业编号必须与 Supabase 函数保持一致。重新布置同一套题时，两处一起换编号。
 */
(() => {
'use strict';
const CONFIG = Object.freeze({
    liffId: '2009077149-jVSq4jaZ',
    assignment: 'sdu301-001-100-v1',
    supabaseUrl: 'https://tpxvlpkyxzuqcnhkuaos.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRweHZscGt5eHp1cWNuaGt1YW9zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwMzI4NjcsImV4cCI6MjA4NzYwODg2N30.ZKZuZ1tazEVInlmU3IBQ_1DuRCvUedqpyqSRlbOw3Bk',
    audioTimeout: 12000,   // 12 秒没有播放进展，允许学生重试
    uploadTimeout: 20000
});

// 沿用原教材和文件编号。包含“标题”的字符串 id 不计分。
const sentences = [
    { id: 1, th: "สวัสดี", zh: "你好，" },
    { id: 2, th: "สบายดีไหม", zh: "你好吗？" },
    { id: 3, th: "สบายดี", zh: "我很好，" },
    { id: 4, th: "ฉันก็สบายดี", zh: "我也很好，" },
    { id: 5, th: "อรุณสวัสดิ์", zh: "你早，" },
    { id: 6, th: "คุณสุขภาพดีไหม", zh: "你身体好吗？" },
    { id: 7, th: "ขอบคุณ", zh: "谢谢，" },
    { id: 8, th: "ไปก่อนนะแล้วพบกันใหม่", zh: "再见，" },
    { id: 9, th: "คุณงานยุ่งไหม", zh: "你工作忙吗？" },
    { id: 10, th: "ยุ่งมาก แล้วคุณล่ะ", zh: "很忙，你呢？" },
    { id: 11, th: "ฉันไม่ค่อยยุ่ง", zh: "我不太忙，" },
    { id: 12, th: "พ่อแม่คุณสุขภาพดีไหม", zh: "你爸爸妈妈身体好吗？" },
    { id: 13, th: "ฉันชื่อหม่าลี่ค่ะ", zh: "我叫玛丽，" },
    { id: 14, th: "ยินดีที่ได้รู้จัก", zh: "认识你我很高兴，" },
    { id: 15, th: "คุณแซ่อะไร", zh: "您贵姓？" },
    { id: 16, th: "คุณชื่ออะไร", zh: "你叫什么名字？" },
    { id: 17, th: "เขาแซ่อะไร", zh: "他姓什么？" },
    { id: 18, th: "เขาไม่ใช่อาจารย์ เขาเป็นนักเรียน", zh: "他不是老师，他是学生" },
    { id: 19, th: "เขาเป็นใคร", zh: "他是谁？" },
    { id: 20, th: "ผมขอแนะนำหน่อย", zh: "我介绍一下，" },
    { id: 21, th: "คุณจะไปไหน", zh: "你去哪？" },
    { id: 22, th: "อาจารย์จางอยู่บ้านไหม", zh: "张老师在家吗？" },
    { id: 23, th: "ฉันเป็นลูกศิษย์ของอาจารย์จาง", zh: "我是张老师的学生，" },
    { id: 24, th: "เชิญเข้ามา", zh: "请进，" },
    { id: 25, th: "วันนี้วันที่เท่าไร", zh: "今天几号？" },
    { id: 26, th: "วันนี้วันที่ 8", zh: "今天8号，" },
    { id: 27, th: "วันนี้ไม่ใช่วันพฤหัส เมื่อวานวันพฤหัส", zh: "今天不是星期四，昨天星期四，" },
    { id: 28, th: "ตอนเย็นคุณจะทำอะไร", zh: "晚上你做什么？" },
    { id: 29, th: "วันเกิดคุณ วันที่เท่าไรเดือนอะไร", zh: "你的生日是几月几号？" },
    { id: 30, th: "พวกเราไปบ้านเขาตอนเช้า ดีไหม", zh: "我们上午去他家好吗？" },
    { id: 31, th: "ครอบครัวคุณมีกี่คน", zh: "你家有几口人？" },
    { id: 32, th: "แม่คุณทำงานอะไร", zh: "你妈妈做什么工作？" },
    { id: 33, th: "เขาทำงานที่มหาวิทยาลัย", zh: "她在大学工作，" },
    { id: 34, th: "ครอบครัวฉันมีพ่อแม่ และน้องชายอีก 1 คน", zh: "我家有爸爸、妈妈和一个弟弟，" },
    { id: 35, th: "พี่ชายแต่งงานแล้ว", zh: "哥哥结婚了，" },
    { id: 36, th: "พวกเขายังไม่มีลูก", zh: "他们没有孩子，" },
    { id: 37, th: "ตอนนี้กี่โมง", zh: "现在几点？" },
    { id: 38, th: "ตอนนี้ 7 โมง 25 นาที", zh: "现在七点二十五分，" },
    { id: 39, th: "คุณไปเรียนกี่โมง", zh: "你几点上课？" },
    { id: 40, th: "ไปตอน 7 โมง 45", zh: "差一刻八点去，" },
    { id: 41, th: "ฉันจะไปทานข้าว", zh: "我去吃饭，" },
    { id: 42, th: "พวกเราจะไปกันเมื่อไร", zh: "我们什么时候去？" },
    { id: 43, th: "เช้าเกินไป", zh: "太早了，" },
    { id: 44, th: "ฉันก็ตื่น6โมงครึ่งเช่นกัน", zh: "我也六点半起床，" },
    { id: 45, th: "คุณพักอยู่ที่ไหน", zh: "你住在哪儿？" },
    { id: 46, th: "ฉันพักอยู่ที่หอพักนักศึกษาต่างชาติ", zh: "我住在留学生宿舍，" },
    { id: 47, th: "ห้องพักหมายเลขอะไร", zh: "多少号房间？" },
    { id: 48, th: "บ้านคุณอยู่ที่ไหน", zh: "你家在哪儿？" },
    { id: 49, th: "ยินดีคุณไปเที่ยวนะ", zh: "欢迎你去玩，" },
    { id: 50, th: "เขาไปบ่อย", zh: "她常去，" },
    { id: 51, th: "พวกเราไปด้วยกันเถอะ", zh: "我们一起去吧，" },
    { id: 52, th: "ถ้าอย่างนั้นดีมากๆเลย", zh: "那太好了，" },
    { id: 53, th: "ตึก 8 อยู่ข้างที่ทำการไปรษณีย์", zh: "八号楼在邮局旁边，" },
    { id: 54, th: "ไปตึก 8 ไปอย่างไร", zh: "去八号楼怎么走？" },
    { id: 55, th: "ตึกนั้นก็คือตึก 8", zh: "那个楼就是八号楼，" },
    { id: 56, th: "ขอถามหน่อย ที่ทำการไปรษณีย์อยู่ที่ไหนครับ", zh: "请问，邮局在哪儿？" },
    { id: 57, th: "เดินตรงไป ข้างหน้าก็จะเป็นที่ทำการไปรษณีย์แล้ว", zh: "往前走就是邮局，" },
    { id: 58, th: "ที่ทำการไปรษณีย์ ห่างไกลจากที่นี่ไหม", zh: "邮局离这远不远？" },
    { id: 59, th: "ห้างสรรพสินค้าอยู่ที่ไหน", zh: "百货大楼在什么地方？" },
    { id: 60, th: "ขึ้นรถที่ไหน", zh: "在哪儿坐车？" },
    { id: 61, th: "คุณต้องการอะไร", zh: "您要什么？" },
    { id: 62, th: "แอปเปิ้ลโลละเท่าไร", zh: "苹果多少钱一斤？" },
    { id: 63, th: "โลละ 7 หยวน 5 เหมา", zh: "七块五一斤，" },
    { id: 64, th: "คุณต้องการเท่าไร", zh: "您要多少？" },
    { id: 65, th: "คุณต้องการอย่างอื่นอีกไหม", zh: "您还要别的吗？" },
    { id: 66, th: "ไม่เอาแล้ว", zh: "不要了，" },
    { id: 67, th: "ฉันจะซื้อส้ม", zh: "我要买橘子，" },
    { id: 68, th: "คุณลองชิมก่อนสิ", zh: "您尝尝，" },
    { id: 69, th: "อากาศหนาวแล้ว", zh: "天冷了，" },
    { id: 70, th: "ฉันอยากจะซื้อเสื้อไหมพรมสักตัวหนึ่ง", zh: "我想买件毛衣，" },
    { id: 71, th: "ไปวันอาทิตย์ ดีไหม", zh: "星期天去，怎么样？" },
    { id: 72, th: "วันอาทิตย์คนเยอะ", zh: "星期天人多，" },
    { id: 73, th: "ฉันขอดูเสื้อไหมพรมตัวนั้นหน่อย", zh: "我看看那件毛衣，" },
    { id: 74, th: "เสื้อไหมพรมตัวนี้ ฉันขอลองหน่อยได้ไหม", zh: "这件毛衣我可以试试吗？" },
    { id: 75, th: "เสื้อไหมพรมตัวนี้ ไม่เล็กไปแล้วก็ไม่ใหญ่ไป", zh: "这件毛衣不大也不小，" },
    { id: 76, th: "เยี่ยมมากเลย", zh: "好极了，" },
    { id: 77, th: "รถสายนี้ ไปจตุรัสเทียนอันเหมินไหม", zh: "这路车到天安门吗？" },
    { id: 78, th: "ฉันซื้อตั๋ว 2 ใบ", zh: "我买两张票，" },
    { id: 79, th: "จ่ายให้คุณ 5 หยวน", zh: "给你五块钱，" },
    { id: 80, th: "ยังมีอีกกี่ป้ายถึงจตุรัสเทียนอันเหมิน", zh: "到天安门还有几站？" },
    { id: 81, th: "ฉันพูดภาษาจีนได้นิดหน่อย", zh: "我会说一点汉语，" },
    { id: 82, th: "ถึงจตุรัสเทียนอันเหมินแล้ว", zh: "天安门到了，" },
    { id: 83, th: "ไปมหาวิทยาลัยภาษาต้องเปลี่ยนรถไหม", zh: "去语言大学要换车吗？" },
    { id: 84, th: "เปลี่ยนรถสายไหน", zh: "换几路车？" },
    { id: 85, th: "เงินใช้หมดแล้ว", zh: "钱都花了，" },
    { id: 86, th: "ได้ยินมาว่า ในโรงแรมสามารถแลกเงินได้", zh: "听说饭店里可以换钱，" },
    { id: 87, th: "ที่นี่แลกเงินได้ไหม", zh: "这能不能换钱？" },
    { id: 88, th: "คุณนำเงินอะไรมาแลก", zh: "您带的什么钱？" },
    { id: 89, th: "กรุณาเขียนจำนวนเงินตรงนี้ให้หน่อย", zh: "请您在这写一下钱数，" },
    { id: 90, th: "กรุณานับหน่อยด้วย", zh: "请数一数，" },
    { id: 91, th: "จะสายแล้วนะ", zh: "时间不早了，" },
    { id: 92, th: "พวกเรารีบไปกันเถอะ", zh: "我们快走吧，" },
    { id: 93, th: "นี่เป็นโปสการ์ดออกใหม่", zh: "这是新出的明信片，" },
    { id: 94, th: "ยังมีที่สวยๆอีกไหม", zh: "还有好看的吗，" },
    { id: 95, th: "แบบนี้เป็นอย่างไรบ้าง", zh: "这几种怎么样？" },
    { id: 96, th: "กรุณาช่วยเลือกซัก2-3แบบ", zh: "请你帮我挑几种，" },
    { id: 97, th: "เอาแบบละ 1 ชุด", zh: "一种买一套吧，" },
    { id: 98, th: "โทรศัพท์แบตหมดแล้ว", zh: "手机没电了，" },
    { id: 99, th: "คุณโทรติดหรือยัง", zh: "你打通电话了吗？" },
    { id: 100, th: "เขาปิดเครื่องแล้ว", zh: "她关机了，" }
];

// 逐句拼音，按原录音编号关联。轻声不标调，“一、不”按本句读音标调。
const pinyin = {
    1: "Nǐ hǎo!",
    2: "Nǐ hǎo ma?",
    3: "Wǒ hěn hǎo.",
    4: "Wǒ yě hěn hǎo.",
    5: "Nǐ zǎo!",
    6: "Nǐ shēntǐ hǎo ma?",
    7: "Xièxie.",
    8: "Zàijiàn.",
    9: "Nǐ gōngzuò máng ma?",
    10: "Hěn máng, nǐ ne?",
    11: "Wǒ bú tài máng.",
    12: "Nǐ bàba māma shēntǐ hǎo ma?",
    13: "Wǒ jiào Mǎlì.",
    14: "Rènshi nǐ wǒ hěn gāoxìng.",
    15: "Nín guìxìng?",
    16: "Nǐ jiào shénme míngzi?",
    17: "Tā xìng shénme?",
    18: "Tā bú shì lǎoshī, tā shì xuésheng.",
    19: "Tā shì shéi?",
    20: "Wǒ jièshào yíxià.",
    21: "Nǐ qù nǎ?",
    22: "Zhāng lǎoshī zài jiā ma?",
    23: "Wǒ shì Zhāng lǎoshī de xuésheng.",
    24: "Qǐng jìn.",
    25: "Jīntiān jǐ hào?",
    26: "Jīntiān bā hào.",
    27: "Jīntiān bú shì xīngqīsì, zuótiān xīngqīsì.",
    28: "Wǎnshang nǐ zuò shénme?",
    29: "Nǐ de shēngrì shì jǐ yuè jǐ hào?",
    30: "Wǒmen shàngwǔ qù tā jiā hǎo ma?",
    31: "Nǐ jiā yǒu jǐ kǒu rén?",
    32: "Nǐ māma zuò shénme gōngzuò?",
    33: "Tā zài dàxué gōngzuò.",
    34: "Wǒ jiā yǒu bàba, māma hé yí ge dìdi.",
    35: "Gēge jiéhūn le.",
    36: "Tāmen méiyǒu háizi.",
    37: "Xiànzài jǐ diǎn?",
    38: "Xiànzài qī diǎn èrshíwǔ fēn.",
    39: "Nǐ jǐ diǎn shàngkè?",
    40: "Chà yí kè bā diǎn qù.",
    41: "Wǒ qù chīfàn.",
    42: "Wǒmen shénme shíhou qù?",
    43: "Tài zǎo le.",
    44: "Wǒ yě liù diǎn bàn qǐchuáng.",
    45: "Nǐ zhù zài nǎr?",
    46: "Wǒ zhù zài liúxuéshēng sùshè.",
    47: "Duōshao hào fángjiān?",
    48: "Nǐ jiā zài nǎr?",
    49: "Huānyíng nǐ qù wán.",
    50: "Tā cháng qù.",
    51: "Wǒmen yìqǐ qù ba.",
    52: "Nà tài hǎo le.",
    53: "Bā hào lóu zài yóujú pángbiān.",
    54: "Qù bā hào lóu zěnme zǒu?",
    55: "Nà ge lóu jiù shì bā hào lóu.",
    56: "Qǐngwèn, yóujú zài nǎr?",
    57: "Wǎng qián zǒu jiù shì yóujú.",
    58: "Yóujú lí zhè yuǎn bu yuǎn?",
    59: "Bǎihuò dàlóu zài shénme dìfang?",
    60: "Zài nǎr zuò chē?",
    61: "Nín yào shénme?",
    62: "Píngguǒ duōshao qián yì jīn?",
    63: "Qī kuài wǔ yì jīn.",
    64: "Nín yào duōshao?",
    65: "Nín hái yào bié de ma?",
    66: "Bú yào le.",
    67: "Wǒ yào mǎi júzi.",
    68: "Nín chángchang.",
    69: "Tiān lěng le.",
    70: "Wǒ xiǎng mǎi jiàn máoyī.",
    71: "Xīngqītiān qù, zěnmeyàng?",
    72: "Xīngqītiān rén duō.",
    73: "Wǒ kànkan nà jiàn máoyī.",
    74: "Zhè jiàn máoyī wǒ kěyǐ shìshi ma?",
    75: "Zhè jiàn máoyī bú dà yě bù xiǎo.",
    76: "Hǎo jí le!",
    77: "Zhè lù chē dào Tiān'ānmén ma?",
    78: "Wǒ mǎi liǎng zhāng piào.",
    79: "Gěi nǐ wǔ kuài qián.",
    80: "Dào Tiān'ānmén hái yǒu jǐ zhàn?",
    81: "Wǒ huì shuō yìdiǎn Hànyǔ.",
    82: "Tiān'ānmén dào le.",
    83: "Qù Yǔyán Dàxué yào huàn chē ma?",
    84: "Huàn jǐ lù chē?",
    85: "Qián dōu huā le.",
    86: "Tīngshuō fàndiàn li kěyǐ huàn qián.",
    87: "Zhè néng bu néng huàn qián?",
    88: "Nín dài de shénme qián?",
    89: "Qǐng nín zài zhè xiě yíxià qiánshù.",
    90: "Qǐng shǔ yi shǔ.",
    91: "Shíjiān bù zǎo le.",
    92: "Wǒmen kuài zǒu ba.",
    93: "Zhè shì xīn chū de míngxìnpiàn.",
    94: "Hái yǒu hǎokàn de ma?",
    95: "Zhè jǐ zhǒng zěnmeyàng?",
    96: "Qǐng nǐ bāng wǒ tiāo jǐ zhǒng.",
    97: "Yì zhǒng mǎi yí tào ba.",
    98: "Shǒujī méi diàn le.",
    99: "Nǐ dǎtōng diànhuà le ma?",
    100: "Tā guānjī le."
};

// 原始教材不变。泰文展示时明确“斤”对应半公斤，避免把价格误读成每公斤。
const thDisplay = {
    62: 'แอปเปิลครึ่งกิโลราคาเท่าไร',
    63: 'ครึ่งกิโลราคา 7 หยวน 5 เหมา'
};

const isTitle = id => typeof id === 'string' && id.includes('标题');
const ids = new Set(sentences.filter(s => !isTitle(s.id)).map(s => s.id));
const cards = new Map();
const $ = id => document.getElementById(id);
const dialog = $('congrats-overlay');
const copy = {
    listen: ['ฝึกฟัง', '盲听'],
    listenTip: ['ฟังก่อน แล้วแตะ “เฉลย” เพื่อดูคำตอบ', '先听，再点「答案」核对。'],
    choose: ['เลือกชุด', '选关'],
    pinyin: ['พินอิน', '拼音'],
    all: ['ทั้งหมด', '全部'],
    todo: ['ยังไม่ฟัง', '未听'],
    stars: ['ทบทวน', '复习'],
    reveal: ['เฉลย', '答案'],
    hide: ['ซ่อนคำตอบ', '收起答案'],
    addStar: ['เก็บข้อ {n} ไว้ทบทวน', '收藏第 {n} 句'],
    removeStar: ['นำข้อ {n} ออกจากรายการทบทวน', '取消收藏第 {n} 句'],
    chapter: ['ชุด {n}', '第 {n} 关'],
    cleared: ['ฟังครบชุดที่ {n} แล้ว เก่งมาก!', '第 {n} 关完成，10 句都听完了！'],
    blankStars: ['ยังไม่มีประโยคที่ติดดาว', '还没有收藏的句子'],
    blankHelp: ['แตะดาวข้างประโยคที่อยากฝึกซ้ำ แล้วกลับมาทบทวนที่นี่', '点句子右边的星号，就能在这里集中练习。'],
    allDone: ['ฟังครบทั้ง 100 ประโยคแล้ว', '100 句都听完了'],
    allDoneHelp: ['กลับไปฟังซ้ำ หรือทบทวนประโยคที่ติดดาวไว้', '可回到全部句子重听，或复习已收藏的难句。'],
    backAll: ['ดูทุกประโยค', '查看全部句子'],
    reviewCount: ['ทบทวน {n} ประโยคที่ติดดาว', '复习收藏的 {n} 句'],
    prefsError: ['เก็บดาวและการตั้งค่าได้เฉพาะหน้านี้', '收藏和拼音设置仅本页有效'],
    receipt: ['ดูผล', '通关记录'],
    resend: ['ดูการส่ง', '查看提交'],
    lastHeard: ['เพิ่งฟัง', '刚听完'],
    title: ['ฟังแล้วพูดตาม', '听一听，跟着读'],
    shareNote: ['เมื่อฟังครบ ระบบจะส่งชื่อ LINE และชื่อบทเรียนให้ครู', '听完全部句子后，系统会把你的 LINE 昵称和课程名提交给老师。'],
    initial: ['แตะประโยคเพื่อฟัง', '点句子听发音'],
    joining: ['กำลังเชื่อมต่อ LINE', '正在连接 LINE'],
    local: ['บันทึกในเครื่องแล้ว', '已保存到本机'],
    temporary: ['เก็บได้เฉพาะหน้านี้', '仅本页有效，无法保存到本机'],
    guest: ['โหมดฝึกเท่านั้น · แตะเพื่อเชื่อมต่อ LINE', '当前仅本机练习 · 点此重连 LINE'],
    scope: ['กรุณาอนุญาตข้อมูล LINE · แตะเพื่อเชื่อมต่อใหม่', '请授权 LINE 资料 · 点此重新连接'],
    refresh: ['หน้านี้บันทึกไม่ได้ หากเปิดใหม่จะเสียความคืบหน้า ต้องการเปิดใหม่ไหม', '当前无法保存，重新连接会丢失本页进度。仍要重新连接吗？'],
    next: ['ไปข้อ {n}', '继续第 {n} 句'],
    play: ['ฟัง', '播放'], stop: ['หยุด', '停止'], done: ['ฟังแล้ว', '已听完'],
    fallback: ['ข้อ {n} ใช้เสียงหลักแทนเสียง B', '第 {n} 句的 B 音轨不可用，已切回 A 轨'],
    blocked: ['แตะอีกครั้งเพื่อเล่นข้อ {n}', '手机暂停了声音，请再点第 {n} 句'],
    timeout: ['ข้อ {n} โหลดนานเกินไป', '第 {n} 句加载超时，请检查网络'],
    audioError: ['เล่นข้อ {n} ไม่ได้ โปรดลองอีกครั้ง', '第 {n} 句播放失败，请检查网络或音频文件'],
    interrupted: ['ข้อ {n} หยุดเล่นก่อนจบ', '第 {n} 句播放中断，还没计分'],
    retry: ['ลองอีกครั้ง', '重试'],
    win: ['ฟังครบทุกประโยคแล้ว!', '恭喜通关！'],
    review: ['ทบทวนบทเรียน', '返回复习'],
    retryUpload: ['ส่งอีกครั้ง', '重新提交'],
    returnLine: ['กลับไปที่ LINE', '返回 LINE'],
    waiting: ['รอส่งผลการเรียน', '通关记录待提交'],
    sending: ['กำลังส่งผลการเรียน…', '正在提交通关记录…'],
    sent: ['ส่งผลการเรียนแล้ว', '通关记录已提交'],
    offline: ['ยังไม่ได้ส่ง เมื่อออนไลน์จะลองอีกครั้ง', '网络已断开，联网后自动重试'],
    uncertain: ['ยังไม่ได้รับการยืนยัน ส่งซ้ำได้โดยไม่บันทึกซ้ำ', '还没有收到确认，可以安全重试'],
    failed: ['ยังส่งไม่ได้ ลองอีกครั้งหรือติดต่อครู', '提交未成功，请重试或联系老师检查服务端'],
    login: ['กรุณาเปิดบทเรียนใน LINE และอนุญาตข้อมูลก่อนส่ง', '无法提交，请从 LINE 打开并允许读取资料'],
    guestResult: ['ฝึกในโหมดผู้เยี่ยมชม ไม่มีการส่งผล', '访客练习，未提交到老师端'],
    savedHint: ['เก็บความคืบหน้าในเครื่องแล้ว', '已保留本机进度'],
    noStorage: ['ห้ามปิดหน้านี้ก่อนส่งสำเร็จ', '本机无法保存，提交前请勿关闭'],
};
let zh = false;
function t(key, n) { return copy[key][zh ? 1 : 0].replace('{n}', String(n)); }

const state = {
    learned: new Set(), finishedAt: 0, sent: false,
    key: '', canSave: true, who: 'joining',
    sub: '', name: '', avatar: '', inClient: false, canSend: false
};
let sync = 'waiting';
let sending = false;
let active = null;
let notice = null;
let noticeTimer;
let dialogOrigin;

// 练习模式、筛选、收藏与听完进度相互独立。只有主录音 ended 可以改变分数。
const view = {
    mode: 'th', filter: 'all', pinyin: false, stars: new Set(),
    revealed: null, held: null, previousAll: null,
    prefsChanged: false, pendingStars: new Set(), prefsError: false
};
const topics = [
    ['ทักทาย', '问候'], ['แนะนำตัว', '自我介绍'],
    ['นัดหมายและวันที่', '约见与日期'], ['ครอบครัวและเวลา', '家庭与时间'],
    ['ชีวิตประจำวันและที่พัก', '日常与住处'], ['ถามทาง', '问路'],
    ['ซื้อของ', '买东西'], ['ซื้อเสื้อผ้าและขึ้นรถ', '买衣服与乘车'],
    ['เดินทางและแลกเงิน', '出行与换钱'], ['ไปรษณีย์และโทรศัพท์', '邮局与电话']
];
const chapters = topics.map((labels, i) => ({
    number: i + 1, labels, ids: [...ids].slice(i * 10, i * 10 + 10)
}));
function chapterFor(id) { return chapters[Math.floor((id - 1) / 10)]; }
function chapterCount(chapter) { return chapter.ids.filter(id => state.learned.has(id)).length; }
function finished() { return ids.size > 0 && state.learned.size === ids.size; }
function firstUnheard() { return [...ids].find(id => !state.learned.has(id)); }
function node(tag, className, text) {
    const elem = document.createElement(tag);
    elem.className = className;
    if (text !== undefined) elem.textContent = text;
    return elem;
}
function renderList() {
    const fragment = document.createDocumentFragment();
    const choices = document.createDocumentFragment();
    const byId = new Map(sentences.map(s => [s.id, s]));
    for (const group of chapters) {
        const range = group.ids[0] + '–' + group.ids[group.ids.length - 1];
        group.heading = node('li', 'section-head');
        group.heading.id = 'group-' + group.number;
        const title = node('span', 'section-title');
        group.numberText = node('span', 'range');
        group.topic = node('span', 'topic');
        group.meter = node('span', 'meter');
        title.appendChild(group.numberText);
        title.appendChild(group.topic);
        group.heading.appendChild(title);
        group.heading.appendChild(group.meter);
        fragment.appendChild(group.heading);
        const option = node('button', 'chapter-option');
        group.option = option;
        option.id = 'choose-' + group.number;
        option.type = 'button';
        option.appendChild(node('span', 'range', range));
        group.choiceTopic = node('span','topic');
        group.choiceMeter = node('span','meter');
        option.appendChild(group.choiceTopic);
        option.appendChild(group.choiceMeter);
        option.onclick = () => jumpToChapter(group);
        choices.appendChild(option);
        for (const id of group.ids) {
            const s = byId.get(id);
            const row = $('row').content.cloneNode(true);
            const wrap = row.querySelector('.card');
            const card = row.querySelector('.sentence-item');
            const label = row.querySelector('.text-content');
            const star = row.querySelector('.favorite');
            const reveal = row.querySelector('.reveal');
            const chinese = row.querySelector('.zh-text');
            const thai = row.querySelector('.th-text');
            const phonetic = row.querySelector('.py-text');
            const wave = row.querySelector('.blind-wave');
            const revealLabel = reveal.querySelector('span');
            card.id = 'item-' + id;
            wrap.id = 'row-' + id;
            star.id = 'star-' + id;
            reveal.id = 'answer-' + id;
            label.id = 'content-' + id;
            reveal.setAttribute('aria-controls', label.id);
            row.querySelector('.sentence-no').textContent = String(id).padStart(2, '0');
            chinese.textContent = s.zh;
            thai.textContent = thDisplay[id] || s.th;
            phonetic.textContent = pinyin[id];
            card.addEventListener('click', () => togglePlay(id));
            star.onclick = () => markStar(id);
            reveal.onclick = () => toggleAnswer(id);
            cards.set(id, { card, wrap, star, reveal, revealLabel, chinese, thai, phonetic, wave, s });
            fragment.appendChild(row);
        }
    }
    $('list').replaceChildren(fragment);
    $('chapterChoices').replaceChildren(choices);
    $('total').textContent = '/' + ids.size;
}

function allowed(id) {
    if (view.filter === 'stars') return view.stars.has(id);
    if (view.filter === 'todo') return !state.learned.has(id) || view.held === id;
    return true;
}
function paintCard(id) {
    const { card, wrap, star, reveal, revealLabel, chinese, thai, phonetic, wave, s } = cards.get(id);
    const blind = view.mode === 'listen';
    const open = blind && view.revealed === id;
    const concealed = blind && !open;
    const playing = active?.id === id;
    const heard = state.learned.has(id);
    const saved = view.stars.has(id);
    wrap.hidden = !allowed(id);
    wrap.classList.toggle('is-open', open);
    wrap.classList.toggle('playing-now', playing);
    wrap.classList.toggle('has-learned', heard);
    card.classList.toggle('playing-now', playing);
    card.classList.toggle('has-learned', heard);
    chinese.hidden = !(open || view.mode === 'zh');
    thai.hidden = !(open || view.mode === 'th');
    phonetic.hidden = !view.pinyin || concealed;
    wave.hidden = !concealed;
    reveal.hidden = !blind;
    revealLabel.textContent = t(open ? 'hide' : 'reveal');
    reveal.setAttribute('aria-expanded', String(open));
    reveal.setAttribute('aria-label', revealLabel.textContent + ' ' + id);
    star.setAttribute('aria-pressed', String(saved));
    star.setAttribute('aria-label', t(saved ? 'removeStar' : 'addStar', id));
    // 盲听时读屏提示也不含原文或拼音。
    const spoken = [String(id), t(playing ? 'stop' : 'play')];
    if (!chinese.hidden) spoken.push(s.zh);
    if (!phonetic.hidden) spoken.push(pinyin[id]);
    if (!thai.hidden) spoken.push(thai.textContent);
    if (heard) spoken.push(t('done'));
    card.setAttribute('aria-label', spoken.join(' · '));
}
function drawGroups() {
    let any = false;
    for (const g of chapters) {
        const groupDone = chapterCount(g);
        const full = groupDone === g.ids.length;
        const shown = g.ids.filter(allowed);
        g.heading.hidden = !shown.length;
        any ||= !!shown.length;
        g.numberText.textContent = t('chapter', g.number);
        const label = g.labels[zh ? 1 : 0];
        g.topic.textContent = label;
        g.choiceTopic.textContent = label;
        g.option.setAttribute('aria-label', [g.numberText.textContent, label, groupDone + '/' + g.ids.length].join(' '));
        g.heading.classList.toggle('cleared', full);
        g.option.classList.toggle('cleared', full);
        const text = (full ? '✓ ' : '') + groupDone + '/' + g.ids.length;
        g.choiceMeter.textContent = text;
        g.meter.textContent = view.filter === 'all' ? text :
            (shown.length === 1 && shown[0] === view.held ? t('lastHeard') : '');
    }
    $('empty').hidden = any;
    if (!any) {
        const review = view.filter === 'stars';
        $('emptyTitle').textContent = t(review ? 'blankStars' : 'allDone');
        $('emptyHelp').textContent = t(review ? 'blankHelp' : 'allDoneHelp');
        $('emptyIcon').setAttribute('href', review ? '#star' : '#tick');
    }
    for (const key of ['all','todo','stars']) {
        $(key + 'Btn').setAttribute('aria-pressed', String(view.filter === key));
    }
    $('todoCount').textContent = ids.size - state.learned.size;
    $('starCount').textContent = view.stars.size;
}

function drawProgress() {
    const count = state.learned.size;
    $('count').textContent = count;
    $('progressBar').style.width = (ids.size ? count * 100 / ids.size : 0) + '%';
    const local = state.who === 'joining' ? 'joining' : !state.canSave ? 'temporary' :
        view.prefsError ? 'prefsError' : count ? 'local' : 'initial';
    $('localState').textContent = t(local);
    $('localState').classList.toggle('warn', !state.canSave || view.prefsError);
    $('jump').hidden = !count || finished();
    if (!$('jump').hidden) $('jumpText').textContent = t('next', firstUnheard());
    $('shareNote').hidden = !state.canSend || finished();
    $('identityBar').hidden = state.who === 'joining' || state.canSend;
    $('identityText').textContent = t(state.who === 'guest' ? 'guest' : 'scope');
    $('blindHint').hidden = view.mode !== 'listen';
    $('pinyinBtn').setAttribute('aria-checked', String(view.pinyin));
    drawGroups();
    drawResult();
}
function redraw() {
    for (const id of ids) paintCard(id);
    drawProgress();
}
function updateHeaderHeight() {
    document.documentElement.style.setProperty('--header', $('lessonHeader').offsetHeight + 'px');
}
function firstVisible() {
    const top = Math.max(0, $('lessonHeader').getBoundingClientRect().bottom);
    for (const [id, item] of cards) {
        if (!item.wrap.hidden && item.wrap.getBoundingClientRect().bottom > top) return id;
    }
    return null;
}
function keepPosition(change, anchor) {
    const id = anchor || (window.scrollY > 0 ? firstVisible() : null);
    const row = cards.get(id)?.wrap;
    const before = row?.getBoundingClientRect().top;
    change();
    if (row && !row.hidden && window.scrollY > 0) {
        const offset = row.getBoundingClientRect().top - before;
        if (offset) window.scrollBy(0, offset);
    }
}
function clearAnswer() {
    view.held = null;
    view.revealed = null;
}
function changeMode(mode) {
    keepPosition(() => {
        if (view.mode !== mode) {
            view.revealed = null;
            if (active?.id !== view.held) view.held = null;
        }
        view.mode = mode;
        if (mode !== 'listen') zh = mode === 'zh';
        document.documentElement.lang = zh ? 'zh-CN' : 'th';
        for (const m of ['th','zh','listen']) $(m + 'Btn').setAttribute('aria-pressed', String(m === mode));
        for (const n of document.querySelectorAll('[data-text]')) n.textContent = t(n.dataset.text);
        if (notice) $('noticeText').textContent = t(notice.key, notice.id);
        redraw();
        if (active && !allowed(active.id)) suspend();
        updateHeaderHeight();
    });
}
function selectFilter(next, goTop = true) {
    if (view.filter === 'all' && next !== 'all') view.previousAll = window.scrollY > 0 ? firstVisible() : null;
    suspend();
    hideNotice();
    clearAnswer();
    view.filter = next;
    redraw();
    if (!goTop) return;
    if (next === 'all' && view.previousAll && cards.has(view.previousAll)) {
        cards.get(view.previousAll).card.scrollIntoView({ block:'start' });
        view.previousAll = null;
    } else window.scrollTo(0, 0);
}
function jumpToChapter(group) {
    closePanel($('chapterDialog'));
    selectFilter('all', false);
    view.previousAll = null;
    group.heading.scrollIntoView({block:'start'});
    cards.get(group.ids[0]).card.focus({preventScroll:true});
}
function toggleAnswer(id) {
    if (view.mode !== 'listen' || !allowed(id)) return;
    keepPosition(() => {
        const previous = view.revealed;
        view.revealed = previous === id ? null : id;
        if (previous && previous !== id) paintCard(previous);
        paintCard(id);
    }, id);
}
function prepareCardPlay(id) {
    // “未听”中暂留刚听完的盲听题，便于核对答案。开始下一题时移走上一题。
    if (view.mode !== 'listen' && !view.held) return;
    const old = [view.held, view.revealed].filter(n => n && n !== id);
    if (!old.length) return;
    keepPosition(() => {
        if (view.held !== id) view.held = null;
        if (view.revealed !== id) view.revealed = null;
        for (const previous of old) paintCard(previous);
        drawGroups();
    }, id);
}

// 与 V1.1 的进度分开存储，收藏和拼音偏好不会发送给服务器。
function prefsKey() { return state.key + ':study:2'; }
function syncPrefs() {
    if (!state.key) return;
    try {
        let previous;
        const raw = localStorage.getItem(prefsKey());
        try { if (raw) previous = JSON.parse(raw); } catch { /* 跳过坏记录 */ }
        const saved = previous?.v === 2 && Array.isArray(previous.stars) ? previous.stars : [];
        const merged = new Set(saved.filter(id => ids.has(id)));
        for (const id of view.pendingStars) {
            if (view.stars.has(id)) merged.add(id);
            else merged.delete(id);
        }
        view.stars = merged;
        if (!view.prefsChanged) view.pinyin = previous?.v === 2 && previous.pinyin === true;
        if (view.pendingStars.size || view.prefsChanged) {
            localStorage.setItem(prefsKey(), JSON.stringify({
                v:2, stars:[...view.stars].sort((a,b) => a-b), pinyin:view.pinyin
            }));
            view.pendingStars.clear();
            view.prefsChanged = false;
        }
        view.prefsError = false;
    } catch { view.prefsError = true; }
    if (active && !allowed(active.id)) suspend();
}
function markStar(id) {
    if (view.stars.has(id)) view.stars.delete(id);
    else view.stars.add(id);
    view.pendingStars.add(id);
    syncPrefs();
    if (!allowed(id)) {
        if (active?.id === id) suspend();
        if (view.revealed === id) view.revealed = null;
    }
    redraw();
    // 收藏只改变星标，正常点读不中断，也不覆盖音频报错提示。
    if (!allowed(id)) {
        const next = [...ids].find(i => i > id && allowed(i)) ?? [...ids].reverse().find(allowed);
        (next ? cards.get(next).star : $('showAll')).focus({preventScroll:true});
    }
}
function togglePinyin() {
    keepPosition(() => {
        view.pinyin = !view.pinyin;
        view.prefsChanged = true;
        syncPrefs();
        redraw();
    });
}

function openChapterDialog() {
    const picker = $('chapterDialog');
    if (picker.open) return;
    suspend();
    hideNotice();
    if (typeof picker.showModal === 'function') picker.showModal();
    else {
        picker.setAttribute('open', '');
        picker.dataset.fallback = 'true';
        $('closeChapters').focus();
    }
}
function closePanel(panel) {
    if (typeof panel.close === 'function') panel.close();
    else {
        panel.removeAttribute('open');
        delete panel.dataset.fallback;
        $('chaptersBtn').focus();
    }
}

function hideNotice() {
    clearTimeout(noticeTimer);
    $('notice').hidden = true;
    notice = null;
}
function notify(key, id, canRetry = true) {
    hideNotice();
    notice = { key, id };
    $('noticeText').textContent = t(key, id);
    $('audioRetry').hidden = !canRetry;
    $('notice').classList.toggle('reward', key === 'cleared');
    $('notice').hidden = false;
    if (!canRetry) noticeTimer = setTimeout(hideNotice, 3400);
}

// 每次播放独立持有一个音频元素。旧请求的 error、ended、Promise 回调不能操作新请求。
const unavailableB = new Map();
let last = null;
let effect = null;
function stopEffect() {
    const previous = effect;
    effect = null;
    if (previous) previous.pause();
}
function playEffect(sound) {
    // 反馈音效可被浏览器拒绝，绝不参与计分、解锁或通关提交。
    try {
        stopEffect();
        const fx = new Audio('audio/yinxiao-' + sound + '.mp3');
        effect = fx;
        const release = () => { if (effect === fx) effect = null; };
        fx.onended = fx.onerror = release;
        Promise.resolve(fx.play()).catch(release);
    } catch { effect = null; }
}

function cancelAudio() {
    if (!active) return;
    const { id, audio, timer } = active;
    active = null;
    clearTimeout(timer);
    audio.onended = audio.onerror = audio.onpause = audio.ontimeupdate = null;
    try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
    } catch { /* 已清理事件和定时器 */ }
    paintCard(id);
}

function togglePlay(id) {
    hideNotice();
    stopEffect();
    if (active?.id === id) {
        cancelAudio();
        last = null;
        return;
    }
    cancelAudio();
    prepareCardPlay(id);
    if (last?.id !== id) last = null;
    const useB = last?.track === 'A' && (unavailableB.get(id) || 0) <= Date.now();
    startAudio(id, useB ? 'B' : 'A');
}

function startAudio(id, track) {
    const audio = new Audio();
    const task = { audio, id, timer: 0 };
    active = task;
    paintCard(id);
    const fail = reason => {
        if (active !== task) return;
        cancelAudio();
        last = null;
        // 拒绝自动播放或被系统中断时，等待下一次手势。仅 B 轨加载失败才回退一次。
        if (track === 'B' && !['blocked', 'interrupted'].includes(reason)) {
            // 不用单次错误断定文件永久缺失。弱网恢复或换文件后仍有机会重试 B。
            unavailableB.set(id, Date.now() + (reason === 'unsupported' ? 300000 : 60000));
            notify('fallback', id, false);
            startAudio(id, 'A');
            return;
        }
        notify(reason === 'unsupported' ? 'audioError' : reason, id);
    };
    function watchdog() {
        clearTimeout(task.timer);
        task.timer = setTimeout(() => fail('timeout'), CONFIG.audioTimeout);
    }
    let previousTime = 0;
    audio.ontimeupdate = () => {
        if (active !== task || audio.currentTime <= previousTime) return;
        previousTime = audio.currentTime;
        watchdog();
    };
    audio.onpause = () => { if (!audio.ended && !audio.error) fail('interrupted'); };
    audio.onerror = () => fail(audio.error?.code === 4 ? 'unsupported' : 'audioError');
    audio.onended = () => {
        if (active !== task) return;
        cancelAudio();
        last = { id, track };
        completeSentence(id);
    };
    const rejected = error => {
        if (error?.name === 'NotAllowedError') fail('blocked');
        else if (error?.name === 'AbortError') fail('interrupted');
        else fail(error?.name === 'NotSupportedError' ? 'unsupported' : 'audioError');
    };
    watchdog();
    try {
        audio.src = 'audio/' + id + (track === 'B' ? '-b' : '') + '.mp3';
        Promise.resolve(audio.play()).catch(rejected);
    } catch (error) { rejected(error); }
}

// 本地只保留句子编号、完成时间和服务器确认状态。按 LIFF、作业和账号分开保存。
function readSaved() {
    if (!state.key) return null;
    try {
        const raw = localStorage.getItem(state.key);
        if (!raw) return null;
        const record = JSON.parse(raw);
        if (record?.v !== 1 || !Array.isArray(record.ids)) return null;
        const valid = new Set(record.ids.filter(id => ids.has(id)));
        const all = valid.size === ids.size;
        return {
            ids: valid,
            finishedAt: all && Number.isSafeInteger(record.finishedAt) && record.finishedAt > 0 &&
                record.finishedAt <= Date.now() ? record.finishedAt : 0,
            sent: all && record.sent === true && state.who === 'line'
        };
    } catch { return null; }
}
function mergeSaved(record) {
    if (!record) return;
    for (const id of record.ids) {
        if (state.learned.has(id)) continue;
        state.learned.add(id);
        paintCard(id);
    }
    if (record.finishedAt && (!state.finishedAt || record.finishedAt < state.finishedAt)) {
        state.finishedAt = record.finishedAt;
    }
    if (record.sent) state.sent = true;
}
function saveProgress() {
    if (!state.key) return;
    mergeSaved(readSaved());
    if (finished() && !state.finishedAt) state.finishedAt = Date.now();
    try {
        localStorage.setItem(state.key, JSON.stringify({
            v: 1, ids: [...state.learned], finishedAt: state.finishedAt, sent: state.sent
        }));
        state.canSave = true;
    } catch {
        state.canSave = false; // 隐私模式、空间不足等情况仍可点读及提交
    }
}
function completeSentence(id) {
    const first = !state.learned.has(id);
    if (!first) { playEffect('bubble'); return; }
    const group = chapterFor(id);
    if (view.filter === 'todo' && view.mode === 'listen') view.held = id;
    const hadFocus = document.activeElement === cards.get(id).card;
    state.learned.add(id);
    paintCard(id);
    saveProgress();
    drawProgress();
    if (finished()) {
        hideNotice();
        // 先落盘，自动提交。关闭弹窗、复习和反馈音效都不触发写库。
        requestUpload();
        showResult();
        playEffect('win');
    } else {
        playEffect('ding');
        if (chapterCount(group) === group.ids.length) notify('cleared', group.number, false);
        if (hadFocus && !allowed(id)) {
            const next = [...ids].find(i => i > id && allowed(i)) ?? firstUnheard();
            if (next) cards.get(next).card.focus({preventScroll:true});
        }
    }
}

function drawResult() {
    $('summary').hidden = !finished();
    if (!finished()) return;
    const result = state.sent ? 'sent' : state.who === 'guest' ? 'guestResult' :
        state.who === 'joining' ? 'joining' : !state.canSend ? 'login' : sync;
    const warn = !['sent', 'sending', 'joining'].includes(result);
    $('summary').classList.toggle('warn', warn);
    $('summary').textContent = t(warn ? 'resend' : 'receipt');
    $('summary').setAttribute('aria-label', t(result) + ' · ' + $('summary').textContent);
    $('winOther').textContent = copy.win[zh ? 0 : 1];
    $('winOther').lang = zh ? 'th' : 'zh-CN';
    $('reviewStars').hidden = !view.stars.size;
    $('reviewStars').textContent = t('reviewCount', view.stars.size);
    $('finalScore').textContent = ids.size + ' / ' + ids.size;
    $('userName').textContent = state.name;
    if (state.avatar && $('userImg').getAttribute('src') !== state.avatar) {
        $('userImg').src = state.avatar;
    }
    if (state.finishedAt) {
        const date = new Date(state.finishedAt);
        $('displayTime').dateTime = date.toISOString();
        $('displayTime').textContent = date.toLocaleString(zh ? 'zh-CN' : 'th-TH', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    }
    const hint = state.sent || state.who === 'joining' ? '' :
        '\n' + t(state.canSave ? 'savedHint' : 'noStorage');
    $('syncState').textContent = t(result) + hint;
    $('syncState').classList.toggle('warn', warn);
    $('retryUpload').hidden = state.sent || sending || !state.canSend;
    $('retryUpload').disabled = sending;
    $('returnLine').hidden = !state.sent || !state.inClient;
}
function showResult() {
    if (dialog.open) return;
    cancelAudio();
    stopEffect();
    hideNotice();
    drawResult();
    dialogOrigin = document.activeElement;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else {
        dialog.setAttribute('open', '');
        dialog.dataset.fallback = 'true';
        $('review').focus();
    }
}
function closeResult() {
    if (typeof dialog.close === 'function') dialog.close();
    else {
        dialog.removeAttribute('open');
        delete dialog.dataset.fallback;
        dialogOrigin?.focus();
    }
}

function within(promise, ms) {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
function loadSdk() {
    if (window.liff) return Promise.resolve(window.liff);
    return new Promise((resolve, reject) => {
        const tag = document.createElement('script');
        tag.src = 'https://static.line-scdn.net/liff/edge/2/sdk.js';
        tag.async = true;
        tag.onload = () => window.liff ? resolve(window.liff) : reject(new Error('sdk'));
        tag.onerror = () => reject(new Error('sdk'));
        document.head.appendChild(tag);
    });
}
async function localHash(subject) {
    const bytes = new TextEncoder().encode(CONFIG.liffId + '|' + subject);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, '0')).join('');
}
function claims(sdk) {
    try { return sdk.getDecodedIDToken?.() || {}; } catch { return {}; }
}
function tokenForSession() {
    try {
        const sdk = window.liff;
        if (!state.sub || !sdk?.isLoggedIn() || claims(sdk).sub !== state.sub) return '';
        return sdk.getIDToken?.() || '';
    } catch { return ''; }
}
async function getIdentity() {
    const sdk = await loadSdk();
    await sdk.init({ liffId: CONFIG.liffId });
    if (!sdk.isLoggedIn()) return null;
    const { sub, name, picture } = claims(sdk);
    // 本地显示资料。没有 openid 时，仍尽量按账号保留点读进度。
    let profile;
    if (!sub || !name) {
        try { profile = await within(sdk.getProfile(), 3000); } catch { /* 无 profile 授权 */ }
    }
    const user = sub || profile?.userId;
    if (!user) return null;
    const avatar = picture || profile?.pictureUrl || '';
    return {
        sub: user, name: name || profile?.displayName || '',
        avatar: /^https:\/\//i.test(avatar) ? avatar : '',
        inClient: !!sdk.isInClient?.(),
        hash: await localHash(user)
    };
}
async function connect() {
    let profile = null;
    try { profile = await within(getIdentity(), 12000); } catch { /* 离线或 SDK 故障 */ }
    const prefix = ['sdu', CONFIG.liffId, CONFIG.assignment].join(':') + ':';
    state.who = profile ? 'line' : 'guest';
    if (profile) {
        state.sub = profile.sub;
        state.name = profile.name;
        state.avatar = profile.avatar;
        state.inClient = profile.inClient;
        state.canSend = !!(tokenForSession() && claims(window.liff).name);
    }
    state.key = prefix + (profile?.hash || 'guest');
    // 连接期间已听完的句子只并入本次身份。历史访客记录绝不并入某个 LINE 账号。
    const hadNew = state.learned.size > 0 && !finished();
    const stored = readSaved();
    saveProgress();
    syncPrefs();
    redraw();
    if (finished()) {
        requestUpload();
        if (hadNew && stored?.ids.size !== ids.size && !dialog.open) showResult();
    }
}

// 服务端以已验证的 LINE 用户和作业编号为准。浏览器只提交本次有效的 ID token 和题号。
async function sendReceipt() {
    mergeSaved(readSaved());
    if (state.sent) return;
    const idToken = tokenForSession();
    if (!idToken) { state.canSend = false; sync = 'login'; return; }
    if (navigator.onLine === false) { sync = 'offline'; return; }
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), CONFIG.uploadTimeout);
    try {
        const response = await fetch(CONFIG.supabaseUrl + '/functions/v1/submit-lesson', {
            method: 'POST',
            cache: 'no-store',
            redirect: 'error',
            signal: controller.signal,
            keepalive: true,
            headers: {
                'Content-Type': 'application/json',
                apikey: CONFIG.anonKey,
                Authorization: 'Bearer ' + CONFIG.anonKey
            },
            body: JSON.stringify({ idToken, assignment: CONFIG.assignment, ids: [...state.learned] })
        });
        const result = await response.json().catch(() => null);
        if (response.ok && result?.ok === true && result.assignment === CONFIG.assignment &&
            ['created', 'duplicate'].includes(result.receipt)) {
            state.sent = true;
            sync = 'sent';
            saveProgress();
        } else if (result?.error === 'line_auth') {
            state.canSend = false;
            sync = 'login';
        } else {
            sync = response.ok ? 'uncertain' : 'failed';
        }
    } catch {
        sync = navigator.onLine === false ? 'offline' : 'uncertain';
    } finally {
        clearTimeout(deadline);
    }
}
async function requestUpload() {
    if (!finished() || sending || state.sent || !state.canSend) return;
    sending = true;
    sync = 'sending';
    drawResult();
    try {
        // 支持 Web Locks 的浏览器可节省重复请求。真正的去重由数据库的唯一键保证。
        if (navigator.locks?.request) {
            // 个别 WebView 存在接口却不允许加锁。那时仍可依靠服务端的事务提交。
            let acquired = false;
            try {
                await navigator.locks.request('submit:' + state.key, async () => {
                    acquired = true;
                    await sendReceipt();
                });
            } catch (error) {
                if (acquired) throw error;
                await sendReceipt();
            }
        } else {
            await sendReceipt();
        }
    } catch {
        sync = 'uncertain';
    } finally {
        sending = false;
        drawProgress();
    }
}

for (const mode of ['th','zh','listen']) $(mode + 'Btn').onclick = () => changeMode(mode);
for (const filter of ['all','todo','stars']) $(filter + 'Btn').onclick = () => selectFilter(filter);
$('showAll').onclick = () => selectFilter('all');
$('pinyinBtn').onclick = togglePinyin;
$('chaptersBtn').onclick = openChapterDialog;
$('closeChapters').onclick = () => closePanel($('chapterDialog'));
$('reviewStars').onclick = () => { closeResult(); selectFilter('stars'); };
$('jump').onclick = () => {
    const id = firstUnheard();
    if (!id) return;
    if (view.filter !== 'all') selectFilter('all', false);
    const {card} = cards.get(id);
    card.focus({ preventScroll:true });
    card.scrollIntoView({ block:'start' });
};
$('review').onclick = () => {
    closeResult();
    if (view.filter === 'todo') selectFilter('all');
};
$('audioRetry').onclick = () => { if (notice) togglePlay(notice.id); };
$('dismiss').onclick = hideNotice;
$('summary').onclick = showResult;
$('userImg').onload = () => { $('userImg').hidden = false; $('medal').hidden = true; };
$('userImg').onerror = () => { $('userImg').hidden = true; $('medal').hidden = false; };
$('retryUpload').onclick = requestUpload;
$('identityBtn').onclick = () => {
    if (state.canSave || !state.learned.size || window.confirm(t('refresh'))) location.reload();
};
$('returnLine').onclick = () => {
    if (!state.sent || !state.inClient) return;
    closeResult();
    try { window.liff.closeWindow(); } catch { /* 外部浏览器仍可复习 */ }
};
window.addEventListener('storage', event => {
    if (!state.key) return;
    if (event.key === prefsKey()) {
        syncPrefs();
        redraw();
        return;
    }
    if (event.key !== state.key) return;
    const other = readSaved();
    if (!other) return;
    mergeSaved(other);
    if (active && !allowed(active.id)) suspend();
    if (state.learned.size > other.ids.size || (state.sent && !other.sent)) saveProgress();
    drawProgress();
    if (finished() && !state.sent && other.ids.size !== ids.size) requestUpload();
});
function suspend() {
    cancelAudio();
    stopEffect();
    last = null;
}
window.addEventListener('pagehide', suspend);
document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
    else requestUpload();
});
window.addEventListener('online', requestUpload);
window.addEventListener('pageshow', event => { if (event.persisted) requestUpload(); });
window.addEventListener('resize', updateHeaderHeight);
if (window.ResizeObserver) new ResizeObserver(updateHeaderHeight).observe($('lessonHeader'));

renderList();
changeMode('th');
connect();
})();
