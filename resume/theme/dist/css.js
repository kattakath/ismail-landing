export default `
:root{--k:1.125px}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:#fff;color:#1F1F1F;border-top:calc(8*var(--k)) solid #0B57D0;font:400 calc(14*var(--k))/calc(20*var(--k)) "Google Sans 17pt",Arial,Helvetica,sans-serif;letter-spacing:calc(0.25*var(--k))}
.page{max-width:calc(624*var(--k) + 48px);margin:0 auto;padding:calc(48*var(--k)) 24px}
h1,h2,h3,p,ul{margin:0}
h1{font:400 calc(36*var(--k))/calc(44*var(--k)) "Google Sans",Arial,Helvetica,sans-serif;letter-spacing:0}
h2{font:400 calc(22*var(--k))/calc(28*var(--k)) "Google Sans",Arial,Helvetica,sans-serif;letter-spacing:0;margin:calc(24*var(--k)) 0 calc(8*var(--k))}
h3{font:500 calc(16*var(--k))/calc(24*var(--k)) "Google Sans 17pt",Arial,Helvetica,sans-serif;letter-spacing:calc(0.15*var(--k))}
h3+.meta,.head+*{margin-top:calc(8*var(--k))}
h2:last-child{margin-bottom:0}
.entry+.entry{margin-top:calc(16*var(--k))}
.label{font:500 calc(16*var(--k))/calc(24*var(--k)) "Google Sans 17pt",Arial,Helvetica,sans-serif;letter-spacing:calc(0.15*var(--k))}
.meta{font:500 calc(12*var(--k))/calc(16*var(--k)) "Google Sans 17pt",Arial,Helvetica,sans-serif;letter-spacing:calc(0.5*var(--k));color:#444746}
header .meta{color:#1F1F1F}
.context{margin:calc(8*var(--k)) 0;color:#444746}
p+p,ul+p{margin-top:calc(10*var(--k))}
header p+p{margin-top:0}
ul{padding-inline-start:calc(.65em + calc(8*var(--k)))}
b,strong,em{font-weight:500;font-style:normal}
code{font:inherit}
.group{padding-inline-start:calc(24*var(--k));text-indent:calc(-1*calc(24*var(--k)))}
.group+.group{margin-top:calc(4*var(--k))}
a{color:#0B57D0;text-decoration:underline;text-underline-offset:.15em}
p,li,h1,h2,h3{overflow-wrap:break-word}
a{overflow-wrap:anywhere}
@page{margin:36pt 72pt;@top-left{content:""}@bottom-left{content:""}}
@media print{
:root{--k:.75pt}
body{border:0}
.page{max-width:none;padding:0}
p,li{orphans:2;widows:2}
.head,.whole,li+li{break-inside:avoid}
.head>*{break-after:auto}
.more{padding-bottom:calc(68*var(--k));margin-bottom:calc(-68*var(--k))}
}
`;
