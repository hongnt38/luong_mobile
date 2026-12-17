/* Màn hình KPI & Lương · FT dây máy – PHẦN CHUNG (đẩy lên GitHub, gọi qua jsDelivr).
   File dữ liệu (1_FT_DAY_MAY_du_lieu.html) chỉ khai báo window.DU_LIEU rồi nạp file này; file này chèn font, CSS, khung
   và vẽ toàn bộ. Cấu hình cố định (tên chỉ tiêu, ngưỡng chấm dm_08 CACH_CHAM, nhãn cấu thành, tên khoản luong_dm_tong_hop,
   nhãn mốc đơn giá TKM, target KPI dashboard_cdbr.html) nằm ở đây để file dữ liệu ngắn nhất.
   Bản thiết kế gốc (một file, có số mẫu): 1_FT_DAY_MAY.html. */

// ===== CẤU HÌNH CỐ ĐỊNH =====
// 7 chỉ tiêu KPI chất lượng: cach "vuot_target" X = (TH − target)/(1 − target) · "duoi_target" X = 1 − TH/target · "th" X = TH ·
// "rm" so TH với target x/y; n100, n80: ngưỡng X đạt mức 100% / 80%; nguoc: tử là số "xấu"; ct: nhãn cấu thành (giá trị ở dữ liệu)
const K_CAU_HINH = {
  K1:{ten:"Sự cố xử lý trong 3H", don_vi:"phiếu", cach:"vuot_target", n100:0, n80:-0.3,
      ct:["Phiếu sự cố đóng trong tháng", "Loại phiếu HOT / VIP", "Phiếu thường tính KPI", "Đạt ≤ 3 giờ"],
      ghi:"Thời gian = hoàn thành − tiếp nhận − giảm trừ (trưa 12–13h, ngoài 8–20h, đêm) − tích hẹn. Nguy cơ HOT tính là phiếu thường."},
  K2:{ten:"Sự cố xử lý trong 24H", don_vi:"phiếu", cach:"th", n100:1, n80:0.98,
      ct:["Phiếu sự cố đóng trong tháng (cả HOT, VIP)", "Đạt thời gian GNOC ≤ 24 giờ"], ghi:"Tính trên mọi phiếu sự cố, kể cả HOT/VIP."},
  K3:{ten:"Sự cố giao chủ động (SOC) 24H", don_vi:"phiếu", cach:"th", n100:1, n80:0.98,
      ct:["Phiếu SOC trong tháng", "Đạt ≤ 24 giờ"], ghi:"Phiếu SOCV2, trạm có mã khu vực; GNOC trống thì lấy tổng thời gian xử lý."},
  K4:{ten:"Thuê bao sự cố lặp lại", don_vi:"TB", cach:"duoi_target", n100:0, n80:-0.3, nguoc:true,
      ct:["Thuê bao có sự cố trong tháng", "Thuê bao ≥ 2 phiếu (lặp)"], ghi:"Tỷ lệ càng thấp càng tốt."},
  K5:{ten:"Đúng hẹn xử lý sự cố", don_vi:"phiếu", cach:"th", n100:1, n80:0.95,
      ct:["Phiếu có hẹn", "Check-in trước giờ hẹn < 1 giờ", "Trễ hẹn"], ghi:"Lấy lần check-in đầu tiên so với giờ hẹn."},
  K6:{ten:"Hoàn thành WO đúng hạn", don_vi:"WO", cach:"th", n100:1, n80:0.98,
      ct:["TKM: đóng / đúng hạn", "TKM: tồn quá hạn · block", "PAKH: đóng / đúng hạn", "PAKH: tồn quá hạn · block",
          "Mẫu = đóng + tồn quá hạn + block", "WO đóng ảo (trừ 0,1 điểm/WO)"],
      ghi:"Target 24 giờ; block = mỗi 24 giờ trễ thêm. Bỏ CSKH_*, thu hồi, THC."},
  K7:{ten:"Thuê bao rời mạng", don_vi:"TB", cach:"rm", nguoc:true,
      ct:["Thuê bao duy trì", "Thuê bao rời mạng"], ghi:"Target x, y theo nhân viên (định mức rời mạng). Tỷ lệ càng thấp càng tốt."}
};
// các khoản thu nhập theo tên cột luong_dm_tong_hop: [ma, tên, đơn vị (khoản duy trì), tùy chọn]
const KHOAN = [
  ["luong_duy_tri_doi_day", "Duy trì đôi dây", "đôi quy đổi", {kpi:true, luon:true}],
  ["luong_duy_tri_homewifi", "Duy trì HomeWifi", "thiết bị"],
  ["luong_duy_tri_camera", "Duy trì Camera", "mắt"],
  ["luong_duy_tri_kenh_truyen", "Duy trì kênh truyền", "TB"],
  ["luong_tkm", "Triển khai mới", null, {luon:true}],
  ["thuong_gin_giu", "Thưởng gìn giữ thuê bao"],
  ["luong_ban_hang", "Ký HĐ, CSKH"],
  ["luong_khac", "Lương khác"],
  ["ho_tro_chi_phi", "Hỗ trợ chi phí"],
  ["dieu_chinh", "Điều chỉnh"]
];
const GHI_KHOAN = {luong_ban_hang:"Hoa hồng ký hợp đồng, chăm sóc khách hàng trong tháng.", ho_tro_chi_phi:"Hỗ trợ chi phí do đơn vị đề xuất.",
  luong_khac:"Khoản lương khác do đơn vị nhập.", dieu_chinh:"Điều chỉnh tăng / giảm do đơn vị nhập."};
