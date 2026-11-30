(function () {
  'use strict';

  const panel = document.getElementById('khung-tro-ly');
  const body = document.getElementById('noi-tro-ly');
  const input = document.getElementById('nhap-tro-ly');
  const send = document.getElementById('nut-gui');
  if (!panel || !body || !input || !send) return;

  const openers = Array.from(document.querySelectorAll('[data-mo-tro-ly]'));
  const closeBtn = panel.querySelector('.nut-dong-tro-ly');
  const suggestions = Array.from(panel.querySelectorAll('.suggest button'));
  const settings = document.getElementById('cai-dat-ai');
  const providerSel = document.getElementById('nha-cung-cap');
  const modelInput = document.getElementById('ten-model');
  const keyInput = document.getElementById('khoa-api');
  const saveBtn = document.getElementById('luu-ai');
  const statusEl = document.getElementById('trang-thai-ai');
  const SHOP = 'san-pham.html';
  const INFO = 'thong-tin.html';
  const MON = [
  { id: 'muoi', name: 'cà phê muối', keys: ['ca phe muoi', 'kem muoi'], sizes: [['250g', 149000], ['500g', 279000], ['1kg', 499000]], note: 'Cà phê sữa đá phủ kem muối mịn, vị tròn, uống lạnh.' },
  { id: 'arabica', name: 'Arabica Cầu Đất', keys: ['arabica', 'cau dat', 'rang sang'], sizes: [['250g', 189000], ['500g', 349000], ['1kg', 649000]], note: 'Rang sáng, hương hoa nhẹ, chua thanh. Hợp phin hoặc pour-over.' },
  { id: 'den', name: 'cà phê đen ủ lạnh', keys: ['ca phe den', 'u lanh', 'cold brew'], sizes: [['250ml', 79000], ['500ml', 139000], ['1L', 249000]], note: 'Ủ lạnh 18 giờ, vị đậm, hậu ngọt rõ.' },
  { id: 'culi', name: 'Cà phê Culi', keys: ['culi'], sizes: [['250g', 129000], ['500g', 239000], ['1kg', 429000]], note: 'Rang mộc, vị đậm và dày, hợp người uống mạnh.' },
  { id: 'hat', name: 'cà phê hạt rang vừa', keys: ['ca phe hat', 'rang vua'], sizes: [['250g', 169000], ['500g', 319000], ['1kg', 599000]], note: 'Vị êm, hương mật mía, pha máy hoặc phin đều được.' },
  { id: 'qua', name: 'hộp quà cà phê', keys: ['hop qua', 'qua tang', 'bieu tang'], sizes: [['3 món', 399000], ['6 món', 699000], ['9 món', 1099000]], note: 'Gồm cà phê, hạt rang và mật ong. Nhận đặt trước.' }
];
  const money = (n) => (n / 1000).toLocaleString('vi-VN') + 'k';
  const priceOf = (product, sizeLabel) => {
    const found = product.sizes.find((s) => normalizeVN(s[0]) === normalizeVN(sizeLabel || ''));
    return found ? found[1] : product.sizes[0][1];
  };

  const TOPICS = [
    {
      id: 'price',
      keys: ['gia', 'bang gia', 'bao nhieu', 'tien', 'price', 'cost', 'mua may', 'nhieu tien'],
      short: () => 'Bảng giá: muối 149k–499k, Arabica 189k–649k, đen ủ lạnh 79k–249k, Culi 129k–429k, hộp quà 399k–1.099k. Xem <a href="' + SHOP + '">chi tiết</a>.',
      full: () => 'Tùy vị và khối lượng mà giá khác nhau. Muối từ <b>149k</b>, Arabica từ <b>189k</b>, Culi từ <b>129k</b>, đen ủ lạnh từ <b>79k</b>, hộp quà từ <b>399k</b>. Bạn muốn mình tư vấn mức nào hợp?',
      follow: ['Nên mua size nào?', 'Cà phê muối khác gì?']
    },
    {
      id: 'size',
      keys: ['size', '250g', '500g', '1kg', '250ml', '500ml', 'nen mua', 'chon', 'hop ly', 'bao nhieu gam'],
      short: () => 'Mới thử lấy <b>250g</b>; uống đều lấy <b>500g</b>; pha mỗi ngày lấy <b>1kg</b>.',
      full: () => 'Mình thường tư vấn: thử vị → <b>250g</b> (12–15 ly), dùng 2–3 tuần → <b>500g</b>, pha thường xuyên hoặc chia sẻ → <b>1kg</b>. Hạt rang theo đơn nên để dần vẫn thơm.',
      follow: ['Bảng giá', 'Giao hàng']
    },
    {
      id: 'delivery',
      keys: ['giao', 'ship', 'van chuyen', 'khi nao', 'nhan hang', 'ngay', 'noi thanh', 'tinh', 'den khi nao', 'bao lau'],
      short: () => 'Nội thành giao trong ngày hoặc sáng hôm sau,tỉnh gửi chành xe.',
      full: () => 'Đơn nội thành Sài Gòn thường giao <b>cùng ngày hoặc sáng hôm sau</b>. Đơn tỉnh gửi chành xe, phí báo riêng. Cô Mai đóng gói ngay sau khi rang để hạt giữ hương.',
      follow: ['Liên hệ', 'Đặt hàng']
    },
    {
      id: 'ingredients',
      keys: ['thanh phan', 'nguyen lieu', 'co gi', 'muoi', 'mat ong', 'sua dac', 'robusta', 'arabica', 'nuoc', 'da'],
      short: () => '6 thành phần: hạt rang, sữa đặc, mật ong, muối, nước/đá. <a href="' + INFO + '">Chi tiết</a>.',
      full: () => 'Ly cà phê có <b>Robusta Buôn Ma Thuột, Arabica Cầu Đất, sữa đặc, mật ong rừng, muối biển và nước/đá</b>. Mỗi cái có vai trò riêng, xem kỹ trên <a href="' + INFO + '">trang Thông tin</a>.',
      follow: ['Cà phê muối khác gì?', 'Hạt rang mộc có sẵn không?']
    },
    {
      id: 'contact',
      keys: ['lien he', 'dien thoai', 'zalo', 'so dien thoai', 'messenger', 'discord', 'ket noi', 'hotline'],
      short: () => 'Gọi <b>(84+) 707 867 649</b> hoặc bấm icon Zalo góc phải.',
      full: () => 'Bạn nhắn <b>Zalo / Messenger</b>, vào Discord hoặc gọi <b>(84+) 707 867 649</b>. Cô Mai trực tiếp 07:00–22:00 mỗi ngày.',
      follow: ['Giờ mở cửa', 'Giao hàng']
    },
    {
      id: 'order',
      keys: ['dat hang', 'mua', 'order', 'chon vi', 'dat truoc'],
      short: () => 'Vào <a href="' + SHOP + '">Mua hàng</a>, chọn vị + size rồi bấm “Mua ngay”.',
      full: () => 'Bạn vào <a href="' + SHOP + '">trang Mua hàng</a>, chọn vị và khối lượng, bấm “Mua ngay”. Sau đó gọi hoặc nhắn Cô Mai để chốt đơn là xong.',
      follow: ['Bảng giá', 'Giao hàng']
    },
    {
      id: 'roast',
      keys: ['rang', 'moc', 'tuoi', 'hat', 'rang san', 'rang theo don', 'nguon goc', 'viet nam'],
      short: () => 'Rang mộc 100% hạt Việt theo từng đơn, đóng gói trong ngày.',
      full: () => 'Cô Mai rang mộc <b>100% hạt Việt</b> theo từng đơn nhỏ, đóng gói trong ngày nên hạt luôn thơm, vị đậm sạch và hậu ngọt rõ.',
      follow: ['Thành phần', 'Bảo quản thế nào?']
    },
    {
      id: 'muoi',
      keys: ['muoi khac', 'khac gi', 'kem muoi', 'ca phe muoi', 'man'],
      short: () => 'Cà phê muối là sữa đá phủ kem muối mịn, vị tròn và béo hơn.',
      full: () => 'Cà phê muối là cà phê sữa đá phủ lớp <b>kem muối mịn</b>. Vị mặn nhẹ đẩy vị ngọt của sữa và vị đắng của hạt lên, nên ly uống tròn, không gắt.',
      follow: ['Bảng giá', 'Thành phần']
    },
    {
      id: 'caffeine',
      keys: ['caffeine', 'cafein', 'thuc', 'ngu', 'toi', 'chong'],
      short: () => 'Uống trước 16h nếu bạn nhạy cảm; chọn Arabica rang sáng để nhẹ hơn.',
      full: () => 'Ly cà phê sữa đá có caffeine vừa phải, đủ tỉnh táo mà không quá gắt. Nếu nhạy cảm, uống trước 16h hoặc chọn Arabica rang sáng nhé.',
      follow: ['Nên mua size nào?', 'Thành phần']
    },
    {
      id: 'taste',
      keys: ['huong', 'vi', 'chua', 'dang', 'ngot', 'khau vi', 'de uong', 'manh', 'em'],
      short: () => 'Êm dễ uống → Arabica; đậm mạnh → Culi; béo ngọt → cà phê muối.',
      full: () => 'Khẩu vị nhẹ → <b>Arabica Cầu Đất</b>. Đậm dày → <b>Culi</b>. Béo ngọt → <b>cà phê muối</b>. Bạn thích uống nóng hay đá? Mình tư vấn kỹ hơn.',
      follow: ['Bảng giá', 'Cà phê muối khác gì?']
    },
    {
      id: 'storage',
      keys: ['bao quan', 'giu', 'han', 'su dung', 'tu lanh', 'moi'],
      short: () => 'Dùng trong 2–4 tuần sau khi mở, nơi khô ráo, tránh nắng.',
      full: () => 'Hạt rang mộc ngon nhất trong <b>2–4 tuần</b> sau khi mở túi. Bảo quản nơi khô ráo, tránh nắng và ẩm — không cần để tủ lạnh.',
      follow: ['Hạt rang mộc có sẵn không?', 'Giao hàng']
    },
    {
      id: 'gift',
      keys: ['hop qua', 'qua', 'bieu', 'tang', 'su kien'],
      short: () => 'Hộp quà 399k/3 món, 699k/6 món, 1.099k/9 món.',
      full: () => 'Hộp quà có 3 món <b>399k</b>, 6 món <b>699k</b>, 9 món <b>1.099k</b> — gồm cà phê, hạt rang và mật ong. Nhận đặt trước.',
      follow: ['Bảng giá', 'Đặt hàng']
    },
    {
      id: 'hours',
      keys: ['gio', 'mo cua', 'lam viec', 'thoi gian', 'mo may'],
      short: () => 'Nhận đơn 07:00–22:00 mỗi ngày.',
      full: () => 'Cô Mai nhận đơn <b>07:00 – 22:00 mỗi ngày</b>. Nhắn sau giờ này, sáng hôm sau mình trả lời ngay.',
      follow: ['Liên hệ', 'Giao hàng']
    },
    {
      id: 'wholesale',
      keys: ['si', 'dai ly', 'hop tac', 'so luong lon', 'mua so'],
      short: () => 'Đơn lớn rang riêng theo lô, nhắn Zalo để báo giá.',
      full: () => 'Đơn lớn mình rang riêng theo lô và báo giá theo số lượng. Nhắn <b>Zalo (84+) 707 867 649</b> là trao đổi cụ thể hơn.',
      follow: ['Liên hệ', 'Bảng giá']
    },
    {
      id: 'cancel',
      keys: ['huy', 'thay doi', 'sai', 'loi', 'khong ung', 'doi size'],
      short: () => 'Đơn chưa giao nhắn ngay để đổi/hủy giúp.',
      full: () => 'Đơn chưa giao thì nhắn ngay để Cô Mai đổi size hoặc hủy giúp. Đã giao rồi mình hỗ trợ kiểm tra từng trường hợp cụ thể.',
      follow: ['Liên hệ', 'Giao hàng']
    },
    {
      id: 'thanks',
      keys: ['cam on', 'thanks', 'oke', 'ok', 'tuyet', 'tot'],
      short: () => 'Không có gì, chúc bạn ly cà phê ngon!',
      full: () => 'Không có gì, chúc bạn một ly cà phê ngon ☕ Cần thêm điều gì cứ hỏi mình nhé.',
      follow: ['Bảng giá', 'Thành phần']
    },
    {
      id: 'smalltalk',
      keys: ['khoe', 'how are you', 'dang lam gi', 'tro chuyen', 'ten gi'],
      short: () => 'Mình đang ở quầy rang cùng Cô Mai đây ☕',
      full: () => 'Mình đang bận rang hạt cùng Cô Mai đây ☕ Vẫn sẵn sàng trả lời mọi câu về cà phê — bạn cứ hỏi tự nhiên nhé.',
      follow: ['Bảng giá', 'Nên mua size nào?']
    }
  ];

  const SYSTEM = 'Bạn là trợ lý bán hàng của Cà Phê Cô Mai, Sài Gòn. Trả lời TIẾNG VIỆT trực tiếp, ấm áp, ngắn gọn (dưới 120 từ), sang trọng. ' +
    'QUAN TRỌNG: chỉ dùng dữ liệu dưới đây, TUYỆT ĐỐI không bịa món khác hay giá khác. Không viết tiêu đề, không viết "Drafting the response", không dùng tiếng Anh, không giải thích quá trình. Bắt đầu ngay bằng câu trả lời. ' +
    'Giá: muối 149k/250g, 279k/500g, 499k/1kg; Arabica 189k/250g, 349k/500g, 649k/1kg; đen ủ lạnh 79k/250ml, 139k/500ml, 249k/1L; Culi 129k/250g, 239k/500g, 429k/1kg; hạt 169k/250g, 319k/500g, 599k/1kg; hộp quà 399k/3, 699k/6, 1099k/9. ' +
    'Thành phần: Robusta Buôn Ma Thuột, Arabica Cầu Đất, sữa đặc, mật ong rừng, muối biển, nước/đá. ' +
    'Giao nội thành trong ngày hoặc sáng hôm sau, tỉnh gửi chành xe. Hotline (84+) 707 867 649, Zalo zalo.me/84707867649, giờ nhận đơn 07:00-22:00. Hạt rang mộc 100% Việt theo đơn. Không bịa thông tin.';

  function normalizeVN(text) {
    return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s]/g, ' ');
  }

  const DEFAULT_CONFIG = {
    provider: 'mac-dinh',
    model: 'gemini-3.5-flash-lite',
    key: 'AQ.Ab8RN6LVhP36QO1O1sW1S7z1mg572ugJqXHEvCLNJ8eqaSUERw'
  };

  const loadConfig = () => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('cpm-cau-tra-loi') || 'null');
      const merged = Object.assign({}, DEFAULT_CONFIG, saved || {});
      if (!merged.key) merged.key = DEFAULT_CONFIG.key;
      if (!merged.model || merged.model === 'gemini-2.0-flash') merged.model = DEFAULT_CONFIG.model;
      if (merged.provider !== 'mac-dinh' && merged.provider !== 'khac') merged.provider = DEFAULT_CONFIG.provider;
      return merged;
    } catch (_) {
      return Object.assign({}, DEFAULT_CONFIG);
    }
  };
  let config = loadConfig();

  function updateStatus() {
    if (statusEl) statusEl.textContent = 'Đang trực tuyến';
  }

  function lamDepCauTraLoi(text) {
    return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }

  async function hoiNguon(text, model) {
    const useModel = model || config.model || 'gemini-3.5-flash-lite';
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);
    try {
      if (config.provider === 'khac') {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + config.key },
          body: JSON.stringify({ model: useModel, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: text }], temperature: 0.7 }),
          signal: controller.signal
        });
        if (!res.ok) throw new Error('Nguồn trả lời ' + res.status);
        const data = await res.json();
        return data.choices[0].message.content;
      }
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(useModel) + ':generateContent?key=' + encodeURIComponent(config.key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ role: 'user', parts: [{ text }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 700 } }),
        signal: controller.signal
      });
      if (!res.ok) throw new Error('Nguồn trả lời ' + res.status);
      const data = await res.json();
      return (data.candidates[0].content.parts || [])
        .filter((part) => !part.thought)
        .map((part) => part.text || '')
        .join('')
        .replace(/^\s*\*{0,2}Drafting the response:?\*{0,2}\s*/i, '')
        .trim();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function callWithFallback(text) {
    const models = config.provider === 'mac-dinh'
      ? [config.model, 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest']
      : [config.model];
    for (const model of models) {
      if (!model) continue;
      try {
        return await hoiNguon(text, model);
      } catch (_) { /* try the next model */ }
    }
    throw new Error('Không có nguồn trả lời');
  }
  function detectProduct(q) {
    const words = ' ' + q + ' ';
    return MON.find((p) => p.keys.some((key) => words.includes(' ' + key + ' ') || q.includes(key))) || null;
  }

  function detectSize(q) {
    const words = ' ' + q + ' ';
    const sizes = ['250g', '500g', '1kg', '250ml', '500ml', '1l', '3 mon', '6 mon', '9 mon'];
    return sizes.find((s) => q.includes(s)) || null;
  }

  function detectTopics(q) {
    const words = ' ' + q + ' ';
    return TOPICS.map((topic) => {
      let score = 0;
      topic.keys.forEach((key) => {
        if (words.includes(' ' + key + ' ')) score += key.length > 4 ? 3 : 2;
        else if (key.length > 5 && q.includes(key)) score += 1;
      });
      return { topic, score };
    }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score);
  }

  let lastTopics = [];

  function compose(text) {
    const q = normalizeVN(text);
    const detected = detectTopics(q);
    const product = detectProduct(q);
    const size = detectSize(q);
    const topics = detected.length ? detected.slice(0, 3).map((d) => d.topic) : [];
    lastTopics = topics;
    if (/them nua|ky hon|no them|chi tiet|detail|more|giai thich them/.test(q) && lastTopics.length) {
      return { html: lastTopics[0].full(), follow: lastTopics[0].follow };
    }

    const parts = [];

    if (product) {
      const price = priceOf(product, size);
      parts.push('<b>' + product.name + '</b> — ' + product.note + '<br>' +
        (size ? 'Mức <b>' + size + '</b>: <b>' + money(price) + '</b>.' :
          'Giá từ <b>' + money(product.sizes[0][1]) + '</b> (' + product.sizes.map((s) => s[0]).join(' · ') + ').') +
        ' <a href="' + SHOP + '">Xem ở Mua hàng</a>.');
    }
    if (topics.length > 1) {
      parts.push('<span style="color:var(--muted-2)">Mình giải đáp từng phần nhé:</span><br>' +
        topics.map((t) => '• ' + t.short()).join('<br>'));
    } else if (topics.length === 1) {
      parts.push(topics[0].full());
    }

    if (!parts.length) {
      parts.push('Câu này mình chưa biet, nhưng với Cà Phê Cô Mai thì: ' +
        'hạt Việt rang mộc theo đơn, ly cà phê có 6 thành phần tự nhiên, giao nội thành trong ngày. ' +
        'Bạn hỏi cụ thể hơn <b>giá, size, giao hàng, thành phần hoặc liên hệ</b> để mình trả lời đúng nhé.');
    }

    const follow = topics.length ? topics[0].follow : ['Bảng giá', 'Giao hàng', 'Liên hệ'];
    return { html: parts.join('<br><br>'), follow };
  }

  function addMessage(html, who) {
    const msg = document.createElement('div');
    msg.className = 'msg ' + who;
    msg.innerHTML = html;
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
    return msg;
  }

  function addFollowups(items) {
    const wrap = document.createElement('div');
    wrap.className = 'suggest in-chat';
    items.forEach((label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => ask(label));
      wrap.appendChild(button);
    });
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
  }

  async function reply(text) {
    const typing = document.createElement('div');
    typing.className = 'typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    body.appendChild(typing);
    body.scrollTop = body.scrollHeight;

    if (config.key) {
      try {
        const raw = await callWithFallback(text);
        typing.remove();
        addMessage(lamDepCauTraLoi(raw), 'bot');
        addFollowups(['Bảng giá', 'Thành phần', 'Liên hệ']);
        return;
      } catch (_) {
        typing.remove();
        addMessage('Cô Mai đang bận một chút, bạn hỏi lại sau nhé.', 'bot');
      }
    }

    await new Promise((resolve) => window.setTimeout(resolve, 450 + Math.random() * 450));
    typing.remove();
    const result = compose(text);
    addMessage(result.html, 'bot');
    addFollowups(result.follow);
  }

  function ask(text) {
    const value = String(text || '').trim();
    if (!value) return;
    addMessage(value.replace(/</g, '&lt;'), 'user');
    input.value = '';
    reply(value);
  }

  function open() {
    panel.classList.add('is-open');
    window.setTimeout(() => input.focus(), 260);
  }

  function close() {
    panel.classList.remove('is-open');
  }

  openers.forEach((el) => el.addEventListener('click', (event) => {
    event.preventDefault();
    if (panel.classList.contains('is-open')) close();
    else open();
  }));
  if (closeBtn) closeBtn.addEventListener('click', close);

  if (settings) {
    const gear = panel.querySelector('[data-mo-cai-dat]');
    if (gear) gear.addEventListener('click', () => settings.classList.toggle('is-open'));
    if (providerSel) providerSel.value = config.provider;
    if (modelInput) modelInput.value = config.model;
    if (keyInput) keyInput.value = config.key;
    if (saveBtn) saveBtn.addEventListener('click', () => {
      config = {
        provider: providerSel ? providerSel.value : 'mac-dinh',
        model: modelInput ? modelInput.value.trim() : 'gemini-3.6-flash',
        key: keyInput ? keyInput.value.trim() : ''
      };
      try { window.localStorage.setItem('cpm-cau-tra-loi', JSON.stringify(config)); } catch (_) { /* ignore */ }
      updateStatus();
      settings.classList.remove('is-open');
      addMessage(config.key ? 'Được rồi, bạn hỏi Cô Mai nhé.' : 'Cô Mai đã sẵn sàng.', 'bot');
    });
  }
  updateStatus();

  send.addEventListener('click', () => ask(input.value));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      ask(input.value);
    }
  });

  suggestions.forEach((button) => button.addEventListener('click', () => ask(button.textContent.trim())));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel.classList.contains('is-open')) close();
  });

  addMessage('Chào bạn, mình là trợ lý Cà Phê Cô Mai. Hỏi tự nhiên nhé — mình hiểu cả câu không dấu và trả lời về giá, size, giao hàng, thành phần, liên hệ.', 'bot');
})();
