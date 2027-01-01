// ─── I18N (TH / EN) ──────────────────────────────────────────────────────────
// Default: Thai ('th'), persisted in localStorage under 'tt_lang'.
// Universal trading terms (Win Rate, Profit Factor, P&L, Long/Short, Entry/Exit, R:R, SL/TP)
// stay in English in Thai mode for natural modern trader readability.
(function () {
  'use strict';

  const LANG_KEY = 'tt_lang';

  const DICT = {
    th: {
      // Loading & Auth
      'common.loading': 'กำลังโหลด...',
      'common.cancel': 'ยกเลิก',
      'common.confirm': 'ยืนยัน',
      'common.close': 'ปิด',
      'common.save': 'บันทึก',
      'common.create': 'สร้างพอร์ต',
      'common.apply': 'บันทึกค่า',
      'common.none': 'ไม่มี',
      'common.langToggle': 'สลับภาษา TH / EN',
      'common.langLabel': 'ภาษา: ไทย (TH)',
      'common.langShort': 'TH',

      'auth.tagline': 'TRADING JOURNAL',
      'auth.loginTitle': 'เข้าสู่ระบบ',
      'auth.registerTitle': 'สมัครสมาชิก',
      'auth.email': 'อีเมล',
      'auth.password': 'รหัสผ่าน',
      'auth.emailPh': 'trader@email.com',
      'auth.loginBtn': 'เข้าสู่ระบบ',
      'auth.registerBtn': 'สร้างบัญชีใหม่',
      'auth.loadingBtn': 'กำลังดำเนินการ...',
      'auth.forgot': 'ลืมรหัสผ่าน?',
      'auth.noAccount': 'ยังไม่มีบัญชี?',
      'auth.hasAccount': 'มีบัญชีแล้ว?',
      'auth.registerLink': 'สมัครสมาชิก',
      'auth.loginLink': 'เข้าสู่ระบบ',
      'auth.errCaptcha': 'กรุณายืนยัน CAPTCHA (Turnstile) ก่อน',
      'auth.errRequired': 'กรุณาใส่ email และ password',
      'auth.errInvalidEmail': 'Email ไม่ถูกต้อง',
      'auth.errEmailFormat': 'รูปแบบ email ไม่ถูกต้อง',
      'auth.errPassLen': 'Password ต้องมีอย่างน้อย 6 ตัวอักษร',
      'auth.errLogin': 'Email หรือ Password ไม่ถูกต้อง',
      'auth.errForgotEmail': 'กรุณาใส่ email ก่อนแล้วกดลืมรหัสผ่าน',
      'auth.okSignup': 'สมัครสมาชิกสำเร็จ! ✓ กรุณาเช็ค email เพื่อยืนยัน',
      'auth.okReset': 'ส่งลิงก์รีเซ็ตรหัสผ่านไปที่ email แล้ว',
      'auth.waitCooldown': 'กรุณารออีก {s} วินาที',
      'auth.recoveryTitle': 'ตั้งรหัสผ่านใหม่',
      'auth.newPass': 'รหัสผ่านใหม่',
      'auth.newPass2': 'ยืนยันรหัสผ่านใหม่',
      'auth.newPassBtn': 'บันทึกรหัสผ่านใหม่',
      'auth.errPassMatch': 'รหัสผ่านทั้งสองช่องไม่ตรงกัน',
      'auth.errServer': 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่ภายหลัง',
      'auth.errLink': 'ลิงก์ใช้ไม่ได้หรือหมดอายุแล้ว กรุณาขอลิงก์ใหม่',
      'auth.okNewPass': 'เปลี่ยนรหัสผ่านแล้ว',

      // 3D Intro
      'intro.loading': 'กำลังโหลดอินโทร 3D',
      'intro.skip': 'ข้ามอินโทร',
      'intro.skipAria': 'ข้ามอินโทรและเข้าสู่แดชบอร์ด',
      'intro.enter': 'เข้าสู่แดชบอร์ด',
      'intro.heroTitle': 'จากหนึ่งเทรด\nสู่ภาพทั้งพอร์ต',
      'intro.heroSub': 'จดออเดอร์แรกของคุณ แล้วดูมันกลายเป็นสถิติที่ใช้ตัดสินใจได้จริง',
      'intro.ch0Name': 'เริ่มต้น',
      'intro.ch1Name': 'บันทึก',
      'intro.ch1Title': 'เริ่มจากจด\nหนึ่งเทรด',
      'intro.ch1Desc': 'บันทึก Entry, Exit, Size และเหตุผลที่เข้าเทรด',
      'intro.ch2Name': 'ความเสี่ยง',
      'intro.ch2Title': 'กำหนดความเสี่ยง\nก่อนเข้าออเดอร์',
      'intro.ch2Desc': 'ใส่ SL และ TP แล้วฟอร์มจะแสดงตัวอย่าง P&L ขณะกรอก และเก็บค่า R ให้',
      'intro.ch3Name': 'ค่า R',
      'intro.ch3Title': 'วัดผลเทรดนั้น\nเป็นค่า R',
      'intro.ch3Desc': 'R คือกำไรหรือขาดทุนหารด้วยจำนวนเงินที่เสี่ยง เทรดนี้เสี่ยง 1 ส่วน ได้กลับมา 1.8 ส่วน',
      'intro.ch4Name': 'Equity Curve',
      'intro.ch4Title': 'ทุกเทรดต่อกัน\nเป็นเส้นเดียว',
      'intro.ch4Desc': 'Equity Curve วาดจากเทรดทั้งหมดในพอร์ตที่คุณเลือก แท่งสีส้มคือช่วงที่กำไร',
      'intro.ch5Name': 'สถิติ',
      'intro.ch5Title': 'อ่านสถิติ\nการเทรดของคุณ',
      'intro.ch5Desc': 'Win Rate, Profit Factor และ Max Drawdown อัปเดตทุกครั้งที่บันทึก',
      'intro.ch6Name': 'พอร์ต',
      'intro.ch6Title': 'หนึ่งพอร์ต\nต่อหนึ่งบัญชี',
      'intro.ch6Desc': 'แยกบัญชีส่วนตัวกับ Prop Firm ออกจากกัน แต่ละพอร์ตมียอดเงินและเทรดของตัวเอง',
      'intro.ch7Name': 'แดชบอร์ด',
      'intro.ch7Title': 'ทุกอย่างอยู่ใน\nแดชบอร์ดเดียว',
      'intro.ch7Desc': 'กราฟ ปฏิทินกำไรขาดทุน และออเดอร์ล่าสุด เลื่อนต่อเพื่อเข้าใช้งานได้เลย',
      'intro.cardReason': 'เหตุผล',
      'intro.cardReasonVal': 'เบรกแนวต้าน',
      'intro.lblRisk': 'เงินที่เสี่ยง',
      'intro.lblGain': 'กำไรที่ได้',
      'intro.sample': 'ตัวเลขตัวอย่าง จะเปลี่ยนเป็นของคุณเมื่อบันทึกเทรดแรก',
      'intro.scroll': 'เลื่อนลงเพื่อเริ่ม',
      'intro.liveChapter': 'บทที่ {i} จาก {n}: {name}',
      'intro.jumpChapter': 'ข้ามไปยังบทที่ {i}: {name}',

      // Nav Rail & Mobile Tabbar & More Sheet
      'nav.dashboard': 'ภาพรวม',
      'nav.dashboardTitle': 'ภาพรวม Dashboard',
      'nav.journal': 'บันทึกเทรด',
      'nav.journalTitle': 'สมุดบันทึกเทรดทั้งหมด',
      'nav.heatmap': 'Heatmap',
      'nav.heatmapTitle': 'ปฏิทินกำไร-ขาดทุน',
      'nav.analytics': 'วิเคราะห์ผล',
      'nav.analyticsTitle': 'วิเคราะห์ผลและสถิติ',
      'nav.settings': 'ตั้งค่า',
      'nav.settingsTitle': 'ตั้งค่าพอร์ตโฟลิโอ',
      'nav.intro': 'อินโทร 3D',
      'nav.introTitle': 'ดูอินโทร 3D อีกครั้ง',
      'nav.themeTitle': 'สลับธีม มืด / สว่าง',
      'nav.logout': 'ออกจากระบบ',
      'nav.more': 'เพิ่มเติม',
      'nav.newTradeAria': 'บันทึกออเดอร์ใหม่',
      'nav.portfolioSettings': 'ตั้งค่าพอร์ต',
      'nav.tickerSettings': 'ตั้งค่าแถบข่าว FX',
      'nav.switchTheme': 'สลับธีม มืด / สว่าง',
      'nav.replayIntro': 'ดูอินโทร 3D อีกครั้ง',

      // Header
      'header.searchPh': 'ค้นหา Symbol, Setup, Tag...',
      'header.searchAria': 'ค้นหาออเดอร์',
      'header.tickerTitle': 'ตั้งค่าแถบข่าว FX สด',

      // Stats Cards & Hero Equity
      'stats.totalPnl': 'TOTAL P&L',
      'stats.winRate': 'WIN RATE',
      'stats.profitFactor': 'PROFIT FACTOR',
      'stats.bestTrade': 'BEST TRADE',
      'stats.onInitial': 'เทียบทุนเริ่มต้น',
      'stats.vs50': 'เทียบ 50% · {w}W / {l}L',
      'stats.avgWinLoss': 'เฉลี่ยกำไร / เฉลี่ยขาดทุน',
      'stats.worstTrade': 'ออเดอร์ที่แย่สุด',

      'equity.balanceLabel': 'ยอดเงินพอร์ตรวม',
      'equity.allTime': 'ทั้งหมด',
      'equity.month': 'เดือนนี้',
      'equity.week': 'สัปดาห์นี้',
      'equity.last30d': '30 วันล่าสุด',
      'equity.extendTitle': 'ขยายเต็มจอ',
      'equity.statTotalPnl': 'TOTAL P&L',
      'equity.statWinRate': 'WIN RATE',
      'equity.statMaxDD': 'MAX DRAWDOWN',
      'equity.statTrades': 'จำนวนเทรด',
      'equity.growthTrend': 'แนวโน้มเติบโต',
      'equity.benchmarkBase': 'เงินทุนเริ่มต้น',
      'equity.rangeStart': 'ยอดต้นช่วง',
      'equity.tooltipEquity': 'Equity',

      // Heatmap
      'hmap.title': 'Trading P&L Heatmap',
      'hmap.prevMonth': 'เดือนก่อนหน้า',
      'hmap.nextMonth': 'เดือนถัดไป',
      'hmap.lossDay': 'วันขาดทุน',
      'hmap.noTrade': 'ไม่มีเทรด',
      'hmap.profitDay': 'วันกำไร',
      'hmap.days': ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'],
      'hmap.tradesWord': 'เทรด',
      'hmap.cleared': 'ล้างตัวกรองวันที่แล้ว',
      'hmap.filtered': 'กรองรายการวันที่ {date}',
      'hmap.showingAll': 'แสดงรายการเทรดทั้งหมด',

      // Analytics
      'ana.title': 'Win / Loss & Symbol',
      'ana.symPerf': 'ผลประกอบการราย Symbol',
      'ana.win': 'WIN',
      'ana.loss': 'LOSS',
      'ana.grossProfit': 'กำไรรวม',
      'ana.grossLoss': 'ขาดทุนรวม',
      'ana.noData': 'ยังไม่มีข้อมูล',
      'ana.curWinStreak': 'WIN STREAK ปัจจุบัน',
      'ana.curLossStreak': 'LOSS STREAK ปัจจุบัน',
      'ana.curStreak': 'STREAK ปัจจุบัน',
      'ana.bestStreak': 'สถิติสูงสุด: {n} {type}',
      'ana.winsPlural': 'WIN ติดกัน',
      'ana.lossesPlural': 'LOSS ติดกัน',

      // Accounts / Portfolios
      'acc.title': 'บัญชีเทรด',
      'acc.newBtn': '+ สร้างพอร์ต',
      'acc.newBtnTitle': 'เพิ่มพอร์ตโฟลิโอใหม่',
      'acc.activeTag': 'กำลังใช้งาน',
      'acc.balanceLabel': 'ยอดเงินในบัญชี',
      'acc.newTrade': '+ บันทึกเทรดใหม่',
      'acc.importCsvTitle': 'นำเข้าจากไฟล์ CSV',
      'acc.exportCsvTitle': 'ส่งออกเป็นไฟล์ CSV',
      'acc.settingsTitle': 'ตั้งค่าพอร์ต',
      'acc.extTitle': 'บัญชีเทรดทั้งหมดที่เชื่อมต่อ',
      'acc.extDesc': 'จัดการยอดเงิน ดู Win Rate และสลับระหว่างพอร์ตส่วนตัว, Prop Firm หรือ Demo ได้ทันที',
      'acc.extCreate': '+ สร้างพอร์ตใหม่',
      'acc.curActive': '● กำลังใช้งาน',
      'acc.subAccount': 'บัญชีย่อย',
      'acc.netPnl': 'NET P&L',
      'acc.returnLbl': 'RETURN',
      'acc.winRateLbl': 'WIN RATE',
      'acc.tradesCount': '({n} เทรด)',
      'acc.switchBtn': 'สลับบัญชี',
      'acc.activeBadge': 'ใช้งานอยู่',

      // Recent Trades & Journal
      'trd.title': 'ออเดอร์ล่าสุด',
      'trd.viewAll': 'ดูทั้งหมด',
      'trd.all': 'ทั้งหมด',
      'trd.long': 'LONG',
      'trd.short': 'SHORT',
      'trd.wins': 'WIN',
      'trd.losses': 'LOSS',
      'trd.emptyCompact': 'ยังไม่มีบันทึกการเทรด',
      'trd.extTitle': 'รายการออเดอร์และตรวจสอบเชิงลึก',
      'trd.extDesc': 'ตรวจสอบรายละเอียดออเดอร์ย้อนหลังครบทุกคอลัมน์ในคลิกเดียว',
      'trd.backOverview': 'กลับหน้าภาพรวม',
      'trd.fullJournal': 'สมุดบันทึกการเทรดทั้งหมด',
      'trd.newTradeBtn': '+ บันทึกเทรดใหม่',
      'trd.emptyTable': 'ไม่พบรายการเทรด',
      'trd.emptyCta': '+ บันทึกเทรดแรก',
      'trd.emptyExt': 'ไม่พบรายการเทรดที่ตรงกับตัวกรองปัจจุบัน',
      'trd.emptyFeed': 'ไม่พบรายการเทรด {suffix}',
      'trd.emptyFeedDate': 'ในวันที่ {date}',
      'trd.emptyFeedFilter': 'ตามตัวกรองปัจจุบัน',
      'trd.resetBtn': '✕ รีเซ็ต',
      'trd.resetTitle': 'แสดงรายการเทรดทั้งหมด',
      'trd.clickDetails': 'คลิกเพื่อดูรายละเอียดของ {sym}',
      'trd.orderDetailsTitle': 'รายละเอียดออเดอร์',
      'trd.inspectTitle': 'ตรวจสอบรายละเอียดออเดอร์',
      'trd.inspectBtn': '••• ตรวจสอบ',
      'trd.units': 'units',
      'trd.noTag': 'ไม่มี Tag',
      'trd.noNote': 'ยังไม่มีบันทึกสำหรับออเดอร์นี้',
      'trd.balAfterTitle': 'ยอดเงินหลังจบออเดอร์',
      'trd.editTitle': 'แก้ไข',
      'trd.deleteTitle': 'ลบ',
      'trd.prevPage': 'ก่อนหน้า',
      'trd.nextPage': 'ถัดไป',
      'trd.pageOf': 'หน้า {cur} จาก {total}',
      'trd.extModeToast': 'โหมดขยายเต็มจอ',

      // Table Columns
      'col.date': 'วันที่',
      'col.sym': 'SYMBOL',
      'col.dir': 'ทิศทาง',
      'col.entry': 'ENTRY',
      'col.exit': 'EXIT',
      'col.size': 'SIZE',
      'col.pnl': 'P&L',
      'col.pnlUsd': 'P&L (USD)',
      'col.pct': '%',
      'col.returnPct': 'RETURN %',
      'col.r': 'R',
      'col.setup': 'SETUP',
      'col.tag': 'TAG',
      'col.action': 'จัดการ',

      // Add / Edit Trade Modal
      'mdl.newTrade': 'บันทึกออเดอร์ใหม่',
      'mdl.editTrade': 'แก้ไขออเดอร์',
      'mdl.saveTrade': 'บันทึกออเดอร์',
      'mdl.symbol': 'SYMBOL (คู่เทรด)',
      'mdl.symOther': 'OTHER (พิมพ์เอง)...',
      'mdl.symCustomPh': 'เช่น BTCUSD',
      'mdl.contractSize': 'Contract size: {label}',
      'mdl.date': 'วันที่',
      'mdl.dir': 'ทิศทาง',
      'mdl.entry': 'ENTRY PRICE',
      'mdl.exit': 'EXIT PRICE',
      'mdl.sl': 'STOP LOSS (SL)',
      'mdl.tp': 'TAKE PROFIT (TP)',
      'mdl.optional': 'ไม่บังคับ',
      'mdl.size': 'POSITION SIZE',
      'mdl.portBalance': 'เงินทุนพอร์ต',
      'mdl.setupNotes': 'SETUP / บันทึกเพิ่มเติม',
      'mdl.setupPh': 'Breakout, Support bounce, Trend follow...',
      'mdl.tag': 'TAG',
      'mdl.estPnl': 'คาดการณ์ P&L',
      'mdl.dist': 'ระยะ',
      'mdl.points': 'Points',
      'mdl.accGrowth': 'พอร์ตโต',
      'mdl.riskPort': 'ของพอร์ต',
      'mdl.slRule': 'SL ต้องอยู่{side}ราคา Entry สำหรับฝั่ง {dir}',
      'mdl.slRuleSave': 'Stop Loss ต้องอยู่{side}ราคา Entry สำหรับฝั่ง {dir}',
      'mdl.below': 'ต่ำกว่า',
      'mdl.above': 'สูงกว่า',
      'mdl.noPortfolio': 'ไม่มีพอร์ต กรุณาสร้างพอร์ตก่อน',
      'mdl.fillRequired': 'กรุณากรอกข้อมูลที่จำเป็นให้ครบ',
      'mdl.errSize': 'Position size ต้องมากกว่า 0',
      'mdl.updated': 'อัปเดตออเดอร์แล้ว',
      'mdl.saved': 'บันทึกออเดอร์แล้ว',
      'mdl.confirmDelTrade': 'ต้องการลบออเดอร์นี้ใช่ไหม?',
      'mdl.deleted': 'ลบออเดอร์แล้ว',

      // Order Details Modal
      'dtl.badge': 'ตรวจสอบออเดอร์',
      'dtl.netPnl': 'กำไร-ขาดทุนสุทธิ',
      'dtl.returnR': '{pct} Return • {r}',
      'dtl.date': 'วันที่เทรด',
      'dtl.size': 'POSITION SIZE',
      'dtl.entry': 'ENTRY PRICE',
      'dtl.exit': 'EXIT PRICE',
      'dtl.sl': 'STOP LOSS',
      'dtl.tp': 'TAKE PROFIT',
      'dtl.r': 'ACTUAL R-MULTIPLE',
      'dtl.tag': 'กลยุทธ์ / TAG',
      'dtl.notes': 'SETUP / บันทึกการเทรด',
      'dtl.delBtn': '🗑 ลบออเดอร์',
      'dtl.editBtn': '✏ แก้ไข',

      // Notion Export Modal
      'notion.title': 'ส่งออกข้อมูลไป NOTION',
      'notion.desc': 'คัดลอกข้อมูล เปิด Notion สร้าง Table แล้วกด Ctrl+V เพื่อวาง',
      'notion.copyBtn': 'คัดลอกลงคลิปบอร์ด',
      'notion.copied': 'คัดลอกแล้ว',
      'notion.toastOk': 'คัดลอกลงคลิปบอร์ดแล้ว',
      'notion.toastFail': 'คัดลอกไม่สำเร็จ กรุณากดเลือกทั้งหมดแล้วคัดลอกเอง',
      'csv.exported': 'ส่งออก CSV แล้ว ↓',

      // CSV Import Modal
      'imp.title': 'นำเข้าจากไฟล์ CSV',
      'imp.dropText': 'ลากไฟล์ CSV มาวางที่นี่ <em>หรือคลิกเพื่อเลือกไฟล์</em>',
      'imp.hintHtml': 'รองรับไฟล์ CSV จาก TrackTrade และโบรคเกอร์ทั่วไป<br><b>คอลัมน์ที่จำเป็น:</b> <code>date</code> (หรือ <code>time</code>, <code>open time</code>), <code>symbol</code>, <code>direction</code> (<code>buy</code>/<code>sell</code> หรือ <code>long</code>/<code>short</code>), <code>entry</code>, <code>exit</code><br><b>คอลัมน์เสริม:</b> <code>size</code>/<code>lots</code>, <code>stop_loss</code>/<code>sl</code>, <code>take_profit</code>/<code>tp</code>, <code>multiplier</code>, <code>note</code>/<code>setup</code>, <code>tag</code>',
      'imp.btnCount': 'นำเข้า {n} เทรด',
      'imp.importing': 'กำลังนำเข้า {done}/{total}…',
      'imp.chooseCsv': 'กรุณาเลือกไฟล์ .csv',
      'imp.tooLarge': 'ไฟล์มีขนาดใหญ่เกิน 5 MB',
      'imp.readErr': 'ไม่สามารถอ่านไฟล์ได้',
      'imp.emptyFile': 'ไฟล์ไม่มีข้อมูล',
      'imp.noDataRows': 'ไม่พบแถวข้อมูล ไฟล์ต้องมีแถวหัวตารางและอย่างน้อย 1 เทรด',
      'imp.tooManyRows': 'จำนวนแถวมากเกินไป ({n} แถว) สูงสุด {max} แถวต่อครั้ง กรุณาแบ่งไฟล์',
      'imp.missingCols': 'ขาดคอลัมน์ที่จำเป็น: {cols}',
      'imp.badDate': 'วันที่ไม่ถูกต้อง "{val}"',
      'imp.missingSym': 'ไม่มี Symbol',
      'imp.badDir': 'ไม่รู้จัก Direction "{val}"',
      'imp.badEntry': 'ราคา Entry ไม่ถูกต้อง',
      'imp.badExit': 'ราคา Exit ไม่ถูกต้อง',
      'imp.badSize': 'ค่า Size ไม่ถูกต้อง "{val}"',
      'imp.badMult': 'ค่า Multiplier ไม่ถูกต้อง "{val}"',
      'imp.warnAmbiguous': 'มี {n} วันที่ที่สลับวัน/เดือนได้ (เช่น 03/04/2024) ระบบอ่านเป็น {fmt}',
      'imp.warnWrongSL': 'มี {n} เทรดที่ SL อยู่ผิดฝั่งของ Entry จะนำเข้าโดยไม่คำนวณค่า R',
      'imp.warnPresetMult': 'มี {n} เทรดที่ไม่มี multiplier ระบบใช้ contract size มาตรฐาน (คิด size เป็น lot)',
      'imp.warnNoMult': 'ไม่รู้ contract size ของ {syms} ระบบใช้ multiplier = 1 ถ้า P&L ไม่ตรง ให้เพิ่มคอลัมน์ multiplier ในไฟล์',
      'imp.warnDups': 'พบ {n} เทรดที่ซ้ำกับรายการในพอร์ตนี้ การนำเข้าจะสร้างรายการซ้ำ',
      'imp.validDetected': 'พบ {n} เทรดที่ถูกต้อง',
      'imp.rowsSkipped': ' · ข้าม {n} แถว',
      'imp.noValid': 'ไม่พบรายการเทรดที่ถูกต้อง',
      'imp.lineErr': 'บรรทัด {line}: {reason}',
      'imp.andMoreSkipped': '…และอีก {n} แถวที่ถูกข้าม',
      'imp.andMore': '…และอีก {n} รายการ',
      'imp.okToast': 'นำเข้า {n} เทรดสำเร็จ',
      'imp.partialToast': 'นำเข้าหยุดชะงัก: บันทึกแล้ว {saved} จาก {total} กดนำเข้าอีกครั้งเพื่อเพิ่มอีก {rem} รายการที่เหลือ',
      'imp.failToast': 'นำเข้าไม่สำเร็จ ไม่มีข้อมูลถูกบันทึก',

      // Ticker & Ticker Settings Modal
      'tkr.upcomingNews': 'ข่าวสำคัญที่กำลังมา',
      'tkr.title': 'ตั้งค่าแถบข่าว FX',
      'tkr.sourceLbl': 'แหล่งข้อมูล',
      'tkr.sourceVal': 'ช่วงเวลาตลาด + ข่าวเศรษฐกิจสำคัญ',
      'tkr.rateLbl': 'ความถี่อัปเดต',
      'tkr.rateVal': 'ทุก 60 วินาที',
      'tkr.lastLbl': 'อัปเดตล่าสุด',
      'tkr.speedLbl': 'ความเร็วตัววิ่ง (วินาทีต่อรอบ)',
      'tkr.colorLbl': 'สีไฮไลต์',
      'tkr.applied': 'บันทึกการตั้งค่า Ticker แล้ว',

      // Portfolio Modals
      'wlc.title': 'ยินดีต้อนรับสู่ TRACKTRADE',
      'wlc.sub': 'มาตั้งค่าพอร์ตโฟลิโอแรกของคุณกัน',
      'wlc.descHtml': 'ตั้งชื่อพอร์ตและเงินทุน (Balance) เริ่มต้น<br>ระบบจะคำนวณ Return % และยอด Balance ปัจจุบันให้อัตโนมัติ',
      'wlc.btn': 'สร้างพอร์ตของฉัน',
      'prt.newTitle': 'สร้างพอร์ตใหม่',
      'prt.settingsTitle': 'ตั้งค่าพอร์ตโฟลิโอ',
      'prt.name': 'ชื่อพอร์ต',
      'prt.namePh': 'Crypto Main, Stock US, Futures...',
      'prt.balance': 'เงินทุนเริ่มต้น (STARTING BALANCE $)',
      'prt.deleteBtn': 'ลบพอร์ตนี้',
      'prt.errName': 'กรุณาใส่ชื่อพอร์ตก่อน',
      'prt.errBal': 'กรุณาใส่ Balance ให้ถูกต้อง',
      'prt.updated': 'อัปเดตพอร์ตแล้ว',
      'prt.minOne': 'ต้องมีอย่างน้อย 1 พอร์ต',
      'prt.confirmDel': 'ต้องการลบพอร์ต "{name}" และรายการเทรดทั้งหมดใช่ไหม?',
      'prt.deleted': 'ลบพอร์ตแล้ว',
      'prt.created': 'สร้างพอร์ตแล้ว',

      // DB Errors
      'db.errLoadPorts': 'โหลดข้อมูลพอร์ตไม่สำเร็จ',
      'db.errLoadTrades': 'โหลดข้อมูลเทรดไม่สำเร็จ',
      'db.errCreatePort': 'สร้างพอร์ตไม่สำเร็จ',
      'db.errUpdatePort': 'อัปเดตพอร์ตไม่สำเร็จ',
      'db.errDelPort': 'ลบพอร์ตไม่สำเร็จ',
      'db.errSaveTrade': 'บันทึกออเดอร์ไม่สำเร็จ',
      'db.errUpdateTrade': 'อัปเดตออเดอร์ไม่สำเร็จ',
      'db.errDelTrade': 'ลบออเดอร์ไม่สำเร็จ',
    },

    en: {
      // Loading & Auth
      'common.loading': 'LOADING...',
      'common.cancel': 'CANCEL',
      'common.confirm': 'CONFIRM',
      'common.close': 'Close',
      'common.save': 'SAVE',
      'common.create': 'CREATE',
      'common.apply': 'APPLY',
      'common.none': 'None',
      'common.langToggle': 'Switch language TH / EN',
      'common.langLabel': 'Language: English (EN)',
      'common.langShort': 'EN',

      'auth.tagline': 'TRADING JOURNAL',
      'auth.loginTitle': 'LOGIN',
      'auth.registerTitle': 'REGISTER',
      'auth.email': 'EMAIL',
      'auth.password': 'PASSWORD',
      'auth.emailPh': 'trader@email.com',
      'auth.loginBtn': 'LOGIN',
      'auth.registerBtn': 'CREATE ACCOUNT',
      'auth.loadingBtn': 'LOADING...',
      'auth.forgot': 'FORGOT PASSWORD?',
      'auth.noAccount': "Don't have an account?",
      'auth.hasAccount': 'Already have an account?',
      'auth.registerLink': 'Register',
      'auth.loginLink': 'Login',
      'auth.errCaptcha': 'Please complete the CAPTCHA (Turnstile) first.',
      'auth.errRequired': 'Please enter your email and password.',
      'auth.errInvalidEmail': 'Invalid email address.',
      'auth.errEmailFormat': 'Invalid email format.',
      'auth.errPassLen': 'Password must be at least 6 characters.',
      'auth.errLogin': 'Incorrect email or password.',
      'auth.errForgotEmail': 'Enter your email before clicking Forgot Password.',
      'auth.okSignup': 'Account created. Check your email to confirm it.',
      'auth.okReset': 'Password reset link sent to your email.',
      'auth.waitCooldown': 'Please wait {s}s before trying again.',
      'auth.recoveryTitle': 'SET NEW PASSWORD',
      'auth.newPass': 'NEW PASSWORD',
      'auth.newPass2': 'CONFIRM NEW PASSWORD',
      'auth.newPassBtn': 'SAVE NEW PASSWORD',
      'auth.errPassMatch': 'The two passwords do not match.',
      'auth.errServer': 'Cannot reach the server. Please try again later.',
      'auth.errLink': 'This link is invalid or has expired. Request a new one.',
      'auth.okNewPass': 'Password changed',

      // 3D Intro
      'intro.loading': 'Loading the intro',
      'intro.skip': 'Skip intro',
      'intro.skipAria': 'Skip intro and open the dashboard',
      'intro.enter': 'Enter dashboard',
      'intro.heroTitle': 'From one trade\nto the whole picture',
      'intro.heroSub': 'Log your first trade and watch it become numbers you can act on.',
      'intro.ch0Name': 'Start',
      'intro.ch1Name': 'Record',
      'intro.ch1Title': 'Start by logging\none trade',
      'intro.ch1Desc': 'Save the entry, exit, size and your reason for the trade.',
      'intro.ch2Name': 'Risk',
      'intro.ch2Title': 'Set the risk\nbefore you enter',
      'intro.ch2Desc': 'Add a stop loss and take profit. The form previews P&L as you type and stores the R multiple.',
      'intro.ch3Name': 'R multiple',
      'intro.ch3Title': 'Measure that\ntrade in R',
      'intro.ch3Desc': 'R is profit or loss divided by the amount you risked. This trade risked 1 and returned 1.8.',
      'intro.ch4Name': 'Equity curve',
      'intro.ch4Title': 'Every trade\njoins one line',
      'intro.ch4Desc': 'The equity curve is drawn from all trades in the portfolio you select. Orange candles are periods that made money.',
      'intro.ch5Name': 'Stats',
      'intro.ch5Title': 'Read your\nstatistics',
      'intro.ch5Desc': 'Win rate, profit factor and maximum drawdown update each time you log a trade.',
      'intro.ch6Name': 'Portfolios',
      'intro.ch6Title': 'One portfolio\nper account',
      'intro.ch6Desc': 'Keep a personal account apart from a prop firm account. Each has its own balance and trades.',
      'intro.ch7Name': 'Dashboard',
      'intro.ch7Title': 'Everything on\none dashboard',
      'intro.ch7Desc': 'Your curve, profit calendar and latest trades. Keep scrolling to step in.',
      'intro.cardReason': 'Reason',
      'intro.cardReasonVal': 'Broke resistance',
      'intro.lblRisk': 'risked',
      'intro.lblGain': 'returned',
      'intro.sample': 'Sample numbers. Yours appear once you log a trade.',
      'intro.scroll': 'Scroll to begin',
      'intro.liveChapter': 'Chapter {i} of {n}: {name}',
      'intro.jumpChapter': 'Jump to chapter {i}: {name}',

      // Nav Rail & Mobile Tabbar & More Sheet
      'nav.dashboard': 'Dashboard',
      'nav.dashboardTitle': 'Dashboard overview',
      'nav.journal': 'Journal',
      'nav.journalTitle': 'Full trade journal',
      'nav.heatmap': 'Heatmap',
      'nav.heatmapTitle': 'Trading heatmap',
      'nav.analytics': 'Analytics',
      'nav.analyticsTitle': 'Analytics and breakdown',
      'nav.settings': 'Settings',
      'nav.settingsTitle': 'Portfolio settings',
      'nav.intro': '3D Intro',
      'nav.introTitle': 'Replay 3D Intro',
      'nav.themeTitle': 'Toggle dark / light',
      'nav.logout': 'Logout',
      'nav.more': 'More',
      'nav.newTradeAria': 'New trade',
      'nav.portfolioSettings': 'Portfolio settings',
      'nav.tickerSettings': 'Ticker settings',
      'nav.switchTheme': 'Switch dark / light',
      'nav.replayIntro': 'Replay 3D intro',

      // Header
      'header.searchPh': 'Search trades, symbols, setups...',
      'header.searchAria': 'Search trades',
      'header.tickerTitle': 'Configure live FX ticker',

      // Stats Cards & Hero Equity
      'stats.totalPnl': 'TOTAL P&L',
      'stats.winRate': 'WIN RATE',
      'stats.profitFactor': 'PROFIT FACTOR',
      'stats.bestTrade': 'BEST TRADE',
      'stats.onInitial': 'on initial balance',
      'stats.vs50': 'vs 50% · {w}W / {l}L',
      'stats.avgWinLoss': 'avg win / avg loss',
      'stats.worstTrade': 'worst trade',

      'equity.balanceLabel': 'TOTAL PORTFOLIO BALANCE',
      'equity.allTime': 'ALL TIME',
      'equity.month': 'THIS MONTH',
      'equity.week': 'THIS WEEK',
      'equity.last30d': 'LAST 30D',
      'equity.extendTitle': 'Extend fullscreen',
      'equity.statTotalPnl': 'TOTAL P&L',
      'equity.statWinRate': 'WIN RATE',
      'equity.statMaxDD': 'MAX DRAWDOWN',
      'equity.statTrades': 'TRADES',
      'equity.growthTrend': 'Growth trend',
      'equity.benchmarkBase': 'Starting balance',
      'equity.rangeStart': 'Range start',
      'equity.tooltipEquity': 'Equity',

      // Heatmap
      'hmap.title': 'Trading P&L heatmap',
      'hmap.prevMonth': 'Previous month',
      'hmap.nextMonth': 'Next month',
      'hmap.lossDay': 'Loss day',
      'hmap.noTrade': 'No trade',
      'hmap.profitDay': 'Profit day',
      'hmap.days': ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      'hmap.tradesWord': 'trades',
      'hmap.cleared': 'Cleared date filter',
      'hmap.filtered': 'Filtered for {date}',
      'hmap.showingAll': 'Showing all recent trades',

      // Analytics
      'ana.title': 'Win/loss and symbols',
      'ana.symPerf': 'SYMBOL PERFORMANCE',
      'ana.win': 'WIN',
      'ana.loss': 'LOSS',
      'ana.grossProfit': 'GROSS PROFIT',
      'ana.grossLoss': 'GROSS LOSS',
      'ana.noData': 'No data yet',
      'ana.curWinStreak': 'CURRENT WIN STREAK',
      'ana.curLossStreak': 'CURRENT LOSS STREAK',
      'ana.curStreak': 'CURRENT STREAK',
      'ana.bestStreak': 'BEST: {n} {type}',
      'ana.winsPlural': 'WINS',
      'ana.lossesPlural': 'LOSSES',

      // Accounts / Portfolios
      'acc.title': 'Trading accounts',
      'acc.newBtn': '+ New',
      'acc.newBtnTitle': 'Add new portfolio',
      'acc.activeTag': 'ACTIVE ACCOUNT',
      'acc.balanceLabel': 'ACCOUNT BALANCE',
      'acc.newTrade': '+ NEW TRADE',
      'acc.importCsvTitle': 'Import CSV',
      'acc.exportCsvTitle': 'Export CSV',
      'acc.settingsTitle': 'Settings',
      'acc.extTitle': 'All connected trading accounts',
      'acc.extDesc': 'Manage balances, review win rates, and toggle between prop firm, personal, and demo accounts.',
      'acc.extCreate': '+ Create new portfolio',
      'acc.curActive': '● CURRENT ACTIVE',
      'acc.subAccount': 'SUB-ACCOUNT',
      'acc.netPnl': 'NET P&L',
      'acc.returnLbl': 'RETURN',
      'acc.winRateLbl': 'WIN RATE',
      'acc.tradesCount': '({n} Trades)',
      'acc.switchBtn': 'Switch account',
      'acc.activeBadge': 'ACTIVE',

      // Recent Trades & Journal
      'trd.title': 'Recent trades',
      'trd.viewAll': 'View all',
      'trd.all': 'ALL',
      'trd.long': 'LONG',
      'trd.short': 'SHORT',
      'trd.wins': 'WINS',
      'trd.losses': 'LOSSES',
      'trd.emptyCompact': 'NO TRADES LOGGED YET',
      'trd.extTitle': 'Trade ledger',
      'trd.extDesc': 'Full multi-column trade audit trail with one-click order detail inspection.',
      'trd.backOverview': 'Back to overview',
      'trd.fullJournal': 'FULL TRADE JOURNAL',
      'trd.newTradeBtn': '+ NEW TRADE',
      'trd.emptyTable': 'NO TRADES FOUND',
      'trd.emptyCta': '+ LOG FIRST TRADE',
      'trd.emptyExt': 'No trades found matching current filter criteria.',
      'trd.emptyFeed': 'No trades found {suffix}',
      'trd.emptyFeedDate': 'on {date}',
      'trd.emptyFeedFilter': 'with current filters',
      'trd.resetBtn': '✕ Reset',
      'trd.resetTitle': 'Show all trades',
      'trd.clickDetails': 'Click to view details of {sym}',
      'trd.orderDetailsTitle': 'Order details',
      'trd.inspectTitle': 'Inspect order details',
      'trd.inspectBtn': '••• Inspect',
      'trd.units': 'units',
      'trd.noTag': 'No tag',
      'trd.noNote': 'No notes entered for this trade execution.',
      'trd.balAfterTitle': 'Balance after trade',
      'trd.editTitle': 'Edit',
      'trd.deleteTitle': 'Delete',
      'trd.prevPage': 'PREV',
      'trd.nextPage': 'NEXT',
      'trd.pageOf': 'PAGE {cur} OF {total}',
      'trd.extModeToast': 'Extended view mode',

      // Table Columns
      'col.date': 'DATE',
      'col.sym': 'SYM',
      'col.dir': 'DIR',
      'col.entry': 'ENTRY',
      'col.exit': 'EXIT',
      'col.size': 'SIZE',
      'col.pnl': 'P&L',
      'col.pnlUsd': 'P&L (USD)',
      'col.pct': '%',
      'col.returnPct': 'RETURN %',
      'col.r': 'R',
      'col.setup': 'SETUP',
      'col.tag': 'TAG',
      'col.action': 'ACTION',

      // Add / Edit Trade Modal
      'mdl.newTrade': 'NEW TRADE ENTRY',
      'mdl.editTrade': 'EDIT TRADE',
      'mdl.saveTrade': 'SAVE TRADE',
      'mdl.symbol': 'SYMBOL',
      'mdl.symOther': 'OTHER (custom)...',
      'mdl.symCustomPh': 'e.g. BTCUSD',
      'mdl.contractSize': 'Contract size: {label}',
      'mdl.date': 'DATE',
      'mdl.dir': 'DIRECTION',
      'mdl.entry': 'ENTRY PRICE',
      'mdl.exit': 'EXIT PRICE',
      'mdl.sl': 'STOP LOSS',
      'mdl.tp': 'TAKE PROFIT',
      'mdl.optional': 'Optional',
      'mdl.size': 'POSITION SIZE',
      'mdl.portBalance': 'PORTFOLIO BALANCE',
      'mdl.setupNotes': 'SETUP / NOTES',
      'mdl.setupPh': 'Breakout, Support bounce, Trend follow...',
      'mdl.tag': 'TAG',
      'mdl.estPnl': 'ESTIMATED P&L',
      'mdl.dist': 'Distance',
      'mdl.points': 'Points',
      'mdl.accGrowth': 'Account',
      'mdl.riskPort': 'of Port',
      'mdl.slRule': 'SL must be {side} entry for a {dir}',
      'mdl.slRuleSave': 'Stop loss must be {side} entry for a {dir}',
      'mdl.below': 'below',
      'mdl.above': 'above',
      'mdl.noPortfolio': 'No portfolio. Create one first.',
      'mdl.fillRequired': 'Fill in all required fields',
      'mdl.errSize': 'Position size must be greater than 0',
      'mdl.updated': 'Trade updated',
      'mdl.saved': 'Trade saved',
      'mdl.confirmDelTrade': 'Delete this trade?',
      'mdl.deleted': 'Trade deleted',

      // Order Details Modal
      'dtl.badge': 'ORDER INSPECTOR',
      'dtl.netPnl': 'NET REALIZED P&L',
      'dtl.returnR': '{pct} Return • {r}',
      'dtl.date': 'TRADE DATE',
      'dtl.size': 'POSITION SIZE',
      'dtl.entry': 'ENTRY PRICE',
      'dtl.exit': 'EXIT PRICE',
      'dtl.sl': 'STOP LOSS',
      'dtl.tp': 'TAKE PROFIT',
      'dtl.r': 'ACTUAL R-MULTIPLE',
      'dtl.tag': 'STRATEGY / TAG',
      'dtl.notes': 'SETUP / EXECUTION NOTES',
      'dtl.delBtn': '🗑 Delete trade',
      'dtl.editBtn': '✏ Edit trade',

      // Notion Export Modal
      'notion.title': 'EXPORT FOR NOTION',
      'notion.desc': 'Copy the data, open Notion, create a table, then press Ctrl+V to paste.',
      'notion.copyBtn': 'COPY TO CLIPBOARD',
      'notion.copied': 'COPIED',
      'notion.toastOk': 'Copied to clipboard',
      'notion.toastFail': 'Copy failed. Select all and copy manually.',
      'csv.exported': 'CSV exported ↓',

      // CSV Import Modal
      'imp.title': 'IMPORT FROM CSV',
      'imp.dropText': 'DROP CSV FILE HERE <em>or click to browse</em>',
      'imp.hintHtml': 'Works with TrackTrade CSV exports and common broker/platform headers.<br><b>Required:</b> <code>date</code> (or <code>time</code>, <code>open time</code>), <code>symbol</code>, <code>direction</code> (<code>buy</code>/<code>sell</code> or <code>long</code>/<code>short</code>), <code>entry</code>, <code>exit</code><br><b>Optional:</b> <code>size</code>/<code>lots</code>, <code>stop_loss</code>/<code>sl</code>, <code>take_profit</code>/<code>tp</code>, <code>multiplier</code>, <code>note</code>/<code>setup</code>, <code>tag</code>',
      'imp.btnCount': 'IMPORT {n} TRADES',
      'imp.importing': 'IMPORTING {done}/{total}…',
      'imp.chooseCsv': 'Please choose a .csv file.',
      'imp.tooLarge': 'File is larger than 5 MB.',
      'imp.readErr': 'Could not read the file.',
      'imp.emptyFile': 'The file is empty.',
      'imp.noDataRows': 'No data rows found. The file needs a header row and at least one trade.',
      'imp.tooManyRows': 'Too many rows ({n}). The maximum is {max} per import. Split the file.',
      'imp.missingCols': 'Missing required columns: {cols}',
      'imp.badDate': 'invalid date "{val}"',
      'imp.missingSym': 'missing symbol',
      'imp.badDir': 'unrecognized direction "{val}"',
      'imp.badEntry': 'invalid entry price',
      'imp.badExit': 'invalid exit price',
      'imp.badSize': 'invalid size "{val}"',
      'imp.badMult': 'invalid multiplier "{val}"',
      'imp.warnAmbiguous': '{n} date(s) were ambiguous (e.g. 03/04/2024) and read as {fmt}.',
      'imp.warnWrongSL': '{n} trade(s) have a stop loss on the wrong side of entry. They will import without an R value.',
      'imp.warnPresetMult': '{n} trade(s) have no multiplier. The standard contract size is used (size read as lots).',
      'imp.warnNoMult': 'Unknown contract size for {syms}, so multiplier = 1 is used. If P&L looks wrong, add a multiplier column.',
      'imp.warnDups': '{n} trade(s) look identical to trades already in this portfolio. Importing will create duplicates.',
      'imp.validDetected': '{n} valid trade(s) detected',
      'imp.rowsSkipped': ' · {n} row(s) skipped',
      'imp.noValid': 'No valid trades found',
      'imp.lineErr': 'line {line}: {reason}',
      'imp.andMoreSkipped': '…and {n} more skipped',
      'imp.andMore': '…and {n} more',
      'imp.okToast': 'Imported {n} trade(s) successfully',
      'imp.partialToast': 'Import stopped: {saved} of {total} saved. Press import again to add the remaining {rem}.',
      'imp.failToast': 'Import failed. Nothing was saved.',

      // Ticker & Ticker Settings Modal
      'tkr.upcomingNews': 'UPCOMING NEWS',
      'tkr.title': 'TICKER SETTINGS',
      'tkr.sourceLbl': 'DATA SOURCE',
      'tkr.sourceVal': 'Market sessions and upcoming news',
      'tkr.rateLbl': 'REFRESH RATE',
      'tkr.rateVal': 'Every 60 seconds',
      'tkr.lastLbl': 'LAST UPDATE',
      'tkr.speedLbl': 'SCROLL SPEED (seconds per loop)',
      'tkr.colorLbl': 'HIGHLIGHT COLOR',
      'tkr.applied': 'Ticker settings applied',

      // Portfolio Modals
      'wlc.title': 'WELCOME TO TRACKTRADE',
      'wlc.sub': "LET'S SET UP YOUR FIRST PORTFOLIO",
      'wlc.descHtml': 'Name your portfolio and set your starting balance.<br>Return % and current balance are calculated automatically.',
      'wlc.btn': 'CREATE MY PORTFOLIO',
      'prt.newTitle': 'NEW PORTFOLIO',
      'prt.settingsTitle': 'PORTFOLIO SETTINGS',
      'prt.name': 'PORTFOLIO NAME',
      'prt.namePh': 'Crypto Main, Stock US, Futures...',
      'prt.balance': 'STARTING BALANCE ($)',
      'prt.deleteBtn': 'DELETE THIS PORTFOLIO',
      'prt.errName': 'Please enter a portfolio name',
      'prt.errBal': 'Please enter a valid balance',
      'prt.updated': 'Portfolio updated',
      'prt.minOne': 'At least 1 portfolio is required',
      'prt.confirmDel': 'Delete portfolio "{name}" and all its trades?',
      'prt.deleted': 'Portfolio deleted',
      'prt.created': 'Portfolio created',

      // DB Errors
      'db.errLoadPorts': 'Error loading portfolios',
      'db.errLoadTrades': 'Error loading trades',
      'db.errCreatePort': 'Error creating portfolio',
      'db.errUpdatePort': 'Error updating portfolio',
      'db.errDelPort': 'Error deleting portfolio',
      'db.errSaveTrade': 'Error saving trade',
      'db.errUpdateTrade': 'Error updating trade',
      'db.errDelTrade': 'Error deleting trade',
    }
  };

  let currentLang = 'th';
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'th' || saved === 'en') currentLang = saved;
  } catch (_) {}

  function getLang() { return currentLang; }

  function t(key, vars) {
    const dict = DICT[currentLang] || DICT.th;
    let val = dict[key];
    if (val === undefined) val = DICT.en[key];
    if (val === undefined) return key;
    if (Array.isArray(val)) return val;
    if (vars && typeof val === 'string') {
      return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`));
    }
    return val;
  }

  function applyI18n() {
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const k = el.getAttribute('data-i18n-html');
      if (k) el.innerHTML = t(k);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.getAttribute('data-i18n-ph');
      if (k) el.setAttribute('placeholder', t(k));
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const k = el.getAttribute('data-i18n-title');
      if (k) el.setAttribute('title', t(k));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const k = el.getAttribute('data-i18n-aria');
      if (k) el.setAttribute('aria-label', t(k));
    });

    // Update language toggle buttons
    const shortLbl = currentLang.toUpperCase();
    document.querySelectorAll('.lang-short-label').forEach(el => { el.textContent = shortLbl; });

    // Sync Auth toggle text according to current mode
    const authTitle = document.getElementById('authTitle');
    if (authTitle) {
      const mode = authTitle.dataset.mode, isReg = mode === 'register';
      authTitle.textContent = t(mode === 'recovery' ? 'auth.recoveryTitle' : isReg ? 'auth.registerTitle' : 'auth.loginTitle');
      const tm = document.getElementById('authToggleMsg');
      const tl = document.getElementById('authToggleLink');
      if (tm) tm.textContent = t(isReg ? 'auth.hasAccount' : 'auth.noAccount');
      if (tl) tl.textContent = t(isReg ? 'auth.loginLink' : 'auth.registerLink');
    }

    // Re-render dynamic views if loaded
    if (typeof window.ScrollyIntro?.refreshLang === 'function') window.ScrollyIntro.refreshLang();
    if (typeof buildForexTicker === 'function') buildForexTicker();
    if (typeof portfolios !== 'undefined' && portfolios.length && typeof render === 'function') {
      renderPortfolioTabs?.();
      render();
      if (document.getElementById('cardAccounts')?.classList.contains('is-expanded')) renderExtendedPortfolios?.();
      if (document.getElementById('cardTrades')?.classList.contains('is-expanded')) renderExtendedTradesTable?.();
    }
    if (document.getElementById('modalOverlay')?.classList.contains('open')) {
      document.querySelector('#modalOverlay .modal-title').textContent = t(editingId !== null ? 'mdl.editTrade' : 'mdl.newTrade');
      applySymbolPreset?.();
    }
    if (document.getElementById('importModalOverlay')?.classList.contains('open')) {
      renderImportPreview?.();
    }
  }

  function setLang(lang) {
    if (lang !== 'th' && lang !== 'en') return;
    currentLang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    applyI18n();
  }

  function toggleLang() {
    setLang(currentLang === 'th' ? 'en' : 'th');
  }

  window.t = t;
  window.getLang = getLang;
  window.setLang = setLang;
  window.toggleLang = toggleLang;
  window.applyI18n = applyI18n;
})();