// TKM theo dịch vụ (dm_03/04/05): [mã, tên, đơn vị, nhãn từng mốc đơn giá (dm_don_gia_tkm), cách quy đổi SL]
const BM = [
  ["ftth", "FTTH dây mới", "WO", ["≤ 3H", "3–24H", "> 24H"], "AON × 2, tòa nhà × 0,3"],
  ["ott", "OTT", "WO", ["≤ 24H", "> 24H"]],
  ["swap", "Swap (CSKH)", "WO", ["≤ 24H", "> 24H"]],
  ["camera", "Camera", "mắt", ["Trong nhà ≤ 24H", "Trong nhà > 24H", "Ngoài trời ≤ 24H", "Ngoài trời > 24H"]],
  ["homewifi", "HomeWifi", "thiết bị", ["≤ 24H", "> 24H"]]
];
// target từng mốc (%) theo BOT_V1\dashboard_cdbr.html (KPI_TARGET_XLSC, KPI_TARGET_TKM); 2 màu: đạt (≥ target) / chưa đạt
const KPI_TARGET_XLSC = {hot3h:85, vip3h:95, htdv24h:90, thuong3h:60, thuong10h:76, thuong16h:90, thuong24h:100, soc24h:85, soc72h:100, hen:100};
const KPI_TARGET_TKM = {tkm3h:40, tkm10h:70, tkm16h:90, tkm24h:100, moi3h:40, moi10h:70, moi16h:90, moi24h:100, cos3h:40, cos10h:70, cos16h:90, cos24h:100, hen:100};
const CACH_DO = {"3H":"Hoàn thành − tiếp nhận − giảm trừ (trưa, ngoài giờ, đêm) − tích hẹn ≤ 3 giờ.", "10H":"Như 3H, ngưỡng 10 giờ.",
  "16H":"Như 3H, ngưỡng 16 giờ.", "24H":"Hoàn thành trong 24 giờ.", "72H":"Hoàn thành trong 72 giờ.", "Hẹn":"Có mặt đúng giờ hẹn với khách."};
const SAN = 0.8, TRAN = 1.2, TRU_DONG_AO = 0.1;

