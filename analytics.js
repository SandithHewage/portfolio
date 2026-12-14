// Google Analytics (GA4), shared by every page. Does nothing until GA_ID is a real Measurement ID.
(()=>{
const GA_ID='G-Z6K62LDM2X';
const debug=new URLSearchParams(location.search).has('ga_debug');
if(GA_ID==='G-XXXXXXXXXX'||!(debug||/^(www\.)?sandith\.com$/.test(location.hostname)))return;   // local work isn't counted
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
// no banner: no ad storage for anyone, and no analytics cookies in the EEA, UK or Switzerland
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('consent','default',{analytics_storage:'denied',region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']});
gtag('js',new Date());
gtag('config',GA_ID,debug?{debug_mode:true}:{});
// LinkedIn is covered by GA's outbound-link tracking; these two are not
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(!a)return;
  const href=a.getAttribute('href')||'';
  if(href==='/resume')gtag('event','resume_open');
  else if(href.startsWith('mailto:'))gtag('event','email_click');},true);
const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
document.head.appendChild(s);
})();
