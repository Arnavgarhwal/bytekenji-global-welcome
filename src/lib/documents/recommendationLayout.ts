import letterhead from '@/assets/certificate-letterhead.asset.json';
import msme from '@/assets/certificate-msme-white.asset.json';
import signature from '@/assets/certificate-signature-clean.asset.json';
import stamp from '@/assets/certificate-stamp-clean.asset.json';

/** Editable reconstruction of the owner's supplied recommendation letter. */
export const RECOMMENDATION_HTML = `<div data-document-orientation="portrait" style="width:794px;height:1123px;box-sizing:border-box;padding:64px 72px;background:#fff;color:#111;font-family:Arial,sans-serif;position:relative;font-size:14px;line-height:1.5;overflow:hidden">
<div style="position:absolute;inset:28px;border:5px solid #32bada"></div>
<div style="position:absolute;left:28px;right:28px;top:28px;height:5px;background:linear-gradient(90deg,#fa8428,#efd344,#81af5b)"></div>
<div style="position:absolute;inset:39px;border:1px solid #4b89ed"></div>
<div style="position:absolute;right:0;top:0;width:200px;height:120px;background:linear-gradient(135deg,#efd344,#81af5b);clip-path:polygon(0 0,100% 0,100% 100%)"></div>
<div style="position:absolute;bottom:0;left:0;width:150px;height:90px;background:#32bada;clip-path:polygon(0 0,100% 100%,0 100%)"></div>
<img src="${msme.url}" style="position:absolute;left:65px;top:65px;width:105px;height:120px;object-fit:contain" />
<img src="${letterhead.url}" style="display:block;position:relative;width:195px;height:172px;object-fit:contain;margin:0 auto" />
<h1 style="position:relative;text-align:center;font-family:Georgia,serif;font-size:30px;margin:38px -12px 0;line-height:1.2">LETTER OF RECOMMENDATION</h1>
<div style="width:320px;height:2px;background:#4b89ed;margin:8px auto 20px"></div>
<div style="position:relative"><table style="width:100%;font-weight:bold"><tr><td>Date: {{issue_date}}</td><td style="text-align:right">Ref: {{reference_no}}</td></tr></table>
<p><strong>To Whom It May Concern,</strong></p>
<p style="margin-top:20px"><strong>Subject: Recommendation for {{recipient_name}}</strong></p>
<p>It is my pleasure to recommend <strong>{{recipient_name}}</strong>, who completed a <strong>{{tenure}}</strong> virtual internship as <strong>“{{position}}”</strong> at <strong>ByteKenji</strong> from <strong>{{start_date}}</strong> to <strong>{{end_date}}</strong>.</p>
<p>During the internship, they worked on <strong>{{projects_tasks}}</strong> and gained hands-on experience in <strong>{{skills_technologies}}</strong>. They showed strong problem-solving ability, consistency and a genuine eagerness to learn.</p>
<p>They were punctual, communicated clearly and completed assigned work with sincerity and attention to detail. They responded well to feedback and worked effectively with the team.</p>
<p>Based on this experience, I am confident that they will be a valuable addition to any organisation or academic programme. I recommend them without reservation and wish them every success.</p>
<p>For any further information, please contact us at <strong>team@bytekenji.in</strong>.</p>
<p>Sincerely,</p></div>
<div style="position:absolute;left:72px;bottom:190px"><img src="${signature.url}" style="display:block;width:110px;height:72px;object-fit:contain" /><strong>Founder (ByteKenji)</strong></div>
<img src="${stamp.url}" style="position:absolute;right:75px;bottom:95px;width:140px;height:140px;object-fit:contain" />
<div style="position:absolute;left:72px;bottom:105px;color:#4b89ed">✉ &nbsp; team@bytekenji.in<br />◎ &nbsp; ByteKenji</div>
</div>`;