// ===== CSS + KHUNG =====
const CSS = `
:root{--vt:#ee0033;--vt-dam:#c4002b;--vt-nhat:#fff1f4;--chu:#16181d;--phu:#5b6170;--mo:#8b909c;--vien:#eceef2;--nen:#f4f5f8;--trang:#fff;
  --dat:#0e9f6e;--dat-nhat:#e7f6f0;--canh:#d97706;--canh-nhat:#fdf3e2;--chua:#e11d48;--chua-nhat:#fdecef;
  --bong:0 1px 2px rgba(16,24,40,.04),0 1px 3px rgba(16,24,40,.06)}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}
html,body{height:100%}
body{background:var(--nen);font-family:"Be Vietnam Pro",system-ui,sans-serif;color:var(--chu);font-size:13px;-webkit-font-smoothing:antialiased}
.dt{width:100%;height:100dvh;background:var(--nen);display:flex;flex-direction:column;overflow:hidden;position:relative}
@media(min-width:440px){body{background:#fff;display:flex;justify-content:center;align-items:center;min-height:100vh}.dt{width:390px;height:844px;max-height:100vh}}
.so{font-variant-numeric:tabular-nums}
svg{display:block}
.tang{color:var(--dat)}.giam{color:var(--chua)}
.tren{background:linear-gradient(160deg,#f2194a 0%,var(--vt) 45%,var(--vt-dam) 100%);color:#fff;padding:12px 16px 44px;flex:none;position:relative;overflow:hidden}
.tren::after{content:"";position:absolute;right:-60px;top:-80px;width:220px;height:220px;border-radius:50%;border:28px solid rgba(255,255,255,.06)}
.tren-1{display:flex;justify-content:space-between;align-items:center;position:relative;z-index:1}
.hieu{display:flex;align-items:center;gap:8px;font-weight:700;font-size:11px;letter-spacing:.14em}
.hieu i{width:3px;height:14px;background:#fff;border-radius:2px}
.ky{appearance:none;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);color:#fff;border-radius:8px;padding:4px 22px 4px 9px;font:inherit;font-size:11px;font-weight:500;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='white' fill='none' stroke-width='1.5'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 8px center}
.ky option{color:#000}
.nguoi{display:flex;align-items:center;gap:10px;margin-top:14px;position:relative;z-index:1}
.av{width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.18);display:grid;place-items:center;font-weight:700;font-size:15px;flex:none}
.nguoi .ten{flex:1;min-width:0}
.nguoi .ten b{display:block;font-size:16px;font-weight:600}
.nguoi .ten small{font-size:11px;opacity:.82}
.the{background:var(--trang);border-radius:16px;box-shadow:var(--bong);margin:0 12px;flex:none}
.tong{margin-top:-34px;padding:14px 14px 12px;position:relative;z-index:2}
.tong-1{display:flex;justify-content:space-between;align-items:center}
.nhan{font-size:11px;font-weight:500;color:var(--phu);text-transform:uppercase;letter-spacing:.06em}
.hang{display:flex;align-items:center;gap:6px;background:var(--canh-nhat);color:#8a4b00;border-radius:999px;padding:3px 10px 3px 6px;font-size:11px;font-weight:600}
.hang svg{width:16px;height:16px}
.hang em{font-style:normal;font-weight:400;opacity:.8}
.tong-so{font-size:30px;font-weight:700;letter-spacing:-.025em;margin:4px 0 2px;line-height:1.15}
.tong-so small{font-size:15px;font-weight:500;color:var(--mo);margin-left:2px}
.cap{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--mo);margin-bottom:10px}
.cap i{width:6px;height:6px;border-radius:50%;background:var(--dat);box-shadow:0 0 0 3px var(--dat-nhat)}
.co-cau{display:flex;height:6px;border-radius:6px;overflow:hidden;gap:2px;background:var(--nen)}
.chu-giai{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;margin-top:7px;font-size:11px;color:var(--phu)}
.chu-giai span{display:flex;align-items:center;gap:5px}
.chu-giai span::before{content:"";width:8px;height:8px;border-radius:2px;background:var(--c)}
.chu-giai b{color:var(--chu);font-weight:600}
.he-so{display:grid;grid-template-columns:repeat(4,1fr);margin-top:10px;padding-top:10px;border-top:1px dashed var(--vien)}
.he-so div{text-align:center;border-left:1px solid var(--vien)}
.he-so div:first-child{border-left:0}
.he-so span{display:block;font-size:10px;color:var(--mo)}
.he-so b{font-size:14px;font-weight:600}
.kpi{margin-top:8px;padding:10px 14px 8px;cursor:pointer}
.kpi-1{display:flex;justify-content:space-between;align-items:flex-end}
.kpi-1 b{font-size:13px;font-weight:600}
.kpi-1 small{display:block;font-size:10px;color:var(--mo);font-weight:400;margin-top:1px}
.kpi-1 strong{font-size:24px;font-weight:700;line-height:1;color:var(--vt)}
.thuoc{position:relative;height:6px;border-radius:6px;margin:10px 0 12px;background:linear-gradient(90deg,var(--chua-nhat),var(--canh-nhat) 50%,var(--dat-nhat))}
.thuoc i{position:absolute;top:-4px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:var(--trang);border:3px solid var(--vt);box-shadow:var(--bong)}
.k-luoi{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
.k{background:var(--nen);border-radius:9px;padding:6px 3px 6px;text-align:center;cursor:pointer}
.k b{display:block;font-size:11px;font-weight:600;color:var(--phu)}
.k span{display:block;font-size:11px;font-weight:600;margin:1px 0 5px}
.k u{display:block;height:3px;border-radius:3px;margin:0 6px;background:var(--c)}
.k.m100{--c:var(--dat)}.k.m80{--c:var(--canh)}.k.m60{--c:var(--chua)}
.k.m80 span{color:var(--canh)}.k.m60 span{color:var(--chua)}
.mat{display:flex;justify-content:space-between;align-items:center;border-radius:10px;padding:7px 10px;font-size:12px;background:var(--chua-nhat);color:#9f1239;margin-top:8px}
.mat b::after{content:" ›";font-weight:400}
.mat b{font-weight:700}
.mat.du{background:var(--dat-nhat);color:#065f46}
.cuon{flex:1;min-height:0;overflow:auto;scrollbar-width:none;display:flex;flex-direction:column}
.cuon::-webkit-scrollbar{display:none}
.khung{padding:8px 12px 0}
.khoi{background:var(--trang);border-radius:14px;box-shadow:var(--bong);padding:8px 12px 4px}
.khoi h4{font-size:12px;font-weight:600;display:flex;justify-content:space-between;align-items:center;margin-bottom:2px}
.khoi h4 small{font-size:10px;font-weight:400;color:var(--mo)}
.dong{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--vien);font-size:12px}
.khoi h4+.dong{border-top:0}
.dong small{display:block;color:var(--mo);font-size:10px;margin-top:1px}
.dong b{white-space:nowrap;font-weight:600}
.dong.bam{cursor:pointer}
.dong.bam b::after{content:"›";margin-left:8px;color:#c4c7cf;font-weight:400}
.dong.tongk{border-top:1px solid var(--chu);font-weight:600;padding-top:8px}
.dong.tongk b{color:var(--vt);font-size:15px}
.vuot{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;color:var(--mo);padding:8px 0 4px;cursor:pointer;flex:none}
.vuot i{width:8px;height:8px;border-right:2px solid var(--mo);border-bottom:2px solid var(--mo);transform:rotate(45deg);animation:nhun 1.4s infinite}
@keyframes nhun{50%{transform:translateY(3px) rotate(45deg)}}
.kpi-ct{padding:6px 12px 16px}
.kpi-ct h2{font-size:15px;font-weight:600;display:flex;justify-content:space-between;align-items:center;margin:4px 2px 2px}
.nguon-pms{font-size:10px;font-weight:400;color:var(--mo)}
.bac{background:var(--vt);color:#fff;border-radius:999px;padding:2px 9px;font-size:10px;font-weight:600;margin-left:6px;vertical-align:2px}
.chu-mau{display:flex;gap:10px;font-size:10px;color:var(--mo);margin:0 2px 8px}
.chu-mau i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:4px;vertical-align:0}
.the-kpi{background:var(--trang);border-radius:16px;box-shadow:var(--bong);padding:12px 12px 8px;margin-bottom:10px}
.the-kpi .td{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.the-kpi .td em{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:700;background:var(--vt-nhat);color:var(--vt)}
.the-kpi .td div{flex:1}
.the-kpi .td h4{font-size:13px;font-weight:600}
.the-kpi .td small{font-size:10.5px;color:var(--mo)}
.the-kpi .td b{font-size:20px;font-weight:700;line-height:1}
.the-kpi .td b small{font-size:10px;font-weight:500;margin-left:2px}
.ns-the{background:var(--trang);border-radius:14px;box-shadow:var(--bong);padding:8px 10px;margin-bottom:8px}
.ns-the h4{font-size:11.5px;font-weight:600;margin-bottom:4px}
.ns-the h4 small{font-weight:400;color:var(--mo);font-size:10px}
.ns{display:grid;grid-template-columns:1fr 1fr;gap:0}
.ns>div+div{border-left:1px solid var(--vien);padding-left:10px}
.ns span{display:block;font-size:9.5px;color:var(--mo);font-weight:600;letter-spacing:.03em}
.ns b{display:block;font-size:20px;font-weight:700;line-height:1.25}
.ns small{font-size:10px;color:var(--mo)}
.ns small.tang{color:var(--dat)}.ns small.giam{color:var(--chua)}
.hk{display:flex;align-items:center;gap:6px;padding:5px 0;border-top:1px solid var(--vien)}
.hk>span{width:66px;flex:none;font-size:12px;font-weight:600}
.hk>span small{font-size:10px;font-weight:400;color:var(--mo);margin-left:3px}
.moc{flex:1;display:flex;gap:4px}
.mc{flex:1;max-width:25%;display:flex;align-items:baseline;justify-content:space-between;gap:3px;border-radius:7px;padding:3px 6px;
  background:var(--dat-nhat);color:var(--dat);font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}
.mc small{font-size:9px;font-weight:500;color:var(--phu)}
.mc.chua{background:var(--chua-nhat);color:var(--chua)}
.man{position:absolute;inset:0;background:rgba(16,18,24,.4);display:none;align-items:flex-end;z-index:9}
.man.mo{display:flex}
.tam{width:100%;max-height:90%;overflow:auto;background:var(--trang);border-radius:20px 20px 0 0;padding:10px 16px 18px;scrollbar-width:none}
.tam::before{content:"";display:block;width:36px;height:4px;border-radius:4px;background:#dcdfe5;margin:0 auto 10px}
.lui{border:0;background:none;font:inherit;font-size:12px;color:var(--vt);font-weight:600;padding:0 0 8px;cursor:pointer}
.tam-dau{display:flex;align-items:center;gap:10px}
.tam-dau .ma{font-size:13px;font-weight:700;border-radius:8px;padding:6px 8px;background:var(--nen);color:var(--phu)}
.tam-dau .ma.m100{background:var(--dat-nhat);color:var(--dat)}.tam-dau .ma.m80{background:var(--canh-nhat);color:var(--canh)}.tam-dau .ma.m60{background:var(--chua-nhat);color:var(--chua)}
.tam h3{font-size:15px;font-weight:600}
.tam p{font-size:11px;color:var(--mo);margin-top:1px}
.bon{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0 10px}
.bon div{background:var(--nen);border-radius:10px;padding:8px 4px;text-align:center}
.bon span{display:block;font-size:10px;color:var(--mo)}
.bon b{font-size:15px;font-weight:600}
.huong{border-radius:12px;padding:9px 12px;font-size:12px;line-height:1.5;margin-bottom:6px}
.huong.do{background:var(--chua-nhat);color:#9f1239}.huong.cam{background:var(--canh-nhat);color:#92400e}.huong.xanh{background:var(--dat-nhat);color:#065f46}
.huong b{font-weight:700}
.dau{font-size:10px;font-weight:600;color:var(--mo);text-transform:uppercase;letter-spacing:.06em;padding:8px 0 2px}
.dau+.dong,.dau+.kd{border-top:0}
.kd{display:grid;grid-template-columns:30px 1fr auto auto;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--vien);cursor:pointer;font-size:12px}
.kd .ma{font-size:11px;font-weight:700;text-align:center;border-radius:6px;padding:3px 0;background:var(--chua-nhat);color:var(--chua)}
.kd .ma.m100{background:var(--dat-nhat);color:var(--dat)}.kd .ma.m80{background:var(--canh-nhat);color:var(--canh)}
.kd small{display:block;font-size:10px;color:var(--mo)}
.kd .r{text-align:right;font-weight:600}
.kd .r small{font-weight:400}
.kd .mt{font-size:11px;font-weight:700;color:var(--chua);min-width:38px;text-align:right}
.kd .mt.du{color:var(--dat);font-weight:500}
.ct{font-size:11px;line-height:1.55;color:var(--phu);background:var(--nen);border-radius:10px;padding:8px 12px;margin-top:8px}
.tam button.dong-tam{margin-top:12px;width:100%;border:0;border-radius:12px;padding:11px;font:inherit;font-weight:600;background:var(--chu);color:#fff}`;

