window.AnimalBoard = window.AnimalBoard || {};

(function (ns) {
  const EXTRA_SVGS = {
    car: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="96" rx="42" ry="7" fill="rgba(0,0,0,0.08)"/><path d="M26 62 L38 40 L82 40 L94 62 Z" fill="#60A5FA" stroke="#1E3A8A" stroke-width="2.5" stroke-linejoin="round"/><rect x="16" y="60" width="88" height="24" rx="10" fill="#EF4444" stroke="#7F1D1D" stroke-width="2.5"/><circle cx="36" cy="84" r="10" fill="#1F2937" stroke="#000" stroke-width="2"/><circle cx="36" cy="84" r="4" fill="#E5E7EB"/><circle cx="84" cy="84" r="10" fill="#1F2937" stroke="#000" stroke-width="2"/><circle cx="84" cy="84" r="4" fill="#E5E7EB"/></svg>`,
    apple: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="105" rx="28" ry="6" fill="rgba(0,0,0,0.08)"/><path d="M60 35 Q62 20 68 18" fill="none" stroke="#78350F" stroke-width="4" stroke-linecap="round"/><ellipse cx="72" cy="24" rx="11" ry="6" transform="rotate(-20 72 24)" fill="#22C55E" stroke="#14532D" stroke-width="2"/><path d="M60 38 C40 30 24 48 28 70 C32 92 48 100 60 95 C72 100 88 92 92 70 C96 48 80 30 60 38 Z" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/><ellipse cx="43" cy="54" rx="4" ry="8" transform="rotate(20 43 54)" fill="rgba(255,255,255,0.45)"/></svg>`,
    house: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="104" rx="40" ry="6" fill="rgba(0,0,0,0.08)"/><rect x="26" y="54" width="68" height="44" rx="4" fill="#FEF3C7" stroke="#78350F" stroke-width="2.5"/><polygon points="16,58 60,20 104,58" fill="#EF4444" stroke="#7F1D1D" stroke-width="2.5" stroke-linejoin="round"/><rect x="50" y="68" width="20" height="30" rx="2" fill="#92400E" stroke="#451A03" stroke-width="2"/><rect x="33" y="64" width="12" height="12" fill="#7DD3FC" stroke="#0369A1" stroke-width="2"/><rect x="75" y="64" width="12" height="12" fill="#7DD3FC" stroke="#0369A1" stroke-width="2"/></svg>`,
    star: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="104" rx="28" ry="6" fill="rgba(0,0,0,0.08)"/><polygon points="60,16 73,44 104,48 81,69 87,99 60,84 33,99 39,69 16,48 47,44" fill="#FACC15" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/><circle cx="51" cy="56" r="3.2" fill="#1F2937"/><circle cx="69" cy="56" r="3.2" fill="#1F2937"/><path d="M53 66 Q60 72 67 66" fill="none" stroke="#92400E" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    banana: `<svg viewBox="0 0 120 120"><ellipse cx="60" cy="104" rx="30" ry="6" fill="rgba(0,0,0,0.08)"/><path d="M26 78 Q56 96 90 58 Q98 44 92 26 Q86 24 84 34 Q72 66 28 70 Q20 72 26 78 Z" fill="#FDE047" stroke="#A16207" stroke-width="2.5" stroke-linejoin="round"/><rect x="89" y="21" width="6" height="8" rx="2" fill="#78350F"/></svg>`
  };

  // All 57 animals from Google Animal Sounds + extra classic animals & objects
  const GOOGLE_57 = [
    { id: 'frog', cat: 'animal', th: 'กบ', en: 'Frog', imgUrl: 'assets/animals/frog.svg', anim: 'anim-bounce', sound: 'frog', color: '#DCFCE7' },
    { id: 'rabbit', cat: 'animal', th: 'กระต่าย', en: 'Rabbit', imgUrl: 'assets/animals/rabbit.svg', anim: 'anim-bounce', sound: 'rabbit', color: '#FCE7F3' },
    { id: 'moose', cat: 'animal', th: 'กวางมูส', en: 'Moose', imgUrl: 'assets/animals/moose.svg', anim: 'anim-stomp', sound: 'deer', color: '#FFEDD5' },
    { id: 'lizard', cat: 'animal', th: 'กิ้งก่า', en: 'Lizard', imgUrl: 'assets/animals/lizard.svg', anim: 'anim-slither', sound: 'lizard', color: '#DCFCE7' },
    { id: 'buffalo', cat: 'animal', th: 'ควาย', en: 'Buffalo', imgUrl: 'assets/animals/buffalo.webp', anim: 'anim-stomp', sound: 'buffalo', color: '#E2E8F0' },
    { id: 'bat', cat: 'animal', th: 'ค้างคาว', en: 'Bat', imgUrl: 'assets/animals/bat.webp', anim: 'anim-flap', sound: 'bat', color: '#E0E7FF' },
    { id: 'rattlesnake', cat: 'animal', th: 'งูหางกระดิ่ง', en: 'Rattlesnake', imgUrl: 'assets/animals/snake.webp', anim: 'anim-slither', sound: 'snake', color: '#D1FAE5' },
    { id: 'crocodile', cat: 'animal', th: 'จระเข้', en: 'Crocodile', imgUrl: 'assets/animals/crocodile.svg', anim: 'anim-slither', sound: 'crocodile', color: '#DCFCE7' },
    { id: 'yak', cat: 'animal', th: 'จามรี', en: 'Yak', imgUrl: 'assets/animals/yak.svg', anim: 'anim-stomp', sound: 'buffalo', color: '#FEF3C7' },
    { id: 'shark', cat: 'animal', th: 'ฉลาม', en: 'Shark', imgUrl: 'assets/animals/shark.svg', anim: 'anim-slither', sound: 'shark', color: '#DBEAFE' },
    { id: 'elephant', cat: 'animal', th: 'ช้าง', en: 'Elephant', imgUrl: 'assets/animals/elephant.svg', anim: 'anim-stomp', sound: 'elephant', color: '#E2E8F0' },
    { id: 'anteater', cat: 'animal', th: 'ตัวกินมด', en: 'Anteater', imgUrl: 'assets/animals/anteater.svg', anim: 'anim-wiggle', sound: 'lizard', color: '#FEF9C3' },
    { id: 'pigeon', cat: 'animal', th: 'นกพิราบ', en: 'Pigeon', imgUrl: 'assets/animals/pigeon.svg', anim: 'anim-flap', sound: 'bird', color: '#DBEAFE' },
    { id: 'owl', cat: 'animal', th: 'นกฮูก', en: 'Owl', imgUrl: 'assets/animals/owl.svg', anim: 'anim-wiggle', sound: 'owl', color: '#FFEDD5' },
    { id: 'parrot', cat: 'animal', th: 'นกแก้วเทาแอฟริกัน', en: 'African Grey Parrot', imgUrl: 'assets/animals/parrot.svg', anim: 'anim-flap', sound: 'bird', color: '#FCE7F3' },
    { id: 'robin', cat: 'animal', th: 'นกโรบิน', en: 'Robin', imgUrl: 'assets/animals/robin.svg', anim: 'anim-flap', sound: 'bird', color: '#DBEAFE' },
    { id: 'otter', cat: 'animal', th: 'นาก', en: 'Otter', imgUrl: 'assets/animals/otter.svg', anim: 'anim-bounce', sound: 'otter', color: '#FFEDD5' },
    { id: 'butterfly', cat: 'animal', th: 'ผีเสื้อ', en: 'Butterfly', imgUrl: 'assets/animals/butterfly.svg', anim: 'anim-flap', sound: 'butterfly', color: '#F3E8FF' },
    { id: 'bee', cat: 'animal', th: 'ผึ้ง', en: 'Bee', imgUrl: 'assets/animals/bee.svg', anim: 'anim-flap', sound: 'bee', color: '#FEF9C3' },
    { id: 'komodo', cat: 'animal', th: 'มังกรโคโมโด', en: 'Komodo Dragon', imgUrl: 'assets/animals/komodo.svg', anim: 'anim-slither', sound: 'crocodile', color: '#D1FAE5' },
    { id: 'horse', cat: 'animal', th: 'ม้า', en: 'Horse', imgUrl: 'assets/animals/horse.svg', anim: 'anim-bounce', sound: 'horse', color: '#FEF3C7' },
    { id: 'zebra', cat: 'animal', th: 'ม้าลาย', en: 'Zebra', imgUrl: 'assets/animals/zebra.svg', anim: 'anim-bounce', sound: 'horse', color: '#E2E8F0' },
    { id: 'giraffe', cat: 'animal', th: 'ยีราฟ', en: 'Giraffe', imgUrl: 'assets/animals/giraffe.svg', anim: 'anim-wiggle', sound: 'camel', color: '#FEF9C3' },
    { id: 'ape', cat: 'animal', th: 'ลิงไม่มีหาง', en: 'Ape', imgUrl: 'assets/animals/ape.svg', anim: 'anim-stomp', sound: 'ape', color: '#FFEDD5' },
    { id: 'cow', cat: 'animal', th: 'วัว', en: 'Cow', imgUrl: 'assets/animals/cow.webp', anim: 'anim-wiggle', sound: 'cow', color: '#FCE7F3' },
    { id: 'whale_humpback', cat: 'animal', th: 'วาฬหลังค่อม', en: 'Humpback Whale', imgUrl: 'assets/animals/whale_humpback.svg', anim: 'anim-slither', sound: 'whale', color: '#DBEAFE' },
    { id: 'whale_bowhead', cat: 'animal', th: 'วาฬหัวคันศร', en: 'Bowhead Whale', imgUrl: 'assets/animals/whale_bowhead.svg', anim: 'anim-slither', sound: 'whale', color: '#E0E7FF' },
    { id: 'lion', cat: 'animal', th: 'สิงโต', en: 'Lion', imgUrl: 'assets/animals/lion.svg', anim: 'anim-stomp', sound: 'lion', color: '#FFEDD5' },
    { id: 'dog', cat: 'animal', th: 'สุนัข', en: 'Dog', imgUrl: 'assets/animals/dog.webp', anim: 'anim-bounce', sound: 'dog', color: '#FEF3C7' },
    { id: 'swan', cat: 'animal', th: 'หงส์', en: 'Swan', imgUrl: 'assets/animals/swan.svg', anim: 'anim-wiggle', sound: 'duck', color: '#E0F2FE' },
    { id: 'mouse', cat: 'animal', th: 'หนู', en: 'Mouse', imgUrl: 'assets/animals/mouse.svg', anim: 'anim-bounce', sound: 'mouse', color: '#F1F5F9' },
    { id: 'guinea_pig', cat: 'animal', th: 'หนูตะเภา', en: 'Guinea Pig', imgUrl: 'assets/animals/guinea_pig.svg', anim: 'anim-wiggle', sound: 'mouse', color: '#FFEDD5' },
    { id: 'wolf', cat: 'animal', th: 'หมาป่า', en: 'Wolf', imgUrl: 'assets/animals/wolf.svg', anim: 'anim-wiggle', sound: 'wolf', color: '#E2E8F0' },
    { id: 'pig', cat: 'animal', th: 'หมู', en: 'Pig', imgUrl: 'assets/animals/pig.svg', anim: 'anim-bounce', sound: 'pig', color: '#FCE7F3' },
    { id: 'alpaca', cat: 'animal', th: 'อัลปากา', en: 'Alpaca', imgUrl: 'assets/animals/alpaca.svg', anim: 'anim-bounce', sound: 'sheep', color: '#FEF3C7' },
    { id: 'crow', cat: 'animal', th: 'อีกา', en: 'Crow', imgUrl: 'assets/animals/crow.svg', anim: 'anim-flap', sound: 'crow', color: '#E2E8F0' },
    { id: 'camel', cat: 'animal', th: 'อูฐ', en: 'Camel', imgUrl: 'assets/animals/camel.webp', anim: 'anim-wiggle', sound: 'camel', color: '#FEF9C3' },
    { id: 'hippo', cat: 'animal', th: 'ฮิปโปโปเตมัส', en: 'Hippopotamus', imgUrl: 'assets/animals/hippo.svg', anim: 'anim-stomp', sound: 'hippo', color: '#F3E8FF' },
    { id: 'duck', cat: 'animal', th: 'เป็ด', en: 'Duck', imgUrl: 'assets/animals/duck.svg', anim: 'anim-wiggle', sound: 'duck', color: '#FEF9C3' },
    { id: 'penguin', cat: 'animal', th: 'เพนกวิน', en: 'Penguin', imgUrl: 'assets/animals/penguin.svg', anim: 'anim-wiggle', sound: 'penguin', color: '#DBEAFE' },
    { id: 'ferret', cat: 'animal', th: 'เฟอร์เร็ต', en: 'Ferret', imgUrl: 'assets/animals/ferret.svg', anim: 'anim-slither', sound: 'mouse', color: '#FEF3C7' },
    { id: 'hedgehog', cat: 'animal', th: 'เม่น', en: 'Hedgehog', imgUrl: 'assets/animals/hedgehog.svg', anim: 'anim-bounce', sound: 'mouse', color: '#FFEDD5' },
    { id: 'tiger', cat: 'animal', th: 'เสือ', en: 'Tiger', imgUrl: 'assets/animals/tiger.svg', anim: 'anim-stomp', sound: 'tiger', color: '#FFEDD5' },
    { id: 'leopard', cat: 'animal', th: 'เสือดาว', en: 'Leopard', imgUrl: 'assets/animals/leopard.svg', anim: 'anim-bounce', sound: 'lion', color: '#FEF3C7' },
    { id: 'hawk', cat: 'animal', th: 'เหยี่ยว', en: 'Hawk', imgUrl: 'assets/animals/hawk.svg', anim: 'anim-flap', sound: 'hawk', color: '#E0E7FF' },
    { id: 'sheep', cat: 'animal', th: 'แกะ', en: 'Sheep', imgUrl: 'assets/animals/sheep.webp', anim: 'anim-bounce', sound: 'sheep', color: '#F3E8FF' },
    { id: 'panda', cat: 'animal', th: 'แพนด้า', en: 'Panda', imgUrl: 'assets/animals/panda.svg', anim: 'anim-wiggle', sound: 'bear', color: '#F1F5F9' },
    { id: 'scorpion', cat: 'animal', th: 'แมงป่อง', en: 'Scorpion', imgUrl: 'assets/animals/scorpion.svg', anim: 'anim-wiggle', sound: 'snake', color: '#FEE2E2' },
    { id: 'cat', cat: 'animal', th: 'แมว', en: 'Cat', imgUrl: 'assets/animals/cat.webp', anim: 'anim-wiggle', sound: 'cat', color: '#FFEDD5' },
    { id: 'raccoon', cat: 'animal', th: 'แรคคูน', en: 'Raccoon', imgUrl: 'assets/animals/raccoon.svg', anim: 'anim-wiggle', sound: 'cat', color: '#E2E8F0' },
    { id: 'rhino', cat: 'animal', th: 'แรด', en: 'Rhinoceros', imgUrl: 'assets/animals/rhino.webp', anim: 'anim-stomp', sound: 'rhino', color: '#E2E8F0' },
    { id: 'antelope', cat: 'animal', th: 'แอนทิโลป', en: 'Antelope', imgUrl: 'assets/animals/antelope.svg', anim: 'anim-bounce', sound: 'deer', color: '#FEF3C7' },
    { id: 'chicken', cat: 'animal', th: 'ไก่', en: 'Chicken', imgUrl: 'assets/animals/chicken.svg', anim: 'anim-bounce', sound: 'chicken', color: '#FEF9C3' },
    { id: 'turkey', cat: 'animal', th: 'ไก่งวง', en: 'Turkey', imgUrl: 'assets/animals/turkey.svg', anim: 'anim-wiggle', sound: 'turkey', color: '#FFEDD5' },
    { id: 'rooster', cat: 'animal', th: 'ไก่ตัวผู้', en: 'Rooster', imgUrl: 'assets/animals/rooster.svg', anim: 'anim-bounce', sound: 'rooster', color: '#FEE2E2' },
    { id: 'dinosaur', cat: 'animal', th: 'ไดโนเสาร์', en: 'Dinosaur', imgUrl: 'assets/animals/dinosaur.svg', anim: 'anim-stomp', sound: 'dinosaur', color: '#DCFCE7' },
    { id: 'hyena', cat: 'animal', th: 'ไฮยีนา', en: 'Hyena', imgUrl: 'assets/animals/hyena.svg', anim: 'anim-wiggle', sound: 'hyena', color: '#FEF3C7' }
  ];

  const EXTRA_CLASSICS = [
    { id: 'bear', cat: 'animal', th: 'หมี', en: 'Bear', imgUrl: 'assets/animals/bear.webp', anim: 'anim-stomp', sound: 'bear', color: '#FDE68A' },
    { id: 'goat', cat: 'animal', th: 'แพะ', en: 'Goat', imgUrl: 'assets/animals/goat.webp', anim: 'anim-bounce', sound: 'goat', color: '#DCFCE7' },
    { id: 'deer', cat: 'animal', th: 'กวาง', en: 'Deer', imgUrl: 'assets/animals/deer.webp', anim: 'anim-bounce', sound: 'deer', color: '#FFEDD5' },
    { id: 'car', cat: 'object', th: 'รถยนต์', en: 'Car', svg: EXTRA_SVGS.car, anim: 'anim-slither', sound: 'car', color: '#DBEAFE' },
    { id: 'apple', cat: 'object', th: 'แอปเปิล', en: 'Apple', svg: EXTRA_SVGS.apple, anim: 'anim-wiggle', sound: 'chime', color: '#FEE2E2' },
    { id: 'banana', cat: 'object', th: 'กล้วย', en: 'Banana', svg: EXTRA_SVGS.banana, anim: 'anim-wiggle', sound: 'chime', color: '#FEF9C3' },
    { id: 'house', cat: 'object', th: 'บ้าน', en: 'House', svg: EXTRA_SVGS.house, anim: 'anim-bounce', sound: 'chime', color: '#FEF3C7' },
    { id: 'star', cat: 'object', th: 'ดาว', en: 'Star', svg: EXTRA_SVGS.star, anim: 'anim-wiggle', sound: 'chime', color: '#F3E8FF' }
  ];

  ns.BUILTIN_LIBRARY = [...GOOGLE_57, ...EXTRA_CLASSICS];

  function pickItems(ids) {
    return ids.map((id) => {
      const found = ns.BUILTIN_LIBRARY.find((item) => item.id === id);
      return JSON.parse(JSON.stringify(found));
    }).filter(Boolean);
  }

  ns.getDefaultPages = function () {
    return [
      {
        id: 'page-1',
        name: 'หน้า 1: รวมสัตว์ 57 ชนิด',
        items: JSON.parse(JSON.stringify(GOOGLE_57))
      },
      {
        id: 'page-2',
        name: 'หน้า 2: ชุดสัตว์ 12 ตัวแรก',
        items: [
          { ...pickItems(['dog'])[0], th: 'หมา' },
          ...pickItems(['cat', 'bear', 'buffalo', 'cow', 'bat', 'goat', 'camel']),
          { ...pickItems(['rattlesnake'])[0], id: 'snake', th: 'งู', en: 'Snake' },
          ...pickItems(['deer']),
          { ...pickItems(['rhino'])[0], en: 'Rhino' },
          ...pickItems(['sheep'])
        ]
      },
      {
        id: 'page-3',
        name: 'หน้า 3: สิ่งของ & ผลไม้',
        items: pickItems(['car', 'apple', 'banana', 'house', 'star'])
      }
    ];
  };
})(window.AnimalBoard);
