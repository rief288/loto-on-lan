(() => {
  const ROLE = document.body.dataset.role || "player";
  const IS_HOST = ROLE === "host";

  // 12 màu vé Lô Tô tương phản cao (khớp kho 48 tờ / 12 màu của server)
  const TICKET_COLORS = [
    { name: "Đỏ", icon: "🔴", hex: "#dc2626" },
    { name: "Xanh lá", icon: "🟢", hex: "#16a34a" },
    { name: "Xanh dương", icon: "🔵", hex: "#2563eb" },
    { name: "Vàng nghệ", icon: "🟡", hex: "#ca8a04" },
    { name: "Tím", icon: "🟣", hex: "#7c3aed" },
    { name: "Hồng", icon: "🩷", hex: "#db2777" },
    { name: "Cam", icon: "🟠", hex: "#ea580c" },
    { name: "Xanh ngọc", icon: "🩵", hex: "#0d9488" },
    { name: "Nâu đất", icon: "🟤", hex: "#92400e" },
    { name: "Xanh navy", icon: "🔷", hex: "#1e3a8a" },
    { name: "Xanh rêu", icon: "🌿", hex: "#4d7c0f" },
    { name: "Xám đá", icon: "⚪", hex: "#475569" },
  ];

  const LEGACY_COLOR_MAP = {
    "#fef08a": "#ca8a04",
    "#bbf7d0": "#16a34a",
    "#fbcfe8": "#db2777",
    "#bfdbfe": "#2563eb",
    "#e9d5ff": "#7c3aed",
    "#fed7aa": "#ea580c",
  };

  function normalizeTicketColor(hex) {
    return LEGACY_COLOR_MAP[hex] || hex || TICKET_COLORS[0].hex;
  }

  const QUICK_CHATS = IS_HOST
    ? ["Chuẩn bị dò nha! 🎲", "Sắp có người kinh rồi! 🔥", "Lắc mạnh tay lên! 🥁", "Ván mới thôi anh em! 🏮"]
    : ["Đợi 1 con! 🔥", "Đổi người bốc đi! 😂", "Kinh hụt kìa! 🤣", "Lắc mạnh lên! 🎲", "Hồi hộp quá! 💓"];

  // Trọn bộ 90 câu hát rao Lô Tô tiếng Việt cho từng số từ 1 đến 90
  const RAO_VERSES = {
    1: "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao",
    2: "Hai con thằn lằn con, đùa nhau cắn nhau đứt đuôi",
    3: "Ba chìm bảy nổi chín lênh đênh, thương nhau mấy núi cũng trèo",
    4: "Bốn mùa xuân hạ thu đông, chúc nhau năm mới thành công rạng ngời",
    5: "Năm ngón tay sạch đều, cùng nhau ta hát vang lời lô tô",
    6: "Sáu câu vọng cổ ngọt ngào, nghe xong nhớ mãi giọng rao quê nhà",
    7: "Bảy sắc cầu vồng sau mưa, lung linh rực rỡ ai chưa có nào",
    8: "Tám hướng bốn phương tụ về, chung vui một chiếu hả hê tiếng cười",
    9: "Chín bỏ làm mười cho vui, anh em sum họp đẩy lùi âu lo",
    10: "Mười phân vẹn mười đẹp sao, ai đang trông ngóng mau mau đánh vào",
    11: "Đôi đũa thần sóng đôi thẳng tắp, nghe tiếng rao lòng rộn ràng vui",
    12: "Mười hai bến nước trong ngần, hỏi ai đang đợi đang cần số này",
    13: "Mười ba chẳng ngại xui đâu, hễ ra đúng chỗ là giàu liền tay",
    14: "Mười bốn trăng sáng lung linh, đêm xuân hội mở thắm tình gần xa",
    15: "Rằm tháng giêng trăng tròn vành vạnh, cầu chúc cả nhà bình an",
    16: "Trăng mười sáu còn tròn còn sáng, tuổi xuân phơi phới rạng ngời",
    17: "Mười bảy bẻ gãy sừng trâu, nhanh tay dò kỹ kẻo lâu mất phần",
    18: "Tuổi trăng tròn mười tám đôi mươi, nụ cười tỏa nắng rạng ngời mùa xuân",
    19: "Mười chín bước tới nhẹ nhàng, nghe tên gọi khẽ rộn ràng con tim",
    20: "Hai mươi xuân xanh phơi phới, chúc nhau vạn sự khởi đầu hanh thông",
    21: "Hai mươi mốt bước sang trang mới, vận may gõ cửa phơi phới niềm vui",
    22: "Hai con vịt trời tung tăng bơi lội, ai còn thiếu số mau vội đánh ngay",
    23: "Hai ba ông Táo về trời, cầu cho bếp ấm nụ cười quanh năm",
    24: "Hai mươi bốn giờ vui hết cỡ, tiếng rao vang vọng rộn rã cả phòng",
    25: "Hai mươi lăm tròn phần tư thế kỷ, ai đang chờ số nhớ kỹ kẻo quên",
    26: "Hai sáu lộc nhỏ ghé thăm, đánh ngay một dấu cả năm phát tài",
    27: "Hai bảy gió mát trăng thanh, dò nhanh kẻo lỡ vòng quanh chiếu này",
    28: "Hai tám phát lộc đầu xuân, tiếng cười giòn giã quây quần bên nhau",
    29: "Hai chín cận kề giao thừa, rộn ràng pháo nổ nắng mưa thuận hòa",
    30: "Ba mươi Tết đến xuân về, bánh chưng dưa hấu tràn trề niềm vui",
    31: "Ba mươi mốt bước đều vững chãi, ai đang trông đợi thoải mái đánh vô",
    32: "Ba mươi hai răng cười tươi rói, trúng hàng ngang này khỏi nói sướng ghê",
    33: "Con ba ba bò lên trên cạn, gặp đúng số rồi kết bạn niềm vui",
    34: "Ba bốn gió thổi lao xao, nghe câu hát dạo lòng nao nức chờ",
    35: "Ba lăm dê núi tung tăng, ai còn thiếu một cứ căng mắt dò",
    36: "Ba mươi sáu chước chuồn là thượng sách, còn chơi lô tô cứ đánh hết mình",
    37: "Ba bảy ông trời ban lộc, mở cờ trong bụng sắp hốt giải to",
    38: "Ba tám ông địa mỉm cười, chúc cho cả chiếu mọi người đều vui",
    39: "Thần tài nhỏ gõ cửa đầu năm, tiền vô như nước rộn ràng tiếng reo",
    40: "Bốn mươi chững chạc đàng hoàng, cờ ra đúng số rộn ràng reo vang",
    41: "Bốn mốt bước tới thảnh thơi, ai còn chờ đợi nụ cười nở hoa",
    42: "Bốn hai sóng vỗ dạt dào, cờ ra con mấy mau vào điểm danh",
    43: "Bốn ba nắng ấm chan hòa, chung vui một chiếu đậm đà tình thân",
    44: "Tứ quý bốn vững như bàn thạch, ai cầm vé đỏ mau gạch liền tay",
    45: "Bốn lăm tròn nửa chặng đường, dò cho thật kỹ kẻo nhường người ta",
    46: "Bốn sáu lộc tới tận nhà, nghe rao một tiếng cả nhà vỗ tay",
    47: "Bốn bảy thất bát bỏ qua, chỉ mang may mắn đến nhà hôm nay",
    48: "Bốn tám phát đạt quanh năm, ai đang ngóng cổ mau chăm chú nhìn",
    49: "Bốn chín bước nhẹ qua cầu, sang trang rực rỡ hết sầu hết lo",
    50: "Năm mươi nửa thế kỷ vàng, tiếng rao lảnh lót rộn ràng gần xa",
    51: "Năm mốt nhất định có quà, ai đang thiếu số mau ra nhận liền",
    52: "Năm hai lá bài đủ bộ, chiếu lô tô mở rộ tiếng reo hò",
    53: "Năm ba chẳng ngại đường xa, đã chơi là phải cười khà mới vui",
    54: "Năm tư gió xuân nhè nhẹ, đánh trúng con này nhẹ cả tấm lòng",
    55: "Hai con năm song hành rực rỡ, ai sắp kinh rồi nhớ đỡ tim nha",
    56: "Năm sáu lộc biếc đâm chồi, đánh ngay một dấu đứng ngồi không yên",
    57: "Năm bảy rộn rã tiếng ca, người chờ một số sắp la vang trời",
    58: "Năm tám phát mãi không ngừng, niềm vui lan tỏa tưng bừng chiếu chơi",
    59: "Năm chín sát nút sáu mươi, nghe tên gọi tới nụ cười nở ngay",
    60: "Sáu mươi một vòng hoa giáp, chúc nhau mạnh khỏe tràn ngập bình an",
    61: "Sáu mốt lộc nhất đầu hàng, ai đang cầm vé sẵn sàng hô to",
    62: "Sáu hai đôi lộc song hành, nhanh tay đánh dấu kẻo giành mất nha",
    63: "Sáu ba tỉnh thành hội tụ, anh em bốn bể đủ mặt hôm nay",
    64: "Sáu tư lộc bốn phương trời, cờ ra đúng chỗ rạng ngời niềm vui",
    65: "Sáu lăm lộc phúc đầy nhà, nghe xong câu hát cả nhà cười vang",
    66: "Lộc lộc phát tài nhân đôi, ai còn thiếu số đứng ngồi không yên",
    67: "Sáu bảy bước tới rộn ràng, dò ngay trên giấy sẵn sàng kinh chưa",
    68: "Lộc phát quanh năm sung túc, mở cờ trong bụng chúc mừng người may",
    69: "Sáu chín âm dương hòa hợp, lật qua lật lại đều đẹp như nhau",
    70: "Bảy mươi cổ lai hy quý, chúc ông chúc bà vạn sự an khang",
    71: "Bảy mốt nhẹ bước thong dong, ai đang trông ngóng trong lòng mừng ghê",
    72: "Bảy mươi hai phép thần thông, biến hóa khôn lường trúng phóc hàng ngang",
    73: "Bảy ba tiếng trống tưng bừng, ai đang chờ số chúc mừng liền tay",
    74: "Bảy tư thẳng tiến về đích, chỉ còn chút nữa là thích mê ly",
    75: "Bảy lăm rạng rỡ niềm tin, dò kỹ từng cột đừng nhìn nhầm nha",
    76: "Bảy sáu lộc đến bất ngờ, đang ngồi ngơ ngác bỗng cờ phất lên",
    77: "Ông địa chống gậy đi chơi, hai cây gậy đứng rạng ngời niềm vui",
    78: "Bảy tám ông địa phát tài, ai đang chờ đợi thở phào nhẹ tênh",
    79: "Thần tài lớn ghé chiếu lô tô, mang theo may mắn tha hồ reo vang",
    80: "Tám mươi tròn trĩnh phát tài, nghe rao tới số miệt mài dò ngay",
    81: "Tám mốt phát nhất đầu xuân, vạn sự như ý quây quần bên nhau",
    82: "Tám hai phát mãi không thôi, ai còn thiếu một sắp ngồi nhận hoa",
    83: "Tám ba mùng tám tháng ba, chúc cho phái đẹp như hoa rạng ngời",
    84: "Tám tư phát khắp bốn phương, đánh ngay một dấu nhẹ nhàng về đích",
    85: "Tám lăm phát phúc ngập tràn, tiếng cười rộn rã lan toàn phòng chơi",
    86: "Phát lộc phát tài sum vầy, đúng con đang đợi đánh đầy hàng ngang",
    87: "Tám bảy gần chạm đích rồi, ai còn đang đợi bồi hồi con tim",
    88: "Song phát đại cát đại lợi, hai số tám tròn phơi phới mùa xuân",
    89: "Tám chín sát nút cuối cùng, hồi hộp nín thở tưng bừng chờ kinh",
    90: "Chín mươi tròn trĩnh cuối bảng, khép lại dãy số rộn ràng tiếng reo",
  };

  function numberToVietnamese(n) {
    const ones = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
    if (n < 10) return ones[n];
    const ten = Math.floor(n / 10);
    const unit = n % 10;
    if (ten === 1) {
      if (unit === 0) return "mười";
      if (unit === 5) return "mười lăm";
      return "mười " + ones[unit];
    }
    let res = ones[ten] + " mươi";
    if (unit === 0) return res;
    if (unit === 1) return res + " mốt";
    if (unit === 4) return res + " tư";
    if (unit === 5) return res + " lăm";
    return res + " " + ones[unit];
  }

  function getVerse(num) {
    return RAO_VERSES[num] || "Cờ ra con mấy, con mấy gì ra";
  }

  function getFullCalloutText(num) {
    if (!num) return "";
    return `${getVerse(num)} — Con số ${num}!`;
  }

  // ===== Audio Engine: Nhạc nền Cha-cha-cha ngũ cung Nam Bộ & SFX Lô Tô miền Tây (không chồng chéo, đúng nhịp) =====
  let soundEnabled = true;
  let bgmEnabled = IS_HOST; // Host mặc định bật làm loa chung, Player mặc định tắt tránh dội âm LAN
  let bgmVolume = 0.28;
  let bgmDucking = false;
  let audioCtx = null;
  let bgmGain = null;
  let sfxGain = null;
  let noiseBuffer = null;
  let bgmTimer = null;
  let bgmNextTime = 0;
  let bgmStep = 0;
  let bgmBpm = 112;
  let targetBpm = 112;
  let lastWaitingCountForSfx = 0;
  let pendingWaitingAlert = false;
  let waitingAlertTimer = null;
  let duckRestoreTimer = null;
  let activeSfxNodes = [];
  let viVoice = null;
  let revealFallbackTimer = null;
  let pendingRevealNumber = 0;

  function loadVietnameseVoice() {
    if (!("speechSynthesis" in window)) {
      viVoice = null;
      return;
    }
    const voices = window.speechSynthesis.getVoices() || [];
    const viVoices = voices.filter((v) => {
      const lang = (v.lang || "").toLowerCase().replace("_", "-");
      return lang === "vi" || lang.startsWith("vi-");
    });

    if (viVoices.length > 0) {
      viVoice =
        viVoices.find((v) => /hoaimy|namminh|google/i.test(v.name)) ||
        viVoices.find((v) => /an|vietnam/i.test(v.name)) ||
        viVoices[0];
    } else {
      viVoice = null;
    }
    const sel = document.getElementById("voiceModeSelect");
    if (sel) {
      sel.title = viVoice
        ? `Đang dùng giọng tiếng Việt: ${viVoice.name}`
        : "Trình duyệt chưa có giọng tiếng Việt (mở bằng Microsoft Edge để có giọng tiếng Việt tự nhiên). Hiện chỉ phát hiệu ứng âm thanh.";
    }
  }

  if ("speechSynthesis" in window) {
    loadVietnameseVoice();
    window.speechSynthesis.onvoiceschanged = loadVietnameseVoice;
  }

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
        bgmGain = audioCtx.createGain();
        bgmGain.gain.value = soundEnabled && bgmEnabled ? bgmVolume : 0;
        bgmGain.connect(audioCtx.destination);

        sfxGain = audioCtx.createGain();
        sfxGain.gain.value = soundEnabled ? 0.9 : 0;
        sfxGain.connect(audioCtx.destination);
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function trackSfxNode(node) {
    activeSfxNodes.push(node);
    node.onended = () => {
      const idx = activeSfxNodes.indexOf(node);
      if (idx >= 0) activeSfxNodes.splice(idx, 1);
    };
  }

  function stopActiveSfx() {
    clearTimeout(waitingAlertTimer);
    waitingAlertTimer = null;
    const nodes = activeSfxNodes.slice();
    activeSfxNodes = [];
    for (const n of nodes) {
      try {
        n.stop();
      } catch (_) {}
      try {
        n.disconnect();
      } catch (_) {}
    }
  }

  function getNoiseBuffer(ctx) {
    if (noiseBuffer) return noiseBuffer;
    const len = ctx.sampleRate * 1.0;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    return buf;
  }

  function applyBgmGain(immediate = false) {
    if (!audioCtx || !bgmGain) return;
    const base = soundEnabled && bgmEnabled ? bgmVolume : 0;
    const target = bgmDucking ? base * 0.16 : base;
    if (immediate) {
      bgmGain.gain.setValueAtTime(target, audioCtx.currentTime);
    } else {
      bgmGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.06);
    }
    if (sfxGain) {
      sfxGain.gain.setTargetAtTime(soundEnabled ? 0.9 : 0, audioCtx.currentTime, 0.02);
    }
  }

  function setBgmDuck(active, autoRestoreMs = 0) {
    clearTimeout(duckRestoreTimer);
    bgmDucking = active;
    applyBgmGain();
    if (active && autoRestoreMs > 0) {
      duckRestoreTimer = setTimeout(() => {
        bgmDucking = false;
        applyBgmGain();
      }, autoRestoreMs);
    }
  }

  // Hai câu giai điệu ngũ cung Nam Bộ (D, F, G, A, C) điệu Cha-cha-cha gọn, thoáng nhịp
  const BGM_MELODY = [
    587.33, 0, 698.46, 0, 783.99, 698.46, 587.33, 0,
    523.25, 0, 587.33, 0, 440.00, 0, 587.33, 0,
    880.00, 0, 783.99, 0, 698.46, 783.99, 880.00, 0,
    1046.50, 0, 880.00, 0, 783.99, 0, 587.33, 0,
  ];
  const BGM_BASS = [
    146.83, 0, 0, 220.00, 146.83, 0, 220.00, 0,
    130.81, 0, 0, 196.00, 174.61, 0, 220.00, 0,
    146.83, 0, 0, 220.00, 196.00, 0, 174.61, 0,
    220.00, 0, 0, 196.00, 146.83, 0, 220.00, 0,
  ];

  function scheduleKick(ctx, dest, time, vol = 0.34, track = false) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.1);
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + 0.14);
    if (track) trackSfxNode(osc);
  }

  function scheduleMaraca(ctx, dest, time, accent = false, track = false) {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = accent ? 6800 : 5400;
    const g = ctx.createGain();
    const dur = accent ? 0.055 : 0.032;
    g.gain.setValueAtTime(accent ? 0.13 : 0.06, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(time);
    src.stop(time + dur + 0.01);
    if (track) trackSfxNode(src);
  }

  function scheduleWoodblock(ctx, dest, time, freq = 920, vol = 0.14, track = false) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, time + 0.04);
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + 0.055);
    if (track) trackSfxNode(osc);
  }

  function scheduleOrganNote(ctx, dest, time, freq, dur = 0.18, vol = 0.1, track = false) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.02);
    if (track) trackSfxNode(osc);
  }

  function scheduleBassNote(ctx, dest, time, freq, dur = 0.2) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.22, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  function scheduleBgmStep(stepIdx, time) {
    if (!audioCtx || !bgmGain) return;
    const barStep = stepIdx % 8;
    const isTense = bgmBpm >= 130;

    // Chỉ đổi tốc độ ở đầu ô nhịp (step 0) để không bao giờ bị trật nhịp giữa chừng
    if (barStep === 0 && bgmBpm !== targetBpm) {
      bgmBpm = targetBpm;
    }

    // Trống kick phách 1 & 3 (sạch sẽ, không dội với SFX)
    if (barStep === 0 || barStep === 4) {
      scheduleKick(audioCtx, bgmGain, time, isTense ? 0.36 : 0.3);
    }
    // Chập cheng / maracas Cha-cha-cha đúng phách 2, 4, 4-và
    if (barStep === 2 || barStep === 6 || barStep === 7) {
      scheduleMaraca(audioCtx, bgmGain, time, true);
    } else if (barStep === 1 || barStep === 3 || barStep === 5) {
      scheduleMaraca(audioCtx, bgmGain, time, false);
    }

    const bass = BGM_BASS[stepIdx % BGM_BASS.length];
    if (bass) scheduleBassNote(audioCtx, bgmGain, time, bass, isTense ? 0.17 : 0.22);

    const mel = BGM_MELODY[stepIdx % BGM_MELODY.length];
    if (mel) scheduleOrganNote(audioCtx, bgmGain, time, mel, isTense ? 0.14 : 0.2, isTense ? 0.11 : 0.095);
  }

  function startBgm() {
    if (!soundEnabled || !bgmEnabled || bgmTimer) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    applyBgmGain();
    bgmBpm = targetBpm;
    bgmNextTime = ctx.currentTime + 0.06;
    bgmTimer = setInterval(() => {
      if (!audioCtx || audioCtx.state !== "running") return;
      // Chống dồn note thành 1 cục khi tab bị giật hoặc chuyển tab
      if (bgmNextTime < audioCtx.currentTime - 0.02) {
        bgmNextTime = audioCtx.currentTime + 0.03;
      }
      while (bgmNextTime < audioCtx.currentTime + 0.1) {
        const secPerStep = (60 / bgmBpm) / 2;
        scheduleBgmStep(bgmStep, bgmNextTime);
        bgmNextTime += secPerStep;
        bgmStep = (bgmStep + 1) % BGM_MELODY.length;
      }
    }, 25);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    bgmStep = 0;
  }

  function syncBgmState(state) {
    if (!state) return;
    const waitingCount = state.waiting_count || 0;
    targetBpm = waitingCount > 0 ? 134 : 112;

    if (soundEnabled && bgmEnabled && state.status === "playing") {
      startBgm();
    } else {
      stopBgm();
    }
  }

  function updateBgmButtonUI() {
    const btn = document.getElementById("bgmToggleBtn");
    if (!btn) return;
    btn.textContent = IS_HOST
      ? (bgmEnabled ? "🎵 Nhạc nền: Bật" : "🎵 Nhạc nền: Tắt")
      : (bgmEnabled ? "🎵 Nhạc: Bật" : "🎵 Nhạc: Tắt");
  }

  // ===== SFX Lô Tô miền Tây (tách kênh sfxGain, hủy âm cũ trước khi phát mới để không chồng chéo) =====
  function playShakeSound(durationSec = 0.38) {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxGain) return;
    stopActiveSfx();
    const now = ctx.currentTime + 0.01;
    const count = Math.max(4, Math.floor(durationSec * 11));
    for (let i = 0; i < count; i++) {
      const t = now + (i / count) * durationSec;
      const freq = 680 + (i % 3) * 140;
      scheduleWoodblock(ctx, sfxGain, t, freq, 0.13, true);
    }
  }

  // Tiếng trống — chập cheng gọn khi số bật ra
  function playDrawSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxGain) return;
    stopActiveSfx();
    const now = ctx.currentTime + 0.01;
    scheduleKick(ctx, sfxGain, now, 0.48, true);
    scheduleMaraca(ctx, sfxGain, now + 0.09, true, true);
    scheduleOrganNote(ctx, sfxGain, now + 0.09, 880, 0.2, 0.14, true);
  }

  // Tiếng gõ mõ nhẹ khi đánh dấu ô số trên vé (không hủy SFX gọi số của Host)
  function playStampSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxGain) return;
    scheduleWoodblock(ctx, sfxGain, ctx.currentTime + 0.005, 900, 0.15, false);
  }

  // Tiếng trống dồn ngắn khi có người mới vào trạng thái "Chờ 1 số"
  function playWaitingAlertSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxGain) return;
    stopActiveSfx();
    setBgmDuck(true, 700);
    const now = ctx.currentTime + 0.01;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.07;
      scheduleKick(ctx, sfxGain, t, 0.14 + (i / 6) * 0.24, true);
    }
    scheduleMaraca(ctx, sfxGain, now + 0.44, true, true);
  }

  // Tiếng trống lân + chiêng + vỗ tay rần rần khi KINH thành công
  function playWinSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxGain) return;
    stopActiveSfx();
    const now = ctx.currentTime + 0.01;

    const fanfare = [587.33, 698.46, 783.99, 880.0, 1174.66];
    fanfare.forEach((f, idx) => {
      scheduleOrganNote(ctx, sfxGain, now + idx * 0.09, f, 0.38, 0.19, true);
    });

    [0, 0.16, 0.32, 0.48, 0.58].forEach((offset, i) => {
      scheduleKick(ctx, sfxGain, now + offset, i === 4 ? 0.58 : 0.36, true);
    });
    scheduleMaraca(ctx, sfxGain, now + 0.58, true, true);

    for (let i = 0; i < 18; i++) {
      const t = now + 0.2 + i * 0.075;
      const src = ctx.createBufferSource();
      src.buffer = getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1200 + (i % 4) * 300;
      filter.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      src.connect(filter);
      filter.connect(g);
      g.connect(sfxGain);
      src.start(t);
      src.stop(t + 0.08);
      trackSfxNode(src);
    }
  }

  // Tiếng kèn đồng tấu hài ("wé wé wèèè") khi KINH HỤT
  function playFailSound() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !sfxGain) return;
    stopActiveSfx();
    setBgmDuck(true, 1450);
    const now = ctx.currentTime + 0.01;
    const notes = [
      { f1: 311, f2: 298, t: 0.0, dur: 0.23 },
      { f1: 293, f2: 279, t: 0.26, dur: 0.23 },
      { f1: 277, f2: 262, t: 0.52, dur: 0.23 },
      { f1: 261, f2: 215, t: 0.78, dur: 0.5 },
    ];
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(n.f1, now + n.t);
      osc.frequency.linearRampToValueAtTime(n.f2, now + n.t + n.dur);
      filter.type = "lowpass";
      filter.frequency.value = 950;
      g.gain.setValueAtTime(0.001, now + n.t);
      g.gain.linearRampToValueAtTime(0.16, now + n.t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
      osc.connect(filter);
      filter.connect(g);
      g.connect(sfxGain);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.02);
      trackSfxNode(osc);
    });
  }

  function createViUtterance(text, rate = 1.04) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "vi-VN";
    utter.voice = viVoice;
    utter.rate = rate;
    return utter;
  }

  function schedulePendingWaitingAlert() {
    if (!pendingWaitingAlert) return;
    pendingWaitingAlert = false;
    clearTimeout(waitingAlertTimer);
    // Phát trống dồn SAU khi tiếng "tùng — xèng!" gọi số kết thúc để không đè lên nhau
    waitingAlertTimer = setTimeout(() => {
      if (currentState && currentState.status === "playing") {
        playWaitingAlertSound();
      }
    }, 420);
  }

  function announceAndRevealNumber(num, onReveal) {
    clearTimeout(revealFallbackTimer);
    clearTimeout(waitingAlertTimer);
    pendingRevealNumber = num;

    let revealed = false;
    const triggerReveal = (playAccentSfx = true) => {
      if (revealed || pendingRevealNumber !== num) return;
      revealed = true;
      clearTimeout(revealFallbackTimer);
      if (playAccentSfx) playDrawSound();
      onReveal();
      schedulePendingWaitingAlert();
    };

    const voiceModeEl = document.getElementById("voiceModeSelect");
    const mode = voiceModeEl ? voiceModeEl.value : "rao";
    loadVietnameseVoice();

    const canSpeakVi = soundEnabled && mode !== "mute_voice" && "speechSynthesis" in window && viVoice !== null;
    if (!canSpeakVi) {
      const bigBall = document.getElementById("bigBall");
      if (bigBall) {
        bigBall.textContent = "?";
        bigBall.classList.remove("pop");
        bigBall.classList.add("rolling");
      }
      setBgmDuck(true, 950);
      playShakeSound(0.36);
      revealFallbackTimer = setTimeout(() => triggerReveal(true), 420);
      return;
    }

    setBgmDuck(true);
    window.speechSynthesis.cancel();
    const numWords = numberToVietnamese(num);

    if (mode === "fast") {
      const utter = createViUtterance(`Con số ${numWords}`, 1.08);
      utter.onstart = () => triggerReveal(false);
      utter.onerror = () => triggerReveal(true);
      utter.onend = () => setBgmDuck(false);
      window.speechSynthesis.speak(utter);
      revealFallbackTimer = setTimeout(() => triggerReveal(false), 450);
      return;
    }

    const bigBall = document.getElementById("bigBall");
    const calloutPhrase = document.getElementById("calloutPhrase");
    if (bigBall) {
      bigBall.textContent = "?";
      bigBall.classList.remove("pop");
      bigBall.classList.add("rolling");
    }
    if (calloutPhrase) {
      calloutPhrase.textContent = `🎤 "${getVerse(num)}..."`;
    }

    playShakeSound(0.4);

    const utterVerse = createViUtterance(`Cờ ra con mấy, con mấy gì ra... ${getVerse(num)}`, 1.05);
    const utterCall = createViUtterance(`Con số ${numWords}!`, 1.02);

    utterCall.onstart = () => triggerReveal(true);
    utterCall.onerror = () => triggerReveal(true);
    utterCall.onend = () => setBgmDuck(false);
    utterVerse.onerror = () => triggerReveal(true);

    window.speechSynthesis.speak(utterVerse);
    window.speechSynthesis.speak(utterCall);

    revealFallbackTimer = setTimeout(() => triggerReveal(true), 5200);
  }

  // ===== State & LocalStorage =====
  const STORAGE_KEYS = {
    clientId: "loto_client_id",
    name: "loto_player_name",
    ticketCount: "loto_ticket_count",
    marks: "loto_marked_cells",
  };

  function getOrCreateClientId() {
    let id = localStorage.getItem(STORAGE_KEYS.clientId);
    if (!id) {
      id = "P-" + Math.random().toString(36).substring(2, 9).toUpperCase();
      localStorage.setItem(STORAGE_KEYS.clientId, id);
    }
    return id;
  }

  const clientId = getOrCreateClientId();
  let playerName = localStorage.getItem(STORAGE_KEYS.name) || "";
  let selectedTicketCount = parseInt(localStorage.getItem(STORAGE_KEYS.ticketCount) || "1", 10) || 1;
  let markedMap = JSON.parse(localStorage.getItem(STORAGE_KEYS.marks) || "{}");
  let currentState = null;
  let lastAnnouncedNumber = 0;
  let revealedNumber = 0;
  let lastRound = 0;
  let autoTimer = null;
  let ws = null;
  let pendingJoinPayload = null;
  let hasJoinedSession = false;
  let isSpectating = false;
  let joinErrorMsg = "";

  function saveMarks() {
    localStorage.setItem(STORAGE_KEYS.marks, JSON.stringify(markedMap));
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 3000);
  }

  // ===== WebSocket =====
  function sendWS(type, payload = {}) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, payload }));
      return true;
    }
    return false;
  }

  function connectWS() {
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${location.host}/ws${IS_HOST ? "?role=host" : ""}`;
    ws = new WebSocket(url);

    ws.onopen = () => {
      if (!IS_HOST && pendingJoinPayload) {
        sendWS("join", pendingJoinPayload);
        pendingJoinPayload = null;
      } else if (!IS_HOST && hasJoinedSession && playerName) {
        sendWS("join", {
          client_id: clientId,
          name: playerName,
          ticket_count: selectedTicketCount,
        });
      }
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === "room_state") {
          handleRoomState(msg.payload);
        } else if (msg.type === "join_accepted") {
          hasJoinedSession = true;
          isSpectating = false;
          joinErrorMsg = "";
          const joinModal = document.getElementById("joinModal");
          if (joinModal) joinModal.classList.remove("open");
          showToast(`Chào mừng ${playerName} vào phòng!`);
        } else if (msg.type === "join_queued") {
          hasJoinedSession = false;
          isSpectating = false;
          joinErrorMsg = "";
          const joinModal = document.getElementById("joinModal");
          if (joinModal) joinModal.classList.remove("open");
          showToast("Đã ghi danh vào vòng đợi! Đang chờ Chủ phòng bấm Ván mới.");
        } else if (msg.type === "left_room") {
          hasJoinedSession = false;
          isSpectating = false;
          joinErrorMsg = "";
          markedMap = {};
          saveMarks();
          const nameInput = document.getElementById("playerNameInput");
          if (nameInput && playerName) nameInput.value = playerName;
          updateJoinModalUI(currentState);
          const joinModal = document.getElementById("joinModal");
          if (joinModal) joinModal.classList.add("open");
        } else if (msg.type === "join_rejected") {
          joinErrorMsg = (msg.payload && msg.payload.message) || "Không thể tham gia lúc này.";
          showToast(joinErrorMsg);
          updateJoinModalUI(currentState);
        } else if (msg.type === "kinh_result") {
          handleKinhResult(msg.payload);
        } else if (msg.type === "chat_message") {
          appendChat(msg.payload.sender, msg.payload.text);
        }
      } catch (e) {
        console.error("WS parse error:", e);
      }
    };

    ws.onclose = () => {
      setTimeout(connectWS, 1500);
    };
  }

  // ===== Shared Rendering =====
  function statusLabel(status) {
    switch (status) {
      case "waiting": return "Đang chờ";
      case "playing": return "Đang chơi";
      case "paused": return "Tạm dừng";
      case "finished": return "Đã có người KINH!";
      default: return status;
    }
  }

  function renderNumberDisplay(state, numberToShow) {
    const bigBall = document.getElementById("bigBall");
    const drawCountText = document.getElementById("drawCountText");
    const calloutPhrase = document.getElementById("calloutPhrase");
    const recentNumbers = document.getElementById("recentNumbers");

    const isHoldingLatest = state.last_number > 0 && numberToShow !== state.last_number;
    const visibleDrawn = isHoldingLatest
      ? state.drawn_numbers.slice(0, -1)
      : state.drawn_numbers;

    if (bigBall && !isHoldingLatest) {
      bigBall.classList.remove("rolling");
      bigBall.textContent = numberToShow > 0 ? numberToShow : "--";
    }

    if (drawCountText) {
      drawCountText.textContent = `Đã bốc: ${visibleDrawn.length} / 90`;
    }

    if (calloutPhrase && !isHoldingLatest) {
      if (numberToShow > 0) {
        calloutPhrase.textContent = getFullCalloutText(numberToShow);
      } else {
        calloutPhrase.textContent = IS_HOST
          ? 'Bấm "BỐC SỐ" hoặc nhấn phím Space để bắt đầu!'
          : "Đang chờ Host bốc số...";
      }
    }

    if (recentNumbers) {
      const last5 = visibleDrawn.slice(-5).reverse();
      recentNumbers.innerHTML = last5.length
        ? last5.map((n, i) => `<span class="mini-ball ${i === 0 ? "latest" : ""}">${n}</span>`).join("")
        : '<span style="font-size:12px;color:var(--muted);">Chưa có số nào</span>';
    }

    if (IS_HOST) {
      const drawnSet = new Set(visibleDrawn);
      for (let i = 1; i <= 90; i++) {
        const cell = document.getElementById(`bcell-${i}`);
        if (!cell) continue;
        cell.className = "board-cell";
        if (drawnSet.has(i)) cell.classList.add("drawn");
        if (!isHoldingLatest && i === numberToShow) cell.classList.add("latest");
      }
    }
  }

  function handleRoomState(state) {
    if (!state) return;
    state.drawn_numbers = Array.isArray(state.drawn_numbers) ? state.drawn_numbers : [];
    state.players = Array.isArray(state.players) ? state.players : [];
    state.ticket_pool = Array.isArray(state.ticket_pool) ? state.ticket_pool : [];

    const prevLast = lastAnnouncedNumber;
    const prevRound = lastRound;
    currentState = state;
    lastRound = state.round || 1;

    if (prevRound && prevRound !== lastRound) {
      markedMap = {};
      saveMarks();
      lastAnnouncedNumber = 0;
      revealedNumber = 0;
      pendingRevealNumber = 0;
      clearTimeout(revealFallbackTimer);
      stopAutoDraw();
      stopConfetti();

      const kinhModal = document.getElementById("kinhModal");
      if (kinhModal) kinhModal.classList.remove("open");

      if (!IS_HOST) {
        const autoJoinedNewRound = state.players.some((p) => p.id === clientId);
        isSpectating = false;
        joinErrorMsg = "";
        pendingJoinPayload = null;
        if (autoJoinedNewRound) {
          hasJoinedSession = true;
          const joinModal = document.getElementById("joinModal");
          if (joinModal) joinModal.classList.remove("open");
          showToast(`Ván ${lastRound} đã mở! Vé mới của bạn đã sẵn sàng.`);
        } else {
          hasJoinedSession = false;
          const nameInput = document.getElementById("playerNameInput");
          if (nameInput && playerName) nameInput.value = playerName;
          const joinModal = document.getElementById("joinModal");
          if (joinModal) joinModal.classList.add("open");
          showToast(`Ván ${lastRound} đã mở! Bấm Tham gia phòng để tiếp tục chơi.`);
        }
      } else {
        showToast(`Đã mở Ván ${lastRound}! Đang chờ người chơi ghi danh lại.`);
      }
    }

    const pill = document.getElementById("statusPill");
    if (pill) {
      pill.textContent = statusLabel(state.status);
      pill.className = `status-pill ${state.status}`;
    }

    const banner = document.getElementById("waitingBanner");
    if (banner) {
      if (state.settings.show_waiting_hint && state.waiting_count > 0 && state.status === "playing") {
        banner.textContent = `🔥 HỒI HỘP! Đang có ${state.waiting_count} người CHỜ đúng 1 số nữa là KINH!`;
        banner.classList.add("show");
      } else {
        banner.classList.remove("show");
      }
    }

    // Xếp hàng trống dồn sau khi xướng số xong để không đè lên tiếng lắc bi / gọi số
    const nextWaiting = state.waiting_count || 0;
    const isNewDrawPacket = state.last_number > 0 && state.last_number !== prevLast;
    if (state.status === "playing" && nextWaiting > lastWaitingCountForSfx) {
      if (isNewDrawPacket) {
        pendingWaitingAlert = true;
      } else {
        playWaitingAlertSound();
      }
    }
    lastWaitingCountForSfx = state.status === "playing" ? nextWaiting : 0;

    // Đồng bộ nhạc nền Cha-cha-cha ngũ cung theo trạng thái & độ căng của ván
    syncBgmState(state);

    if (state.last_number === 0) {
      revealedNumber = 0;
      lastAnnouncedNumber = 0;
      renderNumberDisplay(state, 0);
    } else if (state.last_number !== prevLast) {
      lastAnnouncedNumber = state.last_number;
      const targetNum = state.last_number;
      if (prevLast === 0 && state.drawn_numbers.length > 1) {
        revealedNumber = targetNum;
        renderNumberDisplay(state, targetNum);
      } else {
        renderNumberDisplay(state, revealedNumber);
        announceAndRevealNumber(targetNum, () => {
          revealedNumber = targetNum;
          const bigBall = document.getElementById("bigBall");
          if (bigBall) {
            bigBall.classList.remove("rolling");
            bigBall.textContent = targetNum;
            bigBall.classList.remove("pop");
            void bigBall.offsetWidth;
            bigBall.classList.add("pop");
          }
          if (currentState) {
            renderNumberDisplay(currentState, targetNum);
            if (!IS_HOST) renderPlayerView(currentState);
          }
        });
      }
    } else {
      renderNumberDisplay(state, revealedNumber || state.last_number);
    }

    renderPlayersList(state);

    if (IS_HOST) {
      renderHostView(state);
      if (state.status === "finished" || state.drawn_numbers.length >= 90) {
        stopAutoDraw();
      }
    } else {
      updateJoinModalUI(state);
      renderPlayerView(state);
    }
  }

  function renderPlayersList(state) {
    const list = document.getElementById("playerList");
    const badge = document.getElementById("playerCountBadge");
    if (badge) badge.textContent = `${state.players.length} người`;
    if (!list) return;

    if (!state.players.length) {
      list.innerHTML = '<li style="font-size:13px;color:var(--muted);text-align:center;padding:12px;">Chưa có người chơi nào vào phòng</li>';
      return;
    }

    list.innerHTML = state.players.map((p) => {
      const showWait = state.settings.show_waiting_hint && p.is_waiting && state.status === "playing";
      const isMe = !IS_HOST && p.id === clientId;
      return `
        <li class="player-item ${showWait ? "waiting" : ""}">
          <span class="player-name">
            <span class="dot ${p.online ? "" : "offline"}"></span>
            ${escapeHtml(p.name)}${isMe ? " (Bạn)" : ""}
          </span>
          <span style="display:flex;gap:5px;align-items:center;">
            ${showWait ? '<span class="badge badge-wait">🔥 Chờ 1 số</span>' : ""}
            <span class="badge badge-ticket">${p.tickets.length} vé</span>
          </span>
        </li>
      `;
    }).join("");
  }

  // ===== Host Specific =====
  function initHost() {
    const board = document.getElementById("masterBoard");
    if (board) {
      let html = "";
      for (let i = 1; i <= 90; i++) {
        html += `<div class="board-cell" id="bcell-${i}">${i}</div>`;
      }
      board.innerHTML = html;
    }

    fetch("/api/info")
      .then((r) => r.json())
      .then((info) => {
        const el = document.getElementById("playUrlText");
        if (el) el.textContent = info.play_url;
        const copyBtn = document.getElementById("copyLinkBtn");
        if (copyBtn) {
          copyBtn.onclick = () => {
            navigator.clipboard.writeText(info.play_url).then(() => {
              showToast("Đã copy link phòng! Gửi vào nhóm chat cho mọi người.");
            }).catch(() => {
              prompt("Copy link gửi người chơi:", info.play_url);
            });
          };
        }
      })
      .catch(() => {});

    document.getElementById("drawBtn").onclick = () => {
      ensureAudioCtx();
      sendWS("draw_number");
    };

    document.getElementById("autoDrawBtn").onclick = () => {
      ensureAudioCtx();
      if (autoTimer) stopAutoDraw();
      else startAutoDraw();
    };

    document.getElementById("autoIntervalSelect").onchange = () => {
      if (autoTimer) {
        stopAutoDraw();
        startAutoDraw();
      }
    };

    document.getElementById("resetBtn").onclick = () => {
      if (currentState && currentState.status === "playing" && currentState.drawn_numbers.length > 0) {
        if (!confirm("Ván đang chơi, bạn có chắc muốn tạo ván mới không?")) return;
      }
      stopAutoDraw();
      sendWS("reset_game");
    };

    const pushSettings = () => {
      sendWS("update_settings", {
        max_tickets: parseInt(document.getElementById("maxTicketsSelect").value, 10),
        auto_highlight: document.getElementById("autoHighlightToggle").checked,
        show_waiting_hint: document.getElementById("waitingHintToggle").checked,
      });
    };

    document.getElementById("maxTicketsSelect").onchange = pushSettings;
    document.getElementById("autoHighlightToggle").onchange = pushSettings;
    document.getElementById("waitingHintToggle").onchange = pushSettings;

    document.addEventListener("keydown", (e) => {
      if (e.code === "Space" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        if (currentState && currentState.status !== "finished") {
          ensureAudioCtx();
          sendWS("draw_number");
        }
      }
    });
  }

  function startAutoDraw() {
    if (currentState && currentState.status === "finished") return;
    const ms = parseInt(document.getElementById("autoIntervalSelect").value, 10) || 5000;
    sendWS("draw_number");
    autoTimer = setInterval(() => {
      if (!currentState || currentState.status === "finished" || currentState.drawn_numbers.length >= 90) {
        stopAutoDraw();
        return;
      }
      sendWS("draw_number");
    }, ms);
    const btn = document.getElementById("autoDrawBtn");
    if (btn) {
      btn.textContent = "⏸ Dừng tự động";
      btn.classList.remove("btn-green");
      btn.classList.add("btn-gold");
    }
  }

  function stopAutoDraw() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    const btn = document.getElementById("autoDrawBtn");
    if (btn) {
      btn.textContent = "▶ Tự động bốc";
      btn.classList.remove("btn-gold");
      btn.classList.add("btn-green");
    }
  }

  function renderHostView(state) {
    const roundLabel = document.getElementById("roundLabel");
    if (roundLabel) roundLabel.textContent = `Ván ${state.round || 1} • Chạy nội bộ qua mạng LAN`;

    const drawBtn = document.getElementById("drawBtn");
    if (drawBtn) {
      drawBtn.disabled = state.status === "finished" || state.drawn_numbers.length >= 90;
    }

    const maxSel = document.getElementById("maxTicketsSelect");
    const autoHi = document.getElementById("autoHighlightToggle");
    const waitHi = document.getElementById("waitingHintToggle");
    if (maxSel) maxSel.value = String(state.settings.max_tickets);
    if (autoHi) autoHi.checked = !!state.settings.auto_highlight;
    if (waitHi) waitHi.checked = !!state.settings.show_waiting_hint;
  }

  // ===== Player Specific =====
  function renderJoinTicketChoices(maxTickets) {
    const container = document.getElementById("joinTicketCount");
    if (!container) return;
    const maxVal = Math.max(1, Math.min(4, maxTickets || 4));
    if (selectedTicketCount > maxVal) selectedTicketCount = maxVal;
    if (selectedTicketCount < 1) selectedTicketCount = 1;

    container.innerHTML = "";
    for (let n = 1; n <= maxVal; n++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn ${selectedTicketCount === n ? "btn-primary" : "btn-outline"}`;
      btn.style.flex = "1";
      btn.textContent = `${n} tờ`;
      btn.onclick = () => {
        selectedTicketCount = n;
        localStorage.setItem(STORAGE_KEYS.ticketCount, String(n));
        renderJoinTicketChoices(maxVal);
      };
      container.appendChild(btn);
    }
  }

  function updateJoinModalUI(state) {
    if (!state) return;
    const title = document.getElementById("joinModalTitle");
    const notice = document.getElementById("joinStatusNotice");
    const ticketGroup = document.getElementById("joinTicketGroup");
    const submitBtn = document.getElementById("joinSubmitBtn");
    const spectateBtn = document.getElementById("spectateBtn");
    const closeBtn = document.getElementById("closeJoinModalBtn");

    renderJoinTicketChoices(state.settings.max_tickets);

    const alreadyInRoom = state.players.some((p) => p.id === clientId);
    const isFinished = state.status === "finished";
    const gameStarted = state.status === "playing" || state.status === "paused";

    if (alreadyInRoom) {
      title.textContent = hasJoinedSession ? "✏️ Sửa tên / Số vé" : "🏮 Tiếp tục ván đang chơi";
      notice.className = "join-notice info";
      notice.textContent = gameStarted
        ? "✅ Bạn đã tham gia ván này trước đó! Bạn có thể sửa tên và tiếp tục giữ nguyên tờ vé đang dò."
        : "✅ Bạn đã có mặt trong phòng! Bạn có thể sửa tên hoặc đổi số lượng vé.";
      notice.style.display = "block";
      if (ticketGroup) ticketGroup.style.display = state.status === "waiting" ? "block" : "none";
      submitBtn.disabled = false;
      submitBtn.textContent = hasJoinedSession ? "💾 Lưu thay đổi" : "▶ Tiếp tục chơi";
      if (spectateBtn) spectateBtn.style.display = "none";
      if (closeBtn) closeBtn.style.display = hasJoinedSession ? "block" : "none";
    } else if (isFinished) {
      title.textContent = "🏮 Ghi danh ván mới";
      notice.className = "join-notice info";
      notice.textContent = "🎉 Ván trước đã kết thúc! Chọn số tờ vé và bấm Ghi danh để vào vòng đợi ván mới.";
      notice.style.display = "block";
      if (ticketGroup) ticketGroup.style.display = "block";
      submitBtn.disabled = false;
      submitBtn.textContent = "🎟️ Ghi danh vào vòng đợi";
      if (spectateBtn) spectateBtn.style.display = "none";
      if (closeBtn) closeBtn.style.display = "none";
    } else if (gameStarted) {
      title.textContent = "⏳ Ván chơi đã bắt đầu";
      notice.className = "join-notice error";
      notice.textContent = joinErrorMsg || "Chủ phòng đã bắt đầu rao số, bạn không thể tham gia giữa ván. Hãy chờ ván mới hoặc bấm xem trực tiếp bên dưới!";
      notice.style.display = "block";
      if (ticketGroup) ticketGroup.style.display = "none";
      submitBtn.disabled = true;
      submitBtn.textContent = "🚫 Không thể vào giữa ván";
      if (spectateBtn) spectateBtn.style.display = "block";
      if (closeBtn) closeBtn.style.display = "none";
    } else {
      title.textContent = "🏮 Tham gia phòng Lô Tô";
      if (joinErrorMsg) {
        notice.className = "join-notice error";
        notice.textContent = joinErrorMsg;
        notice.style.display = "block";
      } else {
        notice.style.display = "none";
      }
      if (ticketGroup) ticketGroup.style.display = "block";
      submitBtn.disabled = false;
      submitBtn.textContent = "🎟️ Tham gia phòng";
      if (spectateBtn) spectateBtn.style.display = "none";
      if (closeBtn) closeBtn.style.display = "none";
    }
  }

  function initPlayer() {
    const nameInput = document.getElementById("playerNameInput");
    if (nameInput && playerName) nameInput.value = playerName;

    const joinModal = document.getElementById("joinModal");
    renderJoinTicketChoices(4);

    document.getElementById("joinForm").onsubmit = (e) => {
      e.preventDefault();
      ensureAudioCtx();
      loadVietnameseVoice();
      const name = nameInput.value.trim();
      if (!name) return;
      playerName = name;
      localStorage.setItem(STORAGE_KEYS.name, playerName);
      localStorage.setItem(STORAGE_KEYS.ticketCount, String(selectedTicketCount));
      const payload = {
        client_id: clientId,
        name: playerName,
        ticket_count: selectedTicketCount,
      };
      if (!sendWS("join", payload)) {
        pendingJoinPayload = payload;
        showToast("Đang kết nối lại tới phòng...");
      }
    };

    document.getElementById("spectateBtn").onclick = () => {
      ensureAudioCtx();
      isSpectating = true;
      joinModal.classList.remove("open");
      showToast("Đang xem trực tiếp — bạn sẽ được tham gia ngay khi Host mở ván mới!");
    };

    document.getElementById("closeJoinModalBtn").onclick = () => {
      joinModal.classList.remove("open");
    };

    document.getElementById("editNameBtn").onclick = () => {
      if (nameInput && playerName) nameInput.value = playerName;
      updateJoinModalUI(currentState);
      joinModal.classList.add("open");
      if (nameInput) {
        nameInput.focus();
        nameInput.select();
      }
    };
  }

  function exitToJoinLobby() {
    stopConfetti();
    const kinhModal = document.getElementById("kinhModal");
    if (kinhModal) kinhModal.classList.remove("open");
    sendWS("leave_room");
  }

  function renderPlayerView(state) {
    const me = state.players.find((p) => p.id === clientId);
    const queuedMe = (state.queued_players || []).find((q) => q.id === clientId);
    const headerInfo = document.getElementById("playerHeaderInfo");
    if (headerInfo) {
      if (me) {
        const modeLabel = state.settings.auto_highlight ? "Tự động dò" : "Tự dò tay";
        headerInfo.textContent = `Người chơi: ${me.name} • Ván ${state.round || 1} • ${modeLabel}`;
      } else if (queuedMe) {
        headerInfo.textContent = `${queuedMe.name} • Đã vào vòng đợi ván mới`;
      } else if (isSpectating) {
        headerInfo.textContent = `Đang xem trực tiếp (Chờ ván mới) • Ván ${state.round || 1}`;
      } else {
        headerInfo.textContent = `Ván ${state.round || 1} • Chưa tham gia`;
      }
    }

    const finishedBanner = document.getElementById("finishedBanner");
    if (finishedBanner) {
      finishedBanner.style.display = me && state.status === "finished" ? "flex" : "none";
    }

    const waitingToolbar = document.getElementById("waitingToolbar");
    const countBtns = document.getElementById("ticketCountBtns");

    if (waitingToolbar) {
      waitingToolbar.style.display = me && state.status === "waiting" ? "flex" : "none";
    }
    const poolInfoHint = document.getElementById("poolInfoHint");
    if (poolInfoHint && typeof state.pool_remaining === "number" && typeof state.pool_total === "number") {
      poolInfoHint.textContent = `12 màu • Kho còn ${state.pool_remaining}/${state.pool_total} tờ trống (mỗi người nhận vé riêng không trùng).`;
    }

    if (countBtns && me && state.status === "waiting") {
      countBtns.innerHTML = "";
      for (let n = 1; n <= state.settings.max_tickets; n++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `btn btn-sm ${me.tickets.length === n ? "btn-primary" : "btn-outline"}`;
        b.textContent = `${n} tờ`;
        b.onclick = () => {
          selectedTicketCount = n;
          localStorage.setItem(STORAGE_KEYS.ticketCount, String(n));
          sendWS("set_ticket_count", { count: n });
        };
        countBtns.appendChild(b);
      }
    }

    const grid = document.getElementById("ticketsGrid");
    if (!grid) return;

    if (!me) {
      grid.dataset.count = "1";
      if (queuedMe) {
        grid.innerHTML = `<div class="card" style="text-align:center;padding:36px 20px;border-color:#4ade80;background:#f0fdf4;"><h3 style="color:#15803d;margin-bottom:8px;">✅ Đã ghi danh vào vòng đợi ván mới!</h3><p style="color:var(--text);margin-bottom:10px;"><strong>${escapeHtml(queuedMe.name)}</strong> (${queuedMe.ticket_count} tờ vé) — đang chờ Chủ phòng bấm <strong>Ván mới</strong> để phát vé.</p><button class="btn btn-outline btn-sm" type="button" id="openJoinInlineBtn">✏️ Sửa tên / Đổi số vé</button></div>`;
      } else if (state.status === "waiting" || state.status === "finished") {
        grid.innerHTML = '<div class="card" style="text-align:center;padding:36px 20px;"><p style="margin-bottom:12px;color:var(--muted);">Nhập tên và chọn số lượng vé để vào phòng!</p><button class="btn btn-primary btn-lg" type="button" id="openJoinInlineBtn">🎟️ Tham gia phòng</button></div>';
      } else {
        grid.innerHTML = '<div class="card" style="text-align:center;padding:36px 20px;"><h3 style="color:var(--primary);margin-bottom:8px;">👁️ Bạn đang xem trực tiếp</h3><p style="color:var(--muted);">Ván hiện tại đã bắt đầu rao số. Bạn sẽ tự động được mời tham gia khi chủ phòng mở <strong>Ván mới</strong>!</p></div>';
      }
      const inlineBtn = document.getElementById("openJoinInlineBtn");
      if (inlineBtn) {
        inlineBtn.onclick = () => {
          updateJoinModalUI(currentState);
          document.getElementById("joinModal").classList.add("open");
        };
      }
      return;
    }

    grid.dataset.count = String(Math.min(Math.max(me.tickets.length, 1), 4));

    const isHoldingLatest = state.last_number > 0 && revealedNumber !== state.last_number;
    const visibleDrawn = isHoldingLatest ? state.drawn_numbers.slice(0, -1) : state.drawn_numbers;
    const drawnSet = new Set(visibleDrawn);
    const autoMode = !!state.settings.auto_highlight;
    const canEdit = state.status === "waiting";
    const canKinh = state.status === "playing" || state.status === "paused";

    grid.innerHTML = me.tickets.map((ticket, tIdx) => {
      const accentColor = normalizeTicketColor(ticket.color);
      const serverMarks = new Set(Array.isArray(ticket.marked) ? ticket.marked : []);
      let bestRow = 0;
      let bestCount = -1;

      const blocksHtml = [0, 1, 2].map((blockIdx) => {
        const rowsHtml = [0, 1, 2].map((offset) => {
          const r = blockIdx * 3 + offset;
          let markedInRow = 0;
          let drawnInRow = 0;

          const cellsHtml = ticket.grid[r].map((val) => {
            if (!val) return '<div class="t-cell empty"></div>';
            const isDrawn = drawnSet.has(val);
            const isMarked = autoMode ? isDrawn : serverMarks.has(val);
            if (isMarked) markedInRow++;
            if (isDrawn) drawnInRow++;
            return `<div class="t-cell has-num ${isMarked ? "marked" : ""}" data-ticket="${ticket.id}" data-num="${val}"><span>${val}</span></div>`;
          }).join("");

          const score = Math.max(markedInRow, state.settings.auto_highlight ? drawnInRow : 0);
          if (score > bestCount) {
            bestCount = score;
            bestRow = r;
          }

          const rowClass = markedInRow >= 5 ? "row-win" : (markedInRow === 4 ? "row-ready" : "");
          const floatingKinh = canKinh && markedInRow >= 5
            ? `<button class="row-kinh-pill" type="button" data-kinh-ticket="${ticket.id}" data-kinh-row="${r}" title="Hô KINH hàng ${r + 1}">KINH!</button>`
            : "";
          return `
            <div class="ticket-row ${rowClass}">
              ${cellsHtml}
              ${floatingKinh}
            </div>
          `;
        }).join("");
        return `<div class="ticket-block">${rowsHtml}</div>`;
      }).join("");

      const colorSelectHtml = canEdit
        ? `<select class="color-select" data-color-select="${ticket.id}" title="Đổi màu vé (12 màu)">
            ${TICKET_COLORS.map((c) => `<option value="${c.hex}" ${accentColor === c.hex ? "selected" : ""}>${c.icon} ${c.name}</option>`).join("")}
          </select>`
        : "";

      const sheetLabel = ticket.sheet_number ? `Tờ #${ticket.sheet_number}` : `Vé #${tIdx + 1}`;

      return `
        <div class="ticket-card" style="--ticket-accent:${accentColor}">
          <div class="ticket-header">
            <div class="ticket-title">🎟️ ${sheetLabel}</div>
            <div class="ticket-actions">
              ${colorSelectHtml}
              ${canEdit ? `<button class="btn btn-outline btn-sm" type="button" data-reroll-ticket="${ticket.id}">🔀 Đổi tờ</button>` : ""}
            </div>
          </div>
          <div class="ticket-blocks">${blocksHtml}</div>
          <div class="ticket-footer">
            <span class="hint-text">${canEdit ? "Chờ Host bắt đầu..." : (autoMode ? "⚡ Tự động dò số" : "👆 Phải bấm đánh dấu số!")}</span>
            <button class="btn btn-primary btn-sm" type="button" data-kinh-ticket="${ticket.id}" data-kinh-row="${bestRow}" ${canKinh ? "" : "disabled"}>🎉 HÔ KINH!</button>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".t-cell.has-num").forEach((cell) => {
      cell.onclick = () => {
        if (autoMode) return;
        const tid = cell.dataset.ticket;
        const num = parseInt(cell.dataset.num, 10);
        playStampSound();
        sendWS("toggle_mark", { ticket_id: tid, number: num });
      };
    });

    grid.querySelectorAll("[data-reroll-ticket]").forEach((btn) => {
      btn.onclick = () => {
        const tid = btn.dataset.rerollTicket;
        delete markedMap[tid];
        saveMarks();
        sendWS("reroll_ticket", { ticket_id: tid });
      };
    });

    grid.querySelectorAll("[data-color-select]").forEach((sel) => {
      sel.onchange = () => {
        const tid = sel.dataset.colorSelect;
        const hex = sel.value;
        delete markedMap[tid];
        saveMarks();
        sendWS("reroll_ticket", { ticket_id: tid, color: hex });
      };
    });

    grid.querySelectorAll("[data-kinh-ticket]").forEach((btn) => {
      btn.onclick = () => {
        ensureAudioCtx();
        const tid = btn.dataset.kinhTicket;
        const row = parseInt(btn.dataset.kinhRow, 10);
        sendWS("claim_kinh", { ticket_id: tid, row_index: row });
      };
    });
  }

  // ===== Hiệu ứng pháo giấy (Confetti) + Emoji mặt meme vui vẻ =====
  const WIN_MEMES = [
    { emojis: "🥳😎👑", caption: "Đỉnh của chóp! Hốt trọn ổ rồi anh em ơi!" },
    { emojis: "🤑🎉🙌", caption: "Tay thơm quá trời ơi, nhân phẩm vô cực!" },
    { emojis: "😆🏆✨", caption: "Kinh chuẩn không cần chỉnh, vỗ tay rần rần!" },
    { emojis: "🤩🎊🕺", caption: "Vua Lô Tô đã gọi tên, khao cả phòng thôi!" },
  ];

  const FAIL_MEMES = [
    { emojis: "🤡😂💀", caption: "Bình tĩnh nào, dò lại cho kỹ kẻo hớ nha!" },
    { emojis: "🫣🤣🎺", caption: "Còi báo động kêu vang — kinh hụt mất tiêu rồi!" },
  ];

  let confettiRaf = null;
  let confettiStopTimer = null;

  function stopConfetti() {
    if (confettiRaf) {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = null;
    }
    clearTimeout(confettiStopTimer);
    const canvas = document.getElementById("confettiCanvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function launchConfetti(durationMs = 5500) {
    stopConfetti();
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#fde047", "#14b8a6"];
    const particles = [];
    for (let i = 0; i < 150; i++) {
      const fromLeft = i % 2 === 0;
      particles.push({
        x: fromLeft ? Math.random() * canvas.width * 0.35 : canvas.width * 0.65 + Math.random() * canvas.width * 0.35,
        y: -20 - Math.random() * canvas.height * 0.5,
        vx: (Math.random() - 0.5) * 6,
        vy: 2.5 + Math.random() * 5.2,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        shape: i % 3,
      });
    }

    const start = performance.now();
    function tick(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const elapsed = now - start;
      const fade = elapsed > durationMs - 1000 ? Math.max(0, (durationMs - elapsed) / 1000) : 1;
      ctx.globalAlpha = fade;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.rot += p.vrot;
        if (p.y > canvas.height + 20 && elapsed < durationMs - 1200) {
          p.y = -15;
          p.x = Math.random() * canvas.width;
          p.vy = 2.5 + Math.random() * 4;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 0) {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
        } else if (p.shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size * 0.75, p.size * 0.75);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      if (elapsed < durationMs) {
        confettiRaf = requestAnimationFrame(tick);
      } else {
        stopConfetti();
      }
    }
    confettiRaf = requestAnimationFrame(tick);
    confettiStopTimer = setTimeout(stopConfetti, durationMs + 100);
  }

  // ===== Public Cross-Check Modal (KINH! / KINH HỤT!) =====
  function handleKinhResult(res) {
    if (res.valid) {
      playWinSound();
      launchConfetti(5500);
      if (IS_HOST) stopAutoDraw();
    } else {
      playFailSound();
      stopConfetti();
    }

    const modal = document.getElementById("kinhModal");
    const memeHero = document.getElementById("kinhMemeHero");
    const memeCaption = document.getElementById("kinhMemeCaption");
    const title = document.getElementById("kinhModalTitle");
    const desc = document.getElementById("kinhModalDesc");
    const numsWrap = document.getElementById("kinhModalNumbers");
    const ticketWrap = document.getElementById("kinhModalTicket");
    if (!modal) return;

    const pick = res.valid
      ? WIN_MEMES[Math.floor(Math.random() * WIN_MEMES.length)]
      : FAIL_MEMES[Math.floor(Math.random() * FAIL_MEMES.length)];

    if (memeHero) {
      memeHero.textContent = pick.emojis;
      memeHero.className = `kinh-meme-hero ${res.valid ? "win" : "fail"}`;
    }
    if (memeCaption) {
      memeCaption.textContent = pick.caption;
      memeCaption.style.color = res.valid ? "#b45309" : "#dc2626";
    }

    title.textContent = res.valid ? "🎉 CHÚC MỪNG KINH THÀNH CÔNG!" : "📣 BÁO ĐỘNG: KINH HỤT!";
    title.style.color = res.valid ? "#15803d" : "#dc2626";
    desc.textContent = res.message;

    const drawnSet = new Set((currentState && currentState.drawn_numbers) || []);
    numsWrap.innerHTML = (res.numbers || []).map((n) => {
      const ok = drawnSet.has(n);
      return `<div class="kinh-ball ${ok ? "ok" : "miss"}" title="${ok ? "Đã gọi" : "Chưa gọi"}">${n}</div>`;
    }).join("");

    if (res.ticket && res.ticket.grid) {
      const r = res.row_index;
      const accent = normalizeTicketColor(res.ticket.color);
      const rowCells = res.ticket.grid[r].map((val) => {
        if (!val) return '<div class="t-cell empty"></div>';
        const ok = drawnSet.has(val);
        return `<div class="t-cell ${ok ? "check-ok" : "check-miss"}">${val}</div>`;
      }).join("");
      ticketWrap.innerHTML = `
        <div style="font-size:12px;text-align:center;color:var(--muted);margin-bottom:6px;">
          Dò chéo hàng ${r + 1} trên vé của <strong>${escapeHtml(res.player_name)}</strong> (Xanh = Đã gọi, Đỏ = Chưa gọi)
        </div>
        <div class="ticket-block" style="--ticket-accent:${accent};">
          <div class="ticket-row" style="grid-template-columns:repeat(9, 1fr);">${rowCells}</div>
        </div>
      `;
    } else {
      ticketWrap.innerHTML = "";
    }

    const exitBtn = document.getElementById("kinhExitToJoinBtn");
    if (exitBtn) {
      exitBtn.style.display = !IS_HOST && res.valid ? "inline-flex" : "none";
    }

    modal.classList.add("open");
  }

  // ===== Quick Chat & Common Controls =====
  function initCommon() {
    const exitFinishedBtn = document.getElementById("exitFinishedBtn");
    if (exitFinishedBtn) {
      exitFinishedBtn.onclick = () => exitToJoinLobby();
    }
    const kinhExitBtn = document.getElementById("kinhExitToJoinBtn");
    if (kinhExitBtn) {
      kinhExitBtn.onclick = () => exitToJoinLobby();
    }
    const soundBtn = document.getElementById("soundToggleBtn");
    if (soundBtn) {
      soundBtn.onclick = () => {
        soundEnabled = !soundEnabled;
        soundBtn.textContent = soundEnabled ? "🔊 Âm thanh: Bật" : "🔇 Âm thanh: Tắt";
        if (!soundEnabled && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
        applyBgmGain();
        if (!soundEnabled) stopBgm();
        else if (currentState) syncBgmState(currentState);
      };
    }

    const bgmBtn = document.getElementById("bgmToggleBtn");
    if (bgmBtn) {
      updateBgmButtonUI();
      bgmBtn.onclick = () => {
        ensureAudioCtx();
        bgmEnabled = !bgmEnabled;
        updateBgmButtonUI();
        applyBgmGain();
        if (bgmEnabled && currentState) syncBgmState(currentState);
        else stopBgm();
      };
    }

    const bgmSlider = document.getElementById("bgmVolumeSlider");
    if (bgmSlider) {
      bgmSlider.value = String(Math.round(bgmVolume * 100));
      bgmSlider.oninput = () => {
        ensureAudioCtx();
        bgmVolume = Math.max(0, Math.min(1, parseInt(bgmSlider.value, 10) / 100));
        applyBgmGain(true);
      };
    }

    const closeKinhBtn = document.getElementById("closeKinhModalBtn");
    if (closeKinhBtn) {
      closeKinhBtn.onclick = () => {
        stopConfetti();
        document.getElementById("kinhModal").classList.remove("open");
      };
    }

    const quickWrap = document.getElementById("quickChatBtns");
    if (quickWrap) {
      quickWrap.innerHTML = QUICK_CHATS.map((text) =>
        `<button type="button" class="chip-btn">${escapeHtml(text)}</button>`
      ).join("");
      quickWrap.querySelectorAll(".chip-btn").forEach((btn) => {
        btn.onclick = () => {
          sendWS("quick_chat", {
            sender: IS_HOST ? "Host 🎙️" : (playerName || "Người chơi"),
            text: btn.textContent,
          });
        };
      });
    }

    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatInput");
    if (chatForm && chatInput) {
      chatForm.onsubmit = (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;
        sendWS("quick_chat", {
          sender: IS_HOST ? "Host 🎙️" : (playerName || "Người chơi"),
          text,
        });
        chatInput.value = "";
      };
    }
  }

  function appendChat(sender, text) {
    const feed = document.getElementById("chatFeed");
    if (!feed) return;
    const div = document.createElement("div");
    div.className = "chat-msg";
    div.innerHTML = `<strong>${escapeHtml(sender)}:</strong> ${escapeHtml(text)}`;
    feed.appendChild(div);
    feed.scrollTop = feed.scrollHeight;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ===== Boot =====
  initCommon();
  if (IS_HOST) initHost();
  else initPlayer();
  connectWS();
})();
