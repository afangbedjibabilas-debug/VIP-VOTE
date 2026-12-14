<!DOCTYPE html>
<html lang="fr">
<head>
  <script>
(function () {
  if (window.location.hostname === "votify-website.onrender.com") {
    window.location.replace(
      "https://votify.cc" +
      window.location.pathname +
      window.location.search +
      window.location.hash
    );
  }
})();
  </script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#11162d">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Sora:wght@500;600;700;800&display=swap" rel="stylesheet">
<title>VOTIFY — La voix du public</title>
<style>
:root{--bg:#f5f4fb;--card:#fff;--ink:#17152f;--muted:#77758e;--primary:#7045e8;--primary2:#a33cf0;--dark:#100d25;--line:#e9e5f2;--green:#15966a;--red:#d94b60;--gold:#d9b86c;--shadow:0 12px 35px rgba(32,20,75,.07)}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 50% -10%,rgba(112,69,232,.10),transparent 38%),var(--bg);color:var(--ink);font-family:"Manrope",sans-serif;font-size:15px;line-height:1.55}h1,h2,h3,h4,.logo-name{font-family:"Sora",sans-serif;letter-spacing:-.035em}h2{font-size:clamp(21px,3vw,28px)}
header{background:linear-gradient(115deg,#100d25,#21134a 68%,#32165a);color:white;padding:10px 4%;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;box-shadow:0 8px 26px rgba(16,13,37,.18);border-bottom:1px solid rgba(217,184,108,.28)}
.brand{display:flex;align-items:center;gap:10px;min-width:150px}.brand-emblem{width:62px;height:52px;object-fit:contain;filter:drop-shadow(0 3px 9px rgba(163,60,240,.28))}.brand-copy{display:flex;flex-direction:column;line-height:1.1}.logo-name{font-size:23px;font-weight:800;letter-spacing:.045em}.logo-name span{color:#b58aff}.brand-tagline{font-size:10px;color:#d8d1ed;letter-spacing:.04em;margin-top:5px}

header .headerbtn{border:0;background:transparent;color:#f5f1ff;padding:10px 11px;border-radius:10px;font:600 12px "Manrope",sans-serif}
header .headerbtn:hover{background:rgba(255,255,255,.12)}
.bottom-nav{position:fixed;z-index:100;left:0;right:0;bottom:0;display:flex;justify-content:space-around;align-items:stretch;gap:2px;padding:7px 5px calc(7px + env(safe-area-inset-bottom));background:#292929;border-top:1px solid rgba(255,255,255,.12);box-shadow:0 -6px 22px rgba(0,0,0,.18)}
.bottom-nav-item{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:0;border-radius:12px;background:transparent;color:#eee;padding:7px 3px;font:600 10px "Manrope",sans-serif;white-space:nowrap}
.bottom-nav-item .nav-icon{font-size:21px;line-height:1.1}
.bottom-nav-item.active{background:rgba(217,184,108,.18);color:#e9ad42}
.bottom-nav-item.hidden{display:none!important}
body{padding-bottom:86px}
main{max-width:1150px;margin:auto;padding:26px 16px 36px}
.hero{position:relative;overflow:hidden;padding:clamp(30px,5vw,54px) clamp(22px,4vw,42px);border-radius:24px;background:radial-gradient(circle at 90% 10%,rgba(217,184,108,.24),transparent 24%),linear-gradient(120deg,#15102f 0%,#34206b 58%,#7045e8 100%);color:white;margin-bottom:30px;box-shadow:0 18px 42px rgba(48,26,104,.2);border:1px solid rgba(217,184,108,.25)}.hero:after{content:"";position:absolute;width:260px;height:260px;border:1px solid rgba(217,184,108,.22);border-radius:50%;right:-90px;top:-110px;box-shadow:0 0 0 22px rgba(217,184,108,.035),0 0 0 46px rgba(217,184,108,.025);pointer-events:none}.hero h1{font-weight:800;letter-spacing:-.05em}
.hero h1{font-size:clamp(28px,5vw,44px);margin:0 0 12px}
.hero p{line-height:1.6;max-width:650px}
.btn{background:linear-gradient(115deg,var(--primary),var(--primary2));color:white;border:0;border-radius:11px;padding:12px 17px;font:800 13px "Manrope",sans-serif;cursor:pointer;box-shadow:0 6px 15px rgba(112,69,232,.19);transition:transform .18s,box-shadow .18s}.btn:hover{transform:translateY(-1px);box-shadow:0 9px 20px rgba(112,69,232,.26)}
.btn.secondary{background:#f0ebff;color:#5e3dc5;box-shadow:none}
.btn.green{background:var(--green)}
.btn.red{background:#ffe8eb;color:#bd3049}
.card{background:rgba(255,255,255,.96);border:1px solid var(--line);padding:20px;border-radius:18px;margin:13px 0;box-shadow:var(--shadow)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:17px}
.muted{color:var(--muted)}
.small{font-size:13px}
.badge{display:inline-block;background:#eeeaff;color:#5949d7;padding:5px 9px;border-radius:30px;font-size:12px;font-weight:bold}
.badge.green{background:#e1f7ed;color:#168257}
input,select,textarea{width:100%;padding:13px 14px;border:1px solid #e3deef;border-radius:11px;margin:6px 0 13px;font:inherit;background:#fff;color:var(--ink);outline:none;transition:border-color .18s,box-shadow .18s}input:focus,select:focus,textarea:focus{border-color:#8a68ed;box-shadow:0 0 0 3px rgba(112,69,232,.12)}
textarea{min-height:80px}
label{font-size:13px;font-weight:bold}
.formgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
.actions{display:flex;gap:8px;flex-wrap:wrap}
.sectionhead{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:25px 0 12px}
.sectionhead h2{margin:0;font-weight:700}
.hidden{display:none!important}
.notice{padding:12px;border-radius:9px;background:#eeeaff;color:#5142cf;margin:10px 0}
.notice.error{background:#ffe8eb;color:#b62f48}
.vote-panel{margin-top:16px;padding:16px;border:1px solid #e4e0ff;border-radius:14px;background:#f8f7ff}
.vote-panel h4{margin:0 0 8px;font-size:18px}
.vote-total{display:flex;justify-content:space-between;gap:10px;padding:12px;background:white;border-radius:10px;margin:10px 0;font-weight:bold}
.vote-panel input{background:white}
.tablewrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;min-width:600px}
th,td{text-align:left;padding:11px;border-bottom:1px solid var(--line);font-size:13px}
th{color:var(--muted)}
#toast{display:none;position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#171c35;color:white;padding:13px 18px;border-radius:10px;z-index:99;max-width:90%}
footer{text-align:center;padding:30px 15px 36px;color:var(--muted);font-size:13px}footer strong{font-family:"Sora",sans-serif;color:#4f3c88;letter-spacing:.04em}

/* Bandeau animé des drapeaux africains */
.africa-flags-marquee{position:relative;overflow:hidden;width:100%;margin:4px 0 18px;padding:14px 0 18px;perspective:700px;border-radius:16px;background:linear-gradient(110deg,rgba(16,13,37,.96),rgba(48,27,91,.96),rgba(16,13,37,.96));box-shadow:0 10px 25px rgba(25,15,55,.16);isolation:isolate}
.africa-flags-marquee:before,.africa-flags-marquee:after{content:"";position:absolute;z-index:2;top:0;bottom:0;width:28px;pointer-events:none}
.africa-flags-marquee:before{left:0;background:linear-gradient(90deg,#17102f,transparent)}
.africa-flags-marquee:after{right:0;background:linear-gradient(270deg,#17102f,transparent)}
.africa-flags-track{display:flex;align-items:center;gap:18px;width:max-content;animation:africaFlagsFlow 42s linear infinite;transform-style:preserve-3d}
.africa-flags-marquee:hover .africa-flags-track{animation-play-state:paused}
.africa-flag{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:48px;height:42px;font-size:31px;line-height:1;border-radius:10px;background:rgba(255,255,255,.09);box-shadow:0 7px 13px rgba(0,0,0,.22);transform:rotateY(-17deg) translateZ(12px);filter:drop-shadow(0 4px 4px rgba(0,0,0,.25));animation:flagFloat 2.8s ease-in-out infinite alternate}
.africa-flag:nth-child(3n){animation-delay:-.8s;transform:rotateY(17deg) translateZ(16px)}
.africa-flag:nth-child(4n){animation-delay:-1.4s}
@keyframes africaFlagsFlow{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes flagFloat{from{translate:0 2px;rotate:-2deg}to{translate:0 -5px;rotate:2deg}}
.hero h1{font-family:"Sora",sans-serif;font-size:clamp(34px,6.5vw,52px);font-weight:800;line-height:1.12;letter-spacing:-.055em;margin:0 0 18px;color:#fff;text-shadow:0 3px 0 rgba(16,8,45,.45),0 7px 18px rgba(0,0,0,.28);transform-origin:left center;animation:heroTitleFloat 4.2s ease-in-out infinite}
@keyframes heroTitleFloat{0%,100%{transform:perspective(700px) rotateX(0deg) translateY(0);text-shadow:0 3px 0 rgba(16,8,45,.45),0 7px 18px rgba(0,0,0,.28)}50%{transform:perspective(700px) rotateX(3deg) translateY(-3px);text-shadow:0 5px 0 rgba(16,8,45,.42),0 12px 22px rgba(0,0,0,.34)}}
@media(max-width:600px){.africa-flags-marquee{margin:0 0 16px;padding:12px 0 14px}.africa-flags-track{gap:13px;animation-duration:34s}.africa-flag{width:42px;height:38px;font-size:27px}.hero h1{font-size:clamp(35px,9vw,44px);line-height:1.13;letter-spacing:-.06em}}
@media(prefers-reduced-motion:reduce){.africa-flags-track,.africa-flag,.hero h1{animation:none!important}.africa-flags-track{transform:none}}

.public-competition-card{padding:0;overflow:hidden}
.public-competition-cover{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#e9e5f2}
.public-competition-body{padding:17px}
.public-competition-card h3{margin:0 0 15px;font-size:18px}
.public-card-meta{display:flex;flex-direction:column;gap:10px;margin:0 0 17px}
.public-meta-item{display:flex;align-items:center;gap:10px;color:var(--ink);font-size:14px;font-weight:700}
.public-meta-icon{width:25px;min-width:25px;text-align:center;font-size:19px;line-height:1}
@media(max-width:600px){header{padding:10px 13px;gap:8px}.brand{min-width:0}.brand-emblem{width:52px;height:46px}.logo-name{font-size:20px}.brand-tagline{font-size:9px}.hero{padding:30px 19px;border-radius:19px}main{padding:18px 13px 28px}.card{padding:16px;border-radius:16px}.bottom-nav-item{font-size:9px}.bottom-nav-item .nav-icon{font-size:20px}}

/* Tableau de bord privé des organisateurs */
.organizer-dashboard{margin:12px 0 24px}
.organizer-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:13px;margin:14px 0 20px}
.organizer-kpi{border-radius:16px;padding:18px;color:#fff;box-shadow:var(--shadow);min-height:112px}
.organizer-kpi small{display:block;font-size:11px;font-weight:800;letter-spacing:.07em;opacity:.92;text-transform:uppercase}
.organizer-kpi strong{display:block;font:800 clamp(20px,3vw,27px) "Sora",sans-serif;margin-top:9px;overflow-wrap:anywhere}
.organizer-kpi.votes{background:linear-gradient(120deg,#2563eb,#5368e8)}
.organizer-kpi.gross{background:linear-gradient(120deg,#e43d88,#f16b9d)}
.organizer-kpi.platform{background:linear-gradient(120deg,#e58a12,#ef642c)}
.organizer-kpi.organizer{background:linear-gradient(120deg,#079879,#16b6ae)}
.organizer-currency-line{font-size:12px;font-weight:700;margin-top:5px;opacity:.96}
.organizer-table{min-width:720px}
.organizer-table td,.organizer-table th{white-space:nowrap}


.organizer-kpi{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px;box-shadow:var(--shadow);min-width:0}
.organizer-kpi small{display:block;font-size:12px;font-weight:800;letter-spacing:.09em;color:var(--muted);margin-bottom:13px}
.organizer-kpi strong{font-size:clamp(22px,4vw,30px);font-weight:800}
.organizer-kpi .organizer-currency-line{font-size:clamp(18px,3vw,24px);font-weight:800;margin:5px 0;overflow-wrap:anywhere}
.organizer-kpi.votes strong{display:block}
.organizer-kpi .organizer-currency-line:last-child{font-size:13px;font-weight:600;color:var(--muted)}
.organizer-kpi.available{border-bottom:4px solid #10a77a}.organizer-kpi.pending{border-bottom:4px solid #16a6b8}.organizer-kpi.gross{border-bottom:4px solid #5279ee}.organizer-kpi.votes{border-bottom:4px solid #ed4f91}
.organizer-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin:14px 0 20px}

/* Contraste renforcé des cartes colorées du tableau de bord organisateur */
.organizer-kpi.gross,
.organizer-kpi.votes {
  color: #ffffff !important;
}
.organizer-kpi.gross small,
.organizer-kpi.votes small,
.organizer-kpi.gross strong,
.organizer-kpi.votes strong,
.organizer-kpi.gross .organizer-currency-line,
.organizer-kpi.votes .organizer-currency-line {
  color: #ffffff !important;
  opacity: 1 !important;
  text-shadow: 0 1px 2px rgba(0,0,0,.18);
}
.organizer-kpi.gross small,
.organizer-kpi.votes small {
  font-weight: 900;
  letter-spacing: .08em;
}
.organizer-kpi.gross .organizer-currency-line,
.organizer-kpi.votes .organizer-currency-line {
  font-weight: 800;
}
.organizer-kpi.available,
.organizer-kpi.pending {
  color: #24243a;
}
.organizer-kpi.available small,
.organizer-kpi.pending small,
.organizer-kpi.available .organizer-currency-line,
.organizer-kpi.pending .organizer-currency-line {
  color: #55566b;
}

/* Partenaires de paiement VOTIFY : rubrique fixe dans le flux de la page d’accueil */
.partners-section{display:block!important;visibility:visible!important;position:relative;width:100%;margin:18px 0 24px;padding:16px 14px 18px;overflow:visible;border:1px solid rgba(112,69,232,.16);border-radius:20px;background:linear-gradient(115deg,#fff 0%,#f7f3ff 52%,#fff 100%);box-shadow:0 10px 28px rgba(32,20,75,.07)}
.partners-heading{text-align:center;margin:0 0 14px;color:#514080;font:800 14px "Manrope",sans-serif;letter-spacing:.12em;text-transform:uppercase}
.partners-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:center}
.partner-logo-card{min-width:0;height:100px;display:flex;align-items:center;justify-content:center;padding:12px;background:#fff;border:1px solid #eee8fa;border-radius:16px;box-shadow:0 6px 16px rgba(31,19,69,.08)}
.partner-logo-card img{display:block;max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}
@media(max-width:600px){.partners-section{margin:14px 0 19px;padding:14px 10px 15px}.partners-grid{gap:9px}.partner-logo-card{height:82px;padding:8px}}


/* VOTIFY — nouvelle interface publique claire, bleue et lisible */
:root{--primary:#0866d8;--primary2:#1599f2;--gold:#e5a900;--line:#dce5f2;--shadow:0 10px 28px rgba(17,47,94,.10)}
body{background:#f4f7fc;color:#101d3d}
header{background:#fff;color:#101d3d;border-bottom:1px solid #e1e8f3;box-shadow:0 5px 18px rgba(14,42,83,.08)}
.logo-name{color:#0c2860}.logo-name span{color:#087be8}.brand-tagline{color:#45618b}
header .headerbtn{color:#17345f}
.btn{background:linear-gradient(110deg,#0866d8,#1599f2);color:#fff;box-shadow:0 5px 14px rgba(8,102,216,.18)}
.btn.secondary{background:#edf4ff;color:#1454a0;border:1px solid #cbdcf4}
.bottom-nav{background:#fff;border-top:1px solid #dce5f2;box-shadow:0 -5px 20px rgba(15,40,80,.10)}
.bottom-nav-item{color:#20395f}.bottom-nav-item.active{background:#e8f1ff;color:#0866d8}
#home .hero{background:linear-gradient(120deg,#0b2858,#0b5eae 65%,#168ee0);border:1px solid #8cc8ff;color:#fff}
#home .card,#competitions .card,#detail .card,#results .card{background:#fff;color:#101d3d;border:1px solid #dce5f2;box-shadow:0 8px 24px rgba(17,47,94,.08)}
#home .muted,#competitions .muted,#detail .muted,#results .muted{color:#62728b}
#detail .sectionhead h2,#results h2{color:#102b5e}
.public-ranking{margin:18px 0 24px;padding:20px;border:1px solid #d6e2f2;border-radius:22px;background:linear-gradient(145deg,#fff,#f7faff);box-shadow:0 10px 28px rgba(17,47,94,.08)}
.public-ranking-title{display:flex;align-items:center;gap:10px;margin:0 0 16px;color:#102b5e;font:800 clamp(20px,3vw,28px) 'Sora',sans-serif}
.public-ranking-status{display:inline-flex;align-items:center;gap:8px;margin:0 0 18px;padding:7px 13px;border-radius:30px;background:#e9f5ff;color:#14549a;font-size:12px;font-weight:800;border:1px solid #c6e3ff}
.public-ranking-status:before{content:'';width:9px;height:9px;border-radius:50%;background:#16c784;box-shadow:0 0 0 4px rgba(22,199,132,.13)}
.public-podium{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:4px 0 22px}
.public-podium-card{min-width:0;text-align:center;padding:16px 10px 14px;border:1px solid #d8e2ef;border-radius:20px;background:#fff;box-shadow:0 7px 18px rgba(15,42,85,.07)}
.public-podium-card.rank-1{border:2px solid #efb928;box-shadow:0 8px 22px rgba(229,169,0,.16)}
.public-podium-card .podium-medal{font-size:27px;line-height:1.2;margin-bottom:7px}
.public-podium-card .podium-photo{width:clamp(68px,12vw,112px);height:clamp(68px,12vw,112px);margin:0 auto 9px;border-radius:50%;object-fit:cover;border:4px solid #d7e8fb;background:#edf3fa}
.public-podium-card.rank-1 .podium-photo{border-color:#efbd32}
.public-podium-card .podium-name{min-height:2.7em;display:flex;align-items:center;justify-content:center;color:#10234b;font-weight:800;font-size:clamp(12px,2vw,17px);line-height:1.25}
.public-podium-card .podium-votes{display:block;margin:8px auto 2px;padding:5px 8px;border-radius:12px;background:#086bdc;color:#fff;font-size:clamp(19px,3vw,30px);font-weight:900;line-height:1.2;white-space:nowrap}
.public-podium-card.rank-1 .podium-votes{background:linear-gradient(110deg,#f0b51b,#ffd95b);color:#17264a}
.public-podium-card .podium-unit{color:#51627c;font-size:12px}
.public-nominees{padding:18px;border-radius:22px;background:#fff;border:1px solid #d8e2ef;box-shadow:0 8px 24px rgba(17,47,94,.07)}
.public-nominees-heading{display:flex;align-items:center;gap:10px;margin:0 0 15px;color:#102b5e;font:800 clamp(20px,3vw,28px) 'Sora',sans-serif}
.public-nominee-row{display:grid;grid-template-columns:52px 76px minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px;margin:9px 0;border:1px solid #d9e4f2;border-radius:18px;background:linear-gradient(110deg,#fff,#f8fbff)}
.public-nominee-row.rank-1{border:2px solid #efbd32;background:linear-gradient(110deg,#fffdf5,#fff)}
.public-nominee-rank{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:#e8f2ff;color:#075fc5;font-size:21px;font-weight:900;border:1px solid #b8d7ff}
.public-nominee-row.rank-1 .public-nominee-rank{background:#ffd85d;color:#533900;border-color:#e5a900}
.public-nominee-photo{width:74px;height:74px;object-fit:cover;border-radius:50%;border:3px solid #d7e8fb;background:#edf3fa}
.public-nominee-main{min-width:0}
.public-nominee-name{color:#10234b;font-weight:900;font-size:clamp(14px,2.2vw,20px);line-height:1.25;margin-bottom:7px;overflow-wrap:anywhere}
.public-progress{height:10px;overflow:hidden;border-radius:20px;background:#dce6f5;margin:7px 0 9px}
.public-progress>span{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#12b9ef,#0874e5)}
.public-nominee-actions{display:flex;gap:8px;flex-wrap:wrap}
.public-nominee-actions .btn{padding:8px 13px;font-size:12px}
.public-nominee-votes{white-space:nowrap;padding:8px 12px;border:1px solid #9eb9df;border-radius:30px;color:#102b5e;background:#fff;font-size:clamp(12px,1.8vw,17px);font-weight:900}
@media(max-width:600px){.public-ranking{padding:14px;border-radius:18px}.public-podium{gap:7px}.public-podium-card{padding:12px 6px;border-radius:16px}.public-podium-card .podium-name{font-size:11px}.public-podium-card .podium-votes{font-size:19px}.public-nominees{padding:12px}.public-nominee-row{grid-template-columns:38px 58px minmax(0,1fr);gap:8px;padding:10px}.public-nominee-rank{width:34px;height:34px;font-size:17px}.public-nominee-photo{width:56px;height:56px}.public-nominee-votes{grid-column:3;justify-self:start;padding:5px 9px;font-size:12px}.public-nominee-actions .btn{padding:7px 10px;font-size:11px}}
@media(max-width:370px){.public-podium-card .podium-votes{font-size:16px}.public-nominee-row{grid-template-columns:32px 48px minmax(0,1fr);gap:6px}.public-nominee-photo{width:47px;height:47px}}

/* Espace organisateur : options à gauche, informations à droite */
.organizer-event-row{display:grid;grid-template-columns:minmax(190px,.72fr) minmax(0,1.6fr);gap:18px;align-items:stretch}
.organizer-event-options{display:flex;flex-direction:column;gap:8px;padding:14px;background:#f1f6ff;border:1px solid #d7e5f8;border-radius:14px}
.organizer-event-options .btn{width:100%;justify-content:center}
.organizer-event-info{min-width:0;padding:8px 4px}
.organizer-category-row{display:grid;grid-template-columns:minmax(170px,.65fr) minmax(0,1.7fr);gap:14px;align-items:start}
.organizer-category-tools{display:flex;flex-direction:column;gap:8px;padding:12px;background:#f1f6ff;border:1px solid #d7e5f8;border-radius:12px}
.organizer-category-content{min-width:0}
.badge.paused{background:#fff0d8;color:#8a4b00}
@media(max-width:650px){.organizer-event-row,.organizer-category-row{grid-template-columns:1fr}.organizer-event-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.organizer-event-options .btn{font-size:12px;padding:10px 8px}.organizer-category-tools{display:grid;grid-template-columns:1fr 1fr}}

/* Services proposés sur la page d'accueil */
.services-section{margin:22px 0 26px}
.services-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.service-card{display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0;padding:21px;border:1px solid #d8e5f5;border-radius:20px;background:linear-gradient(145deg,#fff,#f4f8ff);box-shadow:0 9px 24px rgba(17,47,94,.08)}
.service-icon{display:grid;place-items:center;width:54px;height:54px;border-radius:16px;background:#e8f2ff;font-size:29px}
.service-kicker{color:#0871d8;font-size:11px;font-weight:900;letter-spacing:.09em;text-transform:uppercase}
.service-card h3{margin:4px 0 7px;color:#102b5e;font:800 22px "Sora",sans-serif}
.service-card p{margin:0;color:#5d6e87;font-size:14px;line-height:1.65}
.service-card .btn{margin-top:auto}
.services-footnote{margin:10px 2px 0;color:#64748b;font-size:12px;text-align:center}
@media(max-width:640px){.services-grid{grid-template-columns:1fr}.service-card{padding:18px}.service-card h3{font-size:20px}}

</style>
</head>
<body>

<header>
 <div class="brand"><img class="brand-emblem" src="votify-emblem(2).webp"alt="Emblème VOTIFY"><div class="brand-copy"><div class="logo-name">VOTI<span>FY</span></div><div class="brand-tagline">LA VOIX DU PUBLIC</div></div></div>

 <div id="headerAccount">
  <button class="headerbtn" onclick="page('login')">Connexion</button>
  <button class="btn" onclick="page('register')">Inscription</button>
 </div>
</header>

<main>

<section id="home">
 <div class="africa-flags-marquee" aria-label="Drapeaux des pays africains">
  <div class="africa-flags-track">
   <span class="africa-flag" role="img" aria-label="Algérie">🇩🇿</span><span class="africa-flag" role="img" aria-label="Angola">🇦🇴</span><span class="africa-flag" role="img" aria-label="Bénin">🇧🇯</span><span class="africa-flag" role="img" aria-label="Botswana">🇧🇼</span><span class="africa-flag" role="img" aria-label="Burkina Faso">🇧🇫</span><span class="africa-flag" role="img" aria-label="Burundi">🇧🇮</span><span class="africa-flag" role="img" aria-label="Cabo Verde">🇨🇻</span><span class="africa-flag" role="img" aria-label="Cameroun">🇨🇲</span><span class="africa-flag" role="img" aria-label="République centrafricaine">🇨🇫</span><span class="africa-flag" role="img" aria-label="Tchad">🇹🇩</span><span class="africa-flag" role="img" aria-label="Comores">🇰🇲</span><span class="africa-flag" role="img" aria-label="Congo">🇨🇬</span><span class="africa-flag" role="img" aria-label="Côte d'Ivoire">🇨🇮</span><span class="africa-flag" role="img" aria-label="République démocratique du Congo">🇨🇩</span><span class="africa-flag" role="img" aria-label="Djibouti">🇩🇯</span><span class="africa-flag" role="img" aria-label="Égypte">🇪🇬</span><span class="africa-flag" role="img" aria-label="Guinée équatoriale">🇬🇶</span><span class="africa-flag" role="img" aria-label="Érythrée">🇪🇷</span><span class="africa-flag" role="img" aria-label="Eswatini">🇸🇿</span><span class="africa-flag" role="img" aria-label="Éthiopie">🇪🇹</span><span class="africa-flag" role="img" aria-label="Gabon">🇬🇦</span><span class="africa-flag" role="img" aria-label="Gambie">🇬🇲</span><span class="africa-flag" role="img" aria-label="Ghana">🇬🇭</span><span class="africa-flag" role="img" aria-label="Guinée">🇬🇳</span><span class="africa-flag" role="img" aria-label="Guinée-Bissau">🇬🇼</span><span class="africa-flag" role="img" aria-label="Kenya">🇰🇪</span><span class="africa-flag" role="img" aria-label="Lesotho">🇱🇸</span><span class="africa-flag" role="img" aria-label="Liberia">🇱🇷</span><span class="africa-flag" role="img" aria-label="Libye">🇱🇾</span><span class="africa-flag" role="img" aria-label="Madagascar">🇲🇬</span><span class="africa-flag" role="img" aria-label="Malawi">🇲🇼</span><span class="africa-flag" role="img" aria-label="Mali">🇲🇱</span><span class="africa-flag" role="img" aria-label="Mauritanie">🇲🇷</span><span class="africa-flag" role="img" aria-label="Maurice">🇲🇺</span><span class="africa-flag" role="img" aria-label="Maroc">🇲🇦</span><span class="africa-flag" role="img" aria-label="Mozambique">🇲🇿</span><span class="africa-flag" role="img" aria-label="Namibie">🇳🇦</span><span class="africa-flag" role="img" aria-label="Niger">🇳🇪</span><span class="africa-flag" role="img" aria-label="Nigeria">🇳🇬</span><span class="africa-flag" role="img" aria-label="Rwanda">🇷🇼</span><span class="africa-flag" role="img" aria-label="Sao Tomé-et-Principe">🇸🇹</span><span class="africa-flag" role="img" aria-label="Sénégal">🇸🇳</span><span class="africa-flag" role="img" aria-label="Seychelles">🇸🇨</span><span class="africa-flag" role="img" aria-label="Sierra Leone">🇸🇱</span><span class="africa-flag" role="img" aria-label="Somalie">🇸🇴</span><span class="africa-flag" role="img" aria-label="Afrique du Sud">🇿🇦</span><span class="africa-flag" role="img" aria-label="Soudan du Sud">🇸🇸</span><span class="africa-flag" role="img" aria-label="Soudan">🇸🇩</span><span class="africa-flag" role="img" aria-label="Tanzanie">🇹🇿</span><span class="africa-flag" role="img" aria-label="Togo">🇹🇬</span><span class="africa-flag" role="img" aria-label="Tunisie">🇹🇳</span><span class="africa-flag" role="img" aria-label="Ouganda">🇺🇬</span><span class="africa-flag" role="img" aria-label="Zambie">🇿🇲</span><span class="africa-flag" role="img" aria-label="Zimbabwe">🇿🇼</span>
   <span class="africa-flag" aria-hidden="true">🇩🇿</span><span class="africa-flag" aria-hidden="true">🇦🇴</span><span class="africa-flag" aria-hidden="true">🇧🇯</span><span class="africa-flag" aria-hidden="true">🇧🇼</span><span class="africa-flag" aria-hidden="true">🇧🇫</span><span class="africa-flag" aria-hidden="true">🇧🇮</span><span class="africa-flag" aria-hidden="true">🇨🇻</span><span class="africa-flag" aria-hidden="true">🇨🇲</span><span class="africa-flag" aria-hidden="true">🇨🇫</span><span class="africa-flag" aria-hidden="true">🇹🇩</span><span class="africa-flag" aria-hidden="true">🇰🇲</span><span class="africa-flag" aria-hidden="true">🇨🇬</span><span class="africa-flag" aria-hidden="true">🇨🇮</span><span class="africa-flag" aria-hidden="true">🇨🇩</span><span class="africa-flag" aria-hidden="true">🇩🇯</span><span class="africa-flag" aria-hidden="true">🇪🇬</span><span class="africa-flag" aria-hidden="true">🇬🇶</span><span class="africa-flag" aria-hidden="true">🇪🇷</span><span class="africa-flag" aria-hidden="true">🇸🇿</span><span class="africa-flag" aria-hidden="true">🇪🇹</span><span class="africa-flag" aria-hidden="true">🇬🇦</span><span class="africa-flag" aria-hidden="true">🇬🇲</span><span class="africa-flag" aria-hidden="true">🇬🇭</span><span class="africa-flag" aria-hidden="true">🇬🇳</span><span class="africa-flag" aria-hidden="true">🇬🇼</span><span class="africa-flag" aria-hidden="true">🇰🇪</span><span class="africa-flag" aria-hidden="true">🇱🇸</span><span class="africa-flag" aria-hidden="true">🇱🇷</span><span class="africa-flag" aria-hidden="true">🇱🇾</span><span class="africa-flag" aria-hidden="true">🇲🇬</span><span class="africa-flag" aria-hidden="true">🇲🇼</span><span class="africa-flag" aria-hidden="true">🇲🇱</span><span class="africa-flag" aria-hidden="true">🇲🇷</span><span class="africa-flag" aria-hidden="true">🇲🇺</span><span class="africa-flag" aria-hidden="true">🇲🇦</span><span class="africa-flag" aria-hidden="true">🇲🇿</span><span class="africa-flag" aria-hidden="true">🇳🇦</span><span class="africa-flag" aria-hidden="true">🇳🇪</span><span class="africa-flag" aria-hidden="true">🇳🇬</span><span class="africa-flag" aria-hidden="true">🇷🇼</span><span class="africa-flag" aria-hidden="true">🇸🇹</span><span class="africa-flag" aria-hidden="true">🇸🇳</span><span class="africa-flag" aria-hidden="true">🇸🇨</span><span class="africa-flag" aria-hidden="true">🇸🇱</span><span class="africa-flag" aria-hidden="true">🇸🇴</span><span class="africa-flag" aria-hidden="true">🇿🇦</span><span class="africa-flag" aria-hidden="true">🇸🇸</span><span class="africa-flag" aria-hidden="true">🇸🇩</span><span class="africa-flag" aria-hidden="true">🇹🇿</span><span class="africa-flag" aria-hidden="true">🇹🇬</span><span class="africa-flag" aria-hidden="true">🇹🇳</span><span class="africa-flag" aria-hidden="true">🇺🇬</span><span class="africa-flag" aria-hidden="true">🇿🇲</span><span class="africa-flag" aria-hidden="true">🇿🇼</span>
  </div>
 </div>
 <div class="hero">
  <h1>Votre voix compte !</h1>
  <p>Découvrez les compétitions, soutenez vos candidats préférés et suivez les résultats sur VOTIFY.</p>
  <div class="actions">
   <button class="btn" onclick="page('competitions')">Voir les compétitions</button>
   <button class="btn secondary" onclick="page('register')">Créer un compte</button>
  </div>
 </div>



 <section class="partners-section" aria-label="Partenaires de paiement VOTIFY">
  <h2 class="partners-heading">Nos partenaires de paiement</h2>
  <div class="partners-grid">
   <div class="partner-logo-card"><img loading="eager" decoding="async" src="data:image/png;base64,UklGRiAiAABXRUJQVlA4WAoAAAAgAAAA/wUA/gIASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZWUDggMiAAANCXAZ0BKgAG/wI+bTabSSQjIyEg8WiQgA2JaW78Tg/pnxFXE0XI/WT/R/4Duh/yH927zn1D+W/KT40L89qH8y/CH8T/HemnfrwC/yf+h/6n7deLCAL3Z88X6LY6vwfQ3f8XnQFJx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJBQdy8moL4DnBUvdu4+FyxAZjzPaKX8+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5LpxOABlQqKbtSc4KDif+6fi9cgv3+0eQhhQERnHyXTj5Lpx8l04+S6cfJdOPkunFMnwbSzGOw0o93V7RS/nyXTj5Lpx8lrkttwDjP3JobUCbSFtJ+DIvQiWKsyT8X3DP0BVN1EAraynSLl3o64ILiQKXoFpx/bVDeTIlL+fJdOPkunHyXTiaAMaeCv0Av7Axp3p1EAomiCqtq8DeTq2vXUhSSl/PkunHyXTjxfEmBxebiLateiK8rQWWmUtD/lDTKZaUo6Z67uGQsFsXn2LWExDVD8y80VOZxew5fWuIVMbsBS43zRDeS1ADv/n2HZ2xl3Cs6kt+gTJx8l048cJN0IjG5npzeb+RGEWB3nvMxPCjZjyja/NMxFL+fJdOPkunHyXQVfO3ZnrBzdXN3jnceesgjN4H6hUAKrRwd3ung3Cir3t1HaQLQWbd4s1qCCPKovg9YOhUUC8utqBYxXBItudXLMr3R7R12mEomzkHSOG2zt/61sht1+2TZqXX4p+4ghS7yFCa4ufG/ahqLVHANa+fOMRHxiTN38WGbSCAggaeTbV4gQetjeDEjHsgsdQA2rM9A/YuF2S19URfikkG1N7FNC6zsDSMksQi9+GlyUPDSHS3Y4eE81lDtmZQ1tpqe+T/HiGDpJS/nyXTj5Lpx4mV0VpXGrCkuoKus5gA8XNZew22YbXmurFtMbBI2QKEeRHPMoVSRdMEy1Uw+wz07udCsHuzVDH+GzBcX05M4UIJ28MNHFkOV5npkfmsGpglIU+bPk+bx0kK8jUcy7MVfCg8vsXf3Cab/qZ9b2ML5NYgh3v66Ox3q4DZY+l9rJZBrAgoQBilsJsww4Pd71DsYC89+ODw1lP6u0mouTISa1USnm513aXvpua55xXlgYddjNfim/bdoS2KIfAMN3JAiGc4JiPatwf6S6cfJdOPkunHxuUCbms/IjS3MmpaHiY+7oCQd4601OThhXSecqpEMOqAhLA5SEQiMJYFqqdCAUhg0np9dPaUZH6N8lajxYsM5R43A61EIeRNIwY3csslDPwq/LAzFeZBehcbzfj0yl43yk7BO/DcqZj/HwB3xGgW+/cREnHy1mmCs2C+cJxJrqCBxAfmXC3t8AnzSh0Iwr/yF/SObTrVHgWOTM2LjZ8gxiIawWdVG9/XMj/nyXTj5Lpx8kCf0Ppkoz89AyiRpionmn9Edc0tXMYH4PWRYaMUQnFOfT0wp4ap/RCjU5R7gV5795kIEERAXKRsoj11+320HGahfT0+MPXtM5T4iWAPbr9KZRS3vzRYlThTDRnvJN11yeclV9JxlxHmPBqxIb5j4ksLCw1pk1hlzZiFdEgY2vYnohKNR/jhwLjyXHytFL+fJdOPkunHiZEAn7v5R9q0IHx/qDklFPwjxoh72lP3DmhoXuMABfrWXm+g9i1c5M4WL2Z30Oywc8OK5yw8DF0/H8xZi5AXBGyP5Gp6ED0erwO6tBK7fpf3d3k1nK8x+gsJiFW1z9WSexePEjuY+HFJ3tXU0Ka6Aw+GA+lXDAkrF9vb3vk+Babhf5t3d3eNRo5GcwKKme9MaTqHqkYwfua+wWKja3UrOY44fn7RS/nyXTj5Lp0agpvmJyKPYfAwtCAn4uEpMaeuY6KWAAB67XGPO8oA+QLA6wCdyZxmy8REQEwoUfax/nTYGQT6sZCi2dnw0wrzoFLzJTzZBZKLUif1WzKAI/b1y8qF/jArIEbLmbdxvm+CQbyrUTvcx3HKdyWGtMmsKVnPjgSgVV1s/B/ncDJNe1+0dcAudopfz5Lpx8l04+IKUu3TJgjx7QGYtbhaOiMdGvLNf+5HGfu1YJ9e388dYjyckR6ebDPyeDt5HjCCS/Fq0MBNdeyLUSJnXAuKc004UBn++He56s+o7fmEAHScvFrR8jZG1Sca37e2+gOg+JE32bv9bIRCOthAYG7jGSb2qxsdSoxAsdKHDJ8hR+h67YsHeXl7sROMALYUGlta+r5NOqoHbHcSu3HUhSSl/PkunHyXTjxxSZ/zxwvlm/GbxBv2E7GR/llL+fLy3HyXTj5ZW4+S6cfLy3HyXTj75kvPkuqAyUv58l04+S6cfJdOPkvBkZKX8+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPkunHyXTj5Lpx8l04+S6cfJdOPktYAA/v/RoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL+pmk/9rSzpsoYNhUfgfqufiz7NA0HlMC0zUBCECzOz3SKGdZBwkTeDLLRHnw0F2z/uT/CAAF+ae6EyqUdV48TtJCBjMUXSNn6VESmHrQrVeUkJA8ojyHXQAY+s9VvC5jhlWTB8etS8heycvpdQA8prA+FA32BhXZl2FAsUAas2WxlxcZq+u6QA6n+w2RBWGJS+MsdOf1PBLMC9jIMgVlSTmZ8oBdrEsAkX4LL0mLufbcWFkQhwSn8hVHBvPC2Yk+duw1ND75pZqRZEbeDFznzcw/+DDN44T0X64kYSagVDHDKzoblueO0XHr+G+xHYpyCcvI551Ac2UeOHo/IK5Ltqm0xayQsUk3tCGLVzU+Z/yCxB5hfpQTmH0SXO/kK3UTNHKGKQ0WuRU+zRS1SS/0dDu+FUXYiEYOfA5gWrcf/QjDFyWVvL1I+UBYRmxII/ZMOyP6svridWRvDJa+bP2BuD+TAA1fJ7h/IiLujqQvnnwaVSKyVDTDYQ9ZWGnqB1CAS8I6ebx3BhMJb98STfzoPjmLiu764ZHtvD0u2b5W9tRwQyriMBud+Ci/+xInoAa73iZTS2HhOlsMQLJTzdwe6ZsBDL3i9QyOL3ZxmXVgxp2y8KOuWxRlrAdKS9RM3C+Njub5yPXIhfJAfWYxBkRtjVf5LXruQaUO5Nb2sPbyBgSwLP7xBcwQvn7DmJr4uxXZaZDW4G9dB6NW4/WHSsMDF5SvmuKDIw3WXGUQ93o3l9zaN16kN5zzhh3CftgJd52J5lKvD8cVuz3d8iENDsoaCCZ2Pwd0UCuqUEikzVxkZlRz5Zv3KJsHvCEYA/eRiwSiozfmPa7/+hgmZpfyUnix2teiCjtaiB4mBratMZDaxr0VcgSbuYyKMI7BvRN5iAvb5Cg7M+VSsl8gFn4fnDWOJthU4tdGZOMU9rZXEKp8gx2r2ib1CLb+sK6wvJVKSfaPzQLeyu0yc45n7k5vQ7caM6LlJ51NAjEXHGN9on4SkCNxemlk/bWmYdmn3RajZIenWKQUmqYC1TzpZKQUSXXHJ21+ItPKNhIfLECNvr3mea3o5NJBti7H6gab2zUrCsVYOEQBjrt1rI8R1p7TrurqYZPB+kbqISEjs6cgUbijq69H0Lbejj3mKa0gfM9691S7b70e/EjtwRoR+11aUUZ1z2pvsBKt3WrXY1PnoWrz4Z0zNuIFA7CGuh86gzvkYwY6knnDeqZ0O1NhZ6+SxAYqkJs4jmm6zSIUjEO3egEOGSyillmSSuVjdSmOa++Xr3aARvNTJ6FHDT1K8qrn2zf2RoeaIU6uTJDQEvbiMknu6ybkrFgWV/ndvy6YAeJXhK6tDWfxTqVafH7ObDaaZBRKw0dS3zmJkwU4z10fKVM1bCen+p09ZDSegW+49XgaOcoU88U4O7FDacJ/dBHBAkWn0qu9Yr4pqv+ev2hqX/ONjyGoi34+shavFyU28jEGIIWCxcIJKemwGcnewcEvqIWwTs9fDou42cLeAY2w0HnPFWvysXbW+6EK84YPgwfzBKyputgM0OmhKer60cfp6QQ7ds9rsAin3nybqknDoQbiZOGgns0+roPe7vNBHKPfjDX8Eb1F3yBJwP+G+kvkNvjwx8r3gdVOyKurQedpAOEJrskJ7kvFezIbDAMV/GhblpRc6XIUzE3QGdEzfqQH+arz1aUBT0szbyRJBZW0XKWlPzpbpGZ2RwoJTRhAAhN9qXgfwPz+1O0wNWRQwoM6IKvIAf+QT1YgK0yrjeyMOlMFkle6STLLcd90djaCOMBimBH/TTPVpXPhUoOlUsbCf24H99hd81YaIfGP9moNAdqmec4OzBtJCgkfrjnFHLHQGJrdpIHdeDFYHrZYHXvmA1uE+RTej72RZs0PWz/+PzOQQMdJeOEAMalwRXjKsBjicJ4TWI/InAd9S3nshwEbTAgIAL4318ujGdCDfK41YDPBJxKCwoNYgUDCVQJB4lRn/4gRUNZ3NjSNWJchxR27/ifuaoNO32LOt7g0iQLqt8SzMCDIQjAZB6YZcewJXuAZJYVmBN1zPYlZoJd4rif/lemc+ceHuvoRjsqn1Yz5Dn1xuZ3A8ytAHFZZAblWCCzzVuBiF/1YTLV6bMj/p0rk6KKzwiBwa0vOi9FAWYS0UIm3ouh/sJny2itxrNlHNdvYxG/sgp2HOIbKqTiuQNBlThZi3N3x4SH0SHj5kTOemBujDhUl9uB1DJZpckqcniHyVcX9Fjloi+PTjfLO58i5yemSP17vj+zemPlI7fdvtcGW5tY8Bx+Sr4+odJbT94L2pKLO6a+e/3arEuqSH9kYUb543NppConXd5z2424B2g47s0FAZH2YIUoYP5t52RuQiCp8rVOw+8OYzedxZMuZRmhQk9K4X5sLDKx89P7rIx+gijqyJmdwYyoULyseMx5+NMtg0x8ptq8GNznTXiDszlB8ArfWtmW8ui3wNjI5T59BCzIr1BBLyGI7dTqHFeJ/aDkhtXji3lCEoylKC7e57fZ3pwPxkMV6AYMWAHmn/YHS2QPglp2If8Vm1K7IPum8rbgovJuii9b235lZLf6UB7MIX35S7JC44Dggrw3SDcxLjcxCWNbE/cEodVAtAcSj44PeEJKl5Dv1IXndO9pnTt+dAsTJW+tQREdvC3mppV69HKY+n2n+q+b7yKLLU9hfGgaPjLYhq3FQe/XsUdRh/KbLO/CnmpjZwjesb0PEEekdmWu5lWFA/9jquIz9kfToomKrVwhv1iD3Zvx5uGA+MfM9KEbFz8AazTvkb5gEyFNfemSE0bZZK+5pI7O1ivuj1AgZYYP5wkBTzpjYzj924UM/b6Z738n3LZk8koEHRVXHk+HRbu9ebGvvK0IYXNp0yXaxEwvToEokLzH7VpdYTICxLDRDXbBj0Y2fZFRbvlTJMcFkEYG2KxUWxxYjo1Z7ValBjjjViqw6jz9TwdldsS6Sib3RkqvDm/FLqd17OjR9uZvkOw0piaBeQuVGerBxLKjVWULWELQVHxIs+Su+al/GvzKr7ikiE0uZjgLj67wC3PfPBr3/GcO4KFYVgOddWfxkYwMjq1QE9/k6LEtURYXb7zfA7YBnaQq+I7XQOOtnJyd4OptrUtHudwVToF9zRZj7mQhfvTxNyiAbfbz1EOsu/y4gkHaA24nM5pCIiyi5/NWPB36/Wt8L/Ly0FpJgw/2GdT1w4r1NUi/tZ6WhnkeBoIunuWr33WsLulTwBaXQSNeso6Kbvr20OoWvmC8jiZwMwb98cviuugrwmOZN+wwz2lHvL/nb/uvFWNSgrBKMJof2HF3R8N3egMjtH2vboOj8UOI3I9ZRQTILBiieRCrX7y0P796yaqJM0Ox1upzAXSqt0rU7otegPlCoNP2wzzgx8+f8y+AtbwfraVLgRrzdVNstwPf22QRmbDYNCRaj3/Jac8cbaEzJyC9f8e3f7i55aMczBMT7UqAdhjtOEaKUpQGmfRnftB/OBHWaogDNZpTE32NF5VJCK1u3BZU47WNtGWiP3l/4+hHZGfxeFKRLtGSx0sUs6XDQ6HLP4J+CYmyJgZgdsxM2vrkpnPa55D7l+Vlim6X0JI31f4HiM++9N9VCg5I7HQohABot7M7ba9ZiTMwNPogO1l+xDs2L+H5cswvYgcSWFA5zHq9S8/snrYQseerInzZvSio+oJEsMseBjDpHWobxHtlGh0KIayp7yslMo7g988COJZTfxUsjPasDIfYm+2AXINaPquEk/7r2ZDaZT2+6kFw4IOOf4/eMM3p+xwhRBAskEo9+h2V6XYJgXrqBLzof2gQSKMcZQZX5eALdRPT/FDIx61y4C527hFRP0qYSOf0rfKgZK/DDMZrlM1s03BHT/9z0raLcB9dFvymr1ZI0hEIcItzYLCSkkHgJ8gfzQDSvBKSZ6kvi05Yb2d2TZ8AupxuyrCr9BjsslFYYAbYTO8oQ0yogepLT1S0pgJbqrkz0L4gJr59Vo0AMmKMR+9/ZaW09gOjPECTW/GDkQ1oYp8naGLNFZfGxsXWQoFb5B6PzdcqEvjW81HwAo96rhdhTskUEnTEnEIq+3oLyAd3b17EA8vxO9aR/Gfv3EIW4+Aoef2Qtyib/fWLsK0jT8BL6Vn8mbPFJN7MDSWK+DBlA5aozk0XwNm5O1GDQhUH+imgCIb6fn+C0/2pC2NHS5/iS8GP8BAyvDb6GpxkYFZ3tR69oHUwwRYfNzW6fIU2xr/EK/yFzWl6VN1cZo+j7ac7lx+UKAbr/JHThwVEhqEFWX/IN8x6GXYbT+M9kudv8h0eA0gYX7OsAlLIQwbEeO04AZWsAjJBEFuERq382cvkIYIfoUEH2XX7KOInzqr4igNsLzu06U+TWqEWlU93X13827E5jbOW+SRurnzgKN5I92XWHGT/2CCV1m6IsgcpSdmiq0PhergVo55Ulq5I+IRP3WDTdaxck5sZwjMPDUNMqmjTNFfY52/Efw6UNe/Ak6xXKmkeNZVEwHyjFr4wqn3qCbcjOmGsOR0zNlLSq3u64HRVbN5LVVWP2+0Z3oSM3LM5nLW1jBU7VW5QE8m8C5CfluItRLiHYNfa8rSgmbHUJdzQg3NHWDnWqQFg/sBNqRK+A8xU/scxBbywPrmQCdU0GvFJFuJpWibNSzBYIDZEJndEFanCMjsETRRqi4LwB2MfkeAdCIkvMoA1H+DrOSwoubjPVMTrHl1Mnb7Qi2pHs6e8HH6/q22OfKyrQC6d3bsOZbWZI2g1nKBkvUEPwM5TXj8uvenaV6uDmlUkDaNU0hEWRmW2rzdSyKjLREgl8v2VyL0JEsujwU7U4II2Dbx2wO7NJrg79r4uVwc/Edvm3qohD6lIOKbRW6C1Xnm+WIaD1Hz8sT5z9ql1kSqsX+7kRslxaelbIXm0rJPC1AooEP4wbEZ+2hsUAi5Y0Bc22XZTCaT90woGYmFOfKxy2nhLsOB9CYffrS35jRoR7n+QtZ8iNwQhPm56zCozlwVVpbV7UWraLtGaoT2w8a8y0TpbmzK/g3R/AMOSHUT7FNXCuPzjRTZf7fJEo5GADRiaQGFUXkwf7NFqAAlwsDd/EE4wdBdXEoFLBBHYldn3pnhozTtE55/tFA0IvGwC2c4CIEVgUX9aCTo1u1eVnFccdV/FpXqMuvXN0xX/LmpCN2qoO3Yu6qC1EYqcHVhdm7AnY7ctNGcHog4D52tLtv1O2VulrF5BOM3ZxjU7NZRnOEVqeY5oDQNxZUGZKs+2NK39kH12bpWwBF8Fz30QUlRkDG4EUlC5cqeTQZtpEKl1pioUXAnClS8NFR+e4m/9dgy8yHzzFh+P5ZAtHu9cF5ieC7Z+pLNufPkNgnPvTkCV8LQ4PXAUrkq1zyMyY70GvScZpVf4OlXeXWfB9wHLxSOkZhpS1tJifIbvbljOEBGRSWEe7/mn5imVA31T9mstJ1V1O3bf0dciYhoDIY+t6BmfmIjqA+zXRd+atrG/bzLoWjHb0hN37vNGV/XYfHAmnBBcTGwdtQpjweCnO9q5vEbdGr6A39RFQYNrqBCHOFTNioYPoQwwuRKAzhFhuaAeeeTda3nYb4CKV5b75ho7HFHlJxxCsLbDzpID57pvpEKedDxAYYWoBnm8O/yOZR56NS61gkERs6owTVKb5WoSXyzfcS2nPGE2hF+EygaBvhvjMwk6doKvV5FFl8hBdtr8pTdEkTH2JTbk5A0EEo4A2gTOWNM4A7eP45DoI+aiSyqaVrXQAjawUpY4jlg9H9oIflRGBa27+sKCceplJDYwuhPIdy8+Vg+pjaMrjhYyVjzozambBB+XEIkf6/A48MThByoajDg6sL7VgfjS1vWi5Wy8oLqtK+Uin9GcTV0UU4JGb8xBAcOz9a1lBRQaATsHY0d4D6VIpLclVh8ntA1ej8DurPhdFfgUDNDxTWTq1YWXWxYz3Re2ob4D0q8Qj2xndYYP5ve6/7kqHJIVfpQ/YaMcWFXwOLv26LhtN7+FLvSObuqHN8yUVS6H3Vc2GXOLNBMfF/jt+j8J025R8ZWUeBTReOK8b/s4j+/6l8jusk8B72k0m3b1Yl+oprknXGRD4y+y0+uumCOLRDWa2TuRDt8et9JYfT2ymeysVuIZpntAKTwqa6FFvWUTIew4BjJFL23v8gzNYjLRQ1RfwpWrMj7XAW/DVR/87XX5Q/yprv7y6C9As90LekBzMB1P7CqTmTXJJRfro+CXtB0+l7LqdqQV/A27L6UDmqMpUt/v9MT3gfHFy0a0ZHVsiiPQkxhomyPrr9AoF4Khci6RX1iGltPlfyKLbBNHD16f21PyQAT05b0B6F3yRfl8i/ylNjLt3kp0669Gf7iLagZEQW4migcFNMGR5o56akQNl1+sC9uGkAhD4Ffmy6vKIPYlHD/GE9+R67b9xwm/LVC+hVxMHbYlzpgXxnS/SWFa0e8K3khZjcE/EXYyMWJBmzgDE+QxNcGT0LX71rp9M8TIgQA5xikeX4IcLdAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=" alt="Logo officiel Monerails"></div>
   <div class="partner-logo-card"><img loading="eager" decoding="async" src="data:image/jpeg;base64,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" alt="Logo officiel SASPay"></div>
  </div>
 </section>
 <div class="sectionhead"><h2>Compétitions disponibles</h2><button class="btn secondary" onclick="loadCompetitions()">Actualiser</button></div>
 <div id="homeList" class="grid">Chargement...</div>
</section>


 <div class="services-section" aria-label="Services VOTIFY">
  <div class="sectionhead"><h2>Nos services</h2><span class="badge">Une seule plateforme</span></div>
  <div class="services-grid">
   <article class="service-card service-fundraising">
    <div class="service-icon" aria-hidden="true">🤝</div>
    <div><span class="service-kicker">Collecte de fonds</span><h3>GoFundMe</h3>
     <p>Lancez une collecte, présentez votre projet et mobilisez des contributions autour de votre initiative.</p>
    </div>
    <button class="btn" type="button" onclick="page('gofundme')">Ouvrir GoFundMe</button>
   </article>
   <article class="service-card service-ticketing">
    <div class="service-icon" aria-hidden="true">🎟️</div>
    <div><span class="service-kicker">Événements et billets</span><h3>Billetterie</h3>
     <p>Préparez la billetterie de vos événements et gérez la vente de vos billets depuis VOTIFY.</p>
    </div>
    <button class="btn" type="button" onclick="page('billetterie')">Ouvrir Billetterie</button>
   </article>
  </div>
  <p class="services-footnote">Sélectionnez les services souhaités lors de la création de votre compte. Les espaces de gestion dédiés seront accessibles selon leur activation.</p>
 </div>
<section id="competitions" class="hidden">
 <div class="africa-flags-marquee" aria-label="Drapeaux des pays africains">
  <div class="africa-flags-track">
   <span class="africa-flag" role="img" aria-label="Algérie">🇩🇿</span><span class="africa-flag" role="img" aria-label="Angola">🇦🇴</span><span class="africa-flag" role="img" aria-label="Bénin">🇧🇯</span><span class="africa-flag" role="img" aria-label="Botswana">🇧🇼</span><span class="africa-flag" role="img" aria-label="Burkina Faso">🇧🇫</span><span class="africa-flag" role="img" aria-label="Burundi">🇧🇮</span><span class="africa-flag" role="img" aria-label="Cabo Verde">🇨🇻</span><span class="africa-flag" role="img" aria-label="Cameroun">🇨🇲</span><span class="africa-flag" role="img" aria-label="République centrafricaine">🇨🇫</span><span class="africa-flag" role="img" aria-label="Tchad">🇹🇩</span><span class="africa-flag" role="img" aria-label="Comores">🇰🇲</span><span class="africa-flag" role="img" aria-label="Congo">🇨🇬</span><span class="africa-flag" role="img" aria-label="Côte d'Ivoire">🇨🇮</span><span class="africa-flag" role="img" aria-label="République démocratique du Congo">🇨🇩</span><span class="africa-flag" role="img" aria-label="Djibouti">🇩🇯</span><span class="africa-flag" role="img" aria-label="Égypte">🇪🇬</span><span class="africa-flag" role="img" aria-label="Guinée équatoriale">🇬🇶</span><span class="africa-flag" role="img" aria-label="Érythrée">🇪🇷</span><span class="africa-flag" role="img" aria-label="Eswatini">🇸🇿</span><span class="africa-flag" role="img" aria-label="Éthiopie">🇪🇹</span><span class="africa-flag" role="img" aria-label="Gabon">🇬🇦</span><span class="africa-flag" role="img" aria-label="Gambie">🇬🇲</span><span class="africa-flag" role="img" aria-label="Ghana">🇬🇭</span><span class="africa-flag" role="img" aria-label="Guinée">🇬🇳</span><span class="africa-flag" role="img" aria-label="Guinée-Bissau">🇬🇼</span><span class="africa-flag" role="img" aria-label="Kenya">🇰🇪</span><span class="africa-flag" role="img" aria-label="Lesotho">🇱🇸</span><span class="africa-flag" role="img" aria-label="Liberia">🇱🇷</span><span class="africa-flag" role="img" aria-label="Libye">🇱🇾</span><span class="africa-flag" role="img" aria-label="Madagascar">🇲🇬</span><span class="africa-flag" role="img" aria-label="Malawi">🇲🇼</span><span class="africa-flag" role="img" aria-label="Mali">🇲🇱</span><span class="africa-flag" role="img" aria-label="Mauritanie">🇲🇷</span><span class="africa-flag" role="img" aria-label="Maurice">🇲🇺</span><span class="africa-flag" role="img" aria-label="Maroc">🇲🇦</span><span class="africa-flag" role="img" aria-label="Mozambique">🇲🇿</span><span class="africa-flag" role="img" aria-label="Namibie">🇳🇦</span><span class="africa-flag" role="img" aria-label="Niger">🇳🇪</span><span class="africa-flag" role="img" aria-label="Nigeria">🇳🇬</span><span class="africa-flag" role="img" aria-label="Rwanda">🇷🇼</span><span class="africa-flag" role="img" aria-label="Sao Tomé-et-Principe">🇸🇹</span><span class="africa-flag" role="img" aria-label="Sénégal">🇸🇳</span><span class="africa-flag" role="img" aria-label="Seychelles">🇸🇨</span><span class="africa-flag" role="img" aria-label="Sierra Leone">🇸🇱</span><span class="africa-flag" role="img" aria-label="Somalie">🇸🇴</span><span class="africa-flag" role="img" aria-label="Afrique du Sud">🇿🇦</span><span class="africa-flag" role="img" aria-label="Soudan du Sud">🇸🇸</span><span class="africa-flag" role="img" aria-label="Soudan">🇸🇩</span><span class="africa-flag" role="img" aria-label="Tanzanie">🇹🇿</span><span class="africa-flag" role="img" aria-label="Togo">🇹🇬</span><span class="africa-flag" role="img" aria-label="Tunisie">🇹🇳</span><span class="africa-flag" role="img" aria-label="Ouganda">🇺🇬</span><span class="africa-flag" role="img" aria-label="Zambie">🇿🇲</span><span class="africa-flag" role="img" aria-label="Zimbabwe">🇿🇼</span>
   <span class="africa-flag" aria-hidden="true">🇩🇿</span><span class="africa-flag" aria-hidden="true">🇦🇴</span><span class="africa-flag" aria-hidden="true">🇧🇯</span><span class="africa-flag" aria-hidden="true">🇧🇼</span><span class="africa-flag" aria-hidden="true">🇧🇫</span><span class="africa-flag" aria-hidden="true">🇧🇮</span><span class="africa-flag" aria-hidden="true">🇨🇻</span><span class="africa-flag" aria-hidden="true">🇨🇲</span><span class="africa-flag" aria-hidden="true">🇨🇫</span><span class="africa-flag" aria-hidden="true">🇹🇩</span><span class="africa-flag" aria-hidden="true">🇰🇲</span><span class="africa-flag" aria-hidden="true">🇨🇬</span><span class="africa-flag" aria-hidden="true">🇨🇮</span><span class="africa-flag" aria-hidden="true">🇨🇩</span><span class="africa-flag" aria-hidden="true">🇩🇯</span><span class="africa-flag" aria-hidden="true">🇪🇬</span><span class="africa-flag" aria-hidden="true">🇬🇶</span><span class="africa-flag" aria-hidden="true">🇪🇷</span><span class="africa-flag" aria-hidden="true">🇸🇿</span><span class="africa-flag" aria-hidden="true">🇪🇹</span><span class="africa-flag" aria-hidden="true">🇬🇦</span><span class="africa-flag" aria-hidden="true">🇬🇲</span><span class="africa-flag" aria-hidden="true">🇬🇭</span><span class="africa-flag" aria-hidden="true">🇬🇳</span><span class="africa-flag" aria-hidden="true">🇬🇼</span><span class="africa-flag" aria-hidden="true">🇰🇪</span><span class="africa-flag" aria-hidden="true">🇱🇸</span><span class="africa-flag" aria-hidden="true">🇱🇷</span><span class="africa-flag" aria-hidden="true">🇱🇾</span><span class="africa-flag" aria-hidden="true">🇲🇬</span><span class="africa-flag" aria-hidden="true">🇲🇼</span><span class="africa-flag" aria-hidden="true">🇲🇱</span><span class="africa-flag" aria-hidden="true">🇲🇷</span><span class="africa-flag" aria-hidden="true">🇲🇺</span><span class="africa-flag" aria-hidden="true">🇲🇦</span><span class="africa-flag" aria-hidden="true">🇲🇿</span><span class="africa-flag" aria-hidden="true">🇳🇦</span><span class="africa-flag" aria-hidden="true">🇳🇪</span><span class="africa-flag" aria-hidden="true">🇳🇬</span><span class="africa-flag" aria-hidden="true">🇷🇼</span><span class="africa-flag" aria-hidden="true">🇸🇹</span><span class="africa-flag" aria-hidden="true">🇸🇳</span><span class="africa-flag" aria-hidden="true">🇸🇨</span><span class="africa-flag" aria-hidden="true">🇸🇱</span><span class="africa-flag" aria-hidden="true">🇸🇴</span><span class="africa-flag" aria-hidden="true">🇿🇦</span><span class="africa-flag" aria-hidden="true">🇸🇸</span><span class="africa-flag" aria-hidden="true">🇸🇩</span><span class="africa-flag" aria-hidden="true">🇹🇿</span><span class="africa-flag" aria-hidden="true">🇹🇬</span><span class="africa-flag" aria-hidden="true">🇹🇳</span><span class="africa-flag" aria-hidden="true">🇺🇬</span><span class="africa-flag" aria-hidden="true">🇿🇲</span><span class="africa-flag" aria-hidden="true">🇿🇼</span>
  </div>
 </div>
 <div class="sectionhead"><h2>Toutes les compétitions</h2><button class="btn secondary" onclick="loadCompetitions()">Actualiser</button></div>
 <div id="competitionList" class="grid"></div>
</section>

<section id="detail" class="hidden">
 <button class="btn secondary" onclick="page('competitions')">Retour</button>
 <div id="detailContent"></div>
</section>

<section id="results" class="hidden">
 <h2>Résultats</h2>
 <div id="resultsList" class="grid"></div>
</section>

<section id="login" class="hidden">
 <div class="card" style="max-width:480px;margin:30px auto">
  <h2>Connexion</h2>
  <form id="loginForm">
   <label>E-mail</label><input type="email" name="email" required>
   <label>Mot de passe</label><input type="password" name="password" required>
   <button class="btn">Se connecter</button>
  </form>
  <p>Pas encore inscrit ? <a href="#" onclick="page('register')">Créer un compte</a></p>
 </div>
</section>

<section id="register" class="hidden">
 <div class="card" style="max-width:520px;margin:30px auto">
  <h2>Créer un compte VOTIFY</h2>
  <form id="registerForm">
   <label>Nom complet</label><input name="fullName" required>
   <label>Adresse e-mail</label><input type="email" name="email" required>
   <label>Pays</label>
   <select name="country" required>
    <option value="">Choisir un pays</option>
    <option>Togo</option><option>Bénin</option><option>Ghana</option>
    <option>Nigeria</option><option>Guinée</option><option>Sénégal</option>
    <option>Côte d'Ivoire</option><option>Cameroun</option>
    <option>Burkina Faso</option><option>Mali</option><option>Gabon</option>
    <option>Niger</option><option>République démocratique du Congo</option>
    <option>République du Congo</option><option>Autre</option>
   </select>
   <label>Services souhaités</label>
   <div class="card" style="padding:12px;margin:6px 0 13px">
    <label style="display:flex;gap:9px;align-items:center"><input type="checkbox" name="services" value="vote" checked style="width:auto;margin:0"> Vote</label>
    <label style="display:flex;gap:9px;align-items:center"><input type="checkbox" name="services" value="billetterie" style="width:auto;margin:0"> Billetterie</label>
    <label style="display:flex;gap:9px;align-items:center"><input type="checkbox" name="services" value="gofundme" style="width:auto;margin:0"> GoFundMe</label>
    <p class="small muted">Vous pourrez utiliser un seul compte pour les services sélectionnés. Les services Billetterie et GoFundMe seront accessibles selon leur activation.</p>
   </div>
   <label>Langue</label>
   <select name="language"><option value="fr">Français</option><option value="en">English</option></select>
   <label>Mot de passe (10 caractères minimum)</label>
<input type="password" name="password" minlength="10" required>

<div style="margin:15px 0;line-height:1.6">
  <label style="display:flex;align-items:flex-start;gap:9px">
    <input type="checkbox" name="termsAccepted" required style="width:auto;margin-top:5px">
    <span>J'accepte les <a href="conditions.html" target="_blank">conditions générales d'utilisation</a> et les <a href="conditions.html" target="_blank">mentions légales</a> de VOTIFY.</span>
  </label>
</div>

<button class="btn">Créer mon compte</button>
  </form>
 </div>
</section>

<section id="account" class="hidden">
 <h2>Mon compte</h2>
 <div id="accountInfo" class="card"></div>
 <div class="card">
  <h3>Mes votes</h3>
  <button class="btn secondary" onclick="loadMyVotes()">Actualiser mes votes</button>
  <div id="myVotes"></div>
 </div>
 <button class="btn red" onclick="logout()">Déconnexion</button>
</section>

<section id="organizer" class="hidden">
 <div class="sectionhead"><h2>Espace organisateur</h2><button class="btn secondary" onclick="loadOrganizer()">Actualiser</button></div>
 <div id="organizerAccess" class="card"></div>
 <div id="organizerWorkspace" class="hidden">
  <div id="organizerDashboard" class="organizer-dashboard">
   <div class="sectionhead"><h2>Tableau de bord</h2><button class="btn secondary" type="button" onclick="loadOrganizerDashboard()">Actualiser les statistiques</button></div>
   <p class="small muted">Les statistiques se mettent à jour automatiquement après les confirmations SASPAY. Les paiements non confirmés restent en attente et ne créditent jamais les votes ni le solde disponible. Les devises sont affichées séparément.</p>
   <div id="organizerKpis" class="organizer-kpis"><div class="card">Chargement des statistiques...</div></div>
   <div class="card" id="organizerWithdrawalCard">
    <h3>Demander un retrait</h3>
    <p class="small muted">Montant minimum : 3 000. Toute demande reste en attente jusqu’à sa validation par l’administration.</p>
    <form id="organizerWithdrawalForm" onsubmit="submitOrganizerWithdrawal(event)">
     <label>Montant du retrait</label><input type="number" name="amount" min="3000" step="1" required placeholder="Ex. 5000">
     <label>Devise</label><select name="currency" id="withdrawalCurrency" required><option value="XOF">XOF</option></select>
     <label>Numéro de téléphone pour recevoir le retrait</label><input type="tel" name="phone" required maxlength="25" placeholder="Ex. +228 90 00 00 00">
     <button class="btn" type="submit">Envoyer la demande de retrait</button>
    </form>
    <div id="organizerWithdrawals" class="tablewrap" style="margin-top:16px">Chargement des demandes...</div>
   </div>
   <div class="card">
    <h3>Performance par compétition</h3>
    <div id="organizerDashboardTable" class="tablewrap">Chargement...</div>
   </div>
  </div>
  <div class="card">
   <h3>Créer une compétition</h3>
   <form id="createCompetitionForm">
    <label>Nom de la compétition</label><input name="title" minlength="3" required>
    <label>Description</label><textarea name="description"></textarea>
    <label>Affiche de couverture de l’événement</label>
    <input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp">
    <p class="small muted">Image JPG, PNG ou WebP — 4 Mo maximum.</p>
    <img id="competitionCoverPreview" alt="Aperçu de l’affiche" style="display:none;width:100%;max-width:420px;aspect-ratio:16/9;object-fit:cover;border-radius:12px;margin:8px 0 16px">
    <div class="formgrid">
     <div><label>Pays</label><input name="country" required></div>
     <div><label>Prix du vote</label><input type="number" name="votePrice" min="0" value="0" required></div>
     <div><label>Devise</label>
      <select name="currency">
       <option>XOF</option><option>XAF</option><option>GHS</option><option>NGN</option><option>GNF</option><option>USD</option>
      </select>
     </div>
     <div><label>Date de début</label><input type="datetime-local" name="startAt" required></div>
     <div><label>Date de fin</label><input type="datetime-local" name="endAt" required></div>
    </div>
    <button class="btn">Créer la compétition</button>
   </form>
  </div>
  <h3>Mes compétitions</h3>
  <div id="myCompetitions"></div>
  <div id="editCompetition"></div>
  <div id="manageCompetition"></div>
 </div>
</section>

<section id="admin" class="hidden">
 <div class="sectionhead"><h2>Administration VOTIFY</h2><button class="btn secondary" onclick="loadAdmin()">Actualiser</button></div>
 <div id="adminAccess" class="card"></div>
 <div id="adminWorkspace" class="hidden">
  <div id="adminStats" class="grid"></div>
  <div class="card" id="adminJuryAccessCard">
   <h3>Gestion des accès à l’espace Vote du Jury</h3>
   <p class="muted">Activez ou désactivez individuellement l’accès des organisateurs, y compris ceux dont le compte existe déjà. Cette autorisation est indépendante de la validation du compte organisateur.</p>
   <button class="btn secondary" onclick="loadAdminJuryAccess()">Actualiser les autorisations</button>
   <div id="adminJuryAccess" class="tablewrap"></div>
   <h3>Historique des autorisations</h3>
   <div id="adminJuryAccessHistory" class="tablewrap"></div>
  </div>
  <div class="card">
   <h3>Utilisateurs</h3>
   <button class="btn secondary" onclick="loadAdminUsers()">Charger les utilisateurs</button>
   <div id="adminUsers" class="tablewrap"></div>
  </div>
  <div class="card">
 <h3>Demandes d’accès organisateur</h3>
 <button class="btn secondary" onclick="loadAdminOrganizerRequests()">Actualiser les demandes</button>
 <div id="adminOrganizerRequests" class="tablewrap"></div>
  </div>
  <div class="card">
   <h3>Demandes de retrait des organisateurs</h3>
   <button class="btn secondary" onclick="loadAdminWithdrawals()">Actualiser les demandes de retrait</button>
   <div id="adminWithdrawals" class="tablewrap"></div>
  </div>
  <div class="card">
   <h3>Compétitions</h3>
   <button class="btn secondary" onclick="loadAdminCompetitions()">Charger les compétitions</button>
   <div id="adminCompetitions" class="tablewrap"></div>
  </div>
  <div class="card">
   <h3>Historique des votes</h3>
   <button class="btn secondary" onclick="loadAdminVotes()">Charger les votes</button>
   <div id="adminVotes" class="tablewrap"></div>
  </div>
 </div>
</section>

<section id="gofundme" class="hidden">
 <div class="sectionhead"><h2>GoFundMe — Collectes de fonds</h2><button class="btn secondary" onclick="loadFundraising()">Actualiser</button></div>
 <p class="muted">Lancez une collecte pour financer un projet ou soutenir une cause.</p>
 <div class="card"><h3>Créer une collecte</h3><form id="campaignForm">
  <label>Titre de la collecte</label><input name="title" maxlength="200" required>
  <label>Description du projet</label><textarea name="description" required></textarea>
  <div class="formgrid"><div><label>Objectif financier</label><input type="number" name="goalAmount" min="1" step="0.01" required></div><div><label>Devise</label><select name="currency"><option>XOF</option><option>XAF</option><option>GNF</option><option>GHS</option><option>NGN</option><option>USD</option></select></div><div><label>Pays</label><input name="country"></div></div>
  <button class="btn">Créer ma collecte</button></form></div>
 <h3>Collectes publiées</h3><div id="campaignList" class="grid">Chargement...</div>
 <h3>Mes collectes</h3><div id="myCampaignList" class="grid">Connectez-vous pour voir vos collectes.</div>
</section>
<section id="billetterie" class="hidden">
 <div class="sectionhead"><h2>Billetterie — Événements</h2><button class="btn secondary" onclick="loadTicketing()">Actualiser</button></div>
 <p class="muted">Créez vos événements et définissez les catégories de billets.</p>
 <div class="card"><h3>Créer un événement</h3><form id="ticketEventForm">
  <label>Nom de l’événement</label><input name="title" maxlength="200" required>
  <label>Description</label><textarea name="description" required></textarea>
  <div class="formgrid"><div><label>Lieu</label><input name="venue" required></div><div><label>Pays</label><input name="country"></div><div><label>Date et heure</label><input type="datetime-local" name="startsAt" required></div></div>
  <h4>Catégorie de billet</h4><div class="formgrid"><div><label>Nom</label><input name="ticketName" value="Standard" required></div><div><label>Prix</label><input type="number" name="ticketPrice" min="0" step="0.01" required></div><div><label>Devise</label><select name="ticketCurrency"><option>XOF</option><option>XAF</option><option>GNF</option><option>GHS</option><option>NGN</option><option>USD</option></select></div><div><label>Quantité disponible</label><input type="number" name="ticketQuantity" min="1" required></div></div>
  <button class="btn">Créer l’événement</button></form></div>
 <h3>Événements publiés</h3><div id="ticketEventList" class="grid">Chargement...</div>
 <h3>Mes événements</h3><div id="myTicketEventList" class="grid">Connectez-vous pour voir vos événements.</div>
</section>

</main>
<footer style="padding:35px 20px;text-align:center;line-height:1.8">
  <strong style="font-size:22px">VOTIFY</strong>
  <p>La voix du public.</p>

  <div style="max-width:500px;margin:20px auto;padding:22px;background:#f2eaff;border-radius:18px;text-align:left">
    <h3 style="color:#6035a5;text-align:center">CONTACT</h3>

    <p><strong>Togo :</strong>
      <a <a href="https://contact@votify.cc">contact@votify.cc
    </p>

    <p><strong>Ghana :</strong>
      <a href="https://wa.me/233206726809">+233 20 672 6809</a>
    </p>

    <p><strong>Email :</strong>
      <a href="mailto:votify17@gmail.com">votify17@gmail.com</a>
    </p>
  </div>

  <div style="margin-top:20px;display:flex;flex-direction:column;gap:8px">
    <a href="conditions.html">Mentions légales</a>
    <a href="conditions.html">Conditions générales d'utilisation</a>
  </div>

 
</footer>
  <strong>VOTIFY</strong> — La voix du public.
  <div style="display:flex;justify-content:center;gap:18px;flex-wrap:wrap;margin-top:12px">
    <a href="conditions.html">Conditions générales d'utilisation</a>
    <a href="conditions.html">Mentions légales</a>
    <a href="mailto:votify17@gmail.com">Contact</a>
  </div>
 
</footer>
<nav class="bottom-nav" aria-label="Navigation principale">
 <button class="bottom-nav-item active" data-page="home" onclick="page('home')"><span class="nav-icon">⌂</span><span>Accueil</span></button>
 <button class="bottom-nav-item" data-page="competitions" onclick="page('competitions')"><span class="nav-icon">▣</span><span>Événements</span></button>
 <button class="bottom-nav-item" data-page="results" onclick="page('results')"><span class="nav-icon">🏆</span><span>Résultats</span></button>
 <button class="bottom-nav-item" data-page="account" onclick="page('account')"><span class="nav-icon">♙</span><span>Mon compte</span></button>
 <button id="organizerButton" class="bottom-nav-item" data-page="organizer" onclick="page('organizer')"><span class="nav-icon">▤</span><span id="organizerNavLabel">Organisateur</span></button>
 <button id="adminButton" class="bottom-nav-item hidden" data-page="admin" onclick="page('admin')"><span class="nav-icon">⚙</span><span>Admin</span></button>
</nav>
<div id="toast"></div>

<script>
"use strict";

const API="https://votify-api-994g.onrender.com";
let token=localStorage.getItem("votify_token")||"";
let currentUser=null;
let rankingRefreshTimer=null;
let organizerDashboardTimer=null;
let candidateEditCache={};
let candidateEditCompetitionId=null;

function esc(v){
 return String(v??"").replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
 }[c]));
}

function message(msg,error=false){
 const el=document.getElementById("toast");
 el.textContent=msg;
 el.style.background=error?"#a92e45":"#171c35";
 el.style.display="block";
 setTimeout(()=>el.style.display="none",4000);
}

async function api(path,options={}){
 const {skipAuth=false,...requestOptions}=options;
 const headers={...(requestOptions.headers||{})};
 if(requestOptions.body)headers["Content-Type"]="application/json";
 if(token&&!skipAuth)headers.Authorization="Bearer "+token;
 let response;
 try{
  response=await fetch(API+path,{...requestOptions,headers});
 }catch(e){
  throw new Error("Impossible de contacter le serveur. Vérifiez votre connexion.");
 }
 let data={};
 try{data=await response.json()}catch(e){}
 if(!response.ok)throw new Error(data.message||data.error||"Erreur serveur : "+response.status);
 return data;
}

function fmtDate(v){
 if(!v)return "Non précisée";
 const d=new Date(v);
 return isNaN(d)?"Non précisée":d.toLocaleString();
}

function money(v,c="XOF"){
 return Number(v||0).toLocaleString("fr-FR")+" "+c;
}

function page(name){
 if(name!=="organizer"&&organizerDashboardTimer){clearInterval(organizerDashboardTimer);organizerDashboardTimer=null;}
 document.querySelectorAll("main section").forEach(s=>s.classList.add("hidden"));
 const el=document.getElementById(name);
 if(el)el.classList.remove("hidden");
 window.scrollTo(0,0);
 if(name==="home"||name==="competitions")loadCompetitions();
 if(name==="results")loadResults();
 if(name==="account")loadAccount();
 if(name==="organizer")loadOrganizer();
 if(name==="admin")loadAdmin();
 if(name==="gofundme")loadFundraising();
 if(name==="billetterie")loadTicketing();
}

function updateHeader(){
 const box=document.getElementById("headerAccount");
 if(currentUser){
  box.innerHTML=`<span style="color:white">${esc(currentUser.full_name||currentUser.fullName||currentUser.email)}</span>`;
 }else{
  box.innerHTML='<button class="headerbtn" onclick="page(\'login\')">Connexion</button><button class="btn" onclick="page(\'register\')">Inscription</button>';
 }
 document.getElementById("adminButton").classList.toggle("hidden",currentUser?.role!=="admin");
 const organizerButton=document.getElementById("organizerButton");
 if(organizerButton)organizerButton.classList.toggle("hidden",!currentUser||!['admin','organizer'].includes(currentUser.role));
 const organizerLabel=document.getElementById("organizerNavLabel");
 if(organizerLabel)organizerLabel.textContent=currentUser?.role==="organizer"?"Tableau de bord":"Organisateur";
}

async function refreshUser(){
 if(!token){currentUser=null;updateHeader();return}
 try{
  const r=await api("/api/auth/me");
  currentUser=r.user||r;
 }catch(e){
  token="";currentUser=null;localStorage.removeItem("votify_token");
 }
 updateHeader();
}

document.getElementById("registerForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const formData=new FormData(e.target);
 const data=Object.fromEntries(formData.entries());
 data.services=formData.getAll("services");
 try{
  const r=await api("/api/auth/register",{method:"POST",body:JSON.stringify(data)});
  if(r.token){
   token=r.token;
   localStorage.setItem("votify_token",token);
  }
  await refreshUser();
  message("Compte créé avec succès.");
  page("account");
 }catch(err){message(err.message,true)}
});

document.getElementById("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(e.target).entries());
 try{
  const r=await api("/api/auth/login",{method:"POST",body:JSON.stringify(data)});
  token=r.token;
  localStorage.setItem("votify_token",token);
  await refreshUser();
  message("Connexion réussie.");
  page("account");
 }catch(err){message(err.message,true)}
});

function logout(){
 token="";currentUser=null;
 localStorage.removeItem("votify_token");
 updateHeader();
 message("Déconnexion réussie.");
 page("home");
}

function countryFlag(country){
 const key=String(country||"").trim().toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const flags={
  "togo":"🇹🇬","benin":"🇧🇯","ghana":"🇬🇭","nigeria":"🇳🇬",
  "guinee":"🇬🇳","senegal":"🇸🇳","cote d'ivoire":"🇨🇮",
  "cote d’ivoire":"🇨🇮","cameroun":"🇨🇲","burkina faso":"🇧🇫",
  "mali":"🇲🇱","gabon":"🇬🇦","niger":"🇳🇪",
  "republique democratique du congo":"🇨🇩","rdc":"🇨🇩",
  "republique du congo":"🇨🇬","congo-brazzaville":"🇨🇬",
  "autre":"🌍"
 };
 return flags[key]||"🌍";
}

function updatePublicCountdowns(){
 document.querySelectorAll("[data-public-countdown]").forEach(el=>{
  const end=new Date(el.dataset.endAt);
  if(!el.dataset.endAt||isNaN(end.getTime())){
   el.textContent="— J  — H  — M";
   return;
  }
  const remaining=Math.max(0,end.getTime()-Date.now());
  const totalMinutes=Math.floor(remaining/60000);
  const days=Math.floor(totalMinutes/1440);
  const hours=Math.floor((totalMinutes%1440)/60);
  const minutes=totalMinutes%60;
  el.textContent=`${days} J  ${hours} H  ${minutes} M`;
 });
}

let publicCountdownTimer=null;

async function loadCompetitions(){
 const home=document.getElementById("homeList");
 const all=document.getElementById("competitionList");
 home.innerHTML="Chargement...";
 all.innerHTML="Chargement...";
 try{
  const r=await api("/api/competitions");
  const list=Array.isArray(r)?r:(r.competitions||[]);
  const html=list.map(c=>`
   <article class="card public-competition-card">
    ${c.cover_image ? `<img class="public-competition-cover" src="${esc(c.cover_image)}" alt="Affiche de ${esc(c.title)}" role="button" tabindex="0" onclick="openCompetition('${esc(c.id)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openCompetition('${esc(c.id)}')}">` : `<div class="public-competition-cover" style="display:flex;align-items:center;justify-content:center;color:#77758e">Affiche bientôt disponible</div>`}
    <div class="public-competition-body">
    <h3 role="button" tabindex="0" onclick="openCompetition('${esc(c.id)}')" onkeydown="if(event.key==='Enter'){openCompetition('${esc(c.id)}')}">${esc(c.title)}</h3>
    <div class="public-card-meta">
     <div class="public-meta-item">
      <span class="public-meta-icon" aria-hidden="true">🗓️</span>
      <span data-public-countdown data-end-at="${esc(c.end_at||c.endAt||"")}">Calcul...</span>
     </div>
     <div class="public-meta-item">
      <span class="public-meta-icon" aria-hidden="true">${countryFlag(c.country)}</span>
      <span>${esc(c.country||"Pays non précisé")}</span>
     </div>
     <div class="public-meta-item">
      <span class="public-meta-icon" aria-hidden="true">🎟️</span>
      <span>${money(c.vote_price??c.votePrice,c.currency||"XOF")}</span>
     </div>
    </div>
    <button class="btn" onclick="openCompetition('${esc(c.id)}')">Voir la compétition</button>
    </div>
   </article>
  `).join("")||"<p>Aucune compétition publiée.</p>";
  home.innerHTML=html;
  all.innerHTML=html;
  updatePublicCountdowns();
  if(publicCountdownTimer)clearInterval(publicCountdownTimer);
  publicCountdownTimer=setInterval(updatePublicCountdowns,60000);
 }catch(err){
  home.innerHTML=all.innerHTML=`<div class="notice error">${esc(err.message)}</div>`;
 }
}

async function openCompetition(id){
 page("detail");
 if(rankingRefreshTimer){clearInterval(rankingRefreshTimer);rankingRefreshTimer=null;}
 const box=document.getElementById("detailContent");
 box.innerHTML="<p>Chargement...</p>";
 try{
  const r=await api("/api/competitions/"+encodeURIComponent(id));
  const c=r.competition||r;
  const categories=r.categories||c.categories||[];
  publicRankingCandidateLookup={};
  publicPausedCategoryIds=new Set(categories.filter(cat=>cat.status==='paused').map(cat=>String(cat.id)));
  categories.forEach(cat=>(cat.candidates||[]).forEach(candidate=>{publicRankingCandidateLookup[String(candidate.id)]=candidate;}));
  publicRankingCompetitionContext={id:c.id||id,price:Number(c.vote_price||0),currency:c.currency||"XOF",status:c.status||""};
  const canShareCandidateLinks=!!currentUser && (currentUser.role==="admin" || (currentUser.role==="organizer" && String(c.organizer_id)===String(currentUser.id)));
  // 1) Les résultats et classements publics apparaissent en premier.
  let html=``;
  categories.forEach(cat=>{
   html+=`<div class="card"><div class="sectionhead"><h3>Classement — ${esc(cat.name)}</h3><span class="badge">Actualisation automatique</span></div><div id="category-ranking-${esc(cat.id)}">Chargement du classement...</div></div>`;
  });

  // 2) La présentation de la compétition vient après les résultats.
  html+=`<div class="card">
    ${c.cover_image ? `<img src="${esc(c.cover_image)}" alt="Affiche de ${esc(c.title)}" style="width:100%;max-height:420px;aspect-ratio:16/9;object-fit:cover;border-radius:14px;margin-bottom:15px">` : ""}
    <span class="badge">${esc(c.status||"Compétition")}</span>
    <h1>${esc(c.title)}</h1>
    <p>${esc(c.description||"")}</p>
    <p>Pays : ${esc(c.country||"")}</p>
    <p>Début : ${fmtDate(c.start_at)}</p>
    <p>Fin : ${fmtDate(c.end_at)}</p>
    <p>Prix du vote : ${money(c.vote_price,c.currency)}</p>
   </div>`;

  // 3) Les affiches, photos et fiches des nominés restent en dessous.
  categories.forEach(cat=>{
   const candidates=cat.candidates||[];
   html+=`<div class="sectionhead"><h2>${esc(cat.name)}</h2></div><div class="grid">`;
   candidates.forEach(k=>{
    html+=`
     <article class="card" id="candidate-${esc(k.id)}">
      ${k.photo_url?`<img src="${esc(k.photo_url)}" alt="" style="width:100%;height:170px;object-fit:cover;border-radius:10px">`:""}
      <h3>${esc(k.name)}</h3>
      <p>${esc(k.biography||"")}</p>
      <div class="actions">
       ${cat.status === "paused"
  ? '<span class="badge paused">Catégorie en pause</span>'
  : (c.status === "closed"
    ? '<span class="badge">Votes clôturés</span>'
    : `<button class="btn" onclick="showVotePanel('${esc(k.id)}',${Number(c.vote_price||0)},'${esc(c.currency||"XOF")}','${esc(k.name)}')">Voter</button>`)}
       ${canShareCandidateLinks ? `<button class="btn secondary" onclick="copyCandidateLink('${esc(c.id)}','${esc(k.id)}','${esc(k.name)}')">Copier le lien du candidat</button>` : ""}
      </div>
      <div id="vote-panel-${esc(k.id)}"></div>
     </article>`;
   });
   html+="</div>";
   if(!candidates.length)html+="<p>Aucun candidat dans cette catégorie.</p>";
  });
  box.innerHTML=html;
  await refreshCompetitionRankings(id);
  rankingRefreshTimer=setInterval(()=>{
   if(!document.getElementById("detail")?.classList.contains("hidden")) refreshCompetitionRankings(id);
   else {clearInterval(rankingRefreshTimer);rankingRefreshTimer=null;}
  },15000);
  const sharedCandidate=new URLSearchParams(window.location.search).get("candidate");
  if(sharedCandidate){
   const target=document.getElementById("candidate-"+sharedCandidate);
   if(target){target.scrollIntoView({behavior:"smooth",block:"center"});target.style.outline="3px solid #6554e8";target.style.outlineOffset="3px";}
  }
 }catch(err){box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`}
}

let publicRankingCandidateLookup={};
let publicPausedCategoryIds=new Set();
let publicRankingCompetitionContext={id:null,price:0,currency:"XOF",status:""};

function renderPublicRanking(items, categoryName, context={}){
 const rows=[...(items||[])].sort((a,b)=>Number(b.total_votes||0)-Number(a.total_votes||0));
 if(!rows.length)return `<div class="public-ranking"><p>Aucun candidat classé pour le moment.</p></div>`;
 const maxVotes=Math.max(1,...rows.map(x=>Number(x.total_votes||0)));
 const candidateFor=(x)=>publicRankingCandidateLookup[String(x.candidate_id||x.id||"")]||x;
 const photoFor=(x)=>{
  const c=candidateFor(x);
  return c.photo_url||c.candidate_photo_url||c.image_url||c.photo||c.avatar_url||c.picture_url||c.candidate_image||
   x.photo_url||x.candidate_photo_url||x.image_url||x.photo||x.avatar_url||x.picture_url||x.candidate_image||"";
 };
 const nameFor=(x)=>x.candidate_name||x.name||candidateFor(x).name||"Candidat";
 const voteFor=(x)=>Number(x.total_votes||0).toLocaleString("fr-FR");
 const medal=(i)=>i===0?"🥇":i===1?"🥈":i===2?"🥉":"";
 const podium=rows.slice(0,3).map((x,i)=>{
  const photo=photoFor(x);
  return `<article class="public-podium-card rank-${i+1}">
   <div class="podium-medal">${medal(i)}</div>
   ${photo?`<img class="podium-photo" src="${esc(photo)}" alt="Photo de ${esc(nameFor(x))}">`:`<div class="podium-photo" aria-hidden="true"></div>`}
   <div class="podium-name">${esc(nameFor(x))}</div>
   <strong class="podium-votes">${voteFor(x)}</strong><span class="podium-unit">vote(s)</span>
  </article>`;
 }).join("");
 const list=rows.map((x,i)=>{
  const photo=photoFor(x),name=nameFor(x),votes=Number(x.total_votes||0),pct=Math.max(0,Math.min(100,(votes/maxVotes)*100));
  const candidateId=x.candidate_id||x.id||candidateFor(x).id;
  const voteButton=context.categoryPaused
   ? `<span class="badge paused">Catégorie en pause</span>`
   : ((candidateId&&context.competitionId&&context.status!=="closed")
   ? `<button class="btn" type="button" onclick="showVotePanel('${esc(candidateId)}',${Number(context.price||0)},'${esc(context.currency||"XOF")}','${esc(name)}')">Voter</button>`
   : (context.status==="closed"?`<span class="badge">Votes clôturés</span>`:""));
  const copyButton=(candidateId&&context.competitionId&&currentUser&&["admin","organizer"].includes(currentUser.role))
   ? `<button class="btn secondary" type="button" onclick="copyCandidateLink('${esc(context.competitionId)}','${esc(candidateId)}','${esc(name)}')">Copier le lien</button>`: "";
  return `<article class="public-nominee-row rank-${i+1}">
   <div class="public-nominee-rank">${i+1}</div>
   ${photo?`<img class="public-nominee-photo" src="${esc(photo)}" alt="Photo de ${esc(name)}">`:`<div class="public-nominee-photo" aria-hidden="true"></div>`}
   <div class="public-nominee-main"><div class="public-nominee-name">${esc(name)}</div>
    <div class="public-progress" aria-label="Progression des votes"><span style="width:${pct.toFixed(1)}%"></span></div>
    <div class="public-nominee-actions">${voteButton}${copyButton}</div>
   </div>
   <div class="public-nominee-votes">${voteFor(x)} vote(s)</div>
  </article>`;
 }).join("");
 return `<section class="public-ranking">
  <h2 class="public-ranking-title">🏆 Résultats — ${esc(categoryName||"Classement")}</h2>
  <div class="public-ranking-status">Actualisation automatique</div>
  <div class="public-podium">${podium}</div>
  <div class="public-nominees"><h3 class="public-nominees-heading">♟ Nominés (${rows.length})</h3>${list}</div>
 </section>`;
}

function renderCategoryRankings(rows){
 const groups=new Map();
 (rows||[]).forEach(row=>{
  const key=String(row.category_id||"sans-categorie");
  if(!groups.has(key))groups.set(key,{name:row.category_name||"Catégorie",items:[]});
  groups.get(key).items.push(row);
 });
 groups.forEach((group,key)=>{
  const target=document.getElementById("category-ranking-"+key);
  if(!target)return;
  target.innerHTML=renderPublicRanking(group.items,group.name,{
   competitionId:publicRankingCompetitionContext.id,
   price:publicRankingCompetitionContext.price,
   currency:publicRankingCompetitionContext.currency,
   status:publicRankingCompetitionContext.status,
   categoryPaused:publicPausedCategoryIds.has(String(key))
  });
 });
}

async function refreshCompetitionRankings(id){
 try{
  const r=await api("/api/competitions/"+encodeURIComponent(id)+"/results");
  renderCategoryRankings(r.results||r.candidates||[]);
 }catch(err){console.warn("Actualisation du classement impossible:",err.message)}
}

function candidateShareUrl(competitionId,candidateId){
 const url=new URL(window.location.href);
 url.search="";url.hash="";
 url.searchParams.set("competition",competitionId);
 url.searchParams.set("candidate",candidateId);
 return url.toString();
}

async function copyCandidateLink(competitionId,candidateId,candidateName){
 if(!currentUser || !["admin","organizer"].includes(currentUser.role)){
  message("La copie des liens est réservée aux organisateurs et administrateurs.",true);
  return;
 }
 const link=candidateShareUrl(competitionId,candidateId);
 try{
  await navigator.clipboard.writeText(link);
  message("Lien de "+candidateName+" copié. Vous pouvez l'envoyer au nominé.");
 }catch(err){
  window.prompt("Copiez le lien personnel de "+candidateName+" :",link);
 }
}

function showVotePanel(candidateId, price, currency, candidateName){
 const box=document.getElementById("vote-panel-"+candidateId);
 if(!box)return;
 box.innerHTML=`
  <div class="vote-panel">
   <h4>Voter pour ${esc(candidateName)}</h4>
   <p class="muted small">Saisissez votre nom, votre adresse e-mail et le nombre de voix souhaité.</p>
   <label for="vote-name-${esc(candidateId)}">Votre nom</label>
   <input id="vote-name-${esc(candidateId)}" type="text" maxlength="120" autocomplete="name" placeholder="Entrez votre nom" value="${esc(currentUser?.full_name||currentUser?.fullName||"")}">
   <label for="vote-email-${esc(candidateId)}">Votre adresse e-mail</label>
   <input id="vote-email-${esc(candidateId)}" type="email" maxlength="254" autocomplete="email" placeholder="exemple@email.com" value="${esc(currentUser?.email||"")}">
   <label for="vote-country-${esc(candidateId)}">Pays depuis lequel vous payez</label>
   <select id="vote-country-${esc(candidateId)}" onchange="toggleGuineaPayment('${esc(candidateId)}',${Number(price)},'${esc(currency)}')">
    <option value="">Choisir votre pays</option>
    <option value="GN">Guinée</option><option value="TG">Togo</option><option value="BJ">Bénin</option>
    <option value="CI">Côte d’Ivoire</option><option value="SN">Sénégal</option><option value="BF">Burkina Faso</option>
    <option value="ML">Mali</option><option value="NE">Niger</option><option value="GA">Gabon</option>
    <option value="CM">Cameroun</option><option value="CG">Congo</option><option value="CD">RDC</option>
    <option value="GH">Ghana</option><option value="NG">Nigeria</option><option value="OTHER">Autre pays</option>
   </select>
   <div id="guinea-payment-fields-${esc(candidateId)}" hidden>
    <label for="vote-phone-${esc(candidateId)}">Numéro Mobile Money guinéen</label>
    <input id="vote-phone-${esc(candidateId)}" type="tel" maxlength="25" placeholder="Ex. 620000000">
    <label for="vote-operator-${esc(candidateId)}">Opérateur Mobile Money</label>
    <select id="vote-operator-${esc(candidateId)}"><option value="">Chargement des opérateurs...</option></select>
    <p class="muted small">En Guinée, le paiement est traité en GNF par Monerails.</p>
   </div>
   <label for="vote-quantity-${esc(candidateId)}">Nombre de votes</label>
   <input id="vote-quantity-${esc(candidateId)}" type="number" min="1" max="10000" step="1" value="1" inputmode="numeric" oninput="updateVoteTotal('${esc(candidateId)}',${Number(price)},'${esc(currency)}')">
   <div class="vote-total"><span>Total à payer</span><span id="vote-total-${esc(candidateId)}">${money(price,currency)}</span></div>
   <p id="vote-fx-note-${esc(candidateId)}" class="muted small" hidden></p>
   <button class="btn" id="vote-submit-${esc(candidateId)}" onclick="submitVote('${esc(candidateId)}',${Number(price)},'${esc(currency)}')">Continuer vers le paiement</button>
  </div>`;
 updateVoteTotal(candidateId,price,currency);
 box.scrollIntoView({behavior:"smooth",block:"nearest"});
}

function updateVoteTotal(candidateId, price, currency){
 const input=document.getElementById("vote-quantity-"+candidateId);
 const total=document.getElementById("vote-total-"+candidateId);
 const country=document.getElementById("vote-country-"+candidateId)?.value;
 const note=document.getElementById("vote-fx-note-"+candidateId);
 if(!input||!total)return;
 const quantity=Number(input.value);
 if(!Number.isInteger(quantity)||quantity<1||quantity>10000){total.textContent="Quantité invalide";if(note)note.hidden=true;return;}
 const amount=quantity*price;
 if(country==="GN" && String(currency).toUpperCase()==="XOF"){
  total.textContent=money(amount,currency);
  if(note){note.hidden=false;note.textContent="Conversion en GNF en cours…";}
  fetch(API+"/api/payments/gnf-quote?amount="+encodeURIComponent(amount))
   .then(r=>r.json().then(data=>({ok:r.ok,data})))
   .then(({ok,data})=>{if(!ok)throw new Error(data.error||"Taux indisponible");
    if(note){note.hidden=false;note.textContent="Montant estimé : "+Number(data.amount_gnf).toLocaleString("fr-FR")+" GNF (taux du "+data.rate_date+"). Le montant final sera confirmé avant paiement.";}
   }).catch(err=>{if(note){note.hidden=false;note.textContent=err.message;}});
 }else{total.textContent=money(amount,currency);if(note)note.hidden=true;}
}

async function toggleGuineaPayment(candidateId, price, currency){
 const country=document.getElementById("vote-country-"+candidateId)?.value;
 const fields=document.getElementById("guinea-payment-fields-"+candidateId);
 if(fields)fields.hidden=country!=="GN";
 if(country==="GN"){
  const select=document.getElementById("vote-operator-"+candidateId);
  if(select && select.dataset.loaded!=="yes"){
   select.innerHTML='<option value="">Chargement...</option>';
   try{
    const response=await fetch(API+"/api/payments/monerails/operators");
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Opérateurs indisponibles");
    const operators=data.operators||[];
    select.innerHTML='<option value="">Choisir votre opérateur</option>'+operators.map(op=>`<option value="${esc(op.code)}" data-ussd-code="${esc(op.ussd_code||"")}">${esc(op.name||op.code)}</option>`).join("");
    select.dataset.loaded="yes";
    if(!operators.length)select.innerHTML='<option value="">Aucun opérateur disponible</option>';
   }catch(err){select.innerHTML='<option value="">'+esc(err.message)+'</option>';}
  }
 }
 updateVoteTotal(candidateId,price,currency);
}

async function submitVote(candidateId, price, currency){
 const nameInput=document.getElementById("vote-name-"+candidateId);
 const emailInput=document.getElementById("vote-email-"+candidateId);
 const input=document.getElementById("vote-quantity-"+candidateId);
 const countryInput=document.getElementById("vote-country-"+candidateId);
 const phoneInput=document.getElementById("vote-phone-"+candidateId);
 const operatorInput=document.getElementById("vote-operator-"+candidateId);
 const button=document.getElementById("vote-submit-"+candidateId);
 const name=String(nameInput?.value||"").trim();
 const email=String(emailInput?.value||"").trim().toLowerCase();
 const quantity=Number(input?.value);
 const paymentCountry=String(countryInput?.value||"").trim();
 const phone=String(phoneInput?.value||"").trim();
 const operator=String(operatorInput?.value||"").trim();
 const selectedOperatorOption=operatorInput?.selectedOptions?.[0];
 const selectedUssdCode=String(selectedOperatorOption?.dataset?.ussdCode||"").trim();

 if(!paymentCountry){message("Veuillez choisir votre pays de paiement.",true);countryInput?.focus();return;}
 if(paymentCountry==="GN" && (!phone || !operator)){message("Pour la Guinée, indiquez votre numéro Mobile Money et votre opérateur.",true);(!phone?phoneInput:operatorInput)?.focus();return;}
 if(!name||name.length>120){
  message("Veuillez saisir votre nom (120 caractères maximum).",true);
  nameInput?.focus();
  return;
 }
 if (
  !email ||
  email.length > 254 ||
  !email.includes("@") ||
  !email.split("@")[1]?.includes(".")
) {
  message("Veuillez saisir une adresse e-mail valide.",true);
  emailInput?.focus();
  return;
}
 if(!Number.isInteger(quantity)||quantity<1||quantity>10000){
  message("Saisissez un nombre de votes valide (1 à 10 000).",true);
  input?.focus();
  return;
 }

 if(button){button.disabled=true;button.textContent="Préparation du paiement...";}
 try{
  const result=await api("/api/votes/prepare",{
   method:"POST",
   skipAuth:true,
   body:JSON.stringify({candidateId,quantity,name,email,paymentCountry,phone,operator})
  });
  if(result.provider==="MONERAILS"){
   const action=result.next_action||{};
   const actionType=String(action.type||"").toLowerCase();
   const paymentUrl=result.payment_url||action.url||"";
   if(paymentUrl || actionType==="redirect"){
    if(paymentUrl){window.location.href=paymentUrl;return;}
    throw new Error("Monerails demande une redirection, mais n'a pas fourni d'adresse de paiement.");
   }
   const voteId=result.vote?.id;
   const panel=document.getElementById("vote-panel-"+candidateId);
   const paymentStatus=String(result.status||"pending").toLowerCase();
   const countryCode=String(paymentCountry||"").trim().toUpperCase();
   const operatorCode=String(operator||"").trim().toUpperCase();
   // Orange Money Guinée : Monerails documente ce code USSD si l'API ne le renvoie pas.
   // Toujours donner la priorité au code dynamique retourné par Monerails ou la liste opérateurs.
   const documentedOrangeGuineaUssd=(countryCode==="GN"||countryCode.includes("GUINEE")||countryCode.includes("GUINÉE")) && operatorCode.includes("ORANGE")
     ? "*144*4*2*1#" : "";
   const ussdCode=String(action.ussd_code||result.ussd_code||selectedUssdCode||documentedOrangeGuineaUssd||"").trim();
   const requiresOtp=paymentStatus==="requires_otp"||actionType==="otp"||Boolean(ussdCode);
   const actionMessage=String(action.message||"").trim();
   if(voteId && panel){
    let actionBox=document.getElementById("monerails-otp-"+voteId);
    if(!actionBox){
     actionBox=document.createElement("div");
     actionBox.id="monerails-otp-"+voteId;
     actionBox.className="notice";
     const ussdHtml=ussdCode
      ? `<div class="notice"><strong>1. Composez le code USSD suivant sur votre téléphone pour obtenir votre code de paiement :</strong><p style="font-size:24px;font-weight:800;letter-spacing:.04em;text-align:center;margin:12px 0">${esc(ussdCode)}</p><p>Suivez les instructions affichées par votre opérateur. Le code obtenu n'est pas cette syntaxe : revenez ensuite sur Votify pour le saisir à l'étape 2.</p></div>`
      : "";
     if(requiresOtp){
      actionBox.innerHTML=`<strong>Validation de votre paiement ${esc(operator||"Mobile Money")}</strong>${ussdHtml}<p><strong>2. Saisissez ici le code de paiement obtenu :</strong></p><label for="monerails-otp-code-${voteId}">Code OTP (4 à 8 chiffres)</label><input id="monerails-otp-code-${voteId}" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Saisissez le code obtenu après la syntaxe USSD"><button class="btn monerails-confirm-button" type="button">Envoyer le code OTP</button><p id="monerails-otp-status-${voteId}" class="small"></p>`;
     }else{
      actionBox.innerHTML=`<strong>Validation de votre paiement ${esc(operator||"Mobile Money")}</strong><p>${safeMessage||"Une demande de paiement a été envoyée. Validez-la sur votre téléphone avec votre code PIN Mobile Money."}</p>${ussdHtml}<p>Après validation sur votre téléphone, attendez la confirmation du paiement. Les votes seront ajoutés automatiquement.</p>`;
     }
     panel.appendChild(actionBox);
     const confirmButton=actionBox.querySelector(".monerails-confirm-button");
     if(confirmButton){
      confirmButton.addEventListener("click",()=>{
       if(typeof window.authorizeMonerailsVote==="function"){
        window.authorizeMonerailsVote(String(voteId),String(candidateId));
       }else{
        message("La fonction de validation du paiement n'est pas chargée. Actualisez la page.",true);
       }
      });
     }
    }
    const amountText=Number(result.amount_gnf||0).toLocaleString("fr-FR")+" GNF";
    message(requiresOtp
     ? "Demande créée : "+amountText+". Obtenez votre code de validation puis saisissez-le ci-dessous."
     : "Demande créée : "+amountText+". Suivez les instructions Monerails et validez sur votre téléphone.");
   }else{
    message("Demande Monerails créée ("+paymentStatus+"). "+(actionMessage||"Suivez les instructions de votre téléphone pour valider le paiement."));
   }
   if(button){button.disabled=true;button.textContent="Paiement en attente de confirmation";}
   return;
  }
  if(!result.checkout_url)throw new Error("Lien de paiement introuvable.");
  window.location.href=result.checkout_url;
 }catch(err){
  message(err.message,true);
  if(button){
   button.disabled=false;
   button.textContent="Continuer vers le paiement";
  }
 }
}


// Fonction exposée explicitement sur window pour les boutons créés dynamiquement.
window.authorizeMonerailsVote = async function(voteId,candidateId){
 const otpBox=document.getElementById("monerails-otp-"+voteId);
 const input=document.getElementById("monerails-otp-code-"+voteId);
 const status=document.getElementById("monerails-otp-status-"+voteId);
 const button=otpBox?.querySelector("button");
 const showStatus=(text,isError=false)=>{
  if(status){
   status.textContent=text;
   status.style.display="block";
   status.style.marginTop="12px";
   status.style.padding="10px";
   status.style.borderRadius="8px";
   status.style.background=isError?"#fff0f1":"#eefaf4";
   status.style.color=isError?"#a32136":"#176b45";
   status.setAttribute("role","status");
   status.setAttribute("aria-live","polite");
  }
 };
 if(!input){
  const msg="Champ OTP introuvable. Fermez cette demande et recommencez le vote.";
  showStatus(msg,true); message(msg,true); return;
 }
 const otp=String(input.value||"").trim();
 if(!/^\d{4,8}$/.test(otp)){
  const msg="Veuillez saisir le code OTP de 4 à 8 chiffres reçu sur votre téléphone.";
  showStatus(msg,true); message(msg,true); input.focus(); return;
 }
 if(button){button.disabled=true;button.textContent="Validation en cours...";}
 showStatus("Envoi du code à Monerails… Ne quittez pas cette page.");
 try{
  const result=await api("/api/payments/monerails/"+encodeURIComponent(voteId)+"/authorize",{
   method:"POST",skipAuth:true,body:JSON.stringify({otp})
  });
  const acceptedStatus=String(result.status||"processing").toLowerCase();
  showStatus("Code transmis à Monerails. Vérification auprès de votre opérateur en cours… Aucun vote n’est encore ajouté.");
  input.disabled=true;
  if(button){button.textContent="Vérification en cours…";}
  message("Code transmis. Vérification du paiement en cours auprès de l’opérateur.");

  // Monerails retourne souvent HTTP 200 / processing après authorize :
  // ce n'est pas une preuve de paiement réussi. On interroge le statut réel.
  let finalResult=null;
  for(let attempt=0;attempt<30;attempt++){
   await new Promise(resolve=>setTimeout(resolve,4000));
   try{
    const current=await api("/api/payments/monerails/"+encodeURIComponent(voteId)+"/status",{method:"GET",skipAuth:true});
    const currentStatus=String(current.status||"processing").toLowerCase();
    if(currentStatus==="succeeded" || currentStatus==="failed" || currentStatus==="expired"){
     finalResult=current; break;
    }
    showStatus(current.message||"Votre paiement est toujours en cours de vérification par l’opérateur.");
   }catch(statusError){
    showStatus("Le paiement est toujours en cours de vérification. Nous attendons la réponse de l’opérateur.");
   }
  }
  if(finalResult){
   const success=finalResult.status==="succeeded" && finalResult.payment_confirmed===true;
   showStatus(finalResult.message|| (success?"Paiement confirmé. Vos votes sont enregistrés.":"Paiement échoué. Aucun vote n’a été ajouté."),!success);
   if(button){button.textContent=success?"Paiement confirmé":"Paiement échoué";button.disabled=true;}
   input.disabled=true;
   message(finalResult.message|| (success?"Paiement confirmé.":"Paiement échoué."),!success);
  }else{
   showStatus("L’opérateur n’a pas encore donné de résultat définitif. Votre paiement reste en vérification. Ne payez pas une deuxième fois. Actualisez cette page dans quelques instants pour vérifier le statut.");
   if(button){button.textContent="Vérification en cours";}
  }
 }catch(err){
  const msg=err?.message||"La validation a échoué. Réessayez ou contactez le support.";
  showStatus(msg,true);
  message(msg,true);
  if(button){button.disabled=false;button.textContent="Réessayer la validation";}
 }
};

async function loadResults(){
 const box=document.getElementById("resultsList");
 box.innerHTML="Chargement...";
 try{
  const r=await api("/api/competitions");
  const list=Array.isArray(r)?r:(r.competitions||[]);
  box.innerHTML=list.map(c=>`
   <div class="card">
    <h3>${esc(c.title)}</h3>
    <p>${esc(c.country||"")}</p>
    <button class="btn" onclick="showResults('${esc(c.id)}')">Voir les résultats</button>
   </div>
  `).join("")||"<p>Aucune compétition.</p>";
 }catch(err){box.innerHTML=esc(err.message)}
}

async function showResults(id){
 try{
  const [r,competitionResponse]=await Promise.all([
   api("/api/competitions/"+encodeURIComponent(id)+"/results"),
   api("/api/competitions/"+encodeURIComponent(id)).catch(()=>null)
  ]);
  const rows=r.results||r.candidates||[];
  const competition=competitionResponse?.competition||competitionResponse||{};
  publicRankingCandidateLookup={};
  // Selon la réponse API, les catégories peuvent être dans competition.categories ou à la racine.
  const resultCategories=competitionResponse?.categories||competition.categories||[];
  resultCategories.forEach(cat=>(cat.candidates||[]).forEach(candidate=>{
   const candidateId=String(candidate.id??candidate.candidate_id??"");
   if(candidateId)publicRankingCandidateLookup[candidateId]=candidate;
  }));
  const groups=new Map();
  rows.forEach(x=>{
   const key=String(x.category_id||"sans-categorie");
   if(!groups.has(key))groups.set(key,{name:x.category_name||"Catégorie",items:[]});
   groups.get(key).items.push(x);
  });
  const context={competitionId:id,price:Number(competition.vote_price||0),currency:competition.currency||"XOF",status:competition.status||""};
  let html=`<div class="sectionhead"><h2>Résultats de la compétition</h2><button class="btn secondary" onclick="loadResults()">Retour aux compétitions</button></div>`;
  groups.forEach(group=>{html+=renderPublicRanking(group.items,group.name,context);});
  document.getElementById("resultsList").innerHTML=html+(groups.size?"":"<p>Résultats non disponibles.</p>");
 }catch(err){message(err.message,true)}
}

async function loadAccount(){
 const box=document.getElementById("accountInfo");
 if(!currentUser){
  box.innerHTML='<p>Connectez-vous pour accéder à votre compte.</p>';
  return;
 }
 box.innerHTML=`
  <h3>${esc(currentUser.full_name||currentUser.fullName||"Utilisateur")}</h3>
  <p>E-mail : ${esc(currentUser.email)}</p>
  <p>Rôle : ${esc(currentUser.role||"voter")}</p>
  <p>Pays : ${esc(currentUser.country||"Non précisé")}</p>`;
 loadMyVotes();
}

async function loadMyVotes(){
 const box=document.getElementById("myVotes");
 if(!token){box.innerHTML="Connectez-vous pour consulter vos votes.";return}
 box.innerHTML="Chargement...";
 try{
  const r=await api("/api/votes/my");
  const list=Array.isArray(r)?r:(r.votes||[]);
  box.innerHTML=list.map(v=>`
   <div class="notice">
    Candidat : ${esc(v.candidate_name||v.candidate_id||"—")}<br>
    Quantité : ${Number(v.quantity||0)}<br>
    Statut : ${esc(v.status||"En attente")}
   </div>
  `).join("")||"<p>Aucun vote préparé.</p>";
 }catch(err){box.innerHTML=esc(err.message)}
}

async function loadOrganizerDashboard(){
 const cards=document.getElementById("organizerKpis");
 const table=document.getElementById("organizerDashboardTable");
 if(!cards||!table)return;
 if(!currentUser||currentUser.role!=="organizer"){
  cards.innerHTML="";
  table.innerHTML="<p>Ce tableau de bord est réservé aux organisateurs validés.</p>";
  return;
 }
 try{
  const data=await api("/api/organizer/dashboard");
  const rows=Array.isArray(data.competitions)?data.competitions:[];
  const withdrawalsData=await api("/api/organizer/withdrawals");
  const withdrawals=Array.isArray(withdrawalsData.withdrawals)?withdrawalsData.withdrawals:[];
  const totals={votes:0,transactions:0,revenue:{},available:{},pendingWithdrawals:{},pendingWithdrawalCount:0};
  const add=(target,currency,value)=>{const key=String(currency||"XOF").toUpperCase();target[key]=(target[key]||0)+Number(value||0)};
  rows.forEach(c=>{
   const currency=String(c.currency||"XOF").toUpperCase();
   totals.votes+=Number(c.total_votes||0);
   totals.transactions+=Number(c.confirmed_transactions||0);
   add(totals.revenue,currency,c.gross_amount);
   add(totals.available,currency,c.available_amount);
  });
  withdrawals.filter(w=>w.status==="pending").forEach(w=>{
   add(totals.pendingWithdrawals,w.currency,w.amount);
   totals.pendingWithdrawalCount++;
  });
  const moneyLines=obj=>Object.keys(obj).length?Object.entries(obj).map(([cur,val])=>`<div class="organizer-currency-line">${money(val,cur)}</div>`).join(""):`<div class="organizer-currency-line">0 XOF</div>`;
  cards.innerHTML=`
   <div class="organizer-kpi gross"><small>REVENUS TOTAUX</small>${moneyLines(totals.revenue)}</div>
   <div class="organizer-kpi votes"><small>VOTES CONFIRMÉS</small><strong>${totals.votes.toLocaleString("fr-FR")}</strong><div class="organizer-currency-line">${totals.transactions.toLocaleString("fr-FR")} paiement(s) confirmé(s)</div></div>
   <div class="organizer-kpi available"><small>DISPONIBLE</small>${moneyLines(totals.available)}</div>
   <div class="organizer-kpi pending"><small>RETRAITS EN ATTENTE DE VALIDATION</small>${moneyLines(totals.pendingWithdrawals)}<div class="organizer-currency-line">${totals.pendingWithdrawalCount.toLocaleString("fr-FR")} demande(s) en attente</div></div>`;
  const currencySelect=document.getElementById("withdrawalCurrency");
  if(currencySelect){const currencies=[...new Set(rows.map(c=>String(c.currency||"XOF").toUpperCase()))];currencySelect.innerHTML=currencies.map(cur=>`<option value="${esc(cur)}">${esc(cur)}</option>`).join("")||'<option value="XOF">XOF</option>';}
  table.innerHTML=rows.length?`<table class="organizer-table"><thead><tr><th>Compétition</th><th>Statut</th><th>Votes confirmés</th><th>Revenus totaux</th><th>Disponible</th></tr></thead><tbody>${rows.map(c=>{
   const cur=String(c.currency||"XOF").toUpperCase();
   return `<tr><td><strong>${esc(c.title)}</strong></td><td>${esc(c.status)}</td><td>${Number(c.total_votes||0).toLocaleString("fr-FR")}</td><td>${money(c.gross_amount,cur)}</td><td><strong>${money(c.available_amount,cur)}</strong></td></tr>`;
  }).join("")}</tbody></table>`:"<p>Aucune compétition n'est encore associée à votre compte.</p>";
  await loadOrganizerWithdrawals();
 }catch(err){
  cards.innerHTML=`<div class="notice error">${esc(err.message)}</div>`;
  table.innerHTML="<p>Les statistiques n'ont pas pu être chargées.</p>";
 }
}

async function submitOrganizerWithdrawal(event){
 event.preventDefault();
 const form=event.currentTarget;
 const data=Object.fromEntries(new FormData(form).entries());
 data.amount=Number(data.amount);
 if(!Number.isFinite(data.amount)||data.amount<3000){message("Le retrait minimum est de 3 000.",true);return;}
 if(!confirm("Confirmer l’envoi de cette demande de retrait ? Elle devra être validée par l’administration."))return;
 try{
  const r=await api("/api/organizer/withdrawals",{method:"POST",body:JSON.stringify(data)});
  message(r.message||"Demande envoyée.");form.reset();
  await loadOrganizerDashboard();await loadOrganizerWithdrawals();
 }catch(err){message(err.message,true)}
}

async function loadOrganizerWithdrawals(){
 const box=document.getElementById("organizerWithdrawals");if(!box)return;
 try{
  const r=await api("/api/organizer/withdrawals");const list=r.withdrawals||[];
  box.innerHTML=list.length?`<h4>Mes demandes de retrait</h4><table><thead><tr><th>Date</th><th>Montant</th><th>Téléphone</th><th>Statut</th></tr></thead><tbody>${list.map(w=>`<tr><td>${fmtDate(w.created_at)}</td><td>${money(w.amount,w.currency)}</td><td>${esc(w.phone)}</td><td>${w.status==='pending'?'En attente de validation':w.status==='approved'?'Validé':'Refusé'}${w.admin_note?'<br>'+esc(w.admin_note):''}</td></tr>`).join("")}</tbody></table>`:"<p>Aucune demande de retrait pour le moment.</p>";
 }catch(err){box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`;}
}

async function loadAdminWithdrawals(){
 const box=document.getElementById("adminWithdrawals");if(!box)return;box.innerHTML="Chargement...";
 try{
  const r=await api("/api/admin/withdrawals");const list=r.withdrawals||[];
  box.innerHTML=list.length?`<table><thead><tr><th>Organisateur</th><th>Montant</th><th>Téléphone</th><th>Date</th><th>Statut</th><th>Action</th></tr></thead><tbody>${list.map(w=>`<tr><td>${esc(w.organizer_name)}<br><small>${esc(w.organizer_email)}</small></td><td>${money(w.amount,w.currency)}</td><td>${esc(w.phone)}</td><td>${fmtDate(w.created_at)}</td><td>${w.status==='pending'?'En attente':w.status==='approved'?'Validé':'Refusé'}</td><td>${w.status==='pending'?`<button class="btn" onclick="reviewWithdrawal('${esc(w.id)}','approved')">Valider</button> <button class="btn red" onclick="reviewWithdrawal('${esc(w.id)}','rejected')">Refuser</button>`:'—'}</td></tr>`).join("")}</tbody></table>`:"<p>Aucune demande de retrait.</p>";
 }catch(err){box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`;}
}

async function reviewWithdrawal(id,decision){
 const label=decision==='approved'?'valider':'refuser';if(!confirm('Voulez-vous '+label+' cette demande de retrait ?'))return;
 try{const r=await api('/api/admin/withdrawals/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify({decision})});message(r.message);await loadAdminWithdrawals();}
 catch(err){message(err.message,true)}
}

async function loadOrganizer(){
 const access=document.getElementById("organizerAccess");
 const workspace=document.getElementById("organizerWorkspace");

 if(!currentUser){
  access.innerHTML='<p>Connectez-vous pour accéder à cet espace.</p><button class="btn" onclick="page(\'login\')">Connexion</button>';
  workspace.classList.add("hidden");
  return;
 }

 if(["organizer","admin"].includes(currentUser.role)){
  access.innerHTML='<span class="badge green">Accès organisateur autorisé</span>';
  workspace.classList.remove("hidden");
  const dashboard=document.getElementById("organizerDashboard");
  if(dashboard){
   dashboard.classList.toggle("hidden",currentUser.role!=="organizer");
   if(currentUser.role==="organizer"){await loadOrganizerDashboard();if(!organizerDashboardTimer)organizerDashboardTimer=setInterval(()=>{if(document.getElementById("organizer")&&!document.getElementById("organizer").classList.contains("hidden")&&currentUser?.role==="organizer")loadOrganizerDashboard();},30000);}
  }
  await loadMyCompetitions();
  return;
 }

 workspace.classList.add("hidden");
 access.innerHTML="Vérification de votre demande...";

 try{
  const r=await api("/api/auth/organizer-request");
  const status=r.request?.organizer_request_status||"none";

  if(status==="pending"){
   access.innerHTML=`
    <div class="notice">
     <h3>Demande en attente de validation</h3>
     <p>Votre demande a bien été reçue par VIP CLASSIC BUSINES SARL U.</p>
     <p>Notre équipe examine votre demande. Veuillez patienter jusqu'à la décision de l'administration.</p>
    </div>`;
   return;
  }

  if(status==="rejected"){
   access.innerHTML=`
    <div class="notice error">
     <h3>Demande non approuvée</h3>
     <p>Votre demande précédente n'a pas été acceptée.</p>
     <p>Vous pouvez soumettre une nouvelle demande.</p>
     <button class="btn" onclick="becomeOrganizer()">Soumettre une nouvelle demande</button>
    </div>`;
   return;
  }

  access.innerHTML=`
   <h3>Devenir organisateur</h3>
   <p>Demandez l'accès à votre espace organisateur. Votre demande sera examinée par notre administration.</p>
   <button class="btn" onclick="becomeOrganizer()">Envoyer ma demande</button>`;

 }catch(err){
  access.innerHTML=`<div class="notice error">${esc(err.message)}</div>`;
 }
}

async function becomeOrganizer(){
 try{
  const r=await api("/api/auth/become-organizer",{
   method:"POST",
   body:JSON.stringify({})
  });

  await refreshUser();

  message(r.message || "Votre demande a été envoyée. Veuillez patienter pendant son examen.");

  await loadOrganizer();

 }catch(err){
  message(err.message,true);
 }
}

function readImageAsDataUrl(file){
 return new Promise((resolve,reject)=>{
  if(!file){resolve(null);return}
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)){reject(new Error("Choisissez une image JPG, PNG ou WebP."));return}
  if(file.size>4*1024*1024){reject(new Error("L'affiche ne doit pas dépasser 4 Mo."));return}
  const reader=new FileReader();
  reader.onload=()=>resolve(String(reader.result||""));
  reader.onerror=()=>reject(new Error("Impossible de lire l'image sélectionnée."));
  reader.readAsDataURL(file);
 });
}
const coverInput=document.querySelector('#createCompetitionForm [name="coverFile"]');
const coverPreview=document.getElementById("competitionCoverPreview");
coverInput.addEventListener("change",()=>{
 const file=coverInput.files?.[0];
 if(!file){coverPreview.style.display="none";coverPreview.removeAttribute("src");return}
 if(file.size>4*1024*1024){message("L'affiche ne doit pas dépasser 4 Mo.",true);coverInput.value="";return}
 coverPreview.src=URL.createObjectURL(file);
 coverPreview.style.display="block";
});
document.getElementById("createCompetitionForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(e.target).entries());
 data.votePrice=Number(data.votePrice);
 try{
  data.coverImage=await readImageAsDataUrl(coverInput.files?.[0]);
  delete data.coverFile;
  await api("/api/competitions",{method:"POST",body:JSON.stringify(data)});
  message("Compétition créée en brouillon.");
  e.target.reset();
  loadMyCompetitions();
 }catch(err){message(err.message,true)}
});

async function loadMyCompetitions(){
 const box=document.getElementById("myCompetitions");
 box.innerHTML="Chargement...";
 try{
  const r=await api("/api/organizer/competitions");
  const list=Array.isArray(r)?r:(r.competitions||[]);
  box.innerHTML=list.map(c=>`
   <div class="card organizer-event-row">
    <div class="organizer-event-options">
     <button class="btn secondary" onclick="editCompetition('${esc(c.id)}')">Modifier l’événement</button>
     <button class="btn secondary" onclick="manageCompetition('${esc(c.id)}')">Gérer les catégories</button>
     <button class="btn green" onclick="setStatus('${esc(c.id)}','published')">Publier</button>
     <button class="btn secondary" onclick="setStatus('${esc(c.id)}','paused')">Suspendre l’événement</button>
     <button class="btn red" onclick="setStatus('${esc(c.id)}','closed')">Clôturer</button>
     <button class="btn red" onclick="deleteCompetition('${esc(c.id)}','${esc(c.title)}')">Supprimer l’événement</button>
    </div>
    <div class="organizer-event-info">
     <h3>${esc(c.title)}</h3>
     <p>Statut : <span class="badge">${esc(c.status)}</span></p>
     <p class="muted small">${esc(c.country||"Pays non précisé")} · ${money(c.vote_price,c.currency||"XOF")} par vote</p>
     <p class="muted small">Début : ${fmtDate(c.start_at)} · Fin : ${fmtDate(c.end_at)}</p>
    </div>
   </div>
  `).join("")||"<p>Aucune compétition créée.</p>";
 }catch(err){box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`}
}

async function deleteCompetition(id,title){
 if(!confirm('Supprimer « '+title+' » de votre espace ? L’événement sera masqué au public, mais les votes, paiements et historiques seront conservés.'))return;
 try{
  await api('/api/competitions/'+encodeURIComponent(id),{method:'DELETE'});
  message('Événement supprimé de votre liste. Les historiques sont conservés.');
  const edit=document.getElementById('editCompetition');if(edit)edit.innerHTML='';
  const manage=document.getElementById('manageCompetition');if(manage)manage.innerHTML='';
  await loadMyCompetitions();
  await loadCompetitions();
 }catch(err){message(err.message,true)}
}

async function editCompetition(id){
 const box=document.getElementById("editCompetition");
 box.innerHTML="<div class='card'>Chargement de l’événement...</div>";
 try{
  const r=await api("/api/organizer/competitions/"+encodeURIComponent(id));
  const c=r.competition||r;
  const dateValue=value=>value?new Date(value).toISOString().slice(0,16):"";
  box.innerHTML=`
   <div class="card" id="editCompetitionCard">
    <div class="sectionhead"><h2>Modifier l’événement</h2><button type="button" class="btn secondary" onclick="document.getElementById('editCompetition').innerHTML=''">Fermer</button></div>
    <form id="editCompetitionForm">
     <label>Nom de la compétition</label><input name="title" minlength="3" required value="${esc(c.title||"")}">
     <label>Description</label><textarea name="description">${esc(c.description||"")}</textarea>
     <label>Pays</label><input name="country" value="${esc(c.country||"")}">
     <div class="formgrid">
      <div><label>Prix du vote</label><input type="number" name="votePrice" min="0.01" step="0.01" required value="${Number(c.vote_price||0)}"></div>
      <div><label>Devise</label><select name="currency">${["XOF","XAF","GHS","NGN","GNF","USD"].map(v=>`<option ${String(c.currency||"XOF").toUpperCase()===v?"selected":""}>${v}</option>`).join("")}</select></div>
      <div><label>Date de début</label><input type="datetime-local" name="startAt" value="${dateValue(c.start_at)}"></div>
      <div><label>Date de fin</label><input type="datetime-local" name="endAt" value="${dateValue(c.end_at)}"></div>
     </div>
     <label>Photo de couverture</label><input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp">
     <p class="small muted">Choisissez une nouvelle image pour remplacer l’affiche actuelle. JPG, PNG ou WebP — 4 Mo maximum.</p>
     <img id="editCompetitionPreview" alt="Aperçu de l’affiche" src="${esc(c.cover_image||"")}" style="${c.cover_image?"display:block;":"display:none;"}width:100%;max-width:420px;aspect-ratio:16/9;object-fit:cover;border-radius:12px;margin:8px 0 16px">
     <button class="btn">Enregistrer les modifications</button>
    </form>
   </div>`;
  const form=document.getElementById("editCompetitionForm");
  const fileInput=form.querySelector('[name="coverFile"]');
  const preview=document.getElementById("editCompetitionPreview");
  fileInput.addEventListener("change",()=>{
   const file=fileInput.files?.[0];
   if(!file)return;
   if(file.size>4*1024*1024){message("L’affiche ne doit pas dépasser 4 Mo.",true);fileInput.value="";return;}
   preview.src=URL.createObjectURL(file);preview.style.display="block";
  });
  form.addEventListener("submit",async ev=>{
   ev.preventDefault();
   const data=Object.fromEntries(new FormData(form).entries());
   delete data.coverFile;
   data.votePrice=Number(data.votePrice);
   try{
    const selected=fileInput.files?.[0];
    if(selected)data.coverImage=await readImageAsDataUrl(selected);
    await api("/api/competitions/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify(data)});
    message("Événement modifié avec succès.");
    box.innerHTML="";
    await loadMyCompetitions();
    await loadCompetitions();
   }catch(err){message(err.message,true);}
  });
  box.scrollIntoView({behavior:"smooth",block:"start"});
 }catch(err){box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`;}
}

async function setStatus(id,status){
 if(!confirm("Confirmer cette modification ?"))return;
 try{
  await api("/api/competitions/"+encodeURIComponent(id)+"/status",{
   method:"PATCH",body:JSON.stringify({status})
  });
  message("Statut modifié.");
  loadMyCompetitions();
 }catch(err){message(err.message,true)}
}

async function setCategoryStatus(categoryId,status,competitionId){
 const action=status==='paused'?'mettre cette catégorie en pause':'reprendre cette catégorie';
 if(!confirm('Confirmer : '+action+' ?'))return;
 try{
  await api('/api/categories/'+encodeURIComponent(categoryId)+'/status',{method:'PATCH',body:JSON.stringify({status})});
  message(status==='paused'?'Catégorie mise en pause.':'Catégorie réactivée.');
  await manageCompetition(competitionId);
  await loadCompetitions();
 }catch(err){message(err.message,true)}
}

async function manageCompetition(id){
 const box=document.getElementById("manageCompetition");
 box.innerHTML="<div class='card'>Chargement...</div>";
 try{
  const r=await api("/api/organizer/competitions/"+encodeURIComponent(id))
  const c=r.competition||r;
  const categories=r.categories||c.categories||[];
  candidateEditCompetitionId=id;
  candidateEditCache={};
  categories.forEach(cat=>(cat.candidates||[]).forEach(candidate=>{candidateEditCache[String(candidate.id)]={...candidate};}));
  box.innerHTML=`
   <div class="card">
    <h2>Gérer : ${esc(c.title)}</h2>
    <h3>Ajouter une catégorie</h3>
    <form id="categoryForm">
     <input name="name" placeholder="Nom de la catégorie" required>
     <button class="btn">Ajouter la catégorie</button>
    </form>
    <h3>Catégories</h3>
    <div id="categoryList">
     ${categories.map(cat=>`
      <div class="card organizer-category-row">
       <div class="organizer-category-tools">
        <b>${esc(cat.name)}</b>
        <span class="badge ${cat.status==='paused'?'paused':'green'}">${cat.status==='paused'?'En pause':'Active'}</span>
        <button type="button" class="btn ${cat.status==='paused'?'green':'secondary'}" onclick="setCategoryStatus('${esc(cat.id)}','${cat.status==='paused'?'active':'paused'}','${esc(id)}')">${cat.status==='paused'?'Reprendre la catégorie':'Mettre en pause'}</button>
       </div>
       <div class="organizer-category-content">
       <form class="candidateForm" data-category="${esc(cat.id)}">
        <label>Nom du candidat</label><input name="name" required>
        <label>Biographie</label><textarea name="biography"></textarea>
        <label>Photo du candidat</label>
<input type="file" name="photoFile" accept="image/*" required>
<img class="photoPreview" style="display:none;width:150px;height:150px;object-fit:cover;border-radius:12px;margin:10px 0">
        <button class="btn">Ajouter le candidat</button>
       </form>
       <p class="small muted">${(cat.candidates||[]).length} candidat(s)</p>

<div class="candidateList">
 ${(cat.candidates||[]).map(candidate=>`
  <div class="card">
   ${candidate.photo_url ? `
    <img
     src="${esc(candidate.photo_url)}"
     alt="${esc(candidate.name)}"
     style="width:120px;height:120px;object-fit:cover;border-radius:12px"
    >
   ` : ""}
   <h4>${esc(candidate.name)}</h4>
   <p>${esc(candidate.biography||"Aucune biographie")}</p>
   <div class="actions">
    <button type="button" class="btn secondary" onclick="openCandidateEditor('${esc(candidate.id)}')">Modifier le candidat</button>
    <button type="button" class="btn secondary" onclick="copyCandidateLink('${esc(c.id)}','${esc(candidate.id)}','${esc(candidate.name)}')">Copier le lien personnel</button>
   </div>
   <div id="candidate-editor-${esc(candidate.id)}"></div>
  </div>
 `).join("")||"<p>Aucun candidat enregistré.</p>"}
</div>
       </div>
      </div>
     `).join("")||"<p>Aucune catégorie.</p>"}
    </div>
    <h3>Paramètres du jury</h3>
    <form id="juryForm">
     <label><input style="width:auto" type="checkbox" name="enabled"> Activer le jury</label><br>
     <label><input style="width:auto" type="checkbox" name="during"> Jury pendant le vote</label><br>
     <label><input style="width:auto" type="checkbox" name="after"> Jury après le vote</label><br>
     <label><input style="width:auto" type="checkbox" name="public"> Points publics après verrouillage</label><br>
     <button class="btn">Enregistrer</button>
    </form>
    <h3>Points du jury par candidat</h3>
    <p class="small muted">Seuls les organisateurs autorisés et les administrateurs peuvent consulter et modifier ces points. La valeur saisie remplace l'ancienne valeur.</p>
    <div id="organizerJuryPoints">Chargement des candidats...</div>
   </div>`;

  document.getElementById("categoryForm").addEventListener("submit",async ev=>{
   ev.preventDefault();
   const name=new FormData(ev.target).get("name");
   try{
    await api("/api/competitions/"+encodeURIComponent(id)+"/categories",{
     method:"POST",body:JSON.stringify({name})
    });
    message("Catégorie ajoutée.");
    manageCompetition(id);
   }catch(err){message(err.message,true)}
  });

  document.querySelectorAll(".candidateForm").forEach(form=>{
  const fileInput = form.querySelector('[name="photoFile"]');
  const preview = form.querySelector(".photoPreview");

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      message("Choisis un fichier image.", true);
      fileInput.value = "";
      preview.style.display = "none";
      return;
    }

    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
  });

  form.addEventListener("submit", async ev=>{
    ev.preventDefault();

    const file = fileInput.files[0];
    if (!file) {
      message("Choisis la photo du candidat.", true);
      return;
    }

    try {
      const photoUrl = await new Promise((resolve, reject) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);

        img.onload = () => {
          const canvas = document.createElement("canvas");
          const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);

          canvas.getContext("2d").drawImage(
            img, 0, 0, canvas.width, canvas.height
          );

          URL.revokeObjectURL(objectUrl);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };

        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Impossible de lire cette photo."));
        };

        img.src = objectUrl;
      });

      const data = {
        name: form.elements.name.value,
        biography: form.elements.biography.value,
        photoUrl
      };

      await api("/api/categories/"+encodeURIComponent(form.dataset.category)+"/candidates", {
        method: "POST",
        body: JSON.stringify(data)
      });

      message("Candidat ajouté avec sa photo.");
      manageCompetition(id);
    } catch(err) {
      message(err.message, true);
    }
  });
});

  document.getElementById("juryForm").addEventListener("submit",async ev=>{
   ev.preventDefault();
   const f=ev.target;
   const data={
    enabled:f.enabled.checked,
    during:f.during.checked,
    after:f.after.checked,
    public:f.public.checked
   };
   try{
    await api("/api/competitions/"+encodeURIComponent(id)+"/jury-settings",{
     method:"PATCH",body:JSON.stringify(data)
    });
    message("Paramètres du jury enregistrés.");
   }catch(err){message(err.message,true)}
  });
  await loadOrganizerJuryPoints(id);
 }catch(err){box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`}
}

async function openCandidateEditor(candidateId){
 const candidate=candidateEditCache[String(candidateId)];
 const target=document.getElementById("candidate-editor-"+candidateId);
 if(!candidate||!target){message("Candidat introuvable dans cette compétition.",true);return;}
 target.innerHTML=`
  <form class="card" id="editCandidateForm">
   <h4>Modifier le candidat</h4>
   <label>Nom du candidat</label>
   <input name="name" maxlength="180" required value="${esc(candidate.name||"")}">
   <label>Biographie / description</label>
   <textarea name="biography" maxlength="5000">${esc(candidate.biography||"")}</textarea>
   <label>Photo actuelle</label>
   ${candidate.photo_url?`<img src="${esc(candidate.photo_url)}" alt="Photo actuelle de ${esc(candidate.name)}" style="display:block;width:130px;height:130px;object-fit:cover;border-radius:12px;margin:8px 0">`:"<p class='small muted'>Aucune photo enregistrée.</p>"}
   <label>Remplacer la photo (facultatif)</label>
   <input type="file" name="photoFile" accept="image/jpeg,image/png,image/webp">
   <p class="small muted">JPG, PNG ou WebP — 4 Mo maximum. Laissez vide pour conserver la photo actuelle.</p>
   <img class="editPhotoPreview" alt="Aperçu de la nouvelle photo" style="display:none;width:130px;height:130px;object-fit:cover;border-radius:12px;margin:8px 0">
   <div class="actions">
    <button class="btn" type="submit">Enregistrer les modifications</button>
    <button class="btn secondary" type="button" onclick="document.getElementById('candidate-editor-${esc(candidateId)}').innerHTML=''">Annuler</button>
   </div>
  </form>`;
 const form=target.querySelector("#editCandidateForm");
 const fileInput=form.elements.photoFile;
 const preview=form.querySelector(".editPhotoPreview");
 fileInput.addEventListener("change",()=>{
  const file=fileInput.files?.[0];
  if(!file){preview.style.display="none";preview.removeAttribute("src");return;}
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>4*1024*1024){
   message("Choisissez une image JPG, PNG ou WebP de 4 Mo maximum.",true);
   fileInput.value="";preview.style.display="none";return;
  }
  preview.src=URL.createObjectURL(file);preview.style.display="block";
 });
 form.addEventListener("submit",async ev=>{
  ev.preventDefault();
  const submit=form.querySelector('button[type="submit"]');
  submit.disabled=true;submit.textContent="Enregistrement...";
  try{
   const data={
    name:String(form.elements.name.value||"").trim(),
    biography:String(form.elements.biography.value||"").trim()
   };
   if(!data.name)throw new Error("Le nom du candidat est obligatoire.");
   const selected=fileInput.files?.[0];
   if(selected)data.photoUrl=await readImageAsDataUrl(selected);
   await api("/api/candidates/"+encodeURIComponent(candidateId),{
    method:"PATCH",body:JSON.stringify(data)
   });
   message("Candidat modifié avec succès. Ses votes et son historique sont conservés.");
   await manageCompetition(candidateEditCompetitionId);
  }catch(err){
   message(err.message,true);
   submit.disabled=false;submit.textContent="Enregistrer les modifications";
  }
 });
}

async function loadOrganizerJuryPoints(competitionId){
 const box=document.getElementById("organizerJuryPoints");
 if(!box)return;
 if(currentUser?.role!=="admin"&&!currentUser?.can_manage_jury_points){
  box.innerHTML='<div class="notice">La saisie des points du jury n’est pas encore autorisée pour votre compte. Contactez l’administration.</div>';
  return;
 }
 box.textContent="Chargement des candidats...";
 try{
  const r=await api("/api/organizer/competitions/"+encodeURIComponent(competitionId)+"/jury-points");
  const candidates=r.candidates||[];
  box.innerHTML=candidates.map(c=>`
   <div class="card">
    <strong>${esc(c.candidate_name)}</strong>
    <div class="small muted">${esc(c.category_name)}</div>
    <label>Points du jury</label>
    <input type="number" min="0" max="100000000" step="0.01" id="jury-points-${esc(c.candidate_id)}" value="${Number(c.jury_points||0)}">
    <button class="btn secondary" onclick="saveOrganizerJuryPoints('${esc(c.candidate_id)}','${esc(competitionId)}')">Enregistrer les points</button>
   </div>
  `).join("")||"<p>Aucun candidat dans cette compétition.</p>";
 }catch(err){box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`}
}

async function saveOrganizerJuryPoints(candidateId,competitionId){
 if(currentUser?.role!=="admin"&&!currentUser?.can_manage_jury_points){message("Permission non accordée par l’administration.",true);return}
 const input=document.getElementById("jury-points-"+candidateId);
 const points=Number(input?.value);
 if(!Number.isFinite(points)||points<0){message("Saisissez un nombre de points valide.",true);return}
 try{
  await api("/api/organizer/candidates/"+encodeURIComponent(candidateId)+"/jury-points",{
   method:"PATCH",body:JSON.stringify({points})
  });
  message("Points du jury enregistrés. Le classement sera actualisé automatiquement.");
  await loadOrganizerJuryPoints(competitionId);
 }catch(err){message(err.message,true)}
}

async function loadAdmin(){
 const access=document.getElementById("adminAccess");
 const workspace=document.getElementById("adminWorkspace");
 if(!currentUser||currentUser.role!=="admin"){
  access.innerHTML='<div class="notice error">Accès réservé à l’administrateur.</div>';
  workspace.classList.add("hidden");
  return;
 }
 access.innerHTML='<span class="badge green">Administrateur connecté</span>';
 workspace.classList.remove("hidden");
 loadAdminWithdrawals();
 try{
  const r=await api("/api/admin/overview");
  const statLabels = {
    total: "Total",
    active: "Actifs",
    suspended: "Suspendus",
    banned: "Bannis",
    published: "Publiées",
    confirmed_transactions: "Paiements confirmés",
    confirmed_votes: "Votes confirmés",
    confirmed_amount: "Montant brut confirmé (devises mélangées)"
  };
  const groups = [
    ["Utilisateurs", r.users || {}],
    ["Compétitions", r.competitions || {}],
    ["Votes et paiements", r.votes || {}]
  ];
  document.getElementById("adminStats").innerHTML =
    groups.flatMap(([group, values]) =>
      Object.entries(values).map(([key, value]) => {
        const formatted = Number(value || 0).toLocaleString("fr-FR");
        return `<div class="card">
          <p class="muted">${esc(group)} · ${esc(statLabels[key] || key)}</p>
          <h2>${esc(formatted)}</h2>
        </div>`;
      })
    ).join("") || "<p>Statistiques non disponibles.</p>";
 }catch(err){
  document.getElementById("adminStats").innerHTML=`<div class="notice error">${esc(err.message)}</div>`;
 }
 loadAdminUsers();
 loadAdminCompetitions();
 loadAdminOrganizerRequests();
 loadAdminJuryAccess();
}

async function loadAdminJuryAccess(){
 const box=document.getElementById("adminJuryAccess");
 const historyBox=document.getElementById("adminJuryAccessHistory");
 if(!box||!historyBox)return;
 box.textContent="Chargement des organisateurs...";
 historyBox.textContent="Chargement de l’historique...";
 try{
  const [usersResult,historyResult]=await Promise.all([
   api("/api/admin/users"),
   api("/api/admin/jury-access-history")
  ]);
  const users=Array.isArray(usersResult)?usersResult:(usersResult.users||[]);
  const organizers=users.filter(u=>u.role==="organizer");
  box.innerHTML=organizers.length?`<table><thead><tr><th>Pays</th><th>Organisateur</th><th>Compte</th><th>Accès Vote du Jury</th><th>Action</th></tr></thead><tbody>${organizers.map(u=>`
   <tr><td>${esc(u.country||"—")}</td><td>${esc(u.full_name||"")}<br><span class="muted">${esc(u.email||"")}</span></td><td>${esc(u.status||"active")}</td><td><span class="badge ${u.can_manage_jury_points?"green":""}">${u.can_manage_jury_points?"Activé":"Désactivé"}</span></td><td><button class="btn ${u.can_manage_jury_points?"danger":""}" onclick="setOrganizerJuryAccess('${esc(u.id)}',${!u.can_manage_jury_points})">${u.can_manage_jury_points?"Désactiver":"Activer l’accès"}</button></td></tr>
  `).join("")}</tbody></table>`:"<p>Aucun compte organisateur trouvé.</p>";
  const history=historyResult.history||[];
  historyBox.innerHTML=history.length?`<table><thead><tr><th>Date</th><th>Organisateur</th><th>Action</th><th>Administrateur</th></tr></thead><tbody>${history.map(h=>`<tr><td>${esc(new Date(h.created_at).toLocaleString("fr-FR"))}</td><td>${esc(h.organizer_name||"")}<br><span class="muted">${esc(h.organizer_email||"")}</span></td><td>${h.enabled?"Accès activé":"Accès désactivé"}</td><td>${esc(h.admin_name||h.admin_email||"—")}</td></tr>`).join("")}</tbody></table>`:"<p>Aucun historique disponible pour le moment.</p>";
 }catch(err){box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`;historyBox.innerHTML="";}
}

async function setOrganizerJuryAccess(id,enabled){
 const action=enabled?"activer":"désactiver";
 if(!confirm(`Confirmer la volonté d’${action} l’accès Vote du Jury pour cet organisateur ?`))return;
 try{
  await api("/api/admin/users/"+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({can_manage_jury_points:enabled})});
  message(enabled?"Accès Vote du Jury activé.":"Accès Vote du Jury désactivé.");
  await Promise.all([loadAdminJuryAccess(),loadAdminUsers()]);
 }catch(err){message(err.message,true)}
}

async function loadAdminUsers(){
 const box=document.getElementById("adminUsers");
 box.innerHTML="Chargement...";
 try{
  const r=await api("/api/admin/users");
  const users=Array.isArray(r)?r:(r.users||[]);
  box.innerHTML=`
   <table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Statut</th><th>Services</th><th>Points jury</th><th>Modification</th></tr></thead>
   <tbody>
   ${users.map(u=>`
    <tr>
     <td>${esc(u.full_name||u.fullName||"")}</td>
     <td>${esc(u.email)}</td>
     <td>${esc(u.role)}</td>
     <td>${esc(u.status || "active")}</td>
     <td>${(u.services||[]).map(service=>esc(service)).join(", ")||"—"}</td>
     <td><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="jury-permission-${esc(u.id)}" ${u.can_manage_jury_points?"checked":""} style="width:auto;margin:0" ${u.role!=="organizer"?"disabled":""}> Autoriser</label></td>
     <td>
      <select id="role-${esc(u.id)}" ${String(u.id)===String(currentUser.id)?"disabled":""}>
       ${["voter","organizer","jury","admin"].map(role=>`<option value="${role}" ${u.role===role?"selected":""}>${role}</option>`).join("")}
      </select>
      <select id="status-${esc(u.id)}" ${String(u.id)===String(currentUser.id)?"disabled":""}>
       ${["active","suspended","banned"].map(status =>
         `<option value="${status}" ${(u.status || "active") === status ? "selected" : ""}>${status}</option>`
       ).join("")}
      </select>
      <button class="btn secondary" onclick="updateUser('${esc(u.id)}')" ${String(u.id)===String(currentUser.id)?"disabled":""}>Modifier</button>
     </td>
    </tr>
   `).join("")}
   </tbody></table>`;
 }catch(err){box.innerHTML=esc(err.message)}
}

async function updateUser(id){
  const role = document.getElementById("role-"+id).value;
  const status = document.getElementById("status-"+id).value;

  if(!confirm("Confirmer la modification du rôle et du statut ?")) return;

  try{
    await api("/api/admin/users/"+encodeURIComponent(id),{
      method:"PATCH",
      body:JSON.stringify({role,status,can_manage_jury_points:!!document.getElementById("jury-permission-"+id)?.checked})
    });

    message("Membre mis à jour.");
    loadAdminUsers();
  }catch(err){
    message(err.message,true);
  }
}
async function loadAdminOrganizerRequests(){
 const box=document.getElementById("adminOrganizerRequests");
 box.innerHTML="Chargement des demandes...";

 try{
  const r=await api("/api/admin/organizer-requests");
  const requests=Array.isArray(r)?r:(r.requests||[]);

  if(!requests.length){
   box.innerHTML="<p>Aucune demande en attente.</p>";
   return;
  }

  box.innerHTML=`
   <table>
    <thead>
     <tr>
      <th>Nom</th>
      <th>E-mail</th>
      <th>Pays</th>
      <th>Date de demande</th>
      <th>Décision</th>
     </tr>
    </thead>
    <tbody>
     ${requests.map(u=>`
      <tr>
       <td>${esc(u.full_name||"")}</td>
       <td>${esc(u.email||"")}</td>
       <td>${esc(u.country||"")}</td>
       <td>${fmtDate(u.organizer_requested_at)}</td>
       <td>
        <button class="btn" onclick="reviewOrganizerRequest('${esc(u.id)}','approved')">Valider</button>
        <button class="btn red" onclick="reviewOrganizerRequest('${esc(u.id)}','rejected')">Refuser</button>
       </td>
      </tr>
     `).join("")}
    </tbody>
   </table>`;
 }catch(err){
  box.innerHTML=`<div class="notice error">${esc(err.message)}</div>`;
 }
}

async function reviewOrganizerRequest(id,decision){
 const action=decision==="approved"?"valider":"refuser";

 if(!confirm("Voulez-vous vraiment "+action+" cette demande ?"))return;

 try{
  const r=await api("/api/admin/organizer-requests/"+encodeURIComponent(id),{
   method:"PATCH",
   body:JSON.stringify({decision})
  });

  message(r.message+(r.emailSent?" E-mail envoyé.":" E-mail non envoyé : configuration à vérifier."));
  await loadAdminOrganizerRequests();
  await loadAdminUsers();
 }catch(err){
  message(err.message,true);
 }
 }
async function loadAdminCompetitions(){
  const box = document.getElementById("adminCompetitions");
  box.innerHTML = "Chargement...";

  try{
    const r = await api("/api/admin/competitions");
    const list = Array.isArray(r) ? r : (r.competitions || []);

    box.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Compétition</th>
            <th>Pays</th>
            <th>Statut</th>
            <th>Candidats</th>
            <th>Votes</th>
            <th>Recettes confirmées</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${list.map(c => `
            <tr>
              <td>${esc(c.title)}</td>
              <td>${esc(c.country || "")}</td>
              <td>
                <select id="competition-status-${esc(c.id)}">
                  ${["draft","published","paused","closed"].map(status =>
                    `<option value="${status}" ${c.status === status ? "selected" : ""}>
                      ${{draft:"Brouillon",published:"Publiée",paused:"En pause",closed:"Clôturée"}[status]}
                    </option>`
                  ).join("")}
                </select>
              </td>
              <td>${Number(c.candidate_count || 0)}</td>
              <td>${Number(c.total_votes || 0).toLocaleString("fr-FR")}</td>
              <td>${money(c.confirmed_amount || 0, c.currency || "XOF")}</td>
              <td>
                <button class="btn secondary" onclick="openCompetition('${esc(c.id)}')">
                  Voir les candidats et leurs liens
                </button>
                <button class="btn secondary"
                  onclick="updateAdminCompetitionStatus('${esc(c.id)}')">
                  Enregistrer
                </button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>`;
  }catch(err){
    box.innerHTML = esc(err.message);
  }
}

async function updateAdminCompetitionStatus(id){
  const control = document.getElementById("competition-status-"+id);
  if(!control) return message("Compétition introuvable dans le tableau.",true);
  const status = control.value;

  if(!confirm("Confirmer le changement de statut de cette compétition ?")) return;

  try{
    await api("/api/competitions/"+encodeURIComponent(id)+"/status",{
      method:"PATCH",
      body:JSON.stringify({status})
    });

    message("Statut de la compétition mis à jour.");
    loadAdminCompetitions();
  }catch(err){
    message(err.message,true);
  }
}

async function loadAdminVotes(){
 const box=document.getElementById("adminVotes");
 box.innerHTML="Chargement...";
 try{
  const r=await api("/api/admin/votes");
  const list=Array.isArray(r)?r:(r.votes||[]);
  box.innerHTML=`
   <table><thead><tr><th>Référence</th><th>Candidat</th><th>Quantité</th><th>Statut</th></tr></thead>
   <tbody>
   ${list.map(v=>`
    <tr><td>${esc(v.id||"")}</td><td>${esc(v.candidate_name||v.candidate_id||"")}</td><td>${Number(v.quantity||0)}</td><td>${esc(v.status||"")}</td></tr>
   `).join("")}
   </tbody></table>`;
 }catch(err){box.innerHTML=esc(err.message)}
}

async function init(){
 await refreshUser();
 const params=new URLSearchParams(window.location.search);
 const sharedCompetition=params.get("competition");
 const sharedCandidate=params.get("candidate");
 if(sharedCompetition){
  await openCompetition(sharedCompetition);
  return;
 }
 await loadCompetitions();
 page("home");
}
init();


async function loadFundraising(){
 const pub=document.getElementById("campaignList"),mine=document.getElementById("myCampaignList");
 try{const r=await api("/api/services/campaigns",{skipAuth:true});pub.innerHTML=(r.campaigns||[]).map(c=>`<article class="card"><h3>${esc(c.title)}</h3><p>${esc(c.description)}</p><p><strong>${money(c.raised_amount,c.currency)}</strong> collectés sur ${money(c.goal_amount,c.currency)}</p><p class="small muted">Initiateur : ${esc(c.owner_name||"")}</p></article>`).join("")||"Aucune collecte publiée pour le moment.";}catch(e){pub.textContent=e.message;}
 if(token){try{const r=await api("/api/services/campaigns/mine");mine.innerHTML=(r.campaigns||[]).map(c=>`<article class="card"><h3>${esc(c.title)}</h3><p>Statut : ${esc(c.status)} · ${money(c.raised_amount,c.currency)} / ${money(c.goal_amount,c.currency)}</p><button class="btn secondary" onclick="setCampaignStatus(${Number(c.id)},'published')">Publier</button><button class="btn secondary" onclick="setCampaignStatus(${Number(c.id)},'paused')">Mettre en pause</button></article>`).join("")||"Vous n’avez pas encore créé de collecte.";}catch(e){mine.textContent=e.message;}}else mine.textContent="Connectez-vous pour gérer vos collectes.";
}
async function setCampaignStatus(id,status){try{await api(`/api/services/campaigns/${id}/status`,{method:"PATCH",body:JSON.stringify({status})});message("Statut de la collecte mis à jour.");loadFundraising();}catch(e){message(e.message,true)}}
document.getElementById("campaignForm")?.addEventListener("submit",async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));try{await api("/api/services/campaigns",{method:"POST",body:JSON.stringify(d)});message("Collecte créée en brouillon.");e.target.reset();loadFundraising();}catch(err){message(err.message,true)}});
async function loadTicketing(){const pub=document.getElementById("ticketEventList"),mine=document.getElementById("myTicketEventList");try{const r=await api("/api/services/events",{skipAuth:true});pub.innerHTML=(r.events||[]).map(e=>`<article class="card"><h3>${esc(e.title)}</h3><p>${esc(e.description)}</p><p>📍 ${esc(e.venue)} · ${fmtDate(e.starts_at)}</p><p class="small muted">Organisateur : ${esc(e.owner_name||"")}</p></article>`).join("")||"Aucun événement publié.";}catch(e){pub.textContent=e.message;}if(token){try{const r=await api("/api/services/events/mine");mine.innerHTML=(r.events||[]).map(e=>`<article class="card"><h3>${esc(e.title)}</h3><p>${esc(e.venue)} · ${fmtDate(e.starts_at)}</p><p>Statut : ${esc(e.status)}</p><p>${(e.ticket_types||[]).map(t=>`${esc(t.name)} : ${money(t.price,t.currency)} (${t.quantity_sold}/${t.quantity_total})`).join(" · ")}</p><button class="btn secondary" onclick="setEventStatus(${Number(e.id)},'published')">Publier</button><button class="btn secondary" onclick="setEventStatus(${Number(e.id)},'paused')">Mettre en pause</button></article>`).join("")||"Vous n’avez pas encore créé d’événement.";}catch(e){mine.textContent=e.message;}}else mine.textContent="Connectez-vous pour gérer vos événements.";}
async function setEventStatus(id,status){try{await api(`/api/services/events/${id}/status`,{method:"PATCH",body:JSON.stringify({status})});message("Statut de l’événement mis à jour.");loadTicketing();}catch(e){message(e.message,true)}}
document.getElementById("ticketEventForm")?.addEventListener("submit",async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const payload={title:d.title,description:d.description,venue:d.venue,country:d.country,startsAt:new Date(d.startsAt).toISOString(),ticketTypes:[{name:d.ticketName,price:Number(d.ticketPrice),currency:d.ticketCurrency,quantity:Number(d.ticketQuantity)}]};try{await api("/api/services/events",{method:"POST",body:JSON.stringify(payload)});message("Événement créé en brouillon.");e.target.reset();loadTicketing();}catch(err){message(err.message,true)}});
</script>
</body>
</html>