const KHUNG = `<div class="dt"><div class="cuon">
  <header class="tren">
    <div class="tren-1"><div class="hieu"><i></i>VIETTEL CONSTRUCTION</div><select class="ky" id="ky"></select></div>
    <div class="nguoi"><div class="av" id="av"></div><div class="ten"><b id="hoTen"></b><small id="thongTin"></small></div></div>
  </header>
  <section class="the tong">
    <div class="tong-1"><span class="nhan">Thu nhập tạm tính</span><span class="hang" id="hang"></span></div>
    <div class="tong-so so" id="bt"></div>
    <div class="cap"><i></i><span id="capNhat"></span></div>
    <div class="co-cau" id="coCau"></div><div class="chu-giai" id="chuGiai"></div><div class="he-so" id="heSo"></div>
  </section>
  <section class="the kpi" id="kpi" onclick="moTongKpi()"></section>
  <div class="khung"><div class="khoi" id="lg"></div></div>
  <div class="vuot" onclick="document.getElementById('kpiCt').scrollIntoView({behavior:'smooth'})">Vuốt xuống xem KPI<i></i></div>
  <section class="kpi-ct" id="kpiCt"></section>
</div>
<div class="man" id="man" onclick="if(event.target===this)dong()"><div class="tam" id="tam"></div></div></div>`;

document.head.insertAdjacentHTML("beforeend",
  `<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${CSS}</style>`);
document.body.insertAdjacentHTML("afterbegin", KHUNG);

// ===== GHÉP DỮ LIỆU VỚI CẤU HÌNH =====
const D = window.DU_LIEU, $ = id => document.getElementById(id);
D.k = Object.keys(K_CAU_HINH).map(ma => {
  const c = K_CAU_HINH[ma], v = D.k[ma] || {};
  return Object.assign({ma}, c, {tu:v.tu, mau:v.mau, target:v.tg, quy:v.quy, dong_ao:v.dong_ao, target_x:v.tx, target_y:v.ty,
    cau_thanh:c.ct.map((t, i) => [t, (v.ct || [])[i] != null ? v.ct[i] : "–"])});
});
D.luong.khoan = KHOAN.map(([ma, ten, dv, o]) => {
  const v = D.luong[ma];
  return Object.assign(Array.isArray(v) ? {ma, ten, dv, sl:v[0], dg:v[1]} : {ma, ten, tien:v || 0}, o || {});
});
D.bm = BM.filter(([m]) => D.bm[m]).map(([m, ten, dv, nhan, qd]) => {
  const [sl, moc, tien] = D.bm[m];
  return {ten, dv, qd, sl, tien, moc:moc.map(([n, g], i) => [nhan[i], n, g])};
});

// ===== TÍNH =====
const so = (n, d=2) => n.toLocaleString("vi-VN",{minimumFractionDigits:d, maximumFractionDigits:d});
const pt = (n, d=1) => so(n*100, d) + "%";
const dg = n => Math.round(n).toLocaleString("vi-VN");
const CUP = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>`;

// chấm K theo dm_08: TH -> X -> mức 100/80/60% -> điểm = mức × quỹ (K6 trừ đóng ảo)
function cham(k){
  const r = {th: k.mau ? k.tu / k.mau : null, x: null};
  if (r.th == null) r.muc = 1;
  else if (k.cach === "rm") r.muc = r.th <= k.target_x ? 1 : r.th <= k.target_y ? 0.8 : 0.6;
  else {
    r.x = k.cach === "vuot_target" ? (r.th - k.target) / (1 - k.target) : k.cach === "duoi_target" ? 1 - r.th / k.target : r.th;
    r.muc = r.x >= k.n100 ? 1 : r.x >= k.n80 ? 0.8 : 0.6;
  }
  r.diem = Math.max(0, r.muc * k.quy - (k.dong_ao || 0) * TRU_DONG_AO);
  r.mat = k.quy - r.diem;
  return r;
}
// ngưỡng TH để đạt mức `muc` (chỉ tiêu ngược: TH tối đa được phép)
function nguongTH(k, muc){
  const n = muc === 1 ? k.n100 : k.n80;
  if (k.cach === "vuot_target") return k.target + n * (1 - k.target);
  if (k.cach === "duoi_target") return k.target * (1 - n);
  if (k.cach === "rm") return muc === 1 ? k.target_x : k.target_y;
  return n;
}
// số phát sinh MỚI cần thêm để lên mức `muc`: mỗi phiếu / WO mới cộng vào cả tử lẫn mẫu (chỉ tiêu thuận: tất cả đều đạt;
// K4: thêm thuê bao sự cố không lặp). Infinity = tháng này không lên được (cần 100% mà đã có phiếu trễ; rời mạng đã vượt).
function canThem(k, muc){
  const t = nguongTH(k, muc);
  if (!k.nguoc) {
    if (k.tu >= t * k.mau - 1e-9) return 0;
    return t >= 1 ? Infinity : Math.ceil((t * k.mau - k.tu) / (1 - t) - 1e-9);
  }
  if (k.tu <= t * k.mau + 1e-9) return 0;
  return k.cach === "rm" || t <= 0 ? Infinity : Math.ceil(k.tu / t - k.mau - 1e-9);
}
// chỉ tiêu ngược đang đạt mức `muc`: còn được phát sinh thêm tối đa bao nhiêu (giữ mẫu hiện tại)
const conDuoc = (k, muc) => Math.max(0, Math.floor(nguongTH(k, muc) * k.mau + 1e-9) - k.tu);
const KQ = D.k.map(cham), hs = D.he_so, ml = hs.so_ngay_quan_ly / hs.so_ngay_thang;
const kpi = Math.min(TRAN, Math.max(SAN, KQ.reduce((s,r) => s + r.diem, 0)));
const matDiem = TRAN - kpi;
// KPI chỉ nhân vào duy trì đôi dây: 1 điểm KPI = đôi dây gốc × K tỉnh × K cá nhân × ngày
const doiDay = D.luong.khoan.find(x => x.kpi), tienMoiDiem = doiDay.sl * doiDay.dg * hs.k_tinh * hs.k_ca_nhan * ml;
D.luong.khoan.forEach(x => { if (x.sl != null) x.tien = x.sl * x.dg * hs.k_tinh * hs.k_ca_nhan * (x.kpi ? kpi : 1) * ml; });
const tong = D.luong.khoan.reduce((s,x) => s + x.tien, 0);

// ===== VẼ =====
$("ky").innerHTML = (D.ky || [D.nv.thang]).map(t => `<option>Tháng ${t}</option>`).join("");
$("av").textContent = D.nv.ho_ten.split(" ").slice(-2).map(x => x[0]).join("");
$("hoTen").textContent = D.nv.ho_ten;
$("thongTin").textContent = `${D.nv.ma_nv} · FT dây máy · ${D.nv.doi} · ${D.nv.trung_tam}`;
const h = D.hang;
$("hang").innerHTML = `${CUP}Hạng ${h.vi_tri}/${h.tong} <em>· ${h.vi_tri === 1 ? "dẫn đầu đội" : `+${so(h.kpi_tren - h.kpi + 0.01)} lên hạng ${h.vi_tri-1}`}</em>`;
$("bt").innerHTML = D.luong.thieu ? `<span class="giam" style="font-size:18px">Chưa đủ hệ số: ${D.luong.thieu.join(", ")}</span>` : `${dg(tong)}<small>đ</small>`;
$("capNhat").textContent = "Cập nhật " + D.nv.cap_nhat;

// cơ cấu thu nhập: duy trì / triển khai mới / thưởng, khác
const nhom = f => D.luong.khoan.filter(f).reduce((s,x) => s + x.tien, 0);
const cc = [["Duy trì", nhom(x => x.sl != null), "#2b2f38"], ["TKM", nhom(x => x.ma === "luong_tkm"), "var(--vt)"],
            ["Thưởng, khác", nhom(x => x.sl == null && x.ma !== "luong_tkm"), "#f59cb0"]];
$("coCau").innerHTML = cc.map(([,v,c]) => `<i style="flex:${v};background:${c}"></i>`).join("");
$("chuGiai").innerHTML = cc.map(([t,v,c]) => `<span style="--c:${c}">${t} <b class="so">${so(v/1e6)} tr</b></span>`).join("");
$("heSo").innerHTML = [["K tỉnh", so(hs.k_tinh)], ["K cá nhân", so(hs.k_ca_nhan)], ["KPI", so(kpi)], ["Ngày QL", `${hs.so_ngay_quan_ly}/${hs.so_ngay_thang}`]]
  .map(([t,v]) => `<div><span>${t}</span><b class="so">${v}</b></div>`).join("");

// thẻ KPI: điểm, thước, 7 ô (chạm ô -> tấm từng K) + hộp đang mất bao nhiêu (chạm -> tấm tổng KPI)
const thieu = D.k.map((k,i) => ({k, r:KQ[i]})).filter(x => x.r.mat > 1e-9).sort((a,b) => b.r.mat - a.r.mat);
$("kpi").innerHTML = `
  <div class="kpi-1"><div><b>Điểm KPI chất lượng</b><small>Tổng 7 chỉ tiêu · giới hạn ${so(SAN,1)} – ${so(TRAN,1)} · chạm để xem cách tính</small></div>
    <strong class="so">${so(kpi)}</strong></div>
  <div class="thuoc"><i style="left:${(kpi - SAN) / (TRAN - SAN) * 100}%"></i></div>
  <div class="k-luoi">${D.k.map((k,i) => `<div class="k m${KQ[i].muc*100}" onclick="event.stopPropagation();moK(${i},false)"><b>${k.ma}</b><span class="so">${so(KQ[i].diem)}</span><u></u></div>`).join("")}</div>
  ${thieu.length ? `<div class="mat"><span>Đang mất <b>${so(matDiem)} điểm</b> do ${thieu.map(x => x.k.ma).join(", ")}</span><b>≈ −${dg(matDiem * tienMoiDiem)} đ</b></div>`
    : `<div class="mat du"><span>Đạt tối đa cả 7 chỉ tiêu</span><b>${so(TRAN,1)}</b></div>`}`;

// danh sách khoản thu nhập
const goc = D.bm.reduce((s,x) => s + x.tien, 0);
const phu = x => x.sl != null ? `${dg(x.sl)} ${x.dv} × ${dg(x.dg)}${x.kpi ? " × KPI " + so(kpi) : ""}`
  : x.ma === "luong_tkm" ? `${D.bm.length} dịch vụ · chạm xem số lượng, đơn giá`
  : x.ma === "thuong_gin_giu" ? `${D.rm.duy_tri} TB duy trì · ${D.rm.roi_mang} rời mạng` : "";
$("lg").innerHTML = `<h4>Các khoản thu nhập <small>chạm từng dòng để xem chi tiết</small></h4>` +
  D.luong.khoan.filter(x => x.tien || x.luon).map(x =>
    `<div class="dong bam" onclick="moKhoan('${x.ma}')"><span>${x.ten}${phu(x) ? `<small>${phu(x)}</small>` : ""}</span><b class="so">${dg(x.tien)}</b></div>`).join("") +
  `<div class="dong tongk"><span>Tổng thu nhập</span><b class="so">${D.luong.thieu ? "Chưa đủ hệ số" : dg(tong) + " đ"}</b></div>`;

// vuốt xuống: KPI theo dashboard CĐBR (BOT_V1\kpi_nv_tm_cnct.py); chạm ô % -> cách đo
const P = D.kpi_nv, mauO = (v, t) => v * 100 >= t ? "" : "chua";
// chip mốc: nhãn mốc + %; màu theo target t (%)
const mc = (v, t, ten, moc, nhan) => v == null ? "" : `<span class="mc so ${mauO(v, t)}" onclick='moO(${JSON.stringify([ten, moc, v, t])})'>` +
  `<small>${nhan || moc}</small>${so(v*100, 1)}</span>`;
const mx = (k, ten, moc, nhan) => mc(P.kpi_xlsc[k], KPI_TARGET_XLSC[k], ten, moc, nhan);   // xử lý sự cố
const mt = (k, ten, moc, nhan) => mc(P.kpi_tkm[k], KPI_TARGET_TKM[k], ten, moc, nhan);     // triển khai mới
// một dòng loại việc: tên + số lượng, bên phải các chip mốc
const hk = (ten, sl, moc) => `<div class="hk"><span>${ten}${sl != null ? `<small>${dg(sl)}</small>` : ""}</span><div class="moc">${moc}</div></div>`;
// năng suất: hôm nay so với trung bình ngày
const ns = (ten, hn, tb) => `<div><span>${ten}</span><b class="so">${hn}</b>` +
  `<small class="${hn >= tb ? "tang" : "giam"}">${hn >= tb ? "▲" : "▼"} TB ${so(tb, 1)}/ngày</small></div>`;
function moO([ten, moc, v, t]){
  mo(`<div class="tam-dau"><span class="ma">${moc}</span><div><h3>${ten} · ${moc}</h3><p>Tỷ lệ đạt trong tháng · cập nhật ${P.cap_nhat}</p></div></div>` +
    bon([["Tỷ lệ đạt", pt(v)], ["Target", so(t, 0) + "%"], [v * 100 >= t ? "Vượt target" : "Còn thiếu", pt(Math.abs(v - t / 100))]]) +
    `<div class="ct">${CACH_DO[moc] || ""}</div>`);
}
const S = P.structure_pakh, ST = P.structure_tkm;
const R = P.repeat, datLap = R.value <= R.target;   // lặp: đạt khi ≤ target (như dashboard_cdbr)
const tdKpi = (vt, ten, phu, so_, dv) => `<div class="td"><em>${vt}</em><div><h4>${ten}</h4><small>${phu}</small></div>` +
  (so_ != null ? `<b class="so">${dg(so_)}<small>${dv}</small></b>` : "") + `</div>`;
$("kpiCt").innerHTML = `<h2><span>KPI<span class="bac">${P.level}</span></span><span class="nguon-pms">cập nhật ${P.cap_nhat}</span></h2>
  <div class="chu-mau"><span><i style="background:var(--dat)"></i>Đạt target</span><span><i style="background:var(--chua)"></i>Chưa đạt target</span>
    <span>· chạm ô xem cách đo</span></div>
  <div class="ns-the"><h4>Năng suất <small>· hôm nay</small></h4>
    <div class="ns">${ns("PAKH", P.nsld.pakh_today, P.nsld.pakh_avg)}${ns("TKM", P.nsld.tkm_today, P.nsld.tkm_avg)}</div></div>
  <div class="the-kpi">${tdKpi("SC", "Xử lý sự cố", "% phiếu đạt theo mốc thời gian", S.total, "phiếu")}
    ${hk("Thường", S["THƯỜNG"], mx("thuong3h","Thường","3H") + mx("thuong10h","Thường","10H") + mx("thuong16h","Thường","16H") + mx("thuong24h","Thường","24H"))}
    ${hk("HOT", S.HOT, mx("hot3h","HOT","3H"))}
    ${hk("VIP", S.VIP, mx("vip3h","VIP","3H"))}
    ${hk("HTDV", S.HTDV, mx("htdv24h","HTDV","24H"))}
    ${hk("SOC", S.SOC, mx("soc24h","SOC","24H") + mx("soc72h","SOC","72H"))}
    ${hk("Hẹn", S["HẸN"], mx("hen","Sự cố","Hẹn","Đúng hẹn"))}
    ${hk("Lặp lại", null, `<span class="mc so ${datLap ? "" : "chua"}" style="max-width:50%"><small>Tỷ lệ · target ≤ ${pt(R.target, 1)}</small>${pt(R.value)}</span>`)}</div>
  <div class="the-kpi">${tdKpi("TK", "Triển khai mới", "% WO đạt theo mốc thời gian", ST.total, "WO")}
    ${hk("Dây mới", ST["DÂY MỚI"], mt("moi3h","Dây mới","3H") + mt("moi10h","Dây mới","10H") + mt("moi16h","Dây mới","16H") + mt("moi24h","Dây mới","24H"))}
    ${hk("Có sẵn", ST["CÓ SẴN"], mt("cos3h","Dây có sẵn","3H") + mt("cos10h","Dây có sẵn","10H") + mt("cos16h","Dây có sẵn","16H") + mt("cos24h","Dây có sẵn","24H"))}
    ${hk("Tổng", ST.total, mt("tkm3h","TKM","3H") + mt("tkm10h","TKM","10H") + mt("tkm16h","TKM","16H") + mt("tkm24h","TKM","24H"))}
    ${hk("Hẹn", null, mt("hen","TKM","Hẹn","Đúng hẹn"))}</div>`;

// ===== TẤM CHI TIẾT =====
const mo = html => { $("tam").innerHTML = html + `<button class="dong-tam" onclick="dong()">Đóng</button>`; $("tam").scrollTop = 0; $("man").classList.add("mo"); };
function dong(){ $("man").classList.remove("mo"); }
const bon = ds => `<div class="bon" style="grid-template-columns:repeat(${ds.length},1fr)">${ds.map(([t,v]) => `<div><span>${t}</span><b class="so">${v}</b></div>`).join("")}</div>`;
const dongDS = (t, m, v, c="") => `<div class="dong"><span>${t}${m ? `<small>${m}</small>` : ""}</span><b class="so ${c}">${v}</b></div>`;

// tấm TỔNG KPI (chạm thẻ KPI): 7 chỉ tiêu, điểm đang mất
function moTongKpi(){
  mo(`<div class="tam-dau"><span class="ma">KPI</span><div><h3>Điểm KPI chất lượng</h3><p>Tổng hợp 7 chỉ tiêu · giới hạn ${so(SAN,1)} – ${so(TRAN,1)}</p></div></div>` +
    bon([["Điểm", so(kpi)], ["Tối đa", so(TRAN,1)], ["Đang mất", so(matDiem)], ["≈ Tiền", (matDiem ? "−" : "") + dg(matDiem * tienMoiDiem)]]) +
    `<div class="dau">Từng chỉ tiêu · chạm để xem cách tính</div>` +
    D.k.map((k,i) => { const r = KQ[i];
      return `<div class="kd" onclick="moK(${i},true)"><span class="ma m${r.muc*100}">${k.ma}</span>
        <span>${k.ten}<small>${k.mau ? `${dg(k.tu)}/${dg(k.mau)} ${k.don_vi} · TH ${pt(r.th)} · mức ${r.muc*100}%` : "Không phát sinh · tính 100%"}</small></span>
        <span class="r so">${so(r.diem)}<small> / ${so(k.quy,1)}</small></span>
        <span class="mt ${r.mat > 1e-9 ? "" : "du"}">${r.mat > 1e-9 ? "−" + so(r.mat) : "✓"}</span></div>`; }).join("") +
    `<div class="ct">Mỗi 0,01 điểm KPI ≈ ${dg(tienMoiDiem / 100)} đ lương duy trì đôi dây. Mức hưởng 100% · 80% · 60% quỹ điểm theo ngưỡng từng chỉ tiêu.</div>`);
}

// tấm TỪNG CHỈ TIÊU: số đạt/tổng, cần làm gì để tăng, cách tính, cấu thành
function moK(i, tuTong){
  const k = D.k[i], r = KQ[i], m = r.muc * 100;
  let huong;
  if (!k.mau) huong = `<div class="huong xanh">Không phát sinh trong tháng – tính đủ <b>${so(k.quy,1)}</b> điểm.</div>`;
  else if (r.muc === 1) huong = `<div class="huong xanh">Đang đạt tối đa <b>${so(r.diem)}</b> / ${so(k.quy,1)} điểm. ` +
      (k.nguoc ? `Còn được thêm tối đa <b>${conDuoc(k, 1)}</b> ${k.don_vi} ${k.ma === "K4" ? "lặp" : "rời mạng"} để giữ mức 100%.`
               : `Giữ tỷ lệ như hiện tại.`) + `</div>`;
  else {
    // việc cần làm: thêm phát sinh mới (cộng cả tử lẫn mẫu); không lên được thì nói rõ lý do
    const lam = c => k.nguoc ? `thêm <b>${c} ${k.don_vi}</b> sự cố không lặp` : `thêm <b>${c} ${k.don_vi}</b> đạt liên tiếp`;
    const lyDo = k.nguoc ? "số rời mạng đã vượt ngưỡng" : `đã có ${dg(k.mau - k.tu)} ${k.don_vi} không đạt`;
    const dong = (muc, c, d) => isFinite(c) ? `lên <b>${muc}%</b>: ${lam(c)} → +${so(d)} điểm ≈ +${dg(d*tienMoiDiem)} đ`
      : `<b>${muc}%</b>: tháng này không lên được (${lyDo})`;
    const c80 = canThem(k, 0.8), c1 = canThem(k, 1), len = [];
    if (r.muc === 0.6 && isFinite(c80) && !(c80 >= c1)) len.push(dong(80, c80, 0.2*k.quy));
    len.push(dong(100, c1, k.quy - r.muc*k.quy));
    huong = `<div class="huong ${r.muc === 0.8 ? "cam" : "do"}">Đang mất <b>${so(r.mat)} điểm ≈ ${dg(r.mat*tienMoiDiem)} đ</b>.<br>${len.join("<br>")}</div>`;
  }
  const buoc = [];
  if (k.mau) {
    buoc.push(dongDS("Tỷ lệ thực hiện (TH)", `${dg(k.tu)} / ${dg(k.mau)} ${k.don_vi}`, pt(r.th)));
    if (k.cach === "vuot_target") buoc.push(dongDS("Quy đổi X", `(TH − ${pt(k.target,0)}) / (1 − ${pt(k.target,0)})`, pt(r.x)));
    if (k.cach === "duoi_target") buoc.push(dongDS("Quy đổi X", `1 − TH / ${pt(k.target,0)}`, pt(r.x)));
    buoc.push(dongDS("Mức hưởng", k.cach === "rm" ? `TH ≤ ${pt(k.target_x)} → 100% · ≤ ${pt(k.target_y)} → 80% · còn lại 60%`
      : `${k.cach === "th" ? "TH" : "X"} ≥ ${pt(k.n100,0)} → 100% · ≥ ${pt(k.n80,0)} → 80% · còn lại 60%`, m + "%"));
  }
  buoc.push(dongDS("Điểm", `${m}% × quỹ ${so(k.quy,1)}${k.dong_ao != null ? ` − ${k.dong_ao} WO đóng ảo × 0,1` : ""}`, so(r.diem),
    r.muc === 1 ? "tang" : "giam"));
  mo((tuTong ? `<button class="lui" onclick="moTongKpi()">‹ Điểm KPI chất lượng</button>` : "") +
    `<div class="tam-dau"><span class="ma m${m}">${k.ma}</span><div><h3>${k.ten}</h3><p>Chỉ tiêu ${k.ma} · quỹ ${so(k.quy,1)} điểm · ${k.nguoc ? "càng thấp càng tốt" : "càng cao càng tốt"}</p></div></div>` +
    bon([[k.nguoc ? "Phát sinh" : "Đạt", dg(k.tu)], ["Tổng", dg(k.mau)], ["TH", k.mau ? pt(r.th) : "–"], ["Điểm", so(r.diem)]]) +
    huong + `<div class="dau">Cách tính</div>` + buoc.join("") +
    `<div class="dau">Cấu thành số liệu</div>` + k.cau_thanh.map(([t,v]) => dongDS(t, "", v)).join("") +
    `<div class="ct">${k.ghi}</div>`);
}

// tấm từng khoản thu nhập
function moKhoan(ma){
  const x = D.luong.khoan.find(k => k.ma === ma);
  const dau = (t, p) => `<div class="tam-dau"><span class="ma">₫</span><div><h3>${t}</h3><p>${p}</p></div></div>`;
  if (x.sl != null) return mo(dau(x.ten, "Lương duy trì thuê bao") +
    bon([["Số lượng", dg(x.sl)], ["Đơn giá", dg(x.dg)], ["Thành tiền", dg(x.tien)]]) +
    `<div class="dau">Cách tính</div>` + dongDS("Lương gốc", `${dg(x.sl)} ${x.dv} × ${dg(x.dg)}`, dg(x.sl * x.dg)) +
    dongDS("× K tỉnh", "", so(hs.k_tinh)) + dongDS("× K cá nhân", "", so(hs.k_ca_nhan)) +
    (x.kpi ? dongDS("× Điểm KPI chất lượng", "chạm thẻ KPI để xem chi tiết", so(kpi)) : "") +
    dongDS("× Ngày quản lý", "", `${hs.so_ngay_quan_ly}/${hs.so_ngay_thang}`) + dongDS("Thành tiền", "", dg(x.tien) + " đ", "tang"));
  // mỗi dịch vụ: các mốc "≤ 3H: 34 × 80.000"; FTTH ghi SL quy đổi
  const slDv = b => b.moc.filter(m => m[1]).map(([t, n, g]) => `<span style="white-space:nowrap">${t}: ${so(n, n % 1 ? 1 : 0)} × ${dg(g)}</span>`).join(" · ");
  if (ma === "luong_tkm") return mo(dau(x.ten, "Số lượng × đơn giá theo mốc hoàn thành") +
    `<div class="dau">Theo dịch vụ</div>` + D.bm.map(b => dongDS(`${b.ten} · ${dg(b.sl)} ${b.dv}`,
      (b.qd ? `SL quy đổi (${b.qd})<br>` : "") + slDv(b), dg(b.tien))).join("") +
    dongDS("Lương gốc", "", dg(goc)) + dongDS("× K tỉnh × K cá nhân", "", so(hs.k_tinh * hs.k_ca_nhan)) + dongDS("Thành tiền", "", dg(x.tien) + " đ", "tang") +
    `<div class="ct">Làm càng nhanh đơn giá càng cao (≤ 24H). KPI TKM 3H, 24H chỉ để theo dõi, không vào lương.</div>`);
  if (ma === "thuong_gin_giu") return mo(dau(x.ten, "Thưởng rời mạng, tính sẵn theo ngày") +
    bon([["TB duy trì", D.rm.duy_tri], ["Rời mạng", D.rm.roi_mang], ["Mức K7", D.rm.k7], ["Thưởng", dg(D.rm.thuong_rm_ca_nhan)]]) +
    `<div class="ct">Thưởng theo số thuê bao giữ được so với target, có trần. Tháng đã chốt lấy theo số chốt.</div>`);
  mo(dau(x.ten, "Khoản ngoài lương sản lượng") + bon([["Thành tiền", dg(x.tien)]]) + `<div class="ct">${GHI_KHOAN[ma] || ""}</div>`);
}
